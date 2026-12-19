# ForgeSworn project guide

[Try a demo](https://forgesworn.dev/) · [Browse all repositories](https://github.com/orgs/forgesworn/repositories)

MIT-licensed libraries and self-hostable tools, mostly TypeScript and Rust. Many need no network, no money and no account: QR codes, words people say aloud to prove who they are, privacy proofs, secret sharing, geohashes, live streaming, local multiplayer and release tooling. The rest build sign-in, private groups, payments and AI-agent tools on Nostr and Lightning.

## How to choose

1. **Start with what the app must not need.** Each entry below says whether it needs a network, real money (Lightning) or an account (a Nostr key or the Signet app). An app that must never handle real money can use everything in [Needs nothing](#needs-nothing) and [No Nostr, no Lightning](#no-nostr-no-lightning). If it must also keep strangers out, note that local-network and Bluetooth modes let anyone on the same network or in range ask to join, so the app decides who is let in.
2. **Then find the job** under [What are you building?](#what-are-you-building)
3. **Check the status.** "npm", "crates.io" or "PyPI" means a published package. "git" means install from the repository. An entry says so when its repository calls itself experimental, alpha or a draft.

A machine-readable catalogue with categories and dependencies: [forgesworn-repos.json](https://github.com/forgesworn/.github/blob/main/forgesworn-repos.json). Each repository has an `llms.txt` with install and usage details.

## Needs nothing

No network, no money, no account. Each runs locally.

| Job | Library | Runs in | Install |
|:----|:--------|:--------|:--------|
| Generate QR codes and scan locally. The [compact reader](https://forgesworn.github.io/qr/choosing.html#photograph-comparison) is 16.5 kB gzipped and read 180 of 184 test photos correctly | **[qr](https://github.com/forgesworn/qr)** | TypeScript, WASM, Rust, Kotlin | npm `@forgesworn/qr`, crates.io `forgesworn-qr`, Maven `io.github.forgesworn:qr` |
| Rotating words two people say aloud to prove who they are, derived from a shared secret | **[spoken-token](https://github.com/forgesworn/spoken-token)** | browser, Node | npm `spoken-token` |
| The same with a silent duress word. Group sync over Nostr is a separate, optional module | **[canary-kit](https://github.com/forgesworn/canary-kit)** | browser, Node, Deno, Bun, Workers | npm `canary-kit` |
| Encode and decode geohashes, find neighbours and distances, cover a polygon | **[geohash-kit](https://github.com/forgesworn/geohash-kit)** | browser, Node, Deno, Bun, Workers | npm `geohash-kit` |
| Split a secret into threshold shares, as bytes or as words to write down | **[shamir-core](https://github.com/forgesworn/shamir-core)**, **[shamir-words](https://github.com/forgesworn/shamir-words)** | browser, Node | npm `@forgesworn/shamir-core`, `@forgesworn/shamir-words` |
| Keep a secret in the browser behind a PIN or a biometric | **[keystore-kit](https://github.com/forgesworn/keystore-kit)** | browser, Node | npm `keystore-kit` |
| Prove a number lies in a range without revealing it | **[range-proof](https://github.com/forgesworn/range-proof)** | browser, Node | npm `@forgesworn/range-proof` |
| Find out whether two people hold the same secret, learning only yes or no | **[private-equality](https://github.com/forgesworn/private-equality)** | browser, Node | npm `@forgesworn/private-equality` |
| Prove someone belongs to a group without saying who | **[ring-sig](https://github.com/forgesworn/ring-sig)** | browser, Node | npm `@forgesworn/ring-sig` |
| Check locally whether a key is on a signed member list | **[tessera-kit](https://github.com/forgesworn/tessera-kit)** | browser, Node | npm `@forgesworn/tessera-kit` |
| Encrypted messages between nearby phones over Bluetooth, with no internet | **[mesh-kit](https://github.com/forgesworn/mesh-kit)**, **[capacitor-mesh-ble](https://github.com/forgesworn/capacitor-mesh-ble)** | browser, Node; Capacitor on Android and iOS | git |
| Realtime multiplayer for up to 8 players on one local network, with no server and no internet (LAN-only mode) | **[fray](https://github.com/forgesworn/fray)** | Rust | git |
| A public daily random seed nobody can choose, taken from the day's first Bitcoin block. It moves no money; supply block headers yourself or enable the fetch feature | **[blockseed](https://github.com/forgesworn/blockseed)** | Rust | git |
| Original emoji artwork bundled with the app | **[forgemoji](https://github.com/forgesworn/forgemoji)** | browser, Node | git |
| Digital ages of consent, data-protection rules and professional registers for 28 countries | **[jurisdiction-kit](https://github.com/forgesworn/jurisdiction-kit)** | browser, Node, Deno, Bun, Workers | npm `jurisdiction-kit` |
| Face detection and background removal in camera video. Experimental: no qualified model yet | **[kithmoot-vision](https://github.com/forgesworn/kithmoot-vision)** | browser, WASM, Rust | git |

## No Nostr, no Lightning

These need a network or a server you run, but no Nostr, no Lightning and no account with anyone.

| Job | Library | Runs in | Install |
|:----|:--------|:--------|:--------|
| Self-hosted live streaming: SRT or RTMP in, low-latency HLS out, with recording. Not yet used in a production show | **[sapflow](https://github.com/forgesworn/sapflow)** | Rust server; Swift, Kotlin and WASM clients | crates.io `sapflow` (pre-release) |
| Your own STUN/TURN server, or an embeddable relay for WebRTC | **[spry-turn](https://github.com/forgesworn/spry-turn)** | Rust, WASM | git |
| Fair meeting places for several people by travel time. Needs a routing engine you host or a hosted routing API | **[rendezvous-kit](https://github.com/forgesworn/rendezvous-kit)** | browser, Node | npm `rendezvous-kit` |
| Connect paired devices across NATs with authenticated QUIC, through a relay you run | **[forgesworn-link](https://github.com/forgesworn/forgesworn-link)** | Rust, WASM | git |
| Hand over an invitation by link or QR, then confirm it with spoken words. A resolver you host is optional | **[foregather-kit](https://github.com/forgesworn/foregather-kit)** | Rust, WASM, Swift, Kotlin | crates.io, npm `@forgesworn/foregather-kit` |
| Hardened, reproducible npm releases from GitHub Actions | **[anvil](https://github.com/forgesworn/anvil)** | GitHub Actions | `uses: forgesworn/anvil/.github/workflows/release.yml@v0` |
| Local code graphs and bounded source excerpts for coding agents, over MCP | **[context](https://github.com/forgesworn/context)** | Node | npm `@forgesworn/context-tools` |
| See where Claude Code and Codex spend goes, ranked by what you could change | **[quench](https://github.com/forgesworn/quench)** | Claude Code plugin | plugin marketplace |

## What are you building?

### Education and children's apps

- **Scam awareness.** Teach children to ask for a family safe word before trusting a call: [spoken-token](https://github.com/forgesworn/spoken-token). It runs offline and sends nothing anywhere.
- **Play together in one room.** [fray](https://github.com/forgesworn/fray) in LAN-only mode, for native Rust apps. Players on other networks cannot see the game.
- **Pair a parent's device with a child's, or hand out worksheets, by QR code:** [qr](https://github.com/forgesworn/qr).
- **Check the digital age of consent in the 28 countries it covers:** [jurisdiction-kit](https://github.com/forgesworn/jurisdiction-kit).
- **Show how cryptography works** with in-browser demos of range proofs, ring signatures and splitting a secret into word cards: [forgesworn-demos](https://github.com/forgesworn/forgesworn-demos).
- **Daily puzzles anyone can check were not rigged:** [blockseed](https://github.com/forgesworn/blockseed).
- **Reference apps:** [kinterest](https://github.com/forgesworn/kinterest), a family pocket-money ledger in which no real money moves, and [kintrinsic](https://github.com/forgesworn/kintrinsic), screen-time limits a family sets for itself (alpha). Both use Nostr relays.

The payment libraries, public Nostr messaging and location sharing do not fit an app that must never handle real money or contact strangers.

### Games

- **Multiplayer without running a game server:** [fray](https://github.com/forgesworn/fray). LAN-only mode needs no internet; players on the same network see the game through a local broadcast. Online play finds hosts through Nostr relays and connects players directly over QUIC. Up to 8 seats by default. Its transport was extracted from two games that use it.
- **Invite links between players:** [friend-link-kit](https://github.com/forgesworn/friend-link-kit). Pure Rust with no networking; your app delivers the hello.
- **Player sign-in, a played-with list and invites:** [signet-play](https://github.com/forgesworn/signet-play). Players use the Signet app.
- **A shared daily seed for daily challenges:** [blockseed](https://github.com/forgesworn/blockseed).
- **Describe a game and a portable on-screen controller:** [nostr-game-controller](https://github.com/forgesworn/nostr-game-controller) (draft).
- **Join by scanning a code:** [qr](https://github.com/forgesworn/qr). **A relay path for players behind strict NATs:** [spry-turn](https://github.com/forgesworn/spry-turn).

### Family safety

- **Compare a changing phrase on a call after setting up a shared secret. A match alone cannot establish identity.** [spoken-token](https://github.com/forgesworn/spoken-token), [canary-kit](https://github.com/forgesworn/canary-kit).
- **Location shared only with people you trust, end-to-end encrypted:** [flock source](https://github.com/forgesworn/flock) (hosted app paused) and [flock-kit](https://github.com/forgesworn/flock-kit); [kindependence](https://github.com/forgesworn/kindependence) for parents and children with consent. All use Nostr relays.
- **Private family circles:** [covey-kit](https://github.com/forgesworn/covey-kit). **Verified relationships:** [kenspeckle](https://github.com/forgesworn/kenspeckle).
- **Screen-time limits enforced on the child's device:** [kintrinsic](https://github.com/forgesworn/kintrinsic) (alpha).

### Stopping impersonation and fraud

- **Confirm a caller, courier or driver by a word they say aloud:** [spoken-token](https://github.com/forgesworn/spoken-token); add a duress word with [canary-kit](https://github.com/forgesworn/canary-kit).
- **Compare a secret without revealing it:** [private-equality](https://github.com/forgesworn/private-equality).
- **Prove a figure clears a threshold without disclosing it:** [range-proof](https://github.com/forgesworn/range-proof). Someone you trust still has to vouch for the figure.
- **Age-gate a site without storing a date of birth:** [signet-verify](https://github.com/forgesworn/signet-verify). Visitors prove their age with the Signet app.

### Sign-in and identity

- **Sign-in without passwords for people who have a Nostr key or the Signet app:** [signet-login](https://github.com/forgesworn/signet-login). It does not replace email or passkey sign-in for the general public.
- **Many unlinkable identities from one secret:** [nsec-tree](https://github.com/forgesworn/nsec-tree), with [nsec-tree-cli](https://github.com/forgesworn/nsec-tree-cli) and [nsec-tree-py](https://github.com/forgesworn/nsec-tree-py).
- **Keys on hardware, never on the computer:** [heartwood](https://github.com/forgesworn/heartwood) with [heartwood-esp32](https://github.com/forgesworn/heartwood-esp32) or [heartwood-ledger](https://github.com/forgesworn/heartwood-ledger), managed in [sapwood](https://github.com/forgesworn/sapwood), used from the browser through [bark](https://github.com/forgesworn/bark) and from Android through [cambium](https://github.com/forgesworn/cambium).
- **Remote signing from a Rust app:** [signet-nip46-client](https://github.com/forgesworn/signet-nip46-client). **Announce a move to a new key that clients can verify:** [nostr-succession](https://github.com/forgesworn/nostr-succession).

### AI agents and coding tools

- **Let an agent find and pay for APIs within a budget:** [402-mcp](https://github.com/forgesworn/402-mcp) (Lightning).
- **Give an agent a Nostr identity and tools:** [bray](https://github.com/forgesworn/bray).
- **Fair meeting points from an assistant:** [rendezvous-mcp](https://github.com/forgesworn/rendezvous-mcp). **Query a paid API's revenue:** [toll-booth-mcp](https://github.com/forgesworn/toll-booth-mcp) (read-only).
- **Code graphs for coding agents:** [context](https://github.com/forgesworn/context). **AI spend:** [quench](https://github.com/forgesworn/quench).

### Paid APIs and Lightning

- **Charge per request with no accounts or API keys:** [toll-booth](https://forgesworn.github.io/toll-booth/) (TypeScript) or [toll-booth-rs](https://github.com/forgesworn/toll-booth-rs) (Rust). Needs a payment backend such as a Lightning node.
- **Be found by paying clients:** [402-announce](https://github.com/forgesworn/402-announce), [toll-booth-announce](https://github.com/forgesworn/toll-booth-announce), [402-indexer](https://github.com/forgesworn/402-indexer), [402-pub](https://github.com/forgesworn/402-pub), [toll-booth-dvm](https://github.com/forgesworn/toll-booth-dvm).
- **Decode Lightning invoices and check payment proofs without a node or wallet:** [farrier-kit](https://github.com/forgesworn/farrier-kit). **Talk to a user's existing wallet:** [nwc-kit](https://github.com/forgesworn/nwc-kit); run one over LND with [nwc-lnd-bridge](https://github.com/forgesworn/nwc-lnd-bridge).
- **Bearer notes:** [moneyer](https://github.com/forgesworn/moneyer) (mint), [notecase](https://github.com/forgesworn/notecase) (wallet), [notelocker](https://github.com/forgesworn/notelocker) (hardware lockers).

### Live video and real-time

[sapflow](https://github.com/forgesworn/sapflow) for streaming, [spry-turn](https://github.com/forgesworn/spry-turn) for TURN, [relayswarm](https://github.com/forgesworn/relayswarm) and [relayswarm-kit](https://github.com/forgesworn/relayswarm-kit) for viewers sharing segments (experimental), [kithmoot](https://github.com/forgesworn/kithmoot) for multi-device conference rooms over Nostr, and [forgesworn-node](https://github.com/forgesworn/forgesworn-node) for operator-owned services behind standalone KithMoot rooms.

### Storage and publishing

[wildbloom](https://github.com/forgesworn/wildbloom) publishes a file through a storage server you choose; [wildbloom-node](https://github.com/forgesworn/wildbloom-node) is that server; [shelter-kit](https://github.com/forgesworn/shelter-kit) is the Rust core for building one. [gopherkind](https://github.com/forgesworn/gopherkind) serves signed documents to Gopher and Gemini readers.

### Private groups and messaging over Nostr

[fold-kit](https://github.com/forgesworn/fold-kit), [covey-kit](https://github.com/forgesworn/covey-kit), [roost-kit](https://github.com/forgesworn/roost-kit), [dominion](https://github.com/forgesworn/dominion), [epoch-seal](https://github.com/forgesworn/epoch-seal), [nostr-deaddrop](https://github.com/forgesworn/nostr-deaddrop), [nostr-contact-card](https://github.com/forgesworn/nostr-contact-card), [vmls-core](https://github.com/forgesworn/vmls-core) and [mesh-nostr-kit](https://github.com/forgesworn/mesh-nostr-kit). Anonymous votes and trust: [nostr-anon-vote](https://github.com/forgesworn/nostr-anon-vote), [nostr-veil](https://github.com/forgesworn/nostr-veil). Credentials and verification: [nostr-attestations](https://github.com/forgesworn/nostr-attestations), [signet](https://github.com/forgesworn/signet) with its Rust types in [signet-protocol-rs](https://github.com/forgesworn/signet-protocol-rs), [signet-credentials](https://github.com/forgesworn/signet-credentials), and [signet-contacts](https://github.com/forgesworn/signet-contacts) with ports in [Kotlin](https://github.com/forgesworn/signet-contacts-kotlin) and [Rust](https://github.com/forgesworn/signet-contacts-rs) held to [shared test vectors](https://github.com/forgesworn/signet-contacts-conformance). Relay software: [wok](https://github.com/forgesworn/wok), [fray-relay-client](https://github.com/forgesworn/fray-relay-client).

### Releases and supply chain

[anvil](https://github.com/forgesworn/anvil) for npm releases; [nostr-release-kit](https://github.com/forgesworn/nostr-release-kit) for sideloaded Android apps that update themselves.

## Not here

Card or bank payments, PDF or document generation, email, password or OAuth sign-in, and UI component libraries.

## By area

The tables below give more detail on many of the repositories. The [machine-readable catalogue](https://github.com/forgesworn/.github/blob/main/forgesworn-repos.json) lists them by category.

<img src="https://raw.githubusercontent.com/forgesworn/.github/main/docs/forgesworn-architecture.svg" alt="ForgeSworn ecosystem diagram" width="100%"/>

**Visual guides:** [Ecosystem overview](https://github.com/forgesworn/.github/blob/main/docs/ecosystem-overview.md) | [L402 pipeline](https://github.com/forgesworn/.github/blob/main/docs/l402-pipeline.md) | [Identity stack](https://github.com/forgesworn/.github/blob/main/docs/identity-stack.md)

## Common Flows

- `toll-booth -> toll-booth-announce -> 402-announce -> 402-indexer -> 402-pub -> 402-mcp`: Gate an API, announce it on Nostr, index it, publish a directory, let AI agents consume it.
- `toll-booth -> toll-booth-mcp`: Monitor a toll-booth with analytics dashboards and widget UIs.
- `geohash-kit -> rendezvous-kit -> rendezvous-mcp`: Encode spatial data, compute fair meeting points, expose to AI agents.
- `nsec-tree -> heartwood-esp32 -> heartwood -> bark`: Keys on a hardware token, relayed by the keyless bridge via NIP-46 over Nostr relays, used from the browser via NIP-07.
- `nsec-tree -> heartwood-esp32 -> sapwood`: Microcontroller signing token on ESP32-S3, configured via a web management UI.
- `nsec-tree -> heartwood-ledger -> heartwood`: The same signer running as a Ledger embedded app, keys in the secure element (emulator-proven).
- `heartwood -> cambium`: Android NIP-55 signing with no keys on the phone: every request proxied to the hardware signer.
- `nsec-tree -> bray -> dominion`: Derive sub-identities, give them to an AI agent, gate content access by tier and epoch.
- `nsec-tree -> spoken-token / canary-kit`: Derive purpose-specific Nostr identities, attach spoken verification or higher-trust identity flows.
- `ring-sig -> nostr-veil`: Anonymous trust assertions -- prove group membership without revealing who endorsed.
- `nostr-attestations -> signet -> signet-verify`: Protocol plus drop-in SDK so any website can age-gate or identity-gate in one script tag.
- `nostr-attestations -> signet -> canary-kit / jurisdiction-kit`: Issue verifiable attestations, verify identities with tiers and ZKP age proofs, add jurisdiction context.
- `spoken-token -> canary-kit -> ring-sig / range-proof / shamir-words`: Spoken verification, privacy-preserving proofs, human-recoverable secret handling.
- `shamir-core -> shamir-words -> nsec-tree-cli`: Core secret sharing, BIP-39 word output, offline identity recovery.
- `covey-kit -> roost-kit -> flock-kit`: Build an encrypted circle, deliver each member's position as a NIP-59 gift wrap, and guide people to each other by sound and vibration.
- `mesh-kit -> mesh-nostr-kit / capacitor-mesh-ble`: Run an authenticated, encrypted, in-order channel over any transport: a Bluetooth mesh between phones, a Nostr relay, or both bridged so someone out of range still hears it.
- `nwc-lnd-bridge -> nwc-kit -> toll-booth / 402-mcp`: Front any LND node as an NWC wallet, connect to it with a bounded client, and let it fund a toll booth or an agent's payments.
- `moneyer -> notecase`: Strike Lightning bearer notes at a mint, then hold, split, merge and melt them in the wallet.
- `wildbloom -> wildbloom-node -> forgesworn-link`: Publish encrypted, hash-addressed files, keep them on your own node, and mirror between nodes over a direct QUIC path or an opaque relay.
- `kithmoot -> kithmoot-android`: A conference-room protocol over Nostr, implemented twice from the published wire contract so no single codebase is load-bearing.

## Payments / L402

Make APIs payable, discoverable, and consumable by people and agents. Reach Lightning wallets you do not hold, and mint or carry bearer notes.

Start with the **[toll-booth guide](https://forgesworn.github.io/toll-booth/)** to charge per request with Lightning, Cashu, [LNURLcash](https://forgesworn.github.io/toll-booth/payments/lnurlcash.html) or x402. Add announcement and indexing repos for discovery, then **[402-mcp](https://github.com/forgesworn/402-mcp)** when the client is an AI agent.

| Repository | What it does |
|:-----------|:-------------|
| **[toll-booth](https://github.com/forgesworn/toll-booth)** | HTTP 402 middleware for paid APIs and AI agents. Accept Lightning (L402), Cashu, LNURLcash and x402 with Express, Hono, Deno, Bun or Workers. |
| **[toll-booth-rs](https://github.com/forgesworn/toll-booth-rs)** | L402 payment middleware for Rust. Gates any HTTP API behind Lightning payments. `Rust` |
| **[402-announce](https://github.com/forgesworn/402-announce)** | Announce HTTP 402 services on Nostr for decentralised discovery using kind `31402` parameterised replaceable events. |
| **[402-mcp](https://github.com/forgesworn/402-mcp)** | MCP client for AI agents to discover, pay for, and consume L402 and x402 APIs. |
| **[402-pub](https://github.com/forgesworn/402-pub)** | [402.pub](https://402.pub) ecosystem landing page and live directory for Lightning-paid APIs. |
| **[toll-booth-announce](https://github.com/forgesworn/toll-booth-announce)** | Bridge between `toll-booth` and `402-announce` so a toll-booth service can be announced on Nostr. |
| **[toll-booth-dvm](https://github.com/forgesworn/toll-booth-dvm)** | Expose any toll-booth-gated API as a NIP-90 Data Vending Machine on Nostr. |
| **[toll-booth-mcp](https://github.com/forgesworn/toll-booth-mcp)** | MCP server with read-only analytics and widget UIs for toll-booth deployments. |
| **[402-indexer](https://github.com/forgesworn/402-indexer)** | Nostr-native crawler that discovers L402 and x402 paid APIs and publishes kind `31402` events. |
| **[payment-methods](https://github.com/forgesworn/payment-methods)** | Specifications for HTTP Payment Authentication methods (Lightning, Cashu, Session). |
| **[aperture-phoenixd](https://github.com/forgesworn/aperture-phoenixd)** | Use Phoenixd as the Lightning backend for Aperture, with no LND required. `Go` |
| **[aperture-announce](https://github.com/forgesworn/aperture-announce)** | Announce Aperture L402 services on Nostr for decentralised discovery. `Go` |
| **[farrier-kit](https://github.com/forgesworn/farrier-kit)** | Lightning payment primitives without running a node: BOLT-11 decoding, preimage verification, LNURL-pay resolution. Browser and Node from one codebase, with language-neutral conformance vectors. |
| **[nwc-kit](https://github.com/forgesworn/nwc-kit)** | Small NIP-47 wallet client with NIP-44 v2, signed capability discovery, authenticated responses, and bounded requests. [nwc-kit.forgesworn.dev](https://nwc-kit.forgesworn.dev) |
| **[nwc-lnd-bridge](https://github.com/forgesworn/nwc-lnd-bridge)** | Minimal NIP-47 wallet service in front of an LND node. Invoice-only by default, with the method allowlist enforced before a request reaches LND, so the connection URI cannot spend. |
| **[moneyer](https://github.com/forgesworn/moneyer)** | LNURLcash (LUD-25) mint that strikes Lightning bearer notes. Independent implementation with cln and lnd funding sources, SQLite, a crash-safe melt discipline, and the public conformance grader in its own test suite. |
| **[notecase](https://github.com/forgesworn/notecase)** | LNURLcash (LUD-25) wallet for Lightning bearer notes: receive, hold, split, merge, send and melt notes whose secret is the money. Includes command-line and web clients with NWC-assisted minting and melting. |

## Spatial / Meeting

Build location-aware workflows and fair meeting-point tools.

Start with **[rendezvous-kit](https://github.com/forgesworn/rendezvous-kit)** for meeting-point logic. Use **[geohash-kit](https://github.com/forgesworn/geohash-kit)** for geospatial primitives and Nostr location filters. Use **[rendezvous-mcp](https://github.com/forgesworn/rendezvous-mcp)** when you want that flow exposed to agents.

| Repository | What it does |
|:-----------|:-------------|
| **[geohash-kit](https://github.com/forgesworn/geohash-kit)** | Zero-dependency geohash toolkit for encoding, decoding, polygon coverage, and Nostr location filters. |
| **[rendezvous-kit](https://github.com/forgesworn/rendezvous-kit)** | Find fair meeting points for `N` participants with isochrone intersection, venue search, and fairness scoring. |
| **[rendezvous-mcp](https://github.com/forgesworn/rendezvous-mcp)** | MCP server for AI-driven fair meeting-point discovery. |

## Safety, Location & Offline Mesh

Coordinate and stay safe on open protocols, with location that belongs to the person it describes, and keeps working when the network doesn't.

The hosted flock app is paused. Its reusable components remain available. **[flock-kit](https://github.com/forgesworn/flock-kit)** is the pure guidance-and-safety core, **[covey-kit](https://github.com/forgesworn/covey-kit)** holds the encrypted circles, **[roost-kit](https://github.com/forgesworn/roost-kit)** moves everything as NIP-59 gift wraps, **[keystore-kit](https://github.com/forgesworn/keystore-kit)** guards the on-device key, and when the signal drops, **[mesh-kit](https://github.com/forgesworn/mesh-kit)**, **[mesh-nostr-kit](https://github.com/forgesworn/mesh-nostr-kit)**, and **[capacitor-mesh-ble](https://github.com/forgesworn/capacitor-mesh-ble)** carry the same encrypted frames phone-to-phone over a Bluetooth mesh.

| Repository | What it does |
|:-----------|:-------------|
| **[flock](https://github.com/forgesworn/flock)** | Coercion-resistant friend-finder. Guides you to a moving friend by ear and vibration; location end-to-end encrypted over Nostr, shared at the precision and for the time you choose; a decoy unlock under duress. |
| **[flock-kit](https://github.com/forgesworn/flock-kit)** | Framework-free guidance and location-safety core: radar state machine, heading engine, honest degradation, precision tiers, and consented live-session rules. |
| **[covey-kit](https://github.com/forgesworn/covey-kit)** | Private circles for Nostr: derived per-circle keys, roles, word-code invites, personal inboxes, and convergent membership state. |
| **[roost-kit](https://github.com/forgesworn/roost-kit)** | Nostr transport for private circles: NIP-59 gift wraps, relay fan-out, rotating inboxes, and a pre-signed offline outbox. |
| **[keystore-kit](https://github.com/forgesworn/keystore-kit)** | Browser key-at-rest. Protect one secret behind a PIN, a WebAuthn-PRF biometric, or a grace window; pluggable storage and an irreversible burn. Zero runtime dependencies. |
| **[mesh-kit](https://github.com/forgesworn/mesh-kit)** | Transport-agnostic encrypted offline-mesh substrate. A Noise_XX secure channel, store-and-forward reliability, and deterministic sims. It carries opaque frames without knowing the application. |
| **[mesh-nostr-kit](https://github.com/forgesworn/mesh-nostr-kit)** | Nostr relay transport for opaque mesh-kit frames, so a mesh reaches anyone still holding a relay path. |
| **[capacitor-mesh-ble](https://github.com/forgesworn/capacitor-mesh-ble)** | Bluetooth LE mesh transport for Capacitor apps: discovery, GATT links, chunking, dedup, and multi-hop relay, phone-to-phone with no network. |
| **[kintrinsic](https://github.com/forgesworn/kintrinsic)** | Libre, self-hosted digital wardship. A guardian grants scoped, revocable screen-time, app, content and comms clauses to a child's devices, signed with the family's own keys and enforced on-device: an Android Device Owner ward app, a Linux warden, a guardian app and a Nostr wire contract, with no platform account in the middle. `Rust` `Kotlin` |

## Storage / Data

Keep your files alive across machines you control: encrypted, content-addressed Blossom storage that is reachable without depending on one host.

Start with **[wildbloom](https://github.com/forgesworn/wildbloom)** to publish; run **[wildbloom-node](https://github.com/forgesworn/wildbloom-node)** to hold and mirror; build your own on **[shelter-kit](https://github.com/forgesworn/shelter-kit)**; join nodes over **[forgesworn-link](https://github.com/forgesworn/forgesworn-link)** when Tor is not an option.

| Repository | What it does |
|:-----------|:-------------|
| **[wildbloom](https://github.com/forgesworn/wildbloom)** | Local-first encrypted publishing over Nostr and Blossom: files that outlive their host. Publishes to standard Blossom servers over HTTPS or optional Tor, with BitTorrent as an extra lane. [wildbloom.forgesworn.dev](https://wildbloom.forgesworn.dev) |
| **[wildbloom-node](https://github.com/forgesworn/wildbloom-node)** | Self-hosted Blossom storage node. Owner, friend and guest retention tiers over one deduplicated store; Tor is optional or run behind your own HTTPS; verified BUD-04 mirror and exact-hash repair. `Rust` |
| **[shelter-kit](https://github.com/forgesworn/shelter-kit)** | Transport-neutral Blossom storage core in Rust: unbound router, BUD authorisation, content-addressed streaming store, owner/friend/guest retention and verified mirror-and-repair. A library, not a daemon. `Rust` |
| **[forgesworn-link](https://github.com/forgesworn/forgesworn-link)** | Wide-area transport lane for ForgeSworn storage: two authorised nodes find a route, try a direct QUIC path and fall back to an opaque relay, on standard Rust crates and nobody's endpoint IDs. `Rust` |

## Live / Real-time

[Rehearse a show with Sapflow Studio](https://github.com/forgesworn/sapflow-studio), [write fragmented MP4 with fmp4-kit](https://github.com/forgesworn/fmp4-kit) or explore [Fleetwing](https://github.com/forgesworn/fleetwing), an experimental implementation of SFrame.

Live-media origins, peer-assisted HLS, video rooms and optional relay transport. Choose the media path and independently operated infrastructure the application needs.

| Repository | What it does |
|:-----------|:-------------|
| **[sapflow](https://github.com/forgesworn/sapflow)** | Small Rust SRT/RTMP-to-LL-HLS origin, recording and runtime-free protocol libraries. Its optional HTTP loop has documented 750-viewer CPU and memory measurements. [Conditions and evidence](https://forgesworn.dev/live-media.html#performance). `Rust` |
| **[spry-turn](https://github.com/forgesworn/spry-turn)** | Small Rust STUN/TURN server, embeddable relay and WASM packet codec. Optional peer connectivity alongside RelaySwarm. Public MIT source and GitHub prereleases; integration and field qualification remain explicit gates. `Rust` |
| **[kithmoot](https://github.com/forgesworn/kithmoot)** | Multi-device conference rooms over Nostr: a town hall nobody owns. A room is a secret held by whoever has the link, and a person rather than a device is the unit that joins, so a phone and a laptop appear as one participant. Mesh WebRTC, Kindred-gated access tiers, and the relays, STUN and TURN the room names itself. The public landing page currently says “Coming soon”. |
| **[kithmoot-android](https://github.com/forgesworn/kithmoot-android)** | Native Kotlin implementation of the KithMoot protocol: the second, independent implementation, written against the published interop vectors, and the proof that the protocol is infrastructure rather than a product. `Kotlin` |
| **[relayswarm](https://github.com/forgesworn/relayswarm)** | Peer-assisted HLS live-stream distribution with WebRTC signalling over Nostr relays instead of a dedicated tracker, so there is no signalling service for anyone to seize. Segments verified by hash, plain HLS as the floor. |
| **[relayswarm-kit](https://github.com/forgesworn/relayswarm-kit)** | Swift implementation of RelaySwarm signalling for macOS and iOS: presence and NIP-44-encrypted SDP exchange over Nostr relays, a minimal Nostr client, throwaway per-session keys, and WebRTC data channels via libdatachannel. `Swift` |

## Identity Primitives

Composable libraries for deterministic identity derivation, spoken verification, and encrypted access control.

Start with **[nsec-tree](https://github.com/forgesworn/nsec-tree)** for deterministic unlinkable Nostr identities, **[spoken-token](https://github.com/forgesworn/spoken-token)** for human-speakable rotating codes, **[dominion](https://github.com/forgesworn/dominion)** for tiered encrypted access, or **[canary-kit](https://github.com/forgesworn/canary-kit)** for full spoken-verification flows with duress detection and group sync.

| Repository | What it does |
|:-----------|:-------------|
| **[nsec-tree](https://github.com/forgesworn/nsec-tree)** | Deterministic Nostr sub-identity derivation. One master secret, unlimited unlinkable identities. |
| **[nsec-tree-cli](https://github.com/forgesworn/nsec-tree-cli)** | Offline-first CLI for nsec-tree with derivation, proofs, and Shamir recovery. |
| **[nsec-tree-py](https://github.com/forgesworn/nsec-tree-py)** | Python port of nsec-tree. Conformant deterministic sub-identity derivation, interop-tested against the TypeScript implementation. `Python` |
| **[spoken-token](https://github.com/forgesworn/spoken-token)** | TOTP, but you say it out loud. Derive time-rotating, human-speakable verification tokens from a shared secret. |
| **[canary-kit](https://github.com/forgesworn/canary-kit)** | Deepfake-proof identity verification with per-member spoken words, silent duress detection, encrypted group sync, and an open protocol. |
| **[dominion](https://github.com/forgesworn/dominion)** | Epoch-based encrypted access control. Your content. Your keys. Your rules. HKDF content keys per tier/epoch, AES-256-GCM, Shamir secret sharing, tiered audiences. |
| **[nostr-succession](https://github.com/forgesworn/nostr-succession)** | Key succession for Nostr. A public pre-commitment to a migration key (kind 1360) and the migration itself (kind 1361), so a thief who steals today's key cannot also invent the move. |
| **[nostr-contact-card](https://github.com/forgesworn/nostr-contact-card)** | One QR or link that makes a stranger a contact. A signed, ephemeral kind 21641 card carried in the link itself, never posted to a relay. |

## Signers and Identity Apps

Running signers, hardware variants, and decentralised-identity applications built on the primitives above.

**Signer stack** -- the keys live on a hardware signer (**[heartwood-esp32](https://github.com/forgesworn/heartwood-esp32)** token or **[heartwood-ledger](https://github.com/forgesworn/heartwood-ledger)** secure-element app), **[heartwood](https://github.com/forgesworn/heartwood)** is the keyless bridge that connects the device to Nostr relays, **[bark](https://github.com/forgesworn/bark)** (browser, NIP-07) and **[cambium](https://github.com/forgesworn/cambium)** (Android, NIP-55) are the clients that sign through it, and **[sapwood](https://github.com/forgesworn/sapwood)** is the web management UI.

**Signet stack** -- **[signet](https://github.com/forgesworn/signet)** is the verification protocol, **[signet-app](https://github.com/forgesworn/signet-app)** is [My Signet](https://mysignet.app), the user app, and **[signet-lite](https://github.com/forgesworn/signet-lite)** is its lighter NIP-46 signer PWA. **[signet-verify](https://github.com/forgesworn/signet-verify)** is the drop-in SDK for any website, and **[signet-contacts](https://github.com/forgesworn/signet-contacts)** lets an app use the contacts a person grants it.

| Repository | What it does |
|:-----------|:-------------|
| **[heartwood](https://github.com/forgesworn/heartwood)** | Keyless NIP-46 bridge for hardware Nostr signers. Relay-mediated (no open ports), per-client permissions enforced on-device, unlimited unlinkable personas via nsec-tree. `Rust` |
| **[heartwood-esp32](https://github.com/forgesworn/heartwood-esp32)** | nsec-tree signing token for Heltec WiFi LoRa 32 V3/V4 (ESP32-S3). On-device button approval, up to 8 master identities. `Rust` |
| **[heartwood-ledger](https://github.com/forgesworn/heartwood-ledger)** | Heartwood signer as a Ledger embedded app: NIP-46, NIP-44, and nsec-tree personas on the secure element. Emulator-proven prototype. `Rust` |
| **[bark](https://github.com/forgesworn/bark)** | NIP-07 Nostr signer backed by NIP-46 remote signing. No user keys stored; derived personas with Heartwood. |
| **[cambium](https://github.com/forgesworn/cambium)** | Android NIP-55 signer that holds no keys: every request proxied to a Heartwood hardware signer over NIP-46. `Kotlin` |
| **[sapwood](https://github.com/forgesworn/sapwood)** | Web management UI for the Heartwood ESP32 signer. |
| **[signet](https://github.com/forgesworn/signet)** | Decentralised identity verification for Nostr. 4 verification tiers, ZKP age proofs, Signet Score (0-200), professional verifier anti-corruption, verifier delegation. |
| **[signet-verify](https://github.com/forgesworn/signet-verify)** | Drop-in age verification SDK for websites. One script tag, one function call. |
| **[signet-app](https://github.com/forgesworn/signet-app)** | My Signet: the identity verification app for the Signet protocol. Verify once, prove claims such as an age range without sharing personal data, and sign for Nostr apps over NIP-46 or as an Android NIP-55 signer. |
| **[signet-lite](https://github.com/forgesworn/signet-lite)** | My Signet Lite: a web-based NIP-46 remote signer PWA. Several identities from one seed via nsec-tree, with per-app and per-kind permissions. |
| **[signet-contacts](https://github.com/forgesworn/signet-contacts)** | SDK for apps to access a Signet contact directory: capability-scoped pairing, per-grant encrypted projections the owner controls, and proposals an app can make but never force. |

## AI Agents

Give AI agents sovereign Nostr identities with trust-aware tooling.

| Repository | What it does |
|:-----------|:-------------|
| **[bray](https://github.com/forgesworn/bray)** | Trust-aware Nostr MCP for AI and humans. 261 tools across 29 groups: identity, social, trust, dispatch, relay, marketplace, safety, privacy, and encrypted access. NIP-A7 Spell casting. Three trust dimensions: Verification (Signet), Proximity (WoT), and Access (Dominion). |
| **[context](https://github.com/forgesworn/context)** | Z1P Core: local code graphs and bounded, signed evidence for coding agents. Runs on your machine with no account and no hosted service. |

## Trust / Privacy

Privacy-preserving trust and verifiable attestations.

| Repository | What it does |
|:-----------|:-------------|
| **[nostr-veil](https://github.com/forgesworn/nostr-veil)** | Anonymous trust assertions for Nostr. LSAG ring signatures over NIP-85 so endorsements are verifiable but contributors are unidentifiable. Solves the Trust Trilemma. |
| **[nostr-attestations](https://github.com/forgesworn/nostr-attestations)** | One Nostr event kind for all attestations -- credentials, endorsements, vouches, provenance, licensing, and trust. NIP-VA (kind 31000). |
| **[nostr-anon-vote](https://github.com/forgesworn/nostr-anon-vote)** | Anonymous voting on Nostr with LSAG ring signatures -- double-vote prevention without revealing identity. Built on ring-sig. |
| **[nostr-deaddrop](https://github.com/forgesworn/nostr-deaddrop)** | Gift wraps nobody can trace. Rendezvous keys replace the recipient's `p` tag, and cover traffic hides whether you had anything to say at all. |
| **[kenspeckle](https://github.com/forgesworn/kenspeckle)** | Verified relationships at three social distances: kin, kith and ken. Handshake, spoken-word bond ceremony, ken trust store and local presence discovery, as pure functions with no storage and no social graph. Built on **[tessera-kit](https://github.com/forgesworn/tessera-kit)**, **[spoken-token](https://github.com/forgesworn/spoken-token)** and **[nostr-attestations](https://github.com/forgesworn/nostr-attestations)**. |
| **[tessera-kit](https://github.com/forgesworn/tessera-kit)** | Privacy-preserving membership presence. A server publishes one signed, non-enumerable Binary Fuse filter per epoch, so a member tests a friend's key locally with no member list or lookup API. |

## Cryptographic Primitives

[range-proof-native](https://github.com/forgesworn/range-proof-native) supplies the Rust core and Node.js and WebAssembly bindings for range-proof.

Standalone cryptographic building blocks used across the ecosystem.

| Repository | What it does |
|:-----------|:-------------|
| **[ring-sig](https://github.com/forgesworn/ring-sig)** | SAG and LSAG ring signatures on secp256k1 for proving group membership without revealing identity. |
| **[range-proof](https://github.com/forgesworn/range-proof)** | Pedersen commitment range proofs on secp256k1 for proving a value is in range without revealing it. |
| **[private-equality](https://github.com/forgesworn/private-equality)** | Socialist Millionaires' Protocol over Ristretto255 for deciding whether two parties hold the same secret, revealing only one bit. |
| **[shamir-core](https://github.com/forgesworn/shamir-core)** | Shamir's Secret Sharing over GF(256) with core utilities. Backend for shamir-words. |
| **[shamir-words](https://github.com/forgesworn/shamir-words)** | Split secrets into human-readable BIP-39 word shares using Shamir's Secret Sharing. Built on shamir-core. |
| **[epoch-seal](https://github.com/forgesworn/epoch-seal)** | Threshold epoch-key sealing with refusable recovery. An old epoch needs a quorum of your circle, a delay, and nobody saying no. Built on **[ring-sig](https://github.com/forgesworn/ring-sig)**, **[dominion](https://github.com/forgesworn/dominion)** and **[nostr-anon-vote](https://github.com/forgesworn/nostr-anon-vote)**. |

## Compliance

Work with jurisdiction and professional-registry intelligence for regulated or identity-sensitive flows.

| Repository | What it does |
|:-----------|:-------------|
| **[jurisdiction-kit](https://github.com/forgesworn/jurisdiction-kit)** | Professional body registries and jurisdiction intelligence for 28 countries, including compliance, data protection, and mutual recognition contexts. |

## Protocol / Standards

Nostr protocol extensions and conformance testing.

| Repository | What it does |
|:-----------|:-------------|
| **[nip-drafts](https://github.com/forgesworn/nip-drafts)** | Nostr protocol extension drafts: service coordination, trust, payments, disputes, key hierarchy, resource curation, paid APIs, and encrypted access. Classified as upstream, ecosystem, or incubating. Each NIP is independent. |
| **[trott-conformance](https://github.com/forgesworn/trott-conformance)** | Protocol conformance test suite. Lifecycle fixtures for TROTT task kinds. |
| **[gopherkind](https://github.com/forgesworn/gopherkind)** | Signed gopherholes served from Nostr relays (kind `31436`), with Gopher, Gemini, HTTP and CLI readers. [gopherkind.com](https://gopherkind.com) |
| **[gopherkind-protocol-py](https://github.com/forgesworn/gopherkind-protocol-py)** | Independent Python implementation of the Gopherkind kind `31436` grammar, interop-validated against the language-neutral fixture. `Python` |

## Tooling / Build Infrastructure

Infrastructure that underpins how the other repos are built and published.

| Repository | What it does |
|:-----------|:-------------|
| **[anvil](https://github.com/forgesworn/anvil)** | Hardened npm publishing GitHub Action. Multi-runner byte-identical build attestation, OIDC trusted publishing, SLSA provenance, secret scanning, exports-map checks, frozen-vector gates. Pure bash, auditable in under thirty minutes. Used by 24+ repos in this org. |
