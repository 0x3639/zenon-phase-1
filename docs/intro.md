---
id: intro
title: "Zenon Phase 1: Master Executive Overview (ZNN-SPEC-PHASE1-v1)"
sidebar_label: Executive Overview
sidebar_position: 1
---

# Zenon Phase 1 (`ZNN-SPEC-PHASE1-v1`)

> **For Humans & AI Coding Agents:** Every chapter in this master portal opens with a **60-second TL;DR**, followed by **byte-exact wire layouts, formal state-machine invariants, hardware/bandwidth proofs, and source-grounded implementation maps** against [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1), [`0x3639/zenon-rs`](https://github.com/0x3639/zenon-rs), [`Zeno-L2`](https://github.com/Zeno-L2), and [`syrius`](https://syrius.zenon.foo/).
>
> **Single-File LLM Ingestion:** Point any AI coding agent or hostile auditor at [`/llms-full.txt`](pathname:///llms-full.txt) (complete 24-chapter concatenated corpus) or [`/llms.txt`](pathname:///llms.txt) (structured index + raw `.md` endpoints).

---

## 60-Second Plain-English TL;DR

Alphanet (**Phase 0**, launched November 2021 on legacy [`zenon-network/go-zenon`](https://github.com/zenon-network/go-zenon)) proved Zenon's feeless dual-ledger account-chain model (`Block-Lattice`) and `QSR` Plasma / PoW anti-spam economics, while running on single-threaded `goleveldb` storage, legacy DevP2P `RLPx` networking, fixed static Plasma limits, and a temporary 10-second single-leader DPoS chain secured by quantum-vulnerable elliptic curves (`Ed25519` and `secp256k1`).

**Zenon Phase 1 (`ZNN-SPEC-PHASE1-v1`)** completes the 2020 Network of Momentum vision. **Implementation begins at `Phase 1.0` by upgrading mainnet from `go-zenon` to [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1)**—immediately unlocking a **`10x+` execution, sync, and `pebble/v2` storage speedup**, deploying **`DynamicPlasmaSpork`** and **`Libp2pSpork`** (hardened with Go 1.26 post-quantum `X25519MLKEM768` transport and a `25/100 Mbps` node shaper), and installing the `ConsensusSwitcher` seam (`uint64 SporkMask`). Atop that `go-zenon-v1` foundation, five collision-free Spork stages (`Phase 1A` → `1E`) deliver four unified architectural pillars—achieving **zero elliptic curves at terminal state**, **mandatory asynchronous liveness**, **Proof-First programmability**, **trust-minimized Bitcoin settlement**, and **unbounded peer-to-peer edge throughput**:

![Zenon Phase 1 Unified Four-Pillar Architecture](/img/phase1/00-zenon-phase1-four-pillars.svg)

1. **Pillar I — Post-Quantum Accounts, Identity & Dynamic Plasma (`AccountBlock v2` + Day-1 `PoKoS`):**
   Upgrades user accounts to an algorithm-agile NIST post-quantum stack (**`0x01` `ML-DSA-44`** via Go 1.26 stdlib `crypto/mldsa`, **`0x02` `FN-DSA-512`** integer NTT, and **`0x03` `SLH-DSA-SHAKE-128s`** pure Keccak) while keeping `types.Address` at **20 bytes** (`0x02` PQ class byte), caching public keys in `AccountStore[0x09]` (`-35%` to `-57%` witness bytes), pricing witnesses statlessly in Dynamic Plasma (`17` plasma/excess byte), rotating locked `Stake`/`Pillar`/`Sentinel` keys in place via **`AuthRegistryContract` (`Embedded #14`)**, and enabling **Day-1 `Ed25519-PoKoS` STARK seed rescue** so untouched `0x00` holders migrate from existing 24-word `BIP-39` mnemonics with **zero `Ed25519` public-key exposure**.
2. **Pillar II — Asynchronous Post-Quantum Meta-DAG Consensus (`Momentum-Mahi` PQ Edition):**
   Replaces 10-second single-leader slots (`LegacyDposV1`) with **Source-Native `Steelhead` (`Profile B`, `~350 ms` `3Δ` healthy commits)** seamlessly backed by **Source-Native `Mahi-Mahi` (`Profile C-AS`, `5Δ` asynchronous progress)** behind `ZDC-MM-ER-01`'s 3-horizon Engine-Neutral Adapter (`1.0 s` `Momentum v4` headers, `0` reorgs). Replaces `BLS12-381` signatures and threshold coins with **`FN-DSA-512` (`666 B`)** validator signatures, **`50 B` ordered parent bitmaps**, and a **Post-Quantum `HashRand` / Shamir `AVSS` Common Coin (`SHA3-256` + `ML-KEM-768`)**, keeping DAG control traffic at **`1.95–6.50 Mbps` (`N = 30..100`)** inside the **Sovereign Raspberry Pi 5 (`<= 25 Mbps`)** envelope.
3. **Pillar III — Proof-First State & `Zeno` Execution (`smt-v1` + Pure-Hash `WHIR`/`Plonky3` STARKs):**
   Commits a canonical `SHA3-256` Sparse Merkle Tree (`smt-v1`) `StateRoot` in every `Momentum` (`1.2 KB` stateless client proofs) and anchors off-chain `Zeno` domains (`d_wasm`, `d_zvm` EVM, `d_accounts`) in **`SettlementContract` (`Embedded #13`)**. Eliminates `Zeno` `R1`'s quantum-broken `BN254` Groth16/PLONK pairing wrapper by verifying **pure-hash `WHIR` / `Plonky3` FRI-STARK proofs (`SHA3-256` / `Keccak-f[1600]`, `<= 256 KiB` prunable `ProofWitness`, `~2 ms` pure Go, zero trusted setup)**—while compressing **1,000+ PQ account signatures (`2.42 MB`) into one `~90 KiB` batch proof (`27x` compression)**.
4. **Pillar IV — Trust-Minimized Bitcoin L2 (`d_btc`) & Unbounded Edge Channels (`Regime 4`):**
   Mints feeless `zBTC` via `SHA-256d` Bitcoin SPV proven inside `Zeno`'s `d_btc` PQ-STARK, settles retail exits in `1–10 s` over `SHA-256` `HTLC`s / Lightning, secures institutional vaults via `BitVM2` today upgrading to keyless **Bitcoin `BIP-360 P2MR` + `OP_CAT` STARK-in-Tapscript covenants**, and scales peer-to-peer account transfers to **unbounded edge TPS (`O(Active Channel Pairs)`)** via off-chain `FN-DSA-512` Commit Channels and `PTLC`/`HTLC` meshes (`0` L1/DA bytes per hop).

---

## Why Unifying Consensus, `Zeno` Proof-First, and Post-Quantum Was Essential

Designing consensus (`Momentum-Mahi`), programmable execution (`Zeno`), and post-quantum cryptography (`zenon-post-quantum`) in isolation previously produced **ten concrete cross-stack protocol collisions (`PQ-01` through `PQ-10`)**—three of which were existential security or hardware-budget failures:

| Cross-Stack Collision | Isolated Failure Mode | Unified `Zenon Phase 1` Architecture |
|---|---|---|
| **`PQ-01` DAG Vertex Bandwidth vs. Pi 5** | Putting `2,420 B` `ML-DSA-44` signatures on `1,000` DAG vertices/s (`N=100, 10 Hz`) consumes `20.5 Mbps` RX and overflows the Pi 5 `25 Mbps` TX cap before a single user tx is sent. | Use **`FN-DSA-512` (`666 B`)** (and epoch-bound `XMSS-SHAKE`) on Meta-DAG vertices + `50 B` parent bitmaps (`1.95–6.50 Mbps`), reserving `ML-DSA-44` as the wallet/hardware-signer default. |
| **`PQ-02` Asynchronous Coin Under Shor** | `BLS12-381` `ThresholdCoin` is broken by Shor's algorithm, while concatenated PQ multi-sigs allow adversaries to grind `binom(N, 2f+1)` subsets to bias leaders and kill async liveness. | Replace `BLS12-381` DKG with **PQ `HashRand` / Shamir `AVSS` (`SHA3-256` + `ML-KEM-768`)** locked at `Joint-Epoch Freeze (e-2)`—unique (`1-bit`), unbiasable, and 100% PQ-safe. |
| **`PQ-03` `Zeno` `BN254` Pairing Blindspot** | Wrapping `Zeno` STARKs in `BN254` Groth16/PLONK (solely to fit `16 KiB` `AccountBlock.Data`) lets a quantum attacker recover the `BN254` trapdoor and forge fake `SubmitBatch` proofs to drain L2 custody. | Ban elliptic pairings on Zenon L1; verify **pure-hash `WHIR` / `Plonky3` FRI-STARKs (`~65–120 KiB`, `~2 ms` pure Go, zero trusted setup)** via a prunable `<= 256 KiB` `ProofWitness` envelope. |
| **`PQ-05` `AuthRegistry` vs. Parallel Verify** | Same-Momentum `RotateKey` + `newKey` blocks race `ContractReceive` execution and break lock-free Stage-2 parallel `PreverifyAccountBlock`. | Enforce **`ConfirmationMomentumHeight + 1` (`1.0 s`)** key activation + enable **`RescueWithPoKoS` on Day 1 (Phase 1A)** so untouched `0x00` whales never expose `Ed25519` keys. |
| **`PQ-06` Spork, Version & Contract IDs** | `uint8` `SporkMask` overflows past 8 sporks; `AuthRegistry` collided with `SettlementContract` (`#13`); Narwhal `Momentum v3` collided with `StateRootSpork` (`Momentum v3`). | Widen `SporkMask` to **`uint64`**; assign `Settlement = #13`, `AuthRegistry = #14`; sequence `Momentum v3` (`smt-v1`) → `Momentum v4` (`1.0 s` PQ Meta-DAG). |

*(See [Unified 41-Item Audit Disposition Ledgers](/docs/roadmap/audit-disposition-ledgers) for all 31 Frontier `MM4-HR-001` IDs, `HR-01–12`, and `PQ-01–10`.)*

---

## Master Phase 0 → Phase 1 Comparison Matrix

| Architectural Dimension | Phase 0 Alphanet (`zenon-network/go-zenon`) | Zenon Phase 1 (`0x3639/go-zenon-v1` · `ZNN-SPEC-PHASE1-v1`) |
|---|---|---|
| **Node Engine (`Phase 1.0` Start)** | Legacy Go + `goleveldb`, coarse locks, static Plasma, `RLPx` | **`go-zenon-v1` (`Go 1.26`):** **`10x+` speed** (`pebble/v2`, 4-stage parallel sync) + **`DynamicPlasmaSpork`** + **`Libp2pSpork`** |
| **Consensus Engine** | Single-leader 10s DPoS slots (`30` block reorgs) | **Source-Native `Steelhead` (`3Δ` `~350 ms`) + `Mahi-Mahi` (`5Δ` async)** (`1.0 s` `Momentum v4`, `0` reorgs) |
| **Asynchronous Liveness** | None (halts/splits on `> 30` slot partition) | **Mandatory (`P = 1` termination)** via PQ `HashRand`/`AVSS` Common Coin |
| **User Account Crypto** | Classical `Ed25519` (`0` quantum bits — Shor) | **`0x01` `ML-DSA-44`**, **`0x02` `FN-DSA-512`**, **`0x03` `SLH-DSA-SHAKE-128s`** + Day-1 `Ed25519-PoKoS` |
| **Validator & P2P Crypto** | `Ed25519` + `Noise_XX_25519` / `secp256k1` `RLPx` | **`FN-DSA-512` / `XMSS-SHAKE`** + `go-libp2p` **`X25519MLKEM768`** (`RLPx` retired) |
| **State & Programmability** | Full-replay only; 12 fixed Go contracts | **Proof-First:** `smt-v1` `StateRoot` (`1.2 KB` proofs) + **`Zeno` `ZK_VALIDITY` Domains** (`WHIR`/`Plonky3` pure-hash STARKs) |
| **Sovereign Validator Floor** | Desktop VPS | **Raspberry Pi 5 (`4c, 8GB, 100/25 Mbps, 150 TB/yr`)** preserved (`1.95–6.50 Mbps` PQ DAG control wire) |
| **Bitcoin Interoperability** | Centralized/TSS multisig (`secp256k1`) | **`d_btc` `SHA-256d` SPV PQ-STARK** + `HTLC`/Lightning + `BitVM2` → **`BIP-360 P2MR` + `OP_CAT` STARK Covenants** |
| **Throughput Architecture** | `~20 TPS` (`4.2M` plasma / `10s`) | **5 Concentric Regimes:** Sovereign L1 → `10.4M` Rollup DA → `400M+` Sentinel `2D AVID` → **Unbounded P2P Edge Channels** |

---

## Portal Navigation Map (`24` Chapters)

| Part | Chapters | Core Focus |
|---|---|---|
| **01 · Research, Threat & Scaling** | [Whitepaper Forensics](/docs/research/whitepaper-vs-mainnet) · [Frontier & Zeno](/docs/research/community-and-commons-synthesis) · [Quantum Threat & L1 Survey](/docs/research/quantum-threat-and-industry-survey) · [PQ Sigs & Pure-Hash STARKs](/docs/research/pq-signatures-and-pure-hash-starks) · [DAG-BFT Evaluation](/docs/research/dag-bft-comparison) · [5 Scaling Regimes](/docs/research/throughput-and-scaling-math) | First-principles threat models, protocol selection, and hardware capacity equations. |
| **02 · Post-Quantum Accounts & Plasma** | [`0x02` Addresses & `AuthRegistry` (`#14`)](/docs/post-quantum/addresses-and-key-derivation) · [`AccountBlock v2` & PK Caching](/docs/post-quantum/account-blocks-and-pk-caching) · [Dynamic Plasma & `uint64` SporkMask](/docs/post-quantum/dynamic-plasma-and-dos) · [Day-1 `Ed25519-PoKoS` Rescue](/docs/post-quantum/ed25519-pokos-seed-rescue) | User wallets, 20B ABI preservation, witness pricing, and zero-exposure quantum migration. |
| **03 · Asynchronous PQ Meta-DAG** | [System Model & PQ Consensus Crypto](/docs/consensus/system-model-and-pq-crypto) · [Sentinel `D1` & `2D AVID`](/docs/consensus/sentinel-workers-and-routing) · [`Steelhead` + `Mahi-Mahi` Meta-DAG](/docs/consensus/uncertified-meta-dag) · [3-Horizon Adapter & `1s` `Momentum v4`](/docs/consensus/virtual-momentum-projection) | Normative consensus, dissemination, shaper, and projection specification. |
| **04 · Proof-First `Zeno`, BTC & Edge** | [Proof-First Architecture & Pure-Hash STARKs](/docs/proof-first-and-btc/proof-first-architecture) · [`Zeno` Domains (`d_wasm`, `d_zvm`)](/docs/proof-first-and-btc/zeno-domains-wasm-and-zvm) · [Trust-Minimized Bitcoin L2 (`d_btc`)](/docs/proof-first-and-btc/trust-minimized-btc-bridge) · [Unbounded Edge Channels](/docs/proof-first-and-btc/unbounded-edge-channels) | Stateless verification, `Zeno` rollups, `zBTC` visual guide + covenants, and P2P edge mesh. |
| **05 · Master Roadmap, Blueprint & Audit** | [5-Stage Master Roadmap](/docs/roadmap/master-five-stage-roadmap) · [`go-zenon-v1` Go 1.26 Blueprint](/docs/roadmap/go-zenon-v1-master-blueprint) · [Formal Verification (`G1–G10`)](/docs/roadmap/formal-verification-and-fuzzing) · [41-Item Audit Ledgers](/docs/roadmap/audit-disposition-ledgers) · [LLM Review & Bibliography](/docs/roadmap/llm-hostile-review-and-references) | Collision-free Spork rollout, production Go/Rust code map, Bend/Lean proofs, and audit ledgers. |
