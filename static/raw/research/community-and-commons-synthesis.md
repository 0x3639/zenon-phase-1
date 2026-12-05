---
id: community-and-commons-synthesis
title: Community Roadmap, Frontier Vol. I–III, ZDC-MM-ER-01 & Zeno Synthesis
sidebar_label: Frontier, Zeno & PQ Synthesis
sidebar_position: 2
---

# Synthesis of `roadmap.zenon.foo`, `Frontier` (`TminusZ`), `Zeno-L2`, and Post-Quantum Research

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v4`):** **Zenon Phase 1** synthesizes and reconciles six streams of Zenon engineering: (1) [`roadmap.zenon.foo`](https://roadmap.zenon.foo/) `[R14]`, (2) `TminusZ`'s **Frontier** consensus & dissemination series (`RFC-00–05`, Vol. I–III, `ZDC-FRONTIER-MM4-HR-001`, `ZDC-MM-ER-01` `[R26–R30]`), (3) `DigitalSloth`'s [`Zeno-L2`](https://github.com/Zeno-L2) Proof-First domain architecture `[R36, R37]`, (4) NIST Post-Quantum Cryptography & `Ed25519-PoKoS` `[R43–R48]`, (5) Hostile Reviews Rounds 2 & 3 (`ZDC-ZP1-HR-001` `[R56]`, `ZDC-QS-DEEZ-HR-001` `[R57]`), and (6) the **Round-4 Independent Cryptographic & `go-zenon-v1` Source Audit (`R4-01..R4-09`)**.

---

## 1. Key Takeaways from `roadmap.zenon.foo` (`v4` Reconciled)

| Earlier Assumption (2020–2023) | Modernized Direction (`roadmap.zenon.foo`) | Reconciled `ZNN-SPEC-PHASE1-v4` Design |
|---|---|---|
| **Certified Narwhal & Tusk** | **Uncertified DAG (`Mysticeti` / `Mahi-Mahi`)** | **`Mahi-Mahi` (`Profile C-AS` `stride = 5` default) + `Steelhead` (`Profile B`, `ZP-Q11` gated)** over `M = 4,096` voting shares + pure-`SHA3` `HashRand-PQ` (`M_coin = 256`, `R4-05`). |
| **RandomX Client PoW** | **`Equi-X` Asymmetric Puzzle** | **Two-Stage `Equi-X` (`HashX` + `16B` index tree + `uint128` effort target `[E5]`)** (`< 25 µs` verify, `+272` witness plasma `H14`). |
| **Pillar-Run Extension Chains** | **Proof-Checked Domains (`Project Zeno`)** | Pillars never execute guest WASM/EVM bytecode (`INV-02`); `SettlementContract (#13)` verifies **`2^-128` QROM pure-`SHA3` `WHIR-SHA3-v1` STARKs (`<= 128 KiB`)** in `<= 3.5 ms` (`R4-04`). |
| **Merge-Mining & GG20 ECDSA** | **BTC Checkpoints + BitVM2 → Covenants** | `d_btc` `SHA-256d` SPV STARK + height-bounded `99B` BTC checkpoints (`M11, R4-09`) + `SHA-256` `HTLC` swaps + pre-CRQC `BitVM2` (`[E3]`) → contingent `BIP-360` + `OP_CAT` covenants (`H11`). |

---

## 2. `TminusZ/zenon-developer-commons` (`Frontier` Corpus & Hostile Reviews)

1. **Constitutional Invariants & Sovereign Raspberry Pi 5 Baseline (`RFC-00–05` `[R26]`):**
   * Enforces eight invariants: `INV-01` Safety, `INV-02` Sovereignty, `INV-03` Recoverability, `INV-04` Resource Boundedness, `INV-05` Economic Accessibility, `INV-06` Interoperability, `INV-07` Evolution, `INV-08` Falsifiability.
   * Freezes the **Sovereign Pillar Hardware Floor (`RFC-00`)**: **Raspberry Pi 5** (`4× Cortex-A76`, `8 GB RAM` / `<= 6.5 GB` RSS, `1 TB NVMe` / `<= 450 GB` rolling retention `B08, R4-07`, `100 Mbps` RX / `25 Mbps` TX / `<= 15 Mbps` framed control plane, `<= 12 W` power).
2. **Direct `1-Hop` Validator Mesh + `stride = 5` `HashRand-PQ` Coin (`M01, H16, R4-05`):**
   * Direct `1-hop` validator unicast (`0` GossipSub forwarding) + `13B` `IZ/parents/v2` bitmaps + `34 B/entry` delta `MAP_REPLY` + `1 Hz` (`stride = 5` non-overlapping wave) `HashRand-PQ` reveals keep `5 Hz` `Mahi-Mahi` control wire at **`5.32–6.37 Mbps` framed TX** (`N = 100`, plus `0.86–1.29 Mbps` `AVID` coin replenishment `R4-05`).
3. **Dissemination (`Vol. III` `[R28]`) & 3-Horizon Adapter (`ZDC-MM-ER-01` `[R29]`):**
   * Normal L1 batches use `NATIVE_FULL` possession (`0` `CustodyCert` overhead `H08`), while `DA_BATCHED` `Zeno` blobs (`>= 1 MiB`) and `ManifestV1` cold archives (`>= 4 MiB`) use bonded `M_slots = 100` `SHA3-256` `2D AVID` custody (`M08`).

---

## 3. `Zeno-L2` (`Proof-First Architecture`) + Post-Quantum Reconciliation

1. **Domain-Separated `smt-v1` State Tree (`Momentum v3`, `R4-07`):** Full-depth-256 binary `SHA3-256` Sparse Merkle Tree (`[0x00]` leaf / `[0x01]` internal domain prefixes + `32B` sibling bitmap `<= 1.2 KB` proofs), backed by the complete `SunsetAnchorCheckpoint -> EpochTerminalQC -> MomentumPQQC -> smt-v1` light-client chain (`H13, R4-07, R4-09`).
2. **Direct `ZK_VALIDITY` (`L1_NATIVE` + `DA_BATCHED`, `H03`):** Supports censorship-immune L1 forced inputs alongside high-throughput Sentinel-DA-batched rollup streams, with realistic Tier 1–3 proving profiles and `T_2 = 300 s` `S3` bounty escape (`H12`).
3. **True `2^-128` QROM Pure-`SHA3` `WHIR-SHA3-v1` L1 Verifier (`PQ-03, H02, H07, M10, R4-04`):** Replaces `BN254` Groth16 wrapping and forbids `Poseidon2` inside L1 receipts—verifying `57–86 KiB` (`<= 128 KiB` cap) pure-`SHA3-256` STARKs (`<= 8,000` Keccak perms) inside a zero-alloc `256 KiB` arena in `<= 3.5 ms` on Cortex-A76 (`~1.2 ms` typical).
