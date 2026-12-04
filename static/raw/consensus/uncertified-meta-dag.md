---
id: uncertified-meta-dag
title: Mahi-Mahi (Profile C-AS Default) & Steelhead (Profile B Gated) PQ Meta-DAG
sidebar_label: Mahi-Mahi & Steelhead PQ DAG
sidebar_position: 3
---

# Layer 2: `Mahi-Mahi` (`Profile C-AS` Default) & `Steelhead` (`Profile B` Refinement-Gated) PQ Meta-DAG

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v2`):** Reconciles `ZDC-ZP1-HR-001` (`M01, H16, B01–B04, H10`):
> - **Normative Shipping Default (`Profile C-AS` — Pure `Mahi-Mahi` `[R6]`):** Overlapping 5-round asynchronous waves (`period = 1`) over `M_shares = 4,096` (`Q_vote = 2,731`, `T_coin = 1,366`) + pipelined `GF(2^256)` `RLC` `AVSS` coins (`B01–B04`), running at **`5 Hz` default (`3.83 Mbps` direct mesh base + `2.36 Mbps` coin = `6.19 Mbps` total TX)**!
> - **Formal Refinement Gate on `Profile B` (`Steelhead`, `H10` fix):** `Steelhead` (`k_0 = 4` optimistic fast path) activates **if and only if** mechanized refinement gate **`ZP-Q11`** proves `LEDGER`/`CONTROL` safety and liveness over compact ancestry + quantized `4,096` shares; otherwise `Profile C-AS` ships directly with **zero loss of `1.0 s` `Momentum v4` cadence or mandatory asynchronous liveness**!
> - **Equivocation-Only `MAP_REPLY` (`34 B/entry`, `H16` fix):** Eliminates `3.4 KiB` full-parent-list recovery amplification under `order_mode == 1`.

---

## 1. Refinement-Gated Dual-Profile Engine Seam (`H10` Fix)

`ZDC-ZP1-HR-001` (`H10`) correctly noted that adapting upstream `Steelhead` (`[R31]`) to quantized `M_shares = 4,096` quorums, compact ordered parent bitmaps, and `AVSS` coins constitutes a protocol delta requiring its own mechanized refinement proof:

1. **Mandatory Shipping Baseline (`Profile C-AS` — Pure Asynchronous `Mahi-Mahi` `[R6]`):**
   * Runs constant `period = 1` overlapping 5-round asynchronous waves (`Propose -> Vote -> Boost -> Ack -> PQ Coin Reveal`), committing `1` wave anchor every round once pipeline depth (`5` rounds = `1.0 s` at `5 Hz`) fills!
   * **Zero mode-switching state machine** (`no CONTROL/LEDGER boundary transitions`), **probability `1` termination in `O(1)` expected waves under arbitrary asynchrony**, and **`6.19 Mbps` framed TX at `N = 100, 5 Hz`**.
2. **Refinement-Gated Fast-Path Option (`Profile B` — `Steelhead` `[R31]`, Gate `ZP-Q11`):**
   * Runs `k_0 = 4` (`3` optimistic coin-free rounds per `1` `Mahi-Mahi` wave round) with `CONTROL(scan_id)` step-down to `k_{j+1} = 1`.
   * **Hard Activation Rule (`H10`):** `Profile B` remains disabled (`semantic_version = 8` `Profile C-AS` active) unless TLA+ / Apalache + Lean 4 refinement artifact **`ZP-Q11`** discharges safety and liveness of the exact `CompactDagVertexProto` + `M = 4,096` + `RLC` `AVSS` composition.

---

## 2. Lossless Compact Post-Quantum Vertex Wire Schema (`B01, H16` Fix)

```protobuf
syntax = "proto3";
package znn.dag.v2;

message PQCoinShareBundleProto {
  uint32 bank_id = 1;                     // Pipelined 256-wave AVSS bank id (B02, B03)
  uint32 wave_offset = 2;                 // 0..255 within bank_id
  bytes gf256_summed_shares = 3;          // Packed 32B * s_i evaluations in GF(2^256) (H05)
  bytes rlc_msis_opening = 4;             // Constant 1,280B Fiat-Shamir RLC Module-SIS opening (B01)
}

