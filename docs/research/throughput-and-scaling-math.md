---
id: throughput-and-scaling-math
title: First-Principles Capacity & The 5 Concentric Scaling Regimes
sidebar_label: 5 Regimes & Unbounded Edge TPS
sidebar_position: 6
---

# First-Principles Capacity: From Sovereign PQ Pi 5 Core to Unbounded Edge TPS

> **60-Second TL;DR:** Monolithic L1 replication cannot scale to millions of post-quantum transactions per second without evicting residential validators. **Zenon Phase 1** achieves both **Raspberry Pi 5 L1 sovereignty (`<= 25 Mbps`)** and **unbounded global throughput** via **5 concentric physical scaling regimes**:
> - **Regime 0 (Feeless PQ L1 Block-Lattice):** `200–1,200` PQ txs/s on a `25 Mbps` Pi 5 (`100k–250k` PQ blocks/s on `1 Gbps` enterprise hardware) with `AccountStore[0x09]` PK caching and post-finality witness pruning.
> - **Regime 1 (Unsharded Proof-First `Zeno` DA):** `~10,400,000 TPS` state-diff ceiling (`12 B/tx` on `1 Gbps` DA mirror; `~90 KiB` pure-hash STARK proof compresses PQ signatures `27x`!).
> - **Regime 2 (Sharded Sentinel `2D AVID` + DAS):** `400,000,000+ TPS` data-plane ceiling scaling `O(S)` across `SHA3-256` erasure-coded Sentinel cohorts.
> - **Regime 3 (Recursive Pure-Hash STARK Anchor):** `800M – 8B+ TPS` Validium/Sovereign-DA verification ceiling (`~2 ms` pure-Go `WHIR`/`Plonky3` verify, zero elliptic pairings).
> - **Regime 4 (Unbounded P2P Edge Channels):** **Strictly Unbounded (`O(Active Channel Pairs)`)**—peer-to-peer `FN-DSA-512` Commit Channels, PQ `PTLC`s, and `SHA-256` Lightning `HTLC`s consume **`0` Pillar bytes and `0` Sentinel bytes per off-chain hop**.

---

## 1. Summary of the 5 Concentric Physical Scaling Regimes (Post-Quantum Grounded)

| Scaling Regime | Active Physical Bound | Post-Quantum First-Principles Equation | Capacity Ceiling |
|---|---|---|---|
| **0a. Sovereign PQ L1** *(Pi 5 `RFC-00`: `4c, 8GB, 100/25 Mbps`)* | `25 Mbps` residential uplink & `150 TB/yr` NVMe endurance | PK-cached `FN-DSA-512` (`~970 B` block) or `ML-DSA-44` (`~2,720 B` block); witnesses pruned post-finality | **`200 – 1,200` PQ L1 txs/s** *(feeless via `QSR` Plasma / `Equi-X`)* |
| **0b. Enterprise PQ L1** *(`16–32c` / `1–10 Gbps` server)* | Multi-core `FN-DSA-512` / `ML-DSA-44` NTT CPU + NVMe IOPS | `32` cores × `~28,000` `FN-DSA-512` verifies/s/core (bounded by `1–2 Gbps` wire) | **`100,000 – 250,000` PQ blocks/s** *(datacenter ceiling only `H08/H10`)* |
| **1. Unsharded `Zeno` Rollup DA** *(Pure-Hash STARK + `1 Gbps` DA)* | Single-Sentinel `1 Gbps` (`125 MB/s`) state-diff stream (`<1%` Pi 5 Pillar load) | `(125 MB/s) / (12 B/tx compressed ZK state-diff)`; `~90 KiB` `WHIR` STARK verified in `~2 ms` | **`~10,400,000 TPS`** *(data-plane ceiling; prover-gated)* |
| **2. Sharded Sentinel `2D AVID` + DAS** *(`SHA3-256` Reed-Solomon across `S` cohorts)* | Aggregate Sentinel shard bandwidth (`S × B_shard`) | `(100 shard cohorts × 50 MB/s) / (12 B/tx)` *(scales linearly `O(S)` with Sentinels `H11`)* | **`400,000,000+ TPS`** *(sharded DA ceiling; prover-gated)* |
| **3. Recursive Pure-Hash STARK Anchor** *(Validium / Sovereign DA)* | L1 pure-Go `WHIR`/`Plonky3` verify CPU (`~1.5–2.5 ms` per proof) | Parallel `Keccak`/`Poseidon2` FRI checks × `(10,000 – 100,000` PQ txs/recursive proof`)` | **`800M – 8B+ TPS`** *(L1 verifier ceiling; zero `BN254` pairings)* |
| **4. Edge PQ Commit & HTLC Channels** *(Bilateral & multi-hop routed P2P links)* | **`0` bytes of L1 consensus or Sentinel DA per off-chain hop** | `O(Active Peer-to-Peer Channel Pairs × Direct TCP/QUIC Link Speed)` | **Strictly Unbounded Edge TPS** *(scales linearly with users & AI agents)* |

