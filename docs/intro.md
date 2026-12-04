---
id: intro
title: "Zenon Phase 1: Master Executive Overview (ZNN-SPEC-PHASE1-v2)"
sidebar_label: Executive Overview (v2)
sidebar_position: 1
---

# Zenon Phase 1 (`ZNN-SPEC-PHASE1-v2`)

> **For Humans & AI Coding Agents:** Every chapter opens with a **60-second TL;DR**, followed by **byte-exact wire layouts, formal state-machine invariants, hardware/storage bounds, and qualification gates (`G1–G10` + `ZP-Q11–Q22`)** mapped against [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1), [`0x3639/zenon-rs`](https://github.com/0x3639/zenon-rs), [`Zeno-L2`](https://github.com/Zeno-L2), and [`syrius`](https://syrius.zenon.foo/).
>
> **Iterative Hostile Review Tracking (`v4 → v5 → Phase 1 v1 → Phase 1 v2`):** See **[Master Iteration History & Changelog](/docs/reviews/iteration-changelog)** and **[Round-2 `ZDC-ZP1-HR-001` 37/37 Maintainer Response](/docs/reviews/round-2-zp1-hr-001-maintainer-response)**.
>
> **Single-File LLM Ingestion:** [`/llms-full.txt`](pathname:///llms-full.txt) (complete normative corpus) · [`/llms.txt`](pathname:///llms.txt) (structured index + raw `.md` endpoints).

---

## 60-Second Plain-English TL;DR

Alphanet (**Phase 0**, launched November 2021 on legacy [`zenon-network/go-zenon`](https://github.com/zenon-network/go-zenon)) proved Zenon's feeless dual-ledger account-chain model (`Block-Lattice`) and `QSR` Plasma / PoW anti-spam economics, while running on single-threaded `goleveldb` storage, legacy DevP2P `RLPx` networking, static Plasma limits, and a temporary 10-second single-leader DPoS chain secured by quantum-vulnerable elliptic curves (`Ed25519` and `secp256k1`).

**Zenon Phase 1 (`ZNN-SPEC-PHASE1-v2`)** completes the 2020 Network of Momentum vision. **Implementation begins independently at `Phase 1.0` by upgrading mainnet from `go-zenon` to [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1)**—unlocking multi-core **`pebble/v2` storage & 4-stage parallel sync** (independently benchmarked under `ZP-Q22`), deploying **`DynamicPlasmaSpork`** and **`Libp2pSpork`** (hardened with Go `crypto/mlkem` `X25519MLKEM768` transport and a `25/100 Mbps` node shaper), and installing the `ConsensusSwitcher` seam (`uint64 SporkMask`) without waiting on later experimental tracks.

Atop that qualified `go-zenon-v1` foundation, five isolated Spork stages (`Phase 1A` → `1E`) deliver four unified architectural pillars:

![Zenon Phase 1 Unified Four-Pillar Architecture](/img/phase1/00-zenon-phase1-four-pillars.svg)

1. **Pillar I — Post-Quantum Accounts, Identity & Two-Lane Feeless Plasma (`AccountBlock v2` + Day-1 `PoKoS`):**
   Upgrades user accounts to an algorithm-agile NIST post-quantum stack (**`0x01` `ML-DSA-44`** via **Go 1.27+** stdlib `crypto/mldsa` `[E1]`, **`0x02` `FN-DSA-512`** pinned integer NTT, and **`0x03` `SLH-DSA-SHAKE-128s`** pure Keccak) while keeping `types.Address` at **20 bytes** (`0x02` PQ class byte), caching public keys in `AccountStore[0x09]` (with `32B` RAM hash index + anti-dust reserve), pricing witnesses in a two-lane feeless `DynamicPlasma` model (`17` plasma/excess byte + dedicated `256 KiB/s` proof lane), rotating locked `Stake`/`Pillar`/`Sentinel` keys in place via **`AuthRegistryContract` (`Embedded #14`)** under strict **`InclusionMomentumHeight` (`H+1`)** rules, and enabling **Day-1 `Ed25519-PoKoS`** so untouched `0x00` holders (`Height = 0`) migrate from existing 24-word `BIP-39` mnemonics with **zero `Ed25519` public-key exposure**.
2. **Pillar II — Asynchronous Post-Quantum Meta-DAG Consensus (`Momentum-Mahi` PQ Edition):**
   Replaces 10-second single-leader slots (`LegacyDposV1`) with **Source-Native `Steelhead` (`Profile B`, `3Δ` healthy commits)** backed by **Source-Native `Mahi-Mahi` (`Profile C-AS`, `5Δ` asynchronous progress)** over a **direct 1-hop validator mesh (`3.83–7.65 Mbps` framed TX)** behind `ZDC-MM-ER-01`'s 3-horizon adapter (`1.0 s` `Momentum v4` headers + `/znn/dag/qc/v2` certified `MomentumPQQC`). Uses **`M_shares = 4,096 = 3 * 1,365 + 1`** quantized shares (`Q_vote = 2,731`, `T_coin = 1,366`), **`FN-DSA-512` (`666 B`)** validator signatures, **`50 B` ordered parent bitmaps**, and **Continuous In-Band Pipelined `HashRand` + RLC Module-SIS `AVSS` over `GF(2^256)`** (`32 MiB`/dealer batch, coin-free `RBC` replenishment, `~2.5 KiB` average reveal), plus epoch-compacted QCs and `30`-day rolling Sovereign Pi 5 retention (`<= 450 GB` on `1 TB` NVMe).
3. **Pillar III — Proof-First State & `Zeno` Execution (`smt-v1` + Pure-Hash `WHIR`/`Plonky3` STARKs):**
   Commits a canonical `SHA3-256` Sparse Merkle Tree (`smt-v1`) `StateRoot` in every `Momentum` (`1.2 KB` proofs) and anchors off-chain `Zeno` domains (`d_wasm`, `d_zvm` EVM, `d_accounts`, `d_channels`) in **`SettlementContract` (`Embedded #13`)**. Eliminates `BN254` pairing wrappers on L1 by verifying **pure-`SHA3-256` `WHIR` / `Plonky3` FRI-STARK proofs (`<= 128 KiB` per proof in a dedicated `256 KiB/s` prunable `ProofWitness` lane)**—supporting both `L1_NATIVE` ordered inputs and `DA_BATCHED` off-chain-sequenced rollups.
4. **Pillar IV — Trust-Minimized Bitcoin (`d_btc`) & Adjudicated Edge Channels (`Regime 4`):**
   Mints feeless `zBTC` via `SHA-256d` Bitcoin SPV proven inside `d_btc` PQ-STARKs, settles atomic multi-hop swaps over `SHA-256` **`HTLC`s** / Lightning, explicitly scopes `FROST` and `BitVM2` (`BN254` + Taproot `[E3, E4]`) as **pre-CRQC transitional vaults** (with future zero-operator covenants contingent on Bitcoin `BIP-360 P2MR` + `OP_CAT`), and specifies the complete **`d_channels` Adjudication State Machine** (`Open`, `CoopClose`, `StartUnilateralClose`, `ChallengeHigherNonce`, `ResolveHTLC` under explicit bounded-partition assumption `Delta_party < T_dispute / 2`).

---

## Master Phase 0 → Phase 1 (`v2`) Comparison Matrix

| Architectural Dimension | Phase 0 Alphanet (`zenon-network/go-zenon`) | Zenon Phase 1 (`0x3639/go-zenon-v1` · `ZNN-SPEC-PHASE1-v2`) |
|---|---|---|
| **Node Engine (`Phase 1.0` Start)** | Legacy Go + `goleveldb`, coarse locks, static Plasma, `RLPx` | **`go-zenon-v1` (`Go 1.27+`):** `pebble/v2`, 4-stage parallel sync + **`DynamicPlasmaSpork`** + **`Libp2pSpork` (`X25519MLKEM768`)** *(independently qualified)* |
| **Consensus & Quorums (`1B`)** | Single-leader 10s DPoS (`30` block reorgs) | **`Steelhead` (`3Δ`) + `Mahi-Mahi` (`5Δ` async)** (`M = 4,096` shares, `Q = 2,731`, `T = 1,366`, `1.0 s` `Momentum v4` + `/znn/dag/qc/v2` `F2` QC) |
| **Asynchronous Coin (`1B`)** | Predictable height-seeded PRNG | **Continuous Pipelined `HashRand` + RLC Module-SIS `AVSS` (`GF(2^256)`)** (`B_batch = 256`, coin-free `RBC` replenishment, `~2.5 KiB` reveal) |
| **User Account Crypto (`1A, 1E`)** | Classical `Ed25519` (`0` quantum bits — Shor) | **`0x01` `ML-DSA-44`** (Go 1.27), **`0x02` `FN-DSA-512`**, **`0x03` `SLH-DSA-128s`** + `H_inc + 1` `AuthRegistry (#14)` + Day-1 `PoKoS` (`0x00` & `0x81` sunset in `1E`) |
| **State & Programmability (`1A, 1C`)** | Full-replay only; 12 fixed Go contracts | **Proof-First:** `smt-v1` `StateRoot` + **`Zeno` `ZK_VALIDITY` Domains** (`<= 128 KiB` pure-`SHA3-256` `WHIR` STARKs in `256 KiB/s` lane) |
| **Sovereign Validator Floor** | Unbounded history growth | **Raspberry Pi 5 (`4c, 8GB, 1 TB NVMe, 100/25 Mbps`)**: `3.8–7.7 Mbps` 1-hop mesh TX, epoch-compacted QCs (`16 MB/yr`), `30d` rolling retention (`<= 450 GB`) |
| **Bitcoin & Edge (`1D`)** | Centralized/TSS `secp256k1` multisig | **`d_btc` SPV STARK** + `SHA-256` `HTLC`s + transitional `BitVM2` (contingent `BIP-360`/`OP_CAT` research) + adjudicated **`d_channels`** P2P edge mesh |

---

## Portal Navigation Map (`28` Chapters Across 6 Sections)

| Section | Chapters | Focus |
|---|---|---|
| **01 · Research, Threat & Scaling** | [Whitepaper Forensics](/docs/research/whitepaper-vs-mainnet) · [Frontier & Zeno](/docs/research/community-and-commons-synthesis) · [Quantum Threat & L1 Survey](/docs/research/quantum-threat-and-industry-survey) · [PQ Sigs & Pure-Hash STARKs](/docs/research/pq-signatures-and-pure-hash-starks) · [DAG-BFT Evaluation](/docs/research/dag-bft-comparison) · [5 Scaling Regimes](/docs/research/throughput-and-scaling-math) | Per-primitive security bit models, protocol selection, and hardware/admission bounds. |
| **02 · Post-Quantum Accounts & Plasma** | [`0x02` Addresses & `AuthRegistry (#14)`](/docs/post-quantum/addresses-and-key-derivation) · [`AccountBlock v2`, `Equi-X` & PK Caching](/docs/post-quantum/account-blocks-and-pk-caching) · [Two-Lane Feeless Plasma](/docs/post-quantum/dynamic-plasma-and-dos) · [Day-1 `Ed25519-PoKoS` & Sunset](/docs/post-quantum/ed25519-pokos-seed-rescue) | `InclusionMomentumHeight` (`H+1`), `"zenon-auth-pop:v1"`, `[E5]` `Equi-X`, and `PoKoS` eligibility. |
| **03 · Asynchronous PQ Meta-DAG** | [System Model, `M=4,096` & Pipelined `AVSS`](/docs/consensus/system-model-and-pq-crypto) · [Sentinel `D1`, `2D AVID` & Memory Bounds](/docs/consensus/sentinel-workers-and-routing) · [`Steelhead` + `Mahi-Mahi` 1-Hop Mesh](/docs/consensus/uncertified-meta-dag) · [3-Horizon Adapter & `F2` `MomentumPQQC`](/docs/consensus/virtual-momentum-projection) | Renewable PQ coin, `1-hop` mesh, targeted `MAP_REPLY`, and `MomentumPQQC` signing/compaction. |
| **04 · Proof-First `Zeno`, BTC & Edge** | [Proof-First & Pure-`SHA3` `WHIR` STARKs](/docs/proof-first-and-btc/proof-first-architecture) · [`Zeno` Domains (`L1_NATIVE` & `DA_BATCHED`)](/docs/proof-first-and-btc/zeno-domains-wasm-and-zvm) · [Bitcoin L2 (`d_btc`) & `99B` Checkpoints](/docs/proof-first-and-btc/trust-minimized-btc-bridge) · [`d_channels` Adjudication & Edge Mesh](/docs/proof-first-and-btc/unbounded-edge-channels) | Pinned `WHIR` grammar, transitional vs future BTC lanes, and complete channel state machine. |
| **05 · Master Roadmap & Blueprint** | [Phase 1 Master Roadmap (`1.0 → 1E`)](/docs/roadmap/master-five-stage-roadmap) · [`go-zenon-v1` Go 1.27+ Blueprint](/docs/roadmap/go-zenon-v1-master-blueprint) · [Proofs & Gates (`G1–G10` + `ZP-Q11–Q22`)](/docs/roadmap/formal-verification-and-fuzzing) · [LLM Review & Bibliography](/docs/roadmap/llm-hostile-review-and-references) | Stage-isolated activation matrix, Go 1.27+ / Rust build pins, and reproducible verification harness. |
| **06 · Iterative Hostile Reviews** | [Master Iteration Changelog (`v4 → v2`)](/docs/reviews/iteration-changelog) · [Round 1: `MM4-HR-001` & `PQ-01–10`](/docs/reviews/round-1-mm4-hr-001) · [Round 2: `ZDC-ZP1-HR-001` (`37/37` Response)](/docs/reviews/round-2-zp1-hr-001-maintainer-response) · [Verbatim `ZDC-ZP1-HR-001` Report](/docs/reviews/archive-zdc-zp1-hr-001-verbatim) | Complete audit trail across every spec iteration with multi-state closure vectors. |
