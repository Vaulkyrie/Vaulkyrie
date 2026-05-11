# Vaulkyrie

Vaulkyrie is a Solana threshold wallet suite built for shared custody, private policy enforcement, browser-native signing, and post-quantum admin recovery research. This repository is the final consolidated submission workspace for the Colosseum hackathon.

The project was originally developed across four repositories and is now imported here as regular source folders, not Git submodules. A normal clone of this repository contains the full codebase.

> Early-stage software: Vaulkyrie has not completed a third-party security audit. Use devnet/test funds only. Do not rely on this code for production custody until audits, release hardening, deployments, and package publication are complete.

## Repository Map

| Path | Area | Purpose |
| --- | --- | --- |
| [`core`](./core/README.md) | Rust, Solana, SDK, CLI | Pinocchio on-chain program, protocol crates, FROST research crates, Rust SDK, and operator CLI. |
| [`apps/browser-wallet`](./apps/browser-wallet/README.md) | Browser extension and relay | React extension, injected provider, approval flows, FROST ceremony UX, relay-backed multi-device signing, TypeScript SDK package, and relay service. |
| [`apps/landing`](./apps/landing/README.md) | Public website | Next.js landing site for the Vaulkyrie product narrative and demo-facing web presence. |
| [`docs`](./docs/README.md) | Documentation | Mintlify documentation source, architecture pages, protocol references, setup notes, and readiness docs. |

Imported source repositories:

