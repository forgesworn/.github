## What would you like to build?

[Scan a QR code in your browser](https://forgesworn.github.io/qr/browser.html#try-it) · [Set up a call check](https://vouch.mysignet.app/) · [Visit the 4K listening room](https://forgesworn.dev/live-media.html)

Check [what each project needs](https://github.com/forgesworn/.github/blob/main/docs/project-guide.md) or [see how the projects work together](https://forgesworn.dev/use-cases.html).

### Choose a project

- **Read QR codes offline** with [qr](https://github.com/forgesworn/qr). Photos stay on the device. [Compare readers on 184 photos](https://forgesworn.github.io/qr/choosing.html#photograph-comparison).
- **Check a caller** with [canary-kit](https://github.com/forgesworn/canary-kit). Two people set up a shared secret in advance, then compare changing words on a call.
- **Find a fair meeting place** with [rendezvous-kit](https://github.com/forgesworn/rendezvous-kit). Connect a routing engine to compare travel times.
- **Stream a gig** with [Sapflow](https://github.com/forgesworn/sapflow#build-and-run). Send video from OBS to your own Rust server. [Check the pre-release status](https://github.com/forgesworn/sapflow#status).
- **Charge per API request** with [toll-booth](https://github.com/forgesworn/toll-booth). [Simulate a payment](https://forgesworn.github.io/toll-booth/#demo) before connecting a payment backend.
- **Host encrypted files** with [Wildbloom Node](https://github.com/forgesworn/wildbloom-node). The [web client](https://wildbloom.forgesworn.dev/) is in public preview and needs a signer and storage.

### Make a QR code with Node.js

In an empty folder with Node.js 22.13 or later, run `npm install @forgesworn/qr`. Save this as `ticket.mjs`.

```js
import { encode, toSvg }
  from '@forgesworn/qr'

const qr = encode('TICKET-0427')
console.log(toSvg(qr))
```

Run `node ticket.mjs > ticket.svg`. Open the file and scan it. You should see `TICKET-0427`.

[Browse all repositories](https://github.com/orgs/forgesworn/repositories) · [Explore the project map](https://forgesworn.dev/map/ecosystem-map.svg) · [Catalogue JSON](https://github.com/forgesworn/.github/blob/main/forgesworn-repos.json) · [Report a security issue privately](https://github.com/forgesworn/.github/blob/main/SECURITY.md)
