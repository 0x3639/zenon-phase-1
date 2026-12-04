---
id: uncertified-meta-dag
title: Source-Native Steelhead (Profile B) + Mahi-Mahi (Profile C-AS) PQ Meta-DAG
sidebar_label: Steelhead & Mahi-Mahi PQ DAG
sidebar_position: 3
---

# Layer 2: Source-Native `Steelhead` (`Profile B`) + `Mahi-Mahi` (`Profile C-AS`) Post-Quantum Meta-DAG

> **60-Second TL;DR:** Combines `ZDC-MM-ER-01` (`C01–C05, H01, H04, H09, M02` `[R29]`) with Post-Quantum Consensus Upgrades **`PQ-01`** (`FN-DSA-512` `666 B` vertex signatures) and **`PQ-02`** (PQ `HashRand` / Shamir `AVSS` coin shares):
> - **Healthy Intervals (`Steelhead` `LEDGER` `k_j > 1`):** Commits in **`3 Delta` (`~350 ms` WAN)** with `FN-DSA-512` signatures + `50 B` ordered parent bitmaps (`0` coin-share bytes).
> - **Asynchronous Attack (`Steelhead` `CONTROL(scan_id)` pivot → `k_{j+1} = 1`, or pure `Mahi-Mahi` `Profile C-AS`):** Automatically engages overlapping 5-round waves + **PQ `HashRand` / Shamir `AVSS` Common Coin**, guaranteeing **probability `1` termination in `5 Delta` per wave** with zero `BLS12-381` pairings and **`1.95–6.50 Mbps` wire load (`N = 30..100`)**.

---

## 1. Dual-Profile Asynchronous Engine Seam

1. **Primary Engine (`Profile B` — Source-Native `Steelhead` `[R31]`):**
   * Runs two strictly isolated reading domains (`LEDGER` and `CONTROL(scan_id)`) over one shared uncertified post-quantum DAG.
   * Default period `k_0 = 4`: `3` optimistic `Mysticeti-C` rounds per `1` asynchronous `Mahi-Mahi` coin round; deterministically steps to **`k_{j+1} = 1`** (`100%` PQ `Mahi-Mahi` mode) at interval boundaries whenever `CONTROL(scan_id = j)` observes zero agreed `LEDGER` progress!
2. **Guaranteed Pure-Async Fallback (`Profile C-AS` — Source-Native `Mahi-Mahi` `[R6]`):**
   * Constant `period = 1` overlapping 5-round asynchronous waves (`Propose → Vote → Boost → Ack → PQ Coin Reveal`). Ships directly if `Profile B`'s adaptation logic fails any `G1–G10` qualification gate—**never** sacrificing mandatory asynchronous liveness.

---

## 2. Lossless Compact Post-Quantum Vertex Wire Schema (`H09` + `PQ-01` + `PQ-02`)

```protobuf
syntax = "proto3";
package znn.dag.v2;

message PQCoinShareBundleProto {
  uint64 wave_id = 1;
  repeated bytes gf128_summed_shares = 2; // 16B per owned virtual share (s_i shares)
  bytes avss_merkle_multiproof = 3;       // Compact SHA3-256 multiproof against CoinManifest(epoch)
}

message CompactDagVertexProto {
  // Fixed authenticated header prefix:
  uint32 network_id = 1;                  // ChainIdentifier (1 = Alphanet)
  uint64 epoch = 2;
  uint64 round = 3;                       // 0-indexed canonical round r >= 0 (H04 fixed)
  uint32 authority_index = 4;             // u16 canonical index in CommitteeManifest(epoch)
  uint32 semantic_version = 5;            // 7 (PQ Profile B Steelhead) or 8 (PQ Profile C-AS Mahi)
  uint64 timestamp_unix_ms = 6;
  bytes payload_batches_root = 7;         // 32B SHA3-256 Merkle root over possessed WorkerBatch digests
  bytes committee_hash = 8;               // 32B SHA3-256 of Epoch CommitteeManifest

  // Lossless Compact Ancestry (reconstructs exact source-ordered VertexRef[] list):
  uint32 order_mode = 9;                  // 0 = Regular increasing index; 1 = Ordered exception (MAP_REPLY)
  bytes strong_parent_bitmap = 10;        // ceil(N / 8) bytes MSB-first (4B at N=30; 13B at N=100; 50B at N=400)
  bytes ordered_parent_root = 11;         // 32B: SHA3-256("IZ/parents/v2" || count || (u16 idx, 32B digest)[])
  bytes reference_order_root = 12;        // 32B: SHA3-256("IZ/reforder/v2" || ref_count || (kind, pos)[])
  repeated bytes weak_links = 13;         // Source-ordered 32B digests for rounds r' < r - 1

  // Post-Quantum Asynchronous Common Coin Share (populated ONLY on scheduled coin reveal rounds):
  PQCoinShareBundleProto pq_coin_reveal = 14;

  bytes vertex_id = 15;                   // 32B domain-separated SHA3-256 semantic digest
  bytes pq_signature_wire = 16;           // [0x02] || FN-DSA-512 (667B) or [0x04] || XMSS-SHAKE (2,821B)
}
```

