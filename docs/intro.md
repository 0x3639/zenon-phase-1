---
id: intro
title: "Zenon Phase 1: Master Executive Overview (ZNN-SPEC-PHASE1-v3)"
sidebar_label: Executive Overview (v3)
sidebar_position: 1
---

# Zenon Phase 1 (`ZNN-SPEC-PHASE1-v3`)

> **For Humans & AI Coding Agents:** Every chapter opens with a **60-second TL;DR**, followed by **byte-exact wire layouts, formal state-machine invariants, hardware/storage bounds, and qualification gates (`G1–G10` + `ZP-Q11–Q26`)** mapped against [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1), [`0x3639/zenon-rs`](https://github.com/0x3639/zenon-rs), [`Zeno-L2`](https://github.com/Zeno-L2), and [`syrius`](https://syrius.zenon.foo/).
>
> **Iterative Hostile Review Tracking (`104` Findings Across Rounds 1–3, `v0 → v3`):** See **[Master Iteration History & Changelog](/docs/reviews/iteration-changelog)**, **[Round-2 `ZDC-ZP1-HR-001` (`37/37`)](/docs/reviews/round-2-zp1-hr-001-maintainer-response)**, and **[Round-3 `ZDC-QS-DEEZ-HR-001` (`26/26` + Source Verification)](/docs/reviews/round-3-deez-pq-hr-001-maintainer-response)**.
>
> **Single-File LLM Ingestion:** [`/llms-full.txt`](pathname:///llms-full.txt) (complete normative `v3` corpus) · [`/llms.txt`](pathname:///llms.txt) (structured index + raw `.md` endpoints) · **[`go-zenon-v1` PQ Validator Implementation Spec (`ZNN-IMP-PQ-V1` · Review Draft)](/docs/post-quantum/go-zenon-v1-pq-implementation-spec)**.

---

## 60-Second Plain-English TL;DR

Alphanet (**Phase 0**, launched November 2021 on legacy [`zenon-network/go-zenon`](https://github.com/zenon-network/go-zenon)) proved Zenon's feeless dual-ledger account-chain model (`Block-Lattice`) and `QSR` Plasma / PoW anti-spam economics, while running on single-threaded `goleveldb` storage, legacy DevP2P `RLPx` networking, static Plasma limits, and a temporary 10-second single-leader DPoS chain secured by quantum-vulnerable elliptic curves (`Ed25519` and `secp256k1`).

**Zenon Phase 1 (`ZNN-SPEC-PHASE1-v3`)** completes the 2020 Network of Momentum vision. **Implementation begins independently at `Phase 1.0` by upgrading mainnet from `go-zenon` to [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1)**—unlocking multi-core **`pebble/v2` storage & 4-stage parallel sync** (independently benchmarked under `ZP-Q22`), activating **`DynamicPlasmaSpork`** and **`Libp2pSpork`**, and preparing `v1.1` (`Go 1.27+` `X25519MLKEM768` transport, `uint64 SporkMask`, `25/100 Mbps` node shaper, and `>= 85%` active-stake spork readiness signaling).

Atop that qualified `go-zenon-v1` foundation, five additive Spork stages (`Phase 1A` → `1E`) deliver four unified architectural pillars:

![Zenon Phase 1 Unified Four-Pillar Architecture](/img/phase1/00-zenon-phase1-four-pillars.svg)

1. **Pillar I — Post-Quantum Accounts, Identity & Two-Lane Feeless Plasma (`AccountBlock v2` + `pubKey_A`-Bound `PoKoS`):**
   Upgrades user accounts to an algorithm-agile NIST post-quantum stack (**`0x01` `ML-DSA-44`** via **`Go 1.27+`** stdlib `crypto/mldsa` `[E1]`, **`0x02` `FN-DSA-512`** pinned `draft-FIPS-206` integer NTT, and **`0x03` `SLH-DSA-SHAKE-128s`** pure Keccak) while keeping `types.Address` at **20 bytes** (`0x02` PQ class byte -> `z1q{2,f,g,t}...` Bech32, plus optional `PrecommitKey` for `256-bit` cold-vault pre-binding), caching public keys in `AccountStore[0x09]` (`35.2%–57.4%` witness savings), pricing witnesses in a Two-Lane feeless `DynamicPlasma` model (`8.4M` BasePlasma + `256 KiB/s` `ProofWitness`), rotating locked `Stake`/`Pillar`/`Sentinel` keys in place via **`AuthRegistryContract` (`Embedded #14`)** under strict **`InclusionMomentumHeight` (`H_inc + 1`)** & `179-byte` `GenesisHash`-bound PoP rules, and enabling **Day-1 `Ed25519-PoKoS`** (binding full `32B` `pubKey_A` for `Height >= 1` accounts at `~2^126` Grover, and rescuing any `RFC 8032` `32-byte` seed across 12/24-word `BIP-39`, `KeyFile`, or imported keys).
2. **Pillar II — Asynchronous Post-Quantum Meta-DAG Consensus (`Momentum-Mahi` PQ Edition):**
   Replaces 10-second single-leader slots (`LegacyDposV1`) with **Source-Native `Mahi-Mahi` (`Profile C-AS` shipping default; `Steelhead` `Profile B` gated on `ZP-Q11`)** over a **direct `1-hop` validator mesh (`3.83 Mbps` base / `6.19 Mbps` w/ coin at `5 Hz`)** behind `ZDC-MM-ER-01`'s 3-horizon adapter (`1.0 s` `Momentum v4` headers + `qc_wal` `/znn/dag/qc/v2` `MomentumPQQC`). Uses **`M_shares = 4,096 = 3 * 1,365 + 1`** quantized shares (`Q_vote = 2,731`, `T_coin = 1,366`), **`FN-DSA-512` (`666 B`)** validator signatures, **Pipelined `GF(2^256)` `HashRand` + `1,280 B` `RLC` Module-SIS `AVSS`** (`32 MiB`/dealer batch, coin-free `RBC` replenishment), pre-CRQC **`SunsetAnchorCheckpoint`** genesis protection (`B11`), and `30`-day rolling Sovereign Pi 5 retention (`<= 450 GB` on `1 TB` NVMe).
3. **Pillar III — Proof-First State & `Zeno` Execution (`smt-v1` + Pure-`SHA3` `WHIR-SHA3-v1` STARKs):**
   Commits a canonical `SHA3-256` Sparse Merkle Tree (`smt-v1`) `StateRoot` in every `Momentum` (`1.2 KB` proofs backed by `EpochTerminalQC` light-client chains) and anchors off-chain `Zeno` domains (`d_wasm`, `d_zvm` EVM, `d_accounts`) in **`SettlementContract` (`Embedded #13`)**. Eliminates both `BN254` pairings and `Poseidon2` algebraic hashes on L1 by verifying **pure-`SHA3-256` `WHIR-SHA3-v1` STARK proofs (`<= 128 KiB` per proof inside a zero-alloc `256 KiB` arena)** across `L1_NATIVE` and `DA_BATCHED` domains.
4. **Pillar IV — Trust-Minimized Bitcoin (`d_btc`) & Adjudicated Edge Channels (`ChannelContract #15`):**
   Mints feeless `zBTC` via `SHA-256d` Bitcoin SPV proven inside `d_btc` PQ-STARKs, settles atomic multi-hop swaps over `256-bit`-entropy `SHA-256` **`HTLC`s** / Lightning, classifies `FROST` and `BitVM2` (`BN254` + Taproot `[E3]`) as **pre-CRQC transitional vaults** (with keyless covenants contingent on Bitcoin `BIP-360 P2MR` + `OP_CAT` `[E4]`), and specifies **`ChannelContract` (`Embedded #15`)** (`1,538 B` constant `fixed64` wire vector under `Delta_party < T_dispute / 2`).

---

## Master Phase 0 → Phase 1 (`v3`) Comparison Matrix

| Architectural Dimension | Phase 0 Alphanet (`zenon-network/go-zenon`) | Zenon Phase 1 (`0x3639/go-zenon-v1` · `ZNN-SPEC-PHASE1-v3`) |
|---|---|---|
| **Node Engine (`Phase 1.0` Start)** | Legacy Go + `goleveldb`, coarse locks, static Plasma, `RLPx` | **`go-zenon-v1` (`Go 1.27+`):** `pebble/v2`, 4-stage parallel sync + **`DynamicPlasmaSpork`** + **`Libp2pSpork` (`X25519MLKEM768`)** *(gate `ZP-Q22`)* |
| **Consensus & Quorums (`1B`)** | Single-leader 10s DPoS (`30` block reorgs) | **`Mahi-Mahi` (`C-AS` default) + `Steelhead` (`ZP-Q11`)** (`M = 4,096` shares, `Q = 2,731`, `T = 1,366`, `1.0 s` `Momentum v4` + `qc_wal` `MomentumPQQC`) |
| **Asynchronous Coin (`1B`)** | Predictable height-seeded PRNG | **Pipelined `GF(2^256)` `HashRand` + `1,280 B` `RLC` Module-SIS `AVSS`** (`B_batch = 256`, `32 MiB` streamed, coin-free `RBC`) |
| **User Crypto & Sunset (`1A, 1E`)** | Classical `Ed25519` & `secp256k1` (`0` PQ bits) | **`0x01` `ML-DSA-44`**, **`0x02` `FN-DSA-512`**, **`0x03` `SLH-DSA-128s`** (`0x02` `z1q{2,f,g,t}`) + `H_inc` Sunset (`0x00`, `0x81`, `Bridge`, `Swap`, `PTLC`) + `pubKey_A`-bound `PoKoS` |
| **State & Bootstrap (`1A, 1C, 1E`)** | Full-replay classical history | **`smt-v1` `StateRoot`** + **`SunsetAnchorCheckpoint`** (`SHA-256d` BTC seal) + **`Zeno` `WHIR-SHA3-v1`** (`<= 128 KiB`, `0` `Poseidon2`/`BN254`) |
| **Sovereign Validator Floor** | Unbounded history growth | **Raspberry Pi 5 (`4c, 8GB, 1 TB NVMe, 100/25 Mbps`)**: `6.19 Mbps` `5 Hz` mesh TX, `16.4 MB/yr` `EpochTerminalQC`s, `<= 450 GB` rolling NVMe |
| **Bitcoin & Edge (`1D`)** | Centralized/TSS `secp256k1` multisig | **`d_btc` SPV STARK** + `99B` BTC checkpoints + `SHA-256` `HTLC`s + transitional `BitVM2` + **`ChannelContract (#15)`** (`1,538 B` wire) |
