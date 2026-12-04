---
id: throughput-and-scaling-math
title: First-Principles Capacity & The 5 Concentric Scaling Regimes
sidebar_label: 5 Regimes & Unbounded Edge TPS
sidebar_position: 6
---

# First-Principles Capacity: From Sovereign PQ Pi 5 Core to Unbounded Edge TPS

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v2`):** Monolithic L1 replication cannot scale to millions of post-quantum transactions per second without evicting residential validators. **Zenon Phase 1** achieves both **Raspberry Pi 5 L1 sovereignty (`<= 25 Mbps` TX, `<= 100 Mbps` RX, `<= 450 GB` rolling NVMe)** and **unbounded global throughput** via **5 concentric physical scaling regimes**:
> - **Regime 0a (Sovereign Feeless PQ L1 Admission):** **`132` `FN-DSA-512` / `67` `ML-DSA-44` blocks/s** at `1.0x` Dynamic Plasma equilibrium (**`264` `FN-DSA-512` / `134` `ML-DSA-44` blocks/s burst**) under `MaxBasePlasmaInMomentum = 8,400,000` (`H01`), plus `256 KiB/s` (`2` × `90 KiB` STARKs/s) in the dedicated `ProofWitness` lane (`H02`). *(Enterprise `16–32c` single-node verifier throughput reaches `100k–250k` PQ blocks/s in isolated benchmarks, explicitly separated from global Pi 5 consensus admission.)*
> - **Regime 1 (Unsharded `DA_BATCHED` `Zeno` Rollup):** **`~10,400,000 TPS`** state-diff wire ceiling (`12 B/tx` on `1 Gbps` Sentinel DA mirror; `< 1%` Pi 5 Pillar load via `~90 KiB` `WHIR-SHA3-v1` STARKs `H03`).
> - **Regime 2 (Sharded Sentinel `2D AVID` + DAS):** **`400,000,000+ TPS`** data-plane ceiling scaling `O(S)` across `SHA3-256` erasure-coded Sentinel cohorts.
> - **Regime 3 (Recursive Pure-Hash STARK Anchor):** **`200,000` verified ops/s** under the conservative L1 `256 KiB/s` proof lane (`2` proofs/s × `100k` ops/proof), **`13.56M` ops/s** at Pi 5 `100 Mbps` proof RX, and **`200M` ops/s** 4-core Pi 5 CPU verifier ideal (`H04`).
> - **Regime 4 (Unbounded P2P Edge `d_channels`):** **Strictly Unbounded (`O(Active Channel Pairs)`)**—peer-to-peer `FN-DSA-512` Commit Channels (`20–100` sequential RTT updates/s or `1,280–6,400` pipelined updates/s per pair `M06`) and `SHA-256`/`SHA3-256` `HTLC`s (`B07`) consume **`0` Pillar bytes and `0` Sentinel bytes per off-chain hop**.

---

## 1. Summary of the 5 Concentric Physical Scaling Regimes (`v2` Reconciled)

| Scaling Regime | Active Physical / Consensus Bound | Post-Quantum First-Principles Equation | Qualified Capacity Ceiling |
|---|---|---|---|
| **0a. Sovereign PQ L1 Consensus** *(Pi 5 `RFC-00`: `4c, 8GB, 100/25 Mbps, 1TB NVMe`)* | `Momentum v4` (`1.0 s`) Two-Lane Dynamic Plasma (`4.2M` `1.0x` target / `8.4M` burst + `256 KiB/s` `ProofWitness`) | `FN-DSA-512` cached (`31,757` plasma, `~973 B`) or `ML-DSA-44` cached (`62,625` plasma, `~2,727 B`) | **`67 – 132` PQ L1 txs/s (`1.0x`)** / **`134 – 264` burst** + **`2` STARK batches/s** (`H01, H02`) |
| **0b. Enterprise Single-Node Verifier** *(`16–32c` / `1–10 Gbps` benchmark)* | Multi-core `FN-DSA-512` / `ML-DSA-44` verify CPU + `256`-striped `AccountPool` IOPS | `32` cores × `~8,000–28,000` PQ verifies/s/core *(non-consensus engine ceiling only)* | **`100,000 – 250,000` PQ blocks/s** *(engine ceiling, NOT L1 admission `H01`)* |
| **1. Unsharded `DA_BATCHED` `Zeno` Rollup** *(Off-chain sequencer + `1 Gbps` Sentinel DA)* | Single-Sentinel `1 Gbps` (`125 MB/s`) state-diff stream (`H03`) | `(125 MB/s) / (12 B/tx compressed state-diff)`; anchored by `90 KiB` (`92,160 B`) `WHIR-SHA3-v1` STARK | **`~10,400,000 TPS`** *(data-plane ceiling; prover-gated)* |
| **2. Sharded Sentinel `2D AVID` + DAS** *(`SHA3-256` Reed-Solomon across `S` cohorts)* | Aggregate Sentinel shard bandwidth (`S × B_shard`) | `(100 shard cohorts × 50 MB/s) / (12 B/tx)` *(scales linearly `O(S)` with Sentinels)* | **`400,000,000+ TPS`** *(sharded DA ceiling; prover-gated)* |
| **3. Recursive Pure-Hash STARK Anchor** *(Validium / Sovereign DA)* | Three explicit sub-bounds (`H04`): L1 `256 KiB/s` proof lane vs Pi 5 `100 Mbps` RX vs 4-core `2 ms` `WHIR` CPU | `2` proofs/s (L1 lane), `135.6` proofs/s (`100 Mbps`), or `2,000` proofs/s (4c CPU) × `100k` ops/proof | **`200k` ops/s (L1 lane)** / **`13.56M` (Pi 5 NIC)** / **`200M` (Pi 5 4c CPU)** |
| **4. Edge `d_channels` & `HTLC` Mesh** *(Bilateral & multi-hop routed P2P links)* | **`0` bytes of L1 consensus or Sentinel DA per off-chain hop** | `O(Active Pairs) × (20–100 seq RTT OR 1,280–6,400 pipelined W=64 updates/s/pair)` (`M06`) | **Strictly Unbounded Edge TPS** *(dispute safety requires `Delta_party < T_dispute / 2` `B06`)* |

---

## 2. Reconciling Sovereign Pi 5 Storage & RAM Endurance (`B08`)

Under `Momentum v4` (`1.0 s` cadence = `86,400` Momentums/day = `31,536,000` Momentums/year), naively retaining every `44.8 KiB` `MomentumPQQC` (`1.41 TB/yr`) and every historical `AccountBlock` body would overflow a `1 TB` Raspberry Pi 5 NVMe within 12 months. **`ZNN-SPEC-PHASE1-v2` bounds Sovereign Pi 5 storage at `<= 450 GB` steady-state** via four deterministic invariants:

1. **`14`-Day Intermediate `MomentumPQQC` Compaction (`16 MB/yr` Permanent Header Chain):**
   Sovereign Pillars retain per-second `44.8 KiB` `MomentumPQQC` certificates for the rolling `14`-day (`1,209,600`-Momentum) sync window (`~54.2 GB` ring buffer), then prune intermediate QCs while keeping **every `Momentum v4` header (`~360 B` = `11.3 GB/yr`)**, every daily **`EpochTerminalQC` (`365 × 44.8 KiB = 16.4 MB/yr`)**, and optional epoch `WHIR-SHA3-v1` header-chain transition STARKs (`H13`).
2. **`30`-Day Rolling Native `AccountBlock` Retention + `smt-v1` Live State:**
   Sovereign Pillars maintain the complete live `smt-v1` Merkle state (`AccountStore` heads, balances, embedded contracts) plus a `30`-day rolling window of native `AccountBlock` bodies (`<= 250 GB` under max burst), while `ManifestV1` coded segments on `WitnessArchive: true` Sentinels serve deep historical queries (`H08`).
3. **`32-Byte` `pubKeyHash` RAM Pinning (`0` Multi-GB Key Bloat):**
   The lock-free 256-shard `HotStateCache` pins **only the `32-byte` `SHA3-256(PublicKeyWire)` digest** in RAM (`320 MB` for `10M` active accounts), reading full `PublicKeyWire` bytes on demand from Pebble's bounded block cache (`AccountStore[0x09]`).
4. **Refundable Anti-Dust New-Account Reserve (`MinNewAccountReserve`):**
   Creating a brand-new `AccountStore` leaf via first `UserReceive` requires a minimum initial balance (`1 ZNN` or `10 QSR`, 100% spendable/refundable upon account sweep), preventing zero-cost `Equi-X` Sybil state-explosion attacks against `smt-v1`.

---

## 3. Why `DA_BATCHED` Domains (`H03`) & Edge `d_channels` (`B06, M06`) Scale Cleanly

1. **`L1_NATIVE` vs. `DA_BATCHED` `Zeno` Domains (`H03`):**
   * **`L1_NATIVE` inbox domains** consume individual L1 `AccountBlock`s (`UserSend` -> `SettlementContract #13`) and are explicitly bounded by Regime 0a (`67–264` L1 inputs/s).
   * **`DA_BATCHED` rollup domains** accept user PQ transactions directly over an off-chain P2P/sequencer network, publish compressed `12 B/tx` state diffs + batch commitments to **Sentinel `2D AVID` DA**, and submit **one `<= 128 KiB` `WHIR-SHA3-v1` `SubmitBatch` proof** on L1 (`H02`)—decoupling domain TPS from L1 `AccountBlock` count!
2. **Sequential vs. Pipelined Edge `d_channels` (`M06`) & Dispute Assumption (`B06`):**
   * Over a `10–50 ms` WAN link, strict stop-and-wait full-duplex signing yields **`20–100` sequential updates/s per pair** (`1 / RTT`), while **pipelined sliding-window updates (`W = 64` in-flight monotonic states)** achieve **`1,280–6,400` micro-payments/s per pair** (`FN-DSA-512` verify takes `~36 µs`).
   * Across `K` independent account pairs, aggregate edge throughput is **`O(K)` unbounded** (`0` Pillar/Sentinel bytes per hop). Unilateral L1 dispute safety holds under the explicit bounded-partition assumption **`Delta_party < T_dispute / 2`** (`T_dispute >= 86,400` Momentums = `24 hours`), ensuring an honest party or watchtower (`M07`) is never eclipsed for more than half the challenge window (`B06`).

*(See [Regime 4 Unbounded Edge Channels](/docs/proof-first-and-btc/unbounded-edge-channels) for the complete `d_channels` state machine `B09` and `1,484 B` wire vector `M07`.)*
