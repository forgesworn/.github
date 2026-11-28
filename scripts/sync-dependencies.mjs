#!/usr/bin/env node
// Regenerate dependsOn and usedBy in forgesworn-repos.json from the code.
//
// Every catalogued repo is read at its fetched default-branch commit, through a
// throwaway shared clone, so local checkouts, branches and uncommitted work are
// never read or changed. forgesworn/context's ecosystem snapshot tool, taken
// from a pinned release tag, reads the committed npm and Cargo manifests and
// their lockfiles. This script maps each declared package back to the repo that
// publishes it and keeps runtime dependencies only.
//
// dependsOn and usedBy are therefore generated and should not be edited by hand.
// Relationships that no manifest can show (a protocol a repo speaks, a port to
// another language, a vendored copy, a prebuilt binary, a Gradle or Python
// dependency) belong in the hand-kept relatedTo field, which this script never
// changes.
//
//   node scripts/sync-dependencies.mjs            # everything read from GitHub, as CI does
//   node scripts/sync-dependencies.mjs --workspace ~/WebstormProjects --context ~/WebstormProjects/context --fetch
//
//   --workspace DIR     read repos from local clones found here (default: clone from GitHub)
//   --context DIR       a forgesworn/context clone, only its Git objects are read (default: clone the tag)
//   --context-ref REF   release tag to take the snapshot tool from (default below, checked against its commit)
//   --fetch             git fetch each local clone first (otherwise uses what was last fetched)
//   --check             report differences and exit 1 if the catalogue is out of date
//   --migrate-related   move listed dependencies that no manifest declares into relatedTo
//                       instead of dropping them (for the first run after hand-kept data)
//
// Repos with no local clone are shallow-cloned from GitHub into the temporary
// directory. Only manifests and lockfiles are checked out. Nothing is installed
// and no repository script is run. The catalogue is rewritten only when a
// dependency changes, so a run over unchanged code leaves the file untouched.

import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const CATALOGUE = join(ROOT, 'forgesworn-repos.json')
const ORG = 'forgesworn'
// The default tag must still name this commit; a moved tag stops the run.
const CONTEXT = { ref: 'v0.4.1', commit: '485a4444ffdf64fafe55e6f2d173b7571cc2cf76' }

// Manifests under these directories describe examples, demos, tests or tooling,
// not the library a repo publishes, so they never make a dependency.
export const NON_LIBRARY = /(^|\/)(examples?|demos?|tests?|e2e|spikes?|fixtures?|benchmarks?|scripts|tools|site|docs|playground|sandbox|node_modules|vendor|target|dist|build)(\/|$)/
// npm fields and Cargo tables, the latter possibly prefixed "target:<cfg>:".
const RUNTIME_SCOPES = new Set(['dependencies', 'peerDependencies', 'optionalDependencies', 'build-dependencies'])
export const isRuntime = (scope) => RUNTIME_SCOPES.has(scope.replace(/^target:.*:/, ''))
// The snapshot tool accepts 32 repositories and 64 manifests per selection, and
// counts ancestor lockfiles towards a further input limit, so batches stay well under.
const BATCH = { repos: 12, manifests: 40 }
const CHECKOUT = ['package.json', 'package-lock.json', 'npm-shrinkwrap.json', 'Cargo.toml', 'Cargo.lock']

function args(argv) {
  const out = { contextRef: CONTEXT.ref }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--workspace') out.workspace = argv[++i]
    else if (a === '--context') out.context = argv[++i]
    else if (a === '--context-ref') out.contextRef = argv[++i]
    else if (a === '--fetch') out.fetch = true
    else if (a === '--check') out.check = true
    else if (a === '--migrate-related') out.migrate = true
    else throw new Error(`unknown argument ${a}`)
  }
  return out
}

