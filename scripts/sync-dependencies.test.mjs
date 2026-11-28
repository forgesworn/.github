import { test } from 'node:test'
import assert from 'node:assert/strict'
import { batches, isRuntime, libraryManifests, owners, packageName, runtimeEdges, serialise, workspaceRenames } from './sync-dependencies.mjs'

test('keeps library manifests and drops examples, demos, tests and tooling', () => {
  assert.deepEqual(libraryManifests([
    'package.json', 'packages/core/package.json', 'crates/bridge/Cargo.toml', 'apps/guardian/package.json',
    'examples/app/package.json', 'demo/package.json', 'tools/package.json', 'test/fixtures/package.json',
    'site/package.json', 'README.md',
  ]), ['apps/guardian/package.json', 'crates/bridge/Cargo.toml', 'package.json', 'packages/core/package.json'])
})

test('treats npm runtime fields and Cargo normal and build tables as runtime', () => {
  for (const s of ['dependencies', 'peerDependencies', 'optionalDependencies', 'build-dependencies', 'target:cfg(unix):dependencies']) assert.ok(isRuntime(s), s)
  for (const s of ['devDependencies', 'dev-dependencies', 'target:cfg(unix):dev-dependencies']) assert.ok(!isRuntime(s), s)
})

test('reads package names and versions from both manifest kinds', () => {
  assert.deepEqual(packageName('package.json', '{"name":"@forgesworn/nwc-kit","version":"0.1.7"}'), { ecosystem: 'npm', name: '@forgesworn/nwc-kit', version: '0.1.7' })
  assert.deepEqual(packageName('Cargo.toml', '[package]\nname = "shelter-kit"\nversion = "0.4.1"\n\n[dependencies]\nname = "not-this"\n'), { ecosystem: 'cargo', name: 'shelter-kit', version: '0.4.1' })
  assert.deepEqual(packageName('Cargo.toml', '[workspace]\nmembers = ["a"]\n'), { ecosystem: 'cargo', name: null, version: null })
})

test('resolves renamed Cargo workspace dependencies', () => {
  const root = '[workspace]\nmembers = ["crates/d"]\n\n[workspace.dependencies]\nwildbloom-core = { package = "shelter-kit", git = "https://example.invalid/x", tag = "v1" }\nserde = "1"\n'
  assert.deepEqual(workspaceRenames(root), { 'wildbloom-core': 'shelter-kit', serde: 'serde' })
  assert.deepEqual(workspaceRenames('[package]\nname = "x"\n'), {})
})

test('gives a vendored package name to its real owner', () => {
  const { owner, ambiguous } = owners([
    { repo: 'context', ecosystem: 'npm', name: '@forgesworn/context-tools', version: '0.4.1' },
    { repo: 'kithmoot', ecosystem: 'npm', name: '@forgesworn/context-tools', version: '0.2.0' },
    { repo: 'signet', ecosystem: 'npm', name: 'signet-protocol', version: '1.10.1' },
    { repo: 'signet-protocol-rs', ecosystem: 'cargo', name: 'signet-protocol', version: '0.1.0' },
    { repo: 'a', ecosystem: 'npm', name: 'same', version: '1.0.0' },
    { repo: 'b', ecosystem: 'npm', name: 'same', version: '1.0.0' },
  ], new Map())
  assert.equal(owner.get('npm:@forgesworn/context-tools'), 'context')
  assert.equal(owner.get('npm:signet-protocol'), 'signet')
  assert.equal(owner.get('cargo:signet-protocol'), 'signet-protocol-rs')
  assert.deepEqual(ambiguous, ['npm:same: a, b'])
})

test('builds runtime edges and skips dev, self and workspace-copy references', () => {
  const ownership = owners([
    { repo: 'nwc-kit', ecosystem: 'npm', name: '@forgesworn/nwc-kit', version: '1.0.0' },
    { repo: 'context', ecosystem: 'npm', name: '@forgesworn/context', version: '0.4.1' },
    { repo: 'kithmoot', ecosystem: 'npm', name: '@forgesworn/context', version: '0.2.0' },
    { repo: 'shelter-kit', ecosystem: 'cargo', name: 'shelter-kit', version: '0.4.1' },
  ], new Map())
  const row = (repo, ecosystem, name, scope, requested = '1') => ({ consumer: { repo }, ecosystem, name, packageName: name, scope, requested })
  const edges = runtimeEdges([
    row('toll-booth', 'npm', '@forgesworn/nwc-kit', 'dependencies'),
    row('bray', 'npm', '@forgesworn/nwc-kit', 'devDependencies'),
    row('kithmoot', 'npm', '@forgesworn/context', 'dependencies'),
    row('wildbloom-node', 'cargo', 'wildbloom-core', 'dependencies', { workspace: true }),
  ], ownership, new Map([['wildbloom-node', { 'wildbloom-core': 'shelter-kit' }]]))
  assert.deepEqual(Object.fromEntries([...edges].map(([k, v]) => [k, [...v]])), { 'toll-booth': ['nwc-kit'], 'wildbloom-node': ['shelter-kit'] })
})

test('splits selections under the snapshot tool limits', () => {
  const repos = Array.from({ length: 30 }, (_, i) => ({ name: `r${i}`, manifests: i === 0 ? Array(35).fill('m') : ['m'] }))
  const out = batches(repos, { repos: 12, manifests: 40 })
  assert.ok(out.every((b) => b.length <= 12 && b.reduce((n, r) => n + r.manifests.length, 0) <= 40 || b.length === 1))
  assert.equal(out.flat().length, 30)
})

test('writes JSON the way the catalogue always has', () => {
  assert.equal(serialise({ a: ['x'], b: 'café' }), '{\n  "a": [\n    "x"\n  ],\n  "b": "caf\\u00e9"\n}\n')
})
