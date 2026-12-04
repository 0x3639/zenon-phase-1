---
id: virtual-momentum-projection
title: ZDC-MM-ER-01 3-Horizon Adapter, Serial Oracle (F0 == F1) & 1.0s Momentum v4
sidebar_label: 3-Horizon Adapter & 1s Momentum v4
sidebar_position: 4
---

# Layer 3: `ZDC-MM-ER-01` 3-Horizon Adapter, Serial Oracle (`F0 == F1`) & `1.0s` Post-Quantum `Momentum v4`

> **60-Second TL;DR:** Projects committed Meta-DAG `LEDGER` cuts through `ZDC-MM-ER-01`'s 3-horizon crash-safe adapter (`HR-01..HR-12`, `C06, H02, H03, H15, H16`) into deterministic **`1.0 s` `Momentum v4` blocks (`0` reorgs)** sealed by a **`2f + 1` `FN-DSA-512` `MomentumQC` (`14–44 KiB`)**—maintaining 100% compatibility with `Zeno`'s `Momentum v3` `smt-v1` `StateRoot`, `ZVM`'s Paris Engine API integer Unix-second timestamps, `SettlementContract (#13)`, and `AuthRegistryContract (#14)`.

---

## 1. Three-Horizon Crash-Safe Adapter Contract (`ZDC-MM-ER-01 §3.2–3.8`)

`go-zenon-v1` connects consensus to `MomentumVM` exclusively through five deterministic adapter methods:

```text
1. ingest(native_bytes)           // Durable WAL intake; continues safely even during execution backpressure
2. native_progress()              // Emits disjoint LEDGER vs CONTROL(scan_id) events
3. derive_next(state, cursor)     // Pure function -> CanonicalOutputUnit | PENDING(missing_deps)
4. drain_prefix()                 // Stages contiguous LEDGER units past durable_executed_ordinal
5. ack_persisted(cursor, digest)  // Called ONLY after atomic Pebble WriteBatch(Sync: true)!
```

* **Witness-Excluded Semantic Digest (`HR-12`):** `unit_semantic_digest` commits to `(namespace, epoch, ordinal, prev_digest, ordered_vertex_ids, payload_batch_digests)`, excluding non-unique QC witness bytes so all honest Pillars derive identical `Momentum.Hash` headers.
* **Three-Horizon Atomic Persistence (`H03, HR-01`):** `ordered_ordinal >= staged_ordinal >= durable_executed_ordinal`. A crash at any instruction replays cleanly from `(checkpoint, WAL journal)` without double-applying patches or skipping cuts.

---

## 2. `1.0 s` Public `Momentum v4` Projection & `10x` Epoch Scaling (`H15, H16`)

1. **Coalesced `1.0 s` Cadence (`ZVM` Paris Engine API Safe — `H16`):**
   * Internal `Steelhead` `LEDGER` cuts commit every `~350 ms`, exposing sub-second BFT pre-confirmations via `ledger.getCommittedCutStatus`.
   * Public `Momentum v4` blocks emit as soon as `floor(StakeWeightedLowerMedian(Cut_Anchors.timestamp_unix_ms) / 1000) >= parent.TimestampUnix + 1`—guaranteeing **strictly increasing integer Unix-second timestamps** (`TimestampUnix > parent.TimestampUnix`, zero `-38003` EVM Engine API errors!).
2. **`10x` Height-Constant Scaling (`H15`):**
   * On `SporkBitMomentumMahiPQ` (`Spork #11`) activation, `MomentumsPerEpoch` scales `10x` (`8,640 → 86,400` heights = `24h`), preserving exact wall-clock durations for staking locks, Pillar rewards, `AuthRegistry` `H+1` (`1.0 s`) key rotation, and `Zeno` upgrade delays.

---

## 3. Algorithm 1: Serial-Equivalent `ProjectVirtualMomentum` (`C06, H02, H03`)