| Source repository | Imported path | Imported commit |
| --- | --- | --- |
| [`Naveen-6087/vaulkyrie`](https://github.com/Naveen-6087/vaulkyrie) | `core` | `095d237` |
| [`Naveen-6087/vaulkyrie-browser-wallet`](https://github.com/Naveen-6087/vaulkyrie-browser-wallet) | `apps/browser-wallet` | `a9f0079` |
| [`Naveen-6087/vaulkyrie-landing`](https://github.com/Naveen-6087/vaulkyrie-landing) | `apps/landing` | `a345446` |
| [`Naveen-6087/vaulkyrie-docs`](https://github.com/Naveen-6087/vaulkyrie-docs) | `docs` | `5f2475a` |

## Architecture At A Glance

Vaulkyrie separates custody into browser UX, off-chain threshold coordination, private policy execution, and a compact Solana settlement layer.

```mermaid
flowchart TB
    subgraph Users["Users and operators"]
        Owner["Vault owner"]
        CosignerA["Cosigner device A"]
        CosignerB["Cosigner device B"]
        Dapp["Solana dapp"]
    end

    subgraph Browser["Browser wallet"]
        Extension["Extension UI"]
        Provider["Injected provider"]
        Approval["Approval center"]
        LocalStore["Encrypted local wallet state"]
        FrostClient["FROST DKG and signer"]
        PrivacyUX["Privacy vault UX"]
        PqcUX["Post-quantum admin UX"]
    end

    subgraph Offchain["Off-chain services"]
        Relay["WebSocket relay"]
        Policy["Private policy engine"]
        FrostWasm["FROST WASM bindings"]
    end

    subgraph Core["Solana core"]
        RustSDK["Rust SDK"]
        CLI["Operator CLI"]
        Program["vaulkyrie-core Pinocchio program"]
        PDA["Vault registry and replay PDAs"]
    end

    subgraph Network["Solana"]
        RPC["RPC endpoint"]
        Runtime["Solana runtime"]
    end

    Dapp --> Provider
    Owner --> Extension
    CosignerA --> Extension
    CosignerB --> Extension
    Provider --> Approval
    Extension --> LocalStore
    Extension --> FrostClient
    FrostClient --> FrostWasm
    FrostClient <--> Relay
    Extension --> PrivacyUX
    Extension --> PqcUX
    PrivacyUX --> Policy
    PqcUX --> Program
    RustSDK --> Program
    CLI --> RustSDK
    Approval --> RustSDK
    Program --> PDA
    RustSDK --> RPC
    RPC --> Runtime
```

## Runtime Flow

```mermaid
sequenceDiagram
    participant Dapp
    participant Provider as Injected provider
    participant Wallet as Browser wallet
    participant Relay as Ceremony relay
    participant Frost as FROST signer
    participant SDK as Vaulkyrie SDK
    participant Program as vaulkyrie-core
    participant Solana

    Dapp->>Provider: Request connection or signature
    Provider->>Wallet: Forward provider request
    Wallet->>Wallet: Show approval and policy context
    Wallet->>Relay: Exchange ceremony messages when threshold signing is required
    Relay-->>Wallet: Round packages from cosigners
    Wallet->>Frost: Produce threshold signature material
    Frost-->>Wallet: Signature or proof material
    Wallet->>SDK: Build Solana instruction
    SDK->>Program: Submit transaction accounts and instruction data
    Program->>Program: Validate PDA seeds, expiry, replay guard, and authority state
    Program->>Solana: Commit valid state transition
```

## Core System Boundaries

```mermaid
flowchart LR
    subgraph OnChain["On-chain"]
        Program["Pinocchio program"]
        Registry["Vault registry PDA"]
        Replay["Replay protection PDA"]
        Authority["Admin authority state"]
    end

    subgraph OffChain["Off-chain"]
        Shares["Threshold key shares"]
        Transcripts["DKG transcripts"]
        Policies["Private policy inputs"]
        Sessions["Relay ceremony sessions"]
    end

    subgraph Clients["Clients"]
        Extension["Browser extension"]
        Cli["CLI"]
        RustSdk["Rust SDK"]
        TsSdk["TypeScript SDK"]
    end

    Extension --> Shares
    Extension --> Sessions
    Cli --> RustSdk
    Extension --> TsSdk
    RustSdk --> Program
    TsSdk --> Program
    Program --> Registry
    Program --> Replay
    Program --> Authority
    Policies -. evaluated privately .-> Extension
    Transcripts -. never stored on-chain .-> Extension
```

The on-chain program should remain small and deterministic. Threshold shares, raw DKG transcripts, one-time signing material, and private policy inputs stay off-chain. The Solana program records only the coordination and authority state needed for settlement and replay protection.

## Component Responsibilities

### `core`

The Rust workspace contains:

- `programs/vaulkyrie-core`: Pinocchio Solana program for vault coordination, replay protection, authority transitions, and settlement checks.
- `crates/vaulkyrie-protocol`: canonical encodings, statement formats, hashes, constants, and Winternitz helpers.
- `crates/vaulkyrie-sdk`: Rust client helpers for program IDs, PDAs, account decoding, instruction builders, and errors.
- `crates/vaulkyrie-cli`: operator and developer CLI for PDA derivation, decoding, and protocol workflows.
- `crates/vaulkyrie-frost`: FROST and DKG research harnesses.
- `crates/vaulkyrie-frost-wasm`: browser-facing WASM bindings used by extension-side threshold flows.

See [`core/README.md`](./core/README.md).

### `apps/browser-wallet`

The browser wallet contains:

- extension UI for onboarding, vault operations, approvals, settings, and ceremonies;
- injected provider and content script bridge for dapp connection and signing requests;
- encrypted browser-side wallet state;
- FROST DKG and threshold signing orchestration;
- relay-backed multi-device ceremony support;
- privacy wallet and post-quantum authority UX;
- TypeScript SDK package under `packages/vaulkyrie-sdk`;
- WebSocket relay service under `relay-server`.

See [`apps/browser-wallet/README.md`](./apps/browser-wallet/README.md).

### `apps/landing`

The landing app is a Next.js public website for the product narrative, credibility surface, and demo entry points.

See [`apps/landing/README.md`](./apps/landing/README.md).

### `docs`

The documentation app is a Mintlify site with architecture, setup, protocol, readiness, and reference pages.

See [`docs/README.md`](./docs/README.md).

## Quick Start

Clone the consolidated repository:

```bash
git clone https://github.com/Vaulkyrie/Vaulkyrie.git
cd Vaulkyrie
```

Install and run each component from its own folder.

### Core

All Solana, Rust-for-Solana, local validator, Pinocchio, Anchor, and Arcium work should run inside WSL.

```bash
cd core
cargo build --workspace
cargo test --workspace
cargo run -p vaulkyrie-cli -- --help
```

### Browser Wallet

The generated FROST WASM package is checked in under `apps/browser-wallet/src/wasm/vaulkyrie-frost-wasm` so the extension can build from a fresh clone. Regenerate it from WSL after changing `core/crates/vaulkyrie-frost-wasm`:

```bash
cd core/crates/vaulkyrie-frost-wasm
wasm-pack build --target web --out-dir ../../../apps/browser-wallet/src/wasm/vaulkyrie-frost-wasm
```

```bash
cd apps/browser-wallet
npm install
npm run dev
npm run build
npm run lint
```

Relay server:

```bash
cd apps/browser-wallet/relay-server
npm install
npm run build
npm run dev
```

### Landing Site

```bash
cd apps/landing
npm install
npm run dev
npm run build
npm run lint
```

### Documentation

```bash
cd docs
npm i -g mint
mint validate
mint dev
```

## Configuration

Never commit secrets, private keys, DKG shares, one-time signing material, RPC credentials, relay admin tokens, or sponsor keys.

Common runtime configuration:

| Variable | Used by | Purpose |
| --- | --- | --- |
| `VITE_RELAY_URL` | Browser wallet | WebSocket relay endpoint used by extension builds. |
| `COSIGNER_ADMIN_TOKEN` | Relay server | Protects relay cosigner admin endpoints. |
| `PQC_SPONSOR_ADMIN_TOKEN` | Relay server | Protects PQC sponsor admin endpoints. |
| `VAULKYRIE_RELAY_SECRET_PASSPHRASE` | Relay server | Encrypts relay-side persisted state across restarts. |
| `VAULKYRIE_RELAY_STATE_DIR` | Relay server | Directory for persistent relay state, usually a mounted volume. |
| `PQC_SPONSOR_RPC_URL` | Relay server | Optional Solana RPC endpoint for sponsor flows. |
| `PQC_SPONSOR_SECRET_KEY` | Relay server | Optional sponsor key material. Use devnet only unless explicitly hardened. |
| `VAULKYRIE_CORE_PROGRAM_ID` | Browser wallet and relay | Solana program ID used by client instruction builders. |
| `FROST_WASM_DIR` | Relay server | Optional path to bundled FROST WASM artifacts. |

See the component READMEs for deployment-specific details.

## Security Model

Vaulkyrie is designed around least disclosure:

- threshold shares remain on user-controlled devices;
- DKG and signing transcripts are exchanged through the relay but should not become on-chain state;
- dapp requests pass through explicit wallet approval;
- replay and expiry checks are enforced by the on-chain core;
- post-quantum admin flows are modeled as authority transition paths rather than a replacement for routine signing;
- private policy evaluation should keep sensitive policy inputs off-chain.

Threat modeling and readiness notes live in [`docs/architecture/security-model.mdx`](./docs/architecture/security-model.mdx) and [`docs/reference/readiness.mdx`](./docs/reference/readiness.mdx).

## Development Workflow

Work in the smallest component that owns the behavior you are changing:

1. Update `core` for Solana program, Rust SDK, CLI, protocol, or FROST crate changes.
2. Update `apps/browser-wallet` for extension, injected provider, relay, or TypeScript SDK changes.
3. Update `apps/landing` for public website changes.
4. Update `docs` for Mintlify docs and reference pages.

Run the relevant build and test command before opening a pull request. For cross-component changes, verify every affected component.

## Submission Links

- Website: https://www.vaulkyrie.xyz/
- Hosted docs: https://vaulkyrie.mintlify.app/
- GitHub organization: https://github.com/Vaulkyrie
- X: https://x.com/vaulkyrie_hq

## Status

Vaulkyrie is hackathon-stage research and development software. The next hardening steps are audit preparation, devnet QA, relay deployment hardening, package publishing, extension packaging, and end-to-end ceremony testing across multiple browsers/devices.
