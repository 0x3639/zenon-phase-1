---
id: sentinel-workers-and-routing
title: Sentinel D1 Ingress Sidecar, SHA3-256 2D AVID (R6/R5) & 25 Mbps Shaper
sidebar_label: Sentinels, 2D AVID & Shaper
sidebar_position: 2
---

# Layer 1: Sentinel `D1` Sidecar, `SHA3-256` `2D AVID` Coded Custody & `25 Mbps` Shaper

> **60-Second TL;DR:** Preserves `Momentum-Mahi v5 §5` (`C09, C10, H06, H07, H12, M01`) and upgrades all dissemination signatures to post-quantum (`PQ-10`): **`2D AVID` (`R6`)** Reed-Solomon + `SHA3-256` row/column Merkle commitments are **already 100% post-quantum secure**; Sentinel `D1` `WorkerBatchProto` assembler signatures upgrade to **`ML-DSA-44` (`0x01`)** (`1` sig per `<= 256 KiB` batch = `< 1%` overhead); Pillar `CustodyCert` receipts use **`FN-DSA-512` (`0x02`, `666 B`)** over equal-slot indices (`rank >= k`); and `go-zenon-v1`'s root shaper strictly enforces **`25 Mbps` TX / `100 Mbps` RX** on Sovereign Raspberry Pi 5 nodes.

---

## 1. Separating Transport (`T`), Availability (`A`), and Retention (`R`)

| Plane | Role in `Zenon Phase 1` | Security & Post-Quantum Invariant |
|---|---|---|
| **`T` — `Q1` Sentinel Transport (`D1` + `10%` `D0` Bypass)** | Provisioned public-IP Sentinels (`~200 Mbps` VPS/bare-metal) assemble & relay PQ-verified `WorkerBatch`es over `X25519MLKEM768` streams so `25 Mbps` Pi 5 Pillars avoid duplicate payload fanout. | **Zero Consensus Trust (`SSEL-02`):** Sentinels cannot vote, finalize, or censor (`10%` Pillar `D0` direct client quota is always reserved). |
| **`A` — Native Execution Possession (`H06` Fix)** | Before an honest Pillar strong-links a vertex referencing `BatchDigest`, it MUST hold & validate the full `WorkerBatch` bytes (or a verified `2D AVID` custody certificate). | Referencing a vertex never relies on unverified lazy pulls from child vertices (`H06` closed). |
| **`R` — Coded Archival (`R6 2D AVID` / `R5 RedStuff`)** | Executed `ManifestV1` segments (`10–60 s`) are dispersed across independent storage slots with **2D codeword consistency (`C10`)** and **distinct-slot rank `>= k` (`C09`)**. | `SHA3-256` row/column Merkle roots + `GF(2^8)` / `GF(2^16)` Reed-Solomon = **100% Post-Quantum (`128-bit` Grover)**. |

---

## 2. Canonical `go-libp2p` Protocol Registry (`M01` Fix) & PQ `WorkerBatchProto`

All streams run over **`X25519MLKEM768`** (`crypto/tls` / PQ-Noise) with `ML-DSA-44` `peer.ID` identities:

```text
/znn/dag/vertex/v2       // Compact PQ Meta-DAG vertices (FN-DSA-512 + 50B parent bitmap)
/znn/dag/map/v2          // Protected Class-0 unicast GET_MAP / MAP_REPLY parent recovery
/znn/dag/batch/v2        // Authenticated WorkerBatch chunks (D1 Sentinel & D0 Pillar)
/znn/archive/manifest/v2 // Content-addressed 2D AVID ManifestV1 historical segments
```

### `WorkerBatchProto` With Summary Binding (`H06` + `PQ-10`)