```text
ALGORITHM 1: ProjectVirtualMomentum(parentStore, coalescedUnits[], nextHeight) -> DetailedMomentum (v4)
-------------------------------------------------------------------------------------------------------
1. SUB-DAG-ONLY AUTHOR BITMAP (CLOSES C06):
   SubDAG = coalescedUnits[].ordered_vertices
   equivAuthors = { a | exists u1 != u2 in SubDAG with u1.round == u2.round and u1.author == a }
                  union { proof.author | proof in SubDAG.embedded_equivocation_proofs }
   authorBits   = CanonicalBitset({ u.author | u in SubDAG and u.author not in equivAuthors })

2. DEDUPLICATE & CONTIGUITY FILTER:
   Extract possessed VerifiedWorkerBatches in exact SubDAG order; keep first b per (b.Address, b.Height)
   unconfirmed in parentStore; retain contiguous per-Address height prefixes with valid W_ack.

3. KAHN CAUSAL TOPO-SORT & SERIAL ORACLE EQUIVALENCE (CLOSES H02 & PQ-05):
   // Active PQ keys in AuthRegistry (#14) with effectiveMomentumHeight <= nextHeight are immutable
   // across this entire Momentum batch — Stage-2 parallel PQ + STARK pre-verification is 100% lock-free!
   Build causal dependency graph (h -> h+1 and Send -> Receive); pop ReadyQueue in canonical 60B
   AccountHeader.Bytes() min-heap order. Parallel 256-striped AccountPool (F1) MUST match Serial Oracle F0
   byte-for-byte on StatePatch, ChangesHash, smt-v1 StateRoot, and Settlement (#13) input ordinals!

4. DETERMINISTIC EMBEDDED CONTRACT AUTO-RECEIVE (#1..#14):
   Execute bounded FIFO Mailbox auto-receives & Update cranks across all 14 embedded contracts
   (including SettlementContract #13 and AuthRegistryContract #14) at TimestampUnix.

5. ATOMIC PEBBLE COMMIT (CLOSES H03):
   Compute ChangesHash, fold smt-v1 StateRoot, assemble Momentum v4, and commit
   (Momentum v4 + AccountBlocks + StatePatch + smt-v1 NodeTree + durable_executed_ordinal)
   in ONE atomic pebble.Batch(Sync: true) BEFORE calling adapter.ack_persisted()!
```

---

## 4. Exact Post-Quantum `MomentumProto` Schema (`v3` & `v4`)

* **`Momentum Version = 3` (`Spork #9: StateRootSpork` — Phase 1A):** Byte-for-byte identical to `Zeno-L2` (`digitalSloth/go-zenon`), appending `state_root` (`tag 14`, `32 B` `smt-v1` root) while signing `public_key` (`tag 10`) + `signature` (`tag 11`) with the slot Pillar's PQ key (`ML-DSA-44` or `FN-DSA-512` once rotated via `Pillar.UpdatePillar`).
* **`Momentum Version = 4` (`Spork #11: MomentumMahiPQSpork` — Phase 1B):** Replaces single-leader signatures with `MomentumPQQCProto` (`tag 19`) outside `ComputeHash()`:

```protobuf
message MomentumPQQCProto {
  uint64 epoch = 1;
  uint32 sig_alg_id = 2;               // 0x02 = FN-DSA-512 (default) or 0x04 = XMSS-SHAKE
  bytes signer_bitmap = 3;             // Active P_E bitset (>= zeta_E = 1,366 / 2,048 shares)
  repeated bytes raw_signatures = 4;   // Ordered 666B FN-DSA-512 sigs over ("zenon-mom-qc:v4" || Momentum.Hash)
}

message MomentumProto {
  uint64 version = 1;                  // 1=Origin, 2=DynamicPlasma, 3=StateRootSpork, 4=MomentumMahiPQSpork
  uint64 chain_identifier = 2;
  HashProto hash = 3;
  HashProto previous_hash = 4;
  uint64 height = 5;
  uint64 timestamp = 6;                // Strict integer Unix seconds (ZVM Paris Engine API safe)
  bytes data = 7;
  repeated AccountHeaderProto content = 8;
  HashProto changes_hash = 9;
  bytes public_key = 10;               // Used in v1..v3 (supports [algID] || PQPubKey in Phase 1A); empty in v4
  bytes signature = 11;                // Used in v1..v3 (supports [algID] || PQSig in Phase 1A); empty in v4
  uint64 next_fusion_price = 12;
  uint64 next_work_price = 13;

  // Version >= 3 (Phase 1A+ — Frozen smt-v1 SHA3-256 Sparse Merkle Root):
  HashProto state_root = 14;

  // Version == 4 (Phase 1B+ — Post-Quantum Momentum-Mahi Meta-DAG Projection):
  uint64 dag_epoch = 15;
  uint64 terminal_unit_ordinal = 16;
  HashProto unit_semantic_digest = 17; // Witness-excluded cut digest (HR-12)
  bytes author_bitmap = 18;            // SubDAG-only participating Pillars (C06)
  MomentumPQQCProto seal_qc = 19;      // ~14 KiB (N=30) to ~44.6 KiB (N=100), verified in ~0.35 ms on 4 cores!
}
```