### Exact Sovereign Raspberry Pi 5 Bandwidth Verification (`PQ-01` Proof)
* **Non-Coin Round Vertex Size (`N = 100` Pillars):** `~96 B` prefix + `13 B` bitmap + `64 B` roots + `667 B` `FN-DSA-512` sig = **`840 B`**.
* **Steady-State DAG Ingress (`10` rounds/s, `N = 30` vs. `N = 100`):**
  * At `N = 30` (`300` vertices/s): `300 * 831 B * 8 = 1.99 Mbps` (`2.29 Mbps` w/ `1.15x` framing).
  * At `N = 100` (`1,000` vertices/s): `1,000 * 840 B * 8 = 6.72 Mbps` (`7.73 Mbps` w/ `1.15x` framing)—well inside the **`100 Mbps` RX / `15 Mbps` control ceiling** on a Raspberry Pi 5!
* **Decode, Quarantine & Clock Rules (`EC04, H04, M02`):**
  1. Rounds are strictly `0`-indexed integers (`r = 0` binds `EpochTerminalDescriptor(E - 1)`).
  2. Nodes reconstruct the exact ordered `ParentEntry[]` list and verify `ordered_parent_root` and `reference_order_root` before invoking the consensus engine—pulling unicast `MAP_REPLY` inside protected `Class 0` recovery (`2–6 Mbps`) whenever any parent is missing or `order_mode == 1`.
  3. Future-dated vertices (`LocalClockMs() + 2000 < ts <= LocalClockMs() + 30000`) enter `FutureTimestampQuarantine` and promote deterministically once valid, never permanently blacklisting a valid `vertex_id`.

---

## 3. Reconciled Commit, Adaptation & Order-Then-Execute Rules (`C01–C05`, `H01`)

1. **Repaired Optimistic `Mysticeti-C` Rules (`C01, C02, LiDO-DAG`):**
   * **Direct Commit (`3 Delta`):** Slot `(r, L)` commits `v` when `>= zeta_E` (`1,366 / 2,048`) distinct share weight at `r + 2` holds `HasCert(x, v)`.
   * **Explicit Negative `DirectSkip` (`C02`):** Slot `(r, L)` skips **only** when `>= zeta_E` verified `r + 1` vertices prove absence of `L` or mathematical impossibility of `>= zeta_E` support—never on local silence (`KnownCandidates == empty`).
   * **Maturity Offset `r' >= r + 3` (`C01`) + `LiDO-DAG` Round-Jump Guard:** Indirect anchor search starts strictly at `r + 3` (guaranteeing quorum intersection with `r + 2` certificates), and round-jumping validators emit intermediate vertices for undecided `j - 2` slots.
2. **Asynchronous `Steelhead` Pivot (`C03`):**
   * Disjoint `CONTROL(scan_id = j)` evaluates asynchronous Mahi-Mahi pivots using the **PQ `HashRand` / Shamir `AVSS` Common Coin (`Coin_w`)**; zero `LEDGER` progress forces `k_{j+1} = 1` (`100%` overlapping-wave PQ `Mahi-Mahi` commits).
3. **Order-Then-Execute Baseline (`F1` — `C04, C05, H01` Closed):**
   * Canonical L1 state mutates strictly after DAG ordering (`F1`), eliminating `2 Delta` equivocation-sort conflicts. Instant `1-RTT` (`10–50 ms`) finality is served cleanly at the edges by **[Regime 4 Unbounded P2P Commit & HTLC Channels](/docs/proof-first-and-btc/unbounded-edge-channels)**.