```protobuf
syntax = "proto3";
package znn.dag.v2;

message BlockSummaryProto {
  bytes address = 1;            // 20B: AccountBlock.Address (0x00, 0x01, or 0x02)
  uint64 height = 2;            // 8B:  AccountBlock.Height
  bytes block_hash = 3;         // 32B: AccountBlock.Hash (exact 306B SHA3-256 preimage)
  uint32 flags = 4;             // bit 0: IsSend, bit 1: ToEmbedded, bit 2: HasProofWitness
  bytes from_block_hash = 5;    // 32B iff IsReceive, else empty
  uint64 priority_ratio = 6;    // Quantized DynamicPlasma priority (includes WitnessPlasma)
}

message WorkerBatchProto {
  uint32 version = 1;           // 2 (Zenon Phase 1 PQ)
  uint64 chain_identifier = 2;
  uint64 epoch = 3;
  bytes assembler_address = 4;  // 20B Sentinel or Pillar origin
  uint64 reservation_nonce = 5; // Bound to §5 Canonical Credit Ticket
  repeated bytes raw_blocks = 6;// Canonical AccountBlockProto v2 bytes (<= 256 KiB)
  bytes batch_digest = 7;       // SHA3-256("ZNN/batch/v2" || chain_id || epoch || assembler || nonce || blocks_root || summaries_root)
  bytes pq_signature_wire = 8;  // [algID] || RawSig (0x01 ML-DSA-44 = 2,421B or 0x02 FN-DSA-512 = 667B)
}
```

**Mandatory Derivation Rule:** Every Pillar receiving `WorkerBatchProto` MUST decode `raw_blocks`, recompute `summaries_root` deterministically, run parallel Stage-2 PQ signature / `Equi-X` / `WitnessPlasma` pre-verification, and verify `batch_digest` + `pq_signature_wire` (`ctx = "zenon-batch:v2"`) before marking the batch `Possessed`.

---

## 3. Verifiable Coded Custody (`C09` & `C10` Closed + `PQ-10`)

1. **Decoupled Equal-Slot Custody Assignment (`C09` Fix):**
   * Shards are **never** weighted `1-per-Pillar` by consensus stake. Each blob is encoded across `M_slots = 100` fixed-index storage slots assigned to independent bonded Sentinel/Pillar operators.
   * A `CustodyCertProto` (`4–13 B` slot bitmap + concatenated `FN-DSA-512` `666 B` slot signatures, `~44.6 KiB` for `67` slots) is valid **iff** the verified distinct slot indices have **reconstruction rank `>= k + f_slot_margin`** (`>= 67` slots for `k = 34`).
2. **2D Reed-Solomon Codeword Consistency (`C10` Fix):**
   * Encoders commit `SHA3-256` row roots `R_1..R_{n_r}` and column roots `C_1..C_{n_c}` (`2D AVID` `R6` `[R35]` / `RedStuff` `R5` `[R38]`). Custodians re-encode their assigned row & column locally before signing (`ctx = "zenon-avid:v2"`), making inconsistent codewords mathematically uncertifiable.

---

## 4. Progressive Censorship-Free Routing (`H07` Fix) & `25 Mbps` Root Shaper (`H12` Fix)

1. **Progressive Non-Exclusive Routing (`H07`):**
   * `t = 0 ms`: `Syrius` / Sentinels route `(Address, Height)` to `Rank_1 = HomePillar(Address, E)` (integer `SHA3-256` prefix-sum stake selection).
   * `t = 250 ms`: Expand to `Rank_2 .. Rank_5` (`4` independent Pillars).
   * `t = 600 ms`: Direct **`D0` Bypass** to `>= f_max + 1` Pillars using the mandatory **`10%` reserved `D0` Pillar admission quota**, guaranteeing eventual inclusion whenever at least 1 honest Pillar is reachable.
2. **Node-Wide Sliding-Window Shaper & Five-State Byte Credits (`H12`):**
   * `internal/protocol/budget.go` enforces **`25 Mbps` TX / `100 Mbps` RX** node-wide (`<= 15 Mbps` control plane; `2–6 Mbps` protected `Class 0` recovery floor).
   * Five-state byte accounting (`Reserved → Certified → Executed → Released | Expired`) enforces `B_reserved + B_certified <= W_avail` atomically, capping Sovereign Pi 5 RSS at `<= 6.5 GB` even under prolonged asynchronous attacks.
