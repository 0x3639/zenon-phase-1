---
id: community-and-commons-synthesis
title: Community Roadmap, Frontier Vol. I–III, ZDC-MM-ER-01 & Zeno Synthesis
sidebar_label: Frontier, Zeno & PQ Synthesis
sidebar_position: 2
---

# Synthesis of `roadmap.zenon.foo`, `Frontier` (`TminusZ`), `Zeno-L2`, and `zenon-post-quantum`

> **60-Second TL;DR:** **Zenon Phase 1** synthesizes and reconciles four independent streams of Zenon engineering: (1) [`roadmap.zenon.foo`](https://roadmap.zenon.foo/) `[R14]`, (2) `TminusZ`'s **Frontier** consensus & dissemination series (`RFC-00–05`, Vol. I–III, `ZDC-FRONTIER-MM4-HR-001`, `ZDC-MM-ER-01` `[R26–R30]`), (3) `DigitalSloth`'s [`Zeno-L2`](https://github.com/Zeno-L2) Proof-First domain architecture `[R36, R37]`, and (4) [`0x3639/zenon-post-quantum`](https://github.com/0x3639/zenon-post-quantum) `[R41–R50]`. Where those tracks previously diverged on Spork IDs, `Momentum` versions, validator signature sizes, and pairing-based SNARKs/coins, Phase 1 establishes one self-consistent specification.

---

## 1. Key Takeaways from `roadmap.zenon.foo`

| Earlier Assumption (2020–2023) | Modernized Direction (`roadmap.zenon.foo`) | Reconciled `Zenon Phase 1` Design |
|---|---|---|
| **Certified Narwhal & Tusk** | **Uncertified DAG (`Mysticeti` / `Mahi-Mahi`)** | **Source-Native `Steelhead` (`3Δ`) + `Mahi-Mahi` (`5Δ` async)**—preserving mandatory asynchronous liveness without per-vertex QCs. |
| **RandomX Client PoW** | **`Equi-X` Asymmetric Puzzle** | **`Equi-X`** (`HashX` + `Equihash(60,3)` `[R7, R8]`) verifies in `~50 µs` with `2 MiB` RAM (~20,000 feeless PoW checks/s/core), while `SHA3-256` PoW links remain Grover-safe. |
| **Pillar-Run Extension Chains** | **Proof-Checked Domains (`Project Zeno`)** | Pillars never execute guest WASM/EVM bytecode (`INV-02`); `SettlementContract (#13)` verifies **pure-hash `WHIR`/`Plonky3` STARKs** in `~2 ms`. |
| **Merge-Mining & GG20 ECDSA** | **BTC Checkpoints + BitVM2 → Covenants** | `d_btc` `SHA-256d` SPV proven in PQ-STARK + `HTLC`/Lightning + `BitVM2` vaults upgrading to keyless **Bitcoin `BIP-360 P2MR` + `OP_CAT` STARK covenants**. |

---

## 2. `TminusZ/zenon-developer-commons` (`Frontier` Corpus)

1. **Constitutional Invariants & Sovereign Raspberry Pi 5 Baseline (`RFC-00–05` `[R26]`):**
   * Enforces eight invariants: `INV-01` Safety, `INV-02` Sovereignty, `INV-03` Recoverability, `INV-04` Resource Boundedness, `INV-05` Economic Accessibility, `INV-06` Interoperability, `INV-07` Evolution, `INV-08` Falsifiability.
   * Freezes the **Sovereign Pillar Hardware Floor (`RFC-00`)**: **Raspberry Pi 5** (`4× Cortex-A76`, `8 GB RAM` / `<= 6.5 GB` RSS, `1 TB NVMe` / `<= 150 TB/yr` writes, `100 Mbps` ingress / `25 Mbps` egress / `<= 15 Mbps` framed control plane, `12 W` power) across skewed stake profiles (`A100`, `C200`, `B400`).
2. **Compact-Dense Parent Bitmaps vs. Sparse `Bluestreak` (`Vol. I–II` `[R27, R32]`):**
   * Replaces explicit parent hash arrays (`177–222 Mbps` at `N=400`) with **`IZ/parents/v2` (`50 B` round `r-1` authority bitmap + `32 B` `OrderedParentRoot`)**, cutting parent-reference wire load by `~50x` while preserving exact dense causal edges.
   * Preserves **`ZVM` Paris Engine API compatibility (`ZC-01–10`)** by projecting public `Momentum v4` blocks at `1.0 s` integer Unix-second cadence (`HR-12`).
3. **Dissemination (`Vol. III` `[R28]`) & Reconciliation (`ZDC-MM-ER-01` `[R29]`):**
   * Adopts the **`Q1` Untrusted Sentinel Sidecar (`D1`)** with `10%` `D0` Direct Pillar Bypass, `go-zenon-v1`'s `25 Mbps` TX / `100 Mbps` RX root shaper, and **`SHA3-256` `2D AVID` (`R6`)** erasure-coded dispersal.
   * Adopts `ZDC-MM-ER-01`'s 3-horizon **Engine-Neutral Adapter (`F0` ordered DAG → `F1` `1.0 s` `Momentum v4` → `F2` `MomentumQC`)** running **Source-Native `Steelhead` (`Profile B`)** + **Source-Native `Mahi-Mahi` (`Profile C-AS`)**.

---

## 3. `Zeno-L2` (`Proof-First Architecture`) + Post-Quantum Reconciliation

Inspecting [`Zeno-L2/zeno-docs`](https://github.com/Zeno-L2/zeno-docs) (`phase-1/SPEC.md`, `phase-2/SPEC.md`, `research/proving/R1–R9` `[R36, R37]`) establishes the exact Proof-First contracts adopted—and quantum-hardened—in **Zenon Phase 1**:

1. **Frozen `smt-v1` State Tree (`Momentum v3`):** Full-depth-256 binary `SHA3-256` Sparse Merkle Tree (`EmptyHash = [32]byte{0}`, unprefixed `SHA3-256(path || value)` and `SHA3-256(L || R)`), shared across L1 `NodeTree` and L2 `CompactTree` (`smt-v1-test-vectors.json`).
2. **Skipping Mainnet Attestation (`DT-1`) → Direct `ZK_VALIDITY`:** `Zeno-L2` testnet single-executor `ATTESTATION` remains strictly devnet/testnet; mainnet activates `SettlementContract (#13)` directly under **`ZK_VALIDITY`**, where `SubmitBatch` proof verification = immediate finality (`S1`), with round-robin Pillar primaries (`S2`) and permissionless prover fallback (`S3`).
3. **Critical Post-Quantum Upgrade Over `Zeno` `R1`/`R4` (`PQ-03`):**
   * `Zeno` `R1` originally proposed wrapping STARK execution receipts into **`BN254` Groth16 (`~260 B`) or PLONK (`~868 B`)** solely to fit inside `go-zenon`'s `16 KiB` `MaxDataLength`.
   * Because **Shor's algorithm breaks `BN254` in polynomial time** (allowing forged `SubmitBatch` proofs to drain all custodied `ZNN`, `QSR`, and `zBTC`), **Zenon Phase 1 replaces `BN254` wrapping on L1 with a dedicated prunable `ProofWitness` field (`<= 256 KiB`) verifying pure-hash `WHIR` / `Plonky3` FRI-STARKs (`SHA3-256` / `Keccak-f[1600]`, `~2 ms` pure Go, zero trusted setup)**.
4. **Decoupled Rollout Invariant:** Phase 1A (`StateRoot + PQ Accounts`) and Phase 1B (`PQ Momentum-Mahi v4`) ship **with zero dependency on `Zeno` off-chain provers**, while guaranteeing 100% byte-for-byte readiness when Phase 1C (`ProofFirstZenoSpork`) activates.
