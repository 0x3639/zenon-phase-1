---
id: community-and-commons-synthesis
title: Community Roadmap, Frontier Vol. I–III, ZDC-MM-ER-01 & Zeno Synthesis
sidebar_label: Frontier, Zeno & PQ Synthesis
sidebar_position: 2
---

# Synthesis of `roadmap.zenon.foo`, `Frontier` (`TminusZ`), `Zeno-L2`, and Post-Quantum Research

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v2`):** **Zenon Phase 1** synthesizes and reconciles five streams of Zenon engineering: (1) [`roadmap.zenon.foo`](https://roadmap.zenon.foo/) `[R14]`, (2) `TminusZ`'s **Frontier** consensus & dissemination series (`RFC-00–05`, Vol. I–III, `ZDC-FRONTIER-MM4-HR-001`, `ZDC-MM-ER-01` `[R26–R30]`), (3) `DigitalSloth`'s [`Zeno-L2`](https://github.com/Zeno-L2) Proof-First domain architecture `[R36, R37]`, (4) NIST Post-Quantum Cryptography & `Ed25519-PoKoS` `[R43–R48]`, and (5) the Round-2 Consolidated Hostile Review **`ZDC-ZP1-HR-001` `[R56]`**.

---

## 1. Key Takeaways from `roadmap.zenon.foo` (`v2` Reconciled)

| Earlier Assumption (2020–2023) | Modernized Direction (`roadmap.zenon.foo`) | Reconciled `ZNN-SPEC-PHASE1-v2` Design |
|---|---|---|
| **Certified Narwhal & Tusk** | **Uncertified DAG (`Mysticeti` / `Mahi-Mahi`)** | **`Mahi-Mahi` (`Profile C-AS` shipping default) + `Steelhead` (`Profile B`, `ZP-Q11` refinement-gated)** over `M = 4,096` shares (`B04, H10`). |
| **RandomX Client PoW** | **`Equi-X` Asymmetric Puzzle** | **Two-Stage `Equi-X` (`HashX` + `16B` index tree + `uint128` effort target `[E5]`)** (`< 25 µs` verify, `+272` witness plasma `H14`). |
| **Pillar-Run Extension Chains** | **Proof-Checked Domains (`Project Zeno`)** | Pillars never execute guest WASM/EVM bytecode (`INV-02`); `SettlementContract (#13)` verifies **pure-`SHA3` `WHIR-SHA3-v1` STARKs (`<= 128 KiB`)** in `<= 2.5 ms` (`H02, H07, M10`). |
| **Merge-Mining & GG20 ECDSA** | **BTC Checkpoints + BitVM2 → Covenants** | `d_btc` `SHA-256d` SPV STARK + `99B` BTC checkpoints (`M11`) + `SHA-256` `HTLC` swaps + pre-CRQC `BitVM2` (`1-of-N` `[E3]`) → contingent `BIP-360` + `OP_CAT` covenants (`H11`). |

---

## 2. `TminusZ/zenon-developer-commons` (`Frontier` Corpus & Hostile Reviews)

1. **Constitutional Invariants & Sovereign Raspberry Pi 5 Baseline (`RFC-00–05` `[R26]`):**
   * Enforces eight invariants: `INV-01` Safety, `INV-02` Sovereignty, `INV-03` Recoverability, `INV-04` Resource Boundedness, `INV-05` Economic Accessibility, `INV-06` Interoperability, `INV-07` Evolution, `INV-08` Falsifiability.
   * Freezes the **Sovereign Pillar Hardware Floor (`RFC-00`)**: **Raspberry Pi 5** (`4× Cortex-A76`, `8 GB RAM` / `<= 6.5 GB` RSS, `1 TB NVMe` / `<= 450 GB` rolling retention `B08`, `100 Mbps` RX / `25 Mbps` TX / `<= 15 Mbps` framed control plane, `<= 12 W` power).
2. **Direct `1-Hop` Validator Mesh + Equivocation-Only `MAP_REPLY` (`M01, H16`):**
   * Direct `1-hop` validator unicast (`0` GossipSub forwarding) + `13B/50B` `IZ/parents/v2` bitmaps + `34 B/entry` delta `MAP_REPLY` keep `5 Hz` `Mahi-Mahi` control wire at **`6.19 Mbps` framed TX** (`N = 100`).
3. **Dissemination (`Vol. III` `[R28]`) & 3-Horizon Adapter (`ZDC-MM-ER-01` `[R29]`):**
   * Normal L1 batches use `NATIVE_FULL` possession (`0` `CustodyCert` overhead `H08`), while `DA_BATCHED` `Zeno` blobs (`>= 1 MiB`) and `ManifestV1` cold archives (`>= 4 MiB`) use bonded `M_slots = 100` `SHA3-256` `2D AVID` custody (`M08`).

---

## 3. `Zeno-L2` (`Proof-First Architecture`) + Post-Quantum Reconciliation

1. **Frozen `smt-v1` State Tree (`Momentum v3`):** Full-depth-256 binary `SHA3-256` Sparse Merkle Tree (`EmptyHash = [32]byte{0}`), backed in `v2` by the complete `Genesis -> EpochTerminalQC -> MomentumPQQC -> smt-v1` light-client chain (`H13`).
2. **Direct `ZK_VALIDITY` (`L1_NATIVE` + `DA_BATCHED`, `H03`):** Supports censorship-immune L1 forced inputs alongside high-throughput Sentinel-DA-batched rollup streams, with realistic Tier 1–3 proving profiles and `T_2 = 300 s` `S3` bounty escape (`H12`).
3. **Pure-`SHA3` `WHIR-SHA3-v1` L1 Verifier (`PQ-03, H02, H07, M10`):** Replaces `BN254` Groth16 wrapping and forbids `Poseidon2` inside L1 receipts—verifying `<= 128 KiB` pure-`SHA3-256` STARKs inside a zero-alloc `256 KiB` arena in `<= 2.5 ms` pure Go.