const git = (dir, ...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', env: { ...process.env, GIT_OPTIONAL_LOCKS: '0' }, maxBuffer: 64 << 20 }).trim()
const tryGit = (dir, ...a) => { try { return git(dir, ...a) } catch { return null } }

// Find a local clone for each catalogued repo by its origin URL, following
// symlinked checkouts explicitly.
function localClones(workspace) {
  const found = new Map()
  for (const entry of readdirSync(workspace)) {
    const dir = join(workspace, entry)
    let real
    try { real = realpathSync(dir); if (!statSync(real).isDirectory() || !existsSync(join(real, '.git'))) continue } catch { continue }
    const url = tryGit(real, 'config', '--get', 'remote.origin.url')
    const m = url?.match(new RegExp(`[:/]${ORG}/([^/]+?)(?:\\.git)?$`, 'i'))
    if (!m) continue
    const name = m[1].toLowerCase()
    // Prefer the checkout whose directory is named after the repo.
    if (!found.has(name) || basename(dir).toLowerCase() === name) found.set(name, real)
  }
  return found
}

function defaultCommit(dir) {
  for (const ref of ['refs/remotes/origin/HEAD', 'refs/remotes/origin/main', 'refs/remotes/origin/master'])
    if (tryGit(dir, 'rev-parse', '--verify', '-q', `${ref}^{commit}`)) return git(dir, 'rev-parse', `${ref}^{commit}`)
  return null
}

export function libraryManifests(paths) {
  return paths.filter((p) => ['package.json', 'Cargo.toml'].includes(basename(p)) && !NON_LIBRARY.test(p)).sort()
}

export function packageName(file, text) {
  if (file.endsWith('package.json')) {
    try { const j = JSON.parse(text); return { ecosystem: 'npm', name: j.name ?? null, version: j.version ?? null } }
    catch { return { ecosystem: 'npm', name: null, version: null } }
  }
  // [package] in a Cargo manifest; a workspace root has none.
  const section = text.match(/^\[package\]\s*$([\s\S]*?)(?=^\[|(?![\s\S]))/m)?.[1] ?? ''
  const field = (key) => section.match(new RegExp(`^\\s*${key}\\s*=\\s*"([^"]+)"`, 'm'))?.[1] ?? null
  return { ecosystem: 'cargo', name: field('name'), version: field('version') }
}

// Cargo members that say `dep.workspace = true` take the package name from the
// workspace root's [workspace.dependencies], which the snapshot tool leaves
// unresolved. Parsed with Python's tomllib, which the snapshot tool already needs.
export function workspaceRenames(text) {
  if (!/^\[workspace\.dependencies\]/m.test(text)) return {}
  const py = 'import json,sys,tomllib\nd=tomllib.loads(sys.stdin.read()).get("workspace",{}).get("dependencies",{})\n' +
    'print(json.dumps({k:(v.get("package",k) if isinstance(v,dict) else k) for k,v in d.items()}))'
  return JSON.parse(execFileSync('python3', ['-c', py], { input: text, encoding: 'utf8' }))
}

export function batches(repos, limits = BATCH) {
  const out = []
  let cur = [], count = 0
  for (const r of repos) {
    if (cur.length && (cur.length >= limits.repos || count + r.manifests.length > limits.manifests)) { out.push(cur); cur = []; count = 0 }
    cur.push(r); count += r.manifests.length
  }
  if (cur.length) out.push(cur)
  return out
}

const semver = (v) => String(v ?? '0').split(/[.+-]/).slice(0, 3).map((n) => Number.parseInt(n, 10) || 0)
const newer = (a, b) => { const x = semver(a), y = semver(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false }

// Map each (ecosystem, package) to the catalogued repo that publishes it. A name
// declared in more than one repo (a vendored copy) goes to the repo named after
// the package, then the one the catalogue lists as its npm package, then the one
// carrying the newest version.
export function owners(published, catalogueNpm) {
  const declaredBy = new Map()
  for (const p of published) {
    const key = `${p.ecosystem}:${p.name}`
    if (!declaredBy.has(key)) declaredBy.set(key, new Map())
    const prev = declaredBy.get(key).get(p.repo)
    if (!prev || newer(p.version, prev)) declaredBy.get(key).set(p.repo, p.version)
  }
  const owner = new Map(), ambiguous = []
  for (const [key, repos] of declaredBy) {
    const name = key.slice(key.indexOf(':') + 1), names = [...repos.keys()]
    let pick = names.length === 1 ? names[0] : names.find((r) => r === name.replace(/^@[^/]+\//, '')) ?? names.find((r) => catalogueNpm.get(r) === name)
    if (!pick) {
      const sorted = [...repos].sort(([, a], [, b]) => (newer(a, b) ? -1 : newer(b, a) ? 1 : 0))
      if (sorted.length > 1 && newer(sorted[0][1], sorted[1][1])) pick = sorted[0][0]
    }
    if (pick) owner.set(key, pick)
    else ambiguous.push(`${key}: ${names.join(', ')}`)
  }
  return { owner, declaredBy, ambiguous }
}

export function runtimeEdges(rows, { owner, declaredBy }, renames = new Map()) {
  const edges = new Map()
  for (const row of rows) {
    if (!isRuntime(row.scope)) continue
    const from = row.consumer.repo
    const inherited = row.ecosystem === 'cargo' && row.requested && typeof row.requested === 'object' && row.requested.workspace === true
    const name = inherited ? renames.get(from)?.[row.name] ?? row.packageName : row.packageName
    const key = `${row.ecosystem}:${name}`
    // A package the consumer declares itself is a workspace or vendored copy, not a cross-repo dependency.
    if (declaredBy.get(key)?.has(from)) continue
    const to = owner.get(key)
    if (!to || to === from) continue
    if (!edges.has(from)) edges.set(from, new Set())
    edges.get(from).add(to)
  }
  return edges
}

// Python's json.dump(indent=2) style, which the catalogue has always used.
export function serialise(value) {
  return JSON.stringify(value, null, 2).replace(/[\u007f-\uffff]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`) + '\n'
}

function withField(repo, key, value, after) {
  const out = {}
  for (const [k, v] of Object.entries(repo)) {
    if (k === key) continue
    out[k] = v
    if (k === after) out[key] = value
  }
  if (!(key in out)) out[key] = value
  return out
}

const delta = (label, before = [], after = []) => {
  const add = after.filter((x) => !before.includes(x)), del = before.filter((x) => !after.includes(x))
  return add.length || del.length ? `${label} ${[...add.map((x) => `+${x}`), ...del.map((x) => `-${x}`)].join(' ')}` : null
}

function checkout(dest, commit) {
  git(dest, 'sparse-checkout', 'set', '--no-cone', ...CHECKOUT)
  git(dest, 'checkout', '-q', '--detach', commit)
}

function main() {
  const opt = args(process.argv.slice(2))
  const catalogue = JSON.parse(readFileSync(CATALOGUE, 'utf8'))
  const catalogued = catalogue.categories.flatMap((c) => c.repos.map((r) => r.name))
  const catalogueNpm = new Map(catalogue.categories.flatMap((c) => c.repos.map((r) => [r.name, r.npm])))
  const tmp = mkdtempSync(join(tmpdir(), 'forgesworn-deps-'))
  try {
    // The snapshot tool, taken from the pinned tag rather than a working checkout.
    const tool = join(tmp, 'context-tool')
    const context = opt.context ?? join(tmp, 'context')
    if (!opt.context) execFileSync('git', ['clone', '-q', '--depth', '1', '--filter=blob:none', '--no-checkout', '--branch', opt.contextRef, `https://github.com/${ORG}/context.git`, context])
    const contextCommit = git(context, 'rev-parse', `${opt.contextRef}^{commit}`)
    if (opt.contextRef === CONTEXT.ref && contextCommit !== CONTEXT.commit) throw new Error(`context ${opt.contextRef} is ${contextCommit}, expected ${CONTEXT.commit}; the tag has moved`)
    execFileSync('sh', ['-c', 'mkdir -p "$1" && git -C "$2" archive "$3" scripts/ecosystem_snapshot.py scripts/ecosystem_resolution.py | tar -x -C "$1"', 'sh', tool, context, contextCommit])

    const clones = opt.workspace ? localClones(resolve(opt.workspace)) : new Map()
    const repos = []
    for (const name of catalogued) {
      const dest = join(tmp, 'repos', name)
      const local = clones.get(name.toLowerCase())
      if (local) {
        if (opt.fetch) git(local, 'fetch', '-q', 'origin')
        const commit = defaultCommit(local)
        if (!commit) throw new Error(`${name}: no fetched default branch in ${local}`)
        execFileSync('git', ['clone', '-q', '--shared', '--no-checkout', local, dest])
        checkout(dest, commit)
      } else {
        execFileSync('git', ['clone', '-q', '--depth', '1', '--filter=blob:none', '--no-checkout', `https://github.com/${ORG}/${name}.git`, dest])
        checkout(dest, 'HEAD')
      }
      const commit = git(dest, 'rev-parse', 'HEAD')
      const manifests = libraryManifests(git(dest, 'ls-tree', '-r', '--name-only', commit).split('\n'))
      if (manifests.length > 32) throw new Error(`${name}: ${manifests.length} library manifests exceed the snapshot tool's 32 per repository`)
      const texts = manifests.map((m) => [m, git(dest, 'show', `${commit}:${m}`)])
      const published = texts.map(([m, t]) => ({ repo: name, ...packageName(m, t) })).filter((p) => p.name)
      const renames = Object.assign({}, ...texts.filter(([m]) => m.endsWith('Cargo.toml')).map(([, t]) => workspaceRenames(t)))
      repos.push({ name, commit, manifests, published, renames, source: local ? 'local' : 'github' })
    }

    const rows = [], reports = []
    for (const [i, batch] of batches(repos.filter((r) => r.manifests.length)).entries()) {
      const spec = join(tmp, `selection-${i}.json`), out = join(tmp, `snapshot-${i}.json`)
      writeFileSync(spec, JSON.stringify({ version: 1, repositories: batch.map((r) => ({ id: r.name, path: `repos/${r.name}`, manifests: r.manifests })) }))
      const run = (cmd, ...extra) => execFileSync('python3', ['-B', join(tool, 'scripts/ecosystem_snapshot.py'), cmd, '--root', tmp, '--spec', spec, ...extra], { encoding: 'utf8' })
      run('build', '--out', out)
      run('verify', '--snapshot', out)
      const report = JSON.parse(readFileSync(out, 'utf8'))
      rows.push(...report.dependencies)
      reports.push(report.sha256)
    }

    const ownership = owners(repos.flatMap((r) => r.published), catalogueNpm)
    const edges = runtimeEdges(rows, ownership, new Map(repos.map((r) => [r.name, r.renames])))
    const usedBy = new Map(catalogued.map((n) => [n, new Set()]))
    for (const [from, targets] of edges) for (const t of targets) usedBy.get(t)?.add(from)

    // With --migrate-related, a hand-listed relationship the manifests do not
    // confirm moves to relatedTo, whichever side recorded it.
    const migrated = new Map(catalogued.map((n) => [n, new Set()]))
    if (opt.migrate)
      for (const repo of catalogue.categories.flatMap((c) => c.repos)) {
        for (const d of repo.dependsOn ?? []) if (!edges.get(repo.name)?.has(d)) migrated.get(repo.name).add(d)
        for (const u of repo.usedBy ?? []) if (!edges.get(u)?.has(repo.name)) migrated.get(u)?.add(repo.name)
      }

    const changes = []
    for (const category of catalogue.categories) {
      category.repos = category.repos.map((repo) => {
        const dependsOn = [...(edges.get(repo.name) ?? [])].sort()
        const users = [...usedBy.get(repo.name)].sort()
        const related = new Set([...(repo.relatedTo ?? []), ...migrated.get(repo.name)])
        let next = withField(repo, 'dependsOn', dependsOn, 'tags')
        next = withField(next, 'usedBy', users, 'dependsOn')
        if (related.size || 'relatedTo' in repo) next = withField(next, 'relatedTo', [...related].sort(), 'usedBy')
        const line = [delta('dependsOn', repo.dependsOn, next.dependsOn), delta('usedBy', repo.usedBy, next.usedBy), delta('relatedTo', repo.relatedTo, next.relatedTo)].filter(Boolean)
        if (line.length) changes.push(`${repo.name}: ${line.join('; ')}`)
        return next
      })
    }

    const summary = `${repos.length} repos, ${repos.reduce((n, r) => n + r.manifests.length, 0)} library manifests, ${[...edges.values()].reduce((n, s) => n + s.size, 0)} runtime dependencies, context ${opt.contextRef} (${contextCommit.slice(0, 7)})`
    for (const a of ownership.ambiguous) console.warn(`ambiguous package, left unmapped: ${a}`)
    const cloned = repos.filter((r) => r.source === 'github').map((r) => r.name)
    if (opt.workspace && cloned.length) console.warn(`no local clone, read from GitHub: ${cloned.join(', ')}`)
    const retool = catalogue.dependencySource?.contextCommit !== contextCommit
    if (opt.check || (!changes.length && !retool)) {
      console.log(changes.length ? `out of date (${changes.length} repos): ${summary}\n  ${changes.join('\n  ')}` : `up to date: ${summary}`)
      process.exitCode = changes.length ? 1 : 0
      return
    }
    catalogue.dependencySource = {
      tool: 'forgesworn/context scripts/ecosystem_snapshot.py via scripts/sync-dependencies.mjs',
      contextRef: opt.contextRef,
      contextCommit,
      scope: "runtime npm and Cargo dependencies declared in library manifests at each repo's default-branch commit",
      capturedAt: new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
      snapshots: reports,
    }
    writeFileSync(CATALOGUE, serialise(catalogue))
    console.log(`${summary}\n${changes.length} repos changed${changes.length ? `:\n  ${changes.join('\n  ')}` : ''}`)
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main()
