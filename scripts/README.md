# Catalogue scripts

## Dependencies

`dependsOn` and `usedBy` in `forgesworn-repos.json` are generated from the code.
Do not edit them by hand. The [sync workflow](../.github/workflows/sync-dependencies.yml)
regenerates them every Monday, after any catalogue change on `main`, and when run
from the Actions tab, and opens or updates one pull request when a dependency
changed. Adding a dependency in any repo, or a new repo to the catalogue, needs
nothing more than merging that pull request.

To run it yourself:

```bash
node scripts/sync-dependencies.mjs            # reads every repo from GitHub, as CI does
node scripts/sync-dependencies.mjs --check    # exit 1 if the catalogue is out of date
node scripts/sync-dependencies.mjs --workspace ~/code --context ~/code/context --fetch
node --test scripts/sync-dependencies.test.mjs
```

`--workspace` reads repos from local clones instead, which is faster. Each repo
is read at its default-branch commit through a throwaway clone, so local
branches and uncommitted work are ignored and untouched.
[forgesworn/context](https://github.com/forgesworn/context)'s ecosystem snapshot
tool, taken from a release tag checked against its commit, reads the committed
npm and Cargo manifests and lockfiles offline. The script keeps runtime
dependencies from library manifests (not examples, demos, tests or tools), maps
each package to the repo that publishes it, and records the tool version and
snapshot hashes in `dependencySource`. No model is involved. The file is only
rewritten when a dependency changes.

Things a manifest cannot show go in the hand-kept `relatedTo` field, which the
script never changes: a protocol a repo speaks (bark to heartwood), a port to
another language (signet-protocol-rs to signet), a runtime coupling
(toll-booth-dvm to toll-booth), and dependencies in Gradle, Swift, Python or
prebuilt binaries. Keep `relatedTo` to relationships the repo itself shows, and
edit it in an ordinary pull request.

Known limits: Cargo git and registry lock resolution are not attempted (the
dependency is still found by package name), and workspace-inherited Cargo
dependencies are resolved by this script rather than by the snapshot tool.