---

## 2. How Proof-First Batching Solves the Post-Quantum Bandwidth Multiplier (`PQ-04`)

A raw post-quantum signature (`666 B` `FN-DSA-512` or `2,420 B` `ML-DSA-44`) is `10x–38x` larger than a `64 B` `Ed25519` signature. Zenon Phase 1 neutralizes this overhead at **three escalating levels**:

1. **Level 1 — Sequential Account-Chain Public-Key Caching (`AccountStore[0x09]`):**
   Omits the `897 B` (`FN-DSA-512`) or `1,312 B` (`ML-DSA-44`) public key on every transaction after `Height = 1`, cutting L1 wire bytes by **`35%–57%`**.
2. **Level 2 — SegWit-Style Post-Finality Witness Pruning:**
   Because `PublicKey`, `Signature`, and `ProofWitness` are excluded from `AccountBlock.ComputeHash()` (`306 B`) and `smt-v1` `StateRoot`, Sovereign Raspberry Pi 5 nodes prune raw witness bytes older than `FinalityRollbackWindow`—keeping permanent NVMe growth at **`~300 B/tx`** (identical to classical Alphanet!).
3. **Level 3 — Proof-First `Zeno` STARK Compression (`27x` Bandwidth Reduction):**
   Inside `Zeno` domains (`d_wasm`, `d_zvm`, `d_accounts`), users sign transactions with PQ keys (`ML-DSA-44` / `FN-DSA-512`), and the executor proves `1,000` PQ signatures + state transitions inside **one `~90 KiB` pure-hash `WHIR`/`Plonky3` STARK** (`90 B/tx` amortized witness + `12 B/tx` state diff = **`102 B/tx` total**—**smaller than a raw classical `Ed25519` transaction**!).

---

## 3. Why Regime 4 (P2P Edge Channels) Is Genuinely Unbounded

In **Regimes 0–3**, every transaction still consumes a non-zero slice of shared global capacity (`Global TPS = Shared Capacity / Footprint per Tx`).

In **Regime 4**, that global denominator becomes **zero (`0 bytes/hop` on Pillars and Sentinels)**:

1. **Open Once for `$0` Gas in `<= 1.0 s`:** Two accounts (users, DEX routers, IoT devices, or AI agents) lock `ZNN`, `QSR`, or `zBTC` on Zenon L1 using feeless `QSR` Plasma.
2. **Stream Unlimited Off-Chain Updates in `1` P2P RTT (`10–50 ms`):**
   * Counterparties exchange compact `FN-DSA-512` (`666 B`) signed channel state updates `(channelId, seqNonce, balA, balB)` directly over encrypted `X25519MLKEM768` P2P streams—or route multi-hop payments across channel hubs via **`SHA-256` / `SHA3-256` `HTLC`s** (natively compatible with the **Bitcoin Lightning Network** and `128-bit` Grover-safe!).
   * While Pair #1 exchanges `5,000` micro-payments/sec (e.g., per-token AI inference billing), **10,000,000 other independent pairs** can simultaneously exchange `5,000` updates/sec over their own TCP/QUIC connections. Because **zero bytes** touch Pillars or Sentinels during operation, pairs never contend with one another.
3. **Settle Net Balances Safely Under Mandatory Asynchronous Liveness:**
   * After millions of off-chain updates, `1` cooperative L1 transaction settles the final net balance.
   * If a counterparty disappears or broadcasts a stale state, **Momentum-Mahi's mandatory asynchronous liveness (`Steelhead` / `Mahi-Mahi`)** + feeless Plasma guarantees the honest party can **always** submit the highest-nonce commitment on L1 before the dispute timelock expires—eliminating Bitcoin/Ethereum congestion fee-spike attacks.

*(See [Regime 4 Unbounded Edge Channels](/docs/proof-first-and-btc/unbounded-edge-channels) for the normative channel & `PTLC`/`HTLC` wire specification.)*