message CompactDagVertexProto {
  // Fixed authenticated header prefix:
  uint32 network_id = 1;                  // ChainIdentifier (1 = Alphanet)
  uint64 epoch = 2;
  uint64 round = 3;                       // 0-indexed canonical round r >= 0
  uint32 authority_index = 4;             // u16 canonical index in CommitteeManifest(epoch)
  uint32 semantic_version = 5;            // 8 = PQ Profile C-AS Mahi (default); 7 = PQ Profile B (ZP-Q11 gated)
  uint64 timestamp_unix_ms = 6;
  bytes payload_batches_root = 7;         // 32B SHA3-256 Merkle root over possessed L1 WorkerBatch digests
  bytes committee_hash = 8;               // 32B SHA3-256 of Epoch CommitteeManifest (M=4,096)

  // Lossless Compact Ancestry (reconstructs exact source-ordered VertexRef[] list):
  uint32 order_mode = 9;                  // 0 = Canonical author-index order; 1 = Exception delta
  bytes strong_parent_bitmap = 10;        // ceil(N / 8) bytes MSB-first (4B at N=30; 13B at N=100)
  bytes ordered_parent_root = 11;         // 32B: SHA3-256("IZ/parents/v2" || count || (u16 idx, 32B digest)[])
  bytes reference_order_root = 12;        // 32B: SHA3-256("IZ/reforder/v2" || ref_count || (kind, pos)[])
  repeated bytes weak_links = 13;         // Bounded <= 8 source-ordered 32B digests for rounds r' < r - 1

  // Post-Quantum Asynchronous Common Coin Share (populated ONLY on wave coin reveal rounds):
  PQCoinShareBundleProto pq_coin_reveal = 14;

  bytes vertex_id = 15;                   // 32B domain-separated SHA3-256 semantic digest
  bytes pq_signature_wire = 16;           // [0x02] || FN-DSA-512 (667B) or [0x04] || XMSS-SHAKE_22 (2,885B)
}
```

### Targeted Equivocation-Only `MAP_REPLY` & Per-Round Digest Cache (`H16` Fix)
`ZDC-ZP1-HR-001` (`H16`) observed that pulling full `ParentEntry[]` lists (`100 × 34 B = 3.4 KiB`) whenever `order_mode == 1` or an equivocator splits parents could saturate the `2–6 Mbps` `Class 0` recovery channel. **`ZNN-SPEC-PHASE1-v2` bounds `MAP_REPLY` to `O(unresolved equivocators)`:**

1. **Canonical Ordering Mandate:** Honest validators MUST sort `r - 1` strong parents strictly in ascending `authority_index` order (`order_mode = 0`) and reference at most `1` vertex per `authority_index`. Any vertex setting `order_mode = 1` without an explicit index-order permutation list (`<= 200 B` inline) is malformed and dropped!
2. **`RoundDigestCache` + Delta `GET_MAP`:** Every node caches `KnownRoundVertex[r][idx]` upon verifying `r - 1` vertices. If `recomputed_parent_root != v.ordered_parent_root` (meaning either a parent `idx` is missing locally or `idx` equivocated in round `r - 1`), the receiver sends `GET_MAP(vertex_id, unknown_or_equivocated_bitmap[13B])` and receives **only `(u16 idx, 32B vertex_id)` (`34 B`) for the unresolved/equivocated indices**, cached globally per `(epoch, round, idx)` so an equivocating Byzantine validator triggers **at most `34 B` per peer per round** (`<= 0.13 Mbps` worst-case for `33` simultaneous equivocators at `5 Hz`, `< 7%` of `Class 0` floor!).

### Exact Direct-Mesh Bandwidth Verification (`M01, B01, M04` Verified)

| Operating Mode (`N = 100` Active Pillars, `1.15x` QUIC/Yamux Framing) | Round Pace | Non-Coin Vertex | Coin Reveal Vertex (`s_i = 41` avg) | Framed Validator Mesh TX (`99` Peers) |
|---|:---:|---:|---:|---:|
| **`Profile C-AS` Default (`FN-DSA-512`, `1` coin round / `5`)** | **`5 Hz`** | `840 B` | `3,432 B` (`840 + 2,592`) | **`6.19 Mbps`** (`3.83` base + `2.36` coin) |
| **`Profile C-AS` High-Tempo (`FN-DSA-512`, `1` coin round / `5`)** | `10 Hz` | `840 B` | `3,432 B` | **`12.37 Mbps`** (`7.65` base + `4.72` coin) |
| **`Profile B` Healthy (`ZP-Q11` gated, `k_0 = 4`)** | `5 Hz` | `840 B` | `3,432 B` (`1` in `20` rds) | **`4.42 Mbps`** (`3.83` base + `0.59` coin) |
| **Emergency Zero-Lattice Mode (`XMSS-SHAKE_22_256` `0x04`)** | **`2 Hz`** | `3,058 B` | `5,650 B` (`1` in `5` rds) | **`6.51 Mbps`** (`5.57` base + `0.94` coin `M04`) |

---

## 3. Reconciled Commit & Order-Then-Execute Rules (`B04, C01–C05`)

1. **`Mahi-Mahi` (`Profile C-AS`) Asynchronous Wave Commit:**
   * Each 5-round wave `w` (`r_0 .. r_4`) elects `Leader(w)` at `r_4` via `Coin_w` (`>= T_coin = 1,366 / 4,096` verified `GF(2^256)` shares). If `>= Q_vote = 2,731` shares at `r_3` (`Ack`) certify boost support for `Leader(w)`'s `r_0` anchor `A_w`, `A_w` commits immediately; otherwise `A_w` commits indirectly via the next committed wave anchor `A_{w'}` (`w' > w`) having a strong/boost path to `A_w`.
2. **Repaired Optimistic Rules (When `Profile B` Passes `ZP-Q11`):**
   * Direct Commit requires `>= 2,731 / 4,096` shares at `r + 2`; `DirectSkip` requires `>= 2,731 / 4,096` explicit negative certificates at `r + 1` (`C02`); indirect anchor search starts at `r' >= r + 3` (`C01`).
3. **Order-Then-Execute (`F1`):** Canonical L1 state mutates strictly after DAG ordering; `1-RTT` (`10–50 ms`) off-chain finality runs over **[Regime 4 Unbounded Edge `d_channels`](/docs/proof-first-and-btc/unbounded-edge-channels)**.
