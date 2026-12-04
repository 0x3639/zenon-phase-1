---
id: whitepaper-vs-mainnet
title: 2020 Whitepaper vs. Alphanet Phase 0 Forensics
sidebar_label: Whitepaper vs. Alphanet
sidebar_position: 1
---

# 2020 Whitepaper Vision vs. Live Alphanet Phase 0 Reality

> **60-Second TL;DR:** Direct source inspection of [`zenon-network/go-zenon`](https://github.com/zenon-network/go-zenon), [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1), and [`0x3639/zenon-rs`](https://github.com/0x3639/zenon-rs) confirms that **Alphanet ("Phase 0") built the transactional Block-Lattice half cleanly and faithfully**—including SegWit-style witness separation and per-account state isolation—while substituting a temporary **10-second single-leader DPoS chain (`LegacyDposV1`)** secured by classical `Ed25519` for the whitepaper's asynchronous Meta-DAG. **Zenon Phase 1** upgrades consensus, programmability, and cryptography behind existing clean seams without breaking account-chains or contract ABIs.

---

## 1. What the 2020 Whitepaper Designed

The March 2020 whitepaper (*Network of Momentum — Leaderless BFT Dual Ledger Architecture* `[R1]`) diagnosed the root bottleneck of monolithic blockchains (§III-A): packing independent user transactions into a single sequentially executed VM forces unrelated accounts to contend for global state locks and blockspace.

To eliminate that bottleneck, the whitepaper specified four foundational mechanisms:

1. **Dual-Ledger Architecture (§III-A.4, §V-A):**
   * **Block-Lattice (Transactional Ledger):** Every user account maintains its own independent chain of `Send` and `Receive` blocks (extending the Nano block-lattice model `[R25]`). Non-conflicting account-chains grow asynchronously.
   * **Meta-DAG (Consensus Ledger):** Pillar consensus nodes maintain a leaderless Directed Acyclic Graph organized into virtual epochs that orders and finalizes account-chain updates.
2. **Stake-Weighted Virtual Voting (§I, §IV-A Def. 4, §V-C):**
   * Drawing on Moser & Melliar-Smith (1999), Hashgraph, PARSEC, Blockmania, and Aleph `[R1]`, Pillars deduce supermajority (`zeta = floor(2*N / 3) + 1`) agreement locally from causal DAG relationships without exchanging separate per-vertex vote storms.
3. **Unconditional Asynchronous Network Model + Coin Round (§IV-B, §V-C, §VII-D):**
   * Section IV-B explicitly specifies: *"the system is considered asynchronous i.e. there are no bounds on messages delivery."*
   * Algorithm 2 (lines 34–44) introduces a **shared random coin round** after `4–5` undecided rounds so that even an adversary controlling internet routing delays cannot prevent termination (`P = 1` as waves progress).
4. **Three-Tier Node Separation (§IV-A Def. 3):**
   * **Pillars:** Stake-weighted consensus validators constructing the Meta-DAG and anchoring state commitments.
   * **Sentinels:** Public-IP trustless ingress/dissemination nodes filtering spam, relaying erasure-coded data availability stripes, and serving ledger proofs without holding consensus voting power.
   * **Sentries / Light Clients:** Lightweight wallet-embedded verifiers checking individual account-chains and `1.2 KB` `smt-v1` state proofs with minimal hardware.

---

## 2. What Alphanet Phase 0 Shipped (`go-zenon`) vs. Why `go-zenon-v1` Starts Phase 1

Alphanet (**Phase 0**, launched November 2021) runs on legacy [`zenon-network/go-zenon`](https://github.com/zenon-network/go-zenon) (`goleveldb`, single-threaded sync, legacy DevP2P `RLPx`, static Plasma limits, and `10s` single-leader `LegacyDposV1`). Therefore, **the very start of Zenon Phase 1 (`Phase 1.0`) is upgrading mainnet nodes from `go-zenon` to [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1)**—replacing `goleveldb` with multi-core `pebble/v2` and a 4-stage parallel sync pipeline (independently benchmarked under `ZP-Q22`) while activating **`DynamicPlasmaSpork`** and **`Libp2pSpork`**.

### 2.1 Structural Strengths Ready Today in `0x3639/go-zenon-v1` (`Phase 1.0` Launchpad)

1. **True Per-Address Block-Lattice Isolation:**
   * `internal/nom/account_block.go` defines five block types: `GenesisReceive (1)`, `UserSend (2)`, `UserReceive (3)`, `ContractSend (4)`, and `ContractReceive (5)`.
   * `internal/chain/account_pool.go` isolates uncommitted state per `types.Address`.
   * In `internal/vm/supervisor`, user blocks (`UserSend`, `UserReceive`) execute with **zero access to mutable global contract state**—mutating *only* their own `AccountStore` (formally proven by `debit_changes_one_balance` and `credit_changes_one_balance` in `test/bend/ledger`).
2. **Built-In SegWit-Style Witness Separation (`306-Byte` Hash Preimage):**
   * `AccountBlock.ComputeHash()` (`internal/nom/account_block.go:124-166`) and `Momentum.ComputeHash()` (`internal/nom/momentum.go:132`) **already exclude `PublicKey` and `Signature`**, allowing Zenon Phase 1 to introduce multi-kilobyte post-quantum signatures and prunable STARK validity witnesses with **zero hash-chain breaks**.
3. **Zero-Re-Execution Momentum Commit & FIFO Contract Mailboxes:**
   * `MomentumVM` iterates `Momentum.Content` (`60-byte` `AccountHeader`s: `Address[20] || Height[8] || Hash[32]`) and merges pre-computed `Patch`es into `MomentumStore`, while embedded contracts process deterministic FIFO `Mailbox` queues (`internal/chain/mailbox.go`).
4. **Modern Multi-Core Go Engine Seams (`Go 1.26` Base → `Go 1.27+` for `crypto/mldsa` `[E1]`):**
   * `0x3639/go-zenon-v1` currently builds on `Go 1.26.0` (`crypto/mlkem` in stdlib) and bumps `go.mod` to **`Go 1.27+`** for Phase 1A (`crypto/mldsa` public stdlib package introduced in Go 1.27 `#77626` `[E1]`, closing `M12`), paired with **CockroachDB `pebble/v2`**, lock-free MVCC `*pebble.Snapshot` readers, zero-allocation `FlatOverlay` arenas, `HotStateCache`, and a spork-gated **`ConsensusSwitcher`** (`internal/consensus/engine/switcher.go`).

### 2.2 Eight Phase 0 Limitations Resolved by Zenon Phase 1

| Phase 0 Limitation | Location in `go-zenon` / `go-zenon-v1` | Consequence Today | Zenon Phase 1 Resolution |
|---|---|---|---|
| **1. Sequential 10s Single-Leader Slots** | `internal/consensus/engine/legacy_dpos.go` | `BlockTime = 10s`; 1 Pillar works while ~99% of validator bandwidth sits idle. | **Uncertified PQ Meta-DAG (`Mahi-Mahi` `C-AS` default + `ZP-Q11`-gated `Steelhead`)** where all active Pillars propose concurrently every round (`1.0s` final Momentums). |
| **2. Predictable PRNG Leader Schedule** | `election_algorithm.go:58` | Slot producers are 100% predictable minutes ahead, enabling targeted BGP/DDoS stalls. | Retrospective **PQ `HashRand` / Shamir `AVSS` Common Coin** reveals wave leaders *after* causal edges lock. |
| **3. Single-Signer Momentums (No QC)** | `internal/nom/momentum.go` | Single `Ed25519` signature per Momentum; no `2f + 1` stake Quorum Certificate. | `Momentum v4` carries a `2f + 1` stake **`FN-DSA-512` `MomentumQC`** (`0` reorgs). |
| **4. 30-Momentum Reorg Window** | `LegacyMaxReorgDepth = 30` | 5-minute rollback window; `> 30` slot partitions cause permanent chain splits `[R14]`. | Deterministic BFT finality (`FinalityRollbackWindow = 0` post-QC). |
| **5. No Global State Merkle Root** | `Momentum.ChangesHash` (diff only) | Light clients and bridges cannot prove current account or contract values without full replay. | **`Momentum v3` (`StateRootSpork`)** commits a 32-byte `SHA3-256` `smt-v1` Sparse Merkle Root (`1.2 KB` proofs). |
| **6. No General Programmability** | 12 fixed Go embedded contracts | Adding WASM, EVM, or Bitcoin SPV logic requires hard-coding Go consensus rules. | **Proof-First `Zeno` (`SettlementContract #13`)** verifies off-chain `d_wasm`, `d_zvm`, and `d_btc` execution via pure-hash STARKs. |
| **7. Quantum-Broken Elliptic Curves** | `Ed25519`, `secp256k1`, `X25519` | Shor's algorithm breaks user keys, Pillar producers, TSS bridges, and PTLC `[k]G` points (`0` quantum bits). | **NIST FIPS 203/204/205/206** (`ML-KEM-768`, `ML-DSA-44`, `SLH-DSA-128s`, `FN-DSA-512`) + **Day-1 `Ed25519-PoKoS`**. |
| **8. Unpriced Witness Bytes in Plasma** | `internal/pow/plasma.go:269` | `PublicKey` and `Signature` cost `0` plasma—safe at `96 B`, DoS vector under multi-KB PQ/STARK witnesses. | Stateless **`WitnessPlasma` (`17` plasma/excess byte)** + post-finality witness pruning. |
