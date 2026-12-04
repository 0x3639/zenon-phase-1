---
id: formal-verification-and-fuzzing
title: 6-State Closure Taxonomy, Bend + Lean Proofs & Gates G1–G10 + ZP-Q11–Q22
sidebar_label: Gates G1–G10 & ZP-Q11–Q22
sidebar_position: 3
---

# 6-State Closure Taxonomy, `Bend + Lean` Proofs & Qualification Gates (`G1–G10` + `ZP-Q11–Q22`)

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v2`):** Adopting `ZDC-ZP1-HR-001 §5–§6` verbatim, **Zenon Phase 1 `v2`** replaces binary `"CLOSED"` claims with a strict **6-State Closure Vector** (`OPEN -> SPEC-RESOLVED -> IMPLEMENTED -> PROVEN -> PHYSICALLY QUALIFIED -> CLOSED`) and expands the 10-gate qualification ladder (`G1–G10`) with all **12 Supplemental Adversarial Gates (`ZP-Q11` – `ZP-Q22`)**. **No Spork may activate on mainnet until every applicable `G*` and `ZP-Q*` gate reaches `CLOSED`.**

---

## 1. Mandatory 6-State Audit Closure Taxonomy (`ZDC-ZP1-HR-001 §5`)

To prevent treating specification prose edits as completed code or hardware evidence, every hostile-review finding across all iterations is tracked along six explicit lifecycle states:

| Closure State | Required Falsifiable Artifact |
|:---:|---|
| **`OPEN`** | Confirmed defect or underspecification without normative specification text. |
| **`SPEC-RESOLVED`** | Normative specification updated in `zenon-phase-1` with byte-exact formulas, state machines, and internally consistent arithmetic (`0` contradictions). |
| **`IMPLEMENTED`** | Clean-room `CGO_ENABLED=0` Go (`go-zenon-v1`) and/or Rust (`zenon-rs`, `zeno-stf`) implementation merged with deterministic unit + golden-vector tests. |
| **`PROVEN`** | Mechanized `Bend 2.0.40 + Lean 4.34.0` / `TLA+` / `Apalache` theorem or cryptographic soundness bound discharged with `0` `sorry` axioms. |
| **`PHYSICALLY QUALIFIED`** | Sustained 24h+ benchmark/fault-injection run on physical `RFC-00` hardware (`>= 3` Raspberry Pi 5 `8 GB` nodes over shaped `100/25 Mbps` WAN). |
| **`CLOSED`** | All four upstream artifacts (`SPEC-RESOLVED + IMPLEMENTED + PROVEN + PHYSICALLY QUALIFIED`) archived and hash-pinned in CI. |

---

## 2. Core 10-Gate Mainnet Qualification Ladder (`G1–G10`, Updated for `v2`)

| Gate | Falsifiable Pass Criterion (`ZNN-SPEC-PHASE1-v2`) | Scope |
|:---:|---|---|
| **`G1`** | **Pinned Commits & Cross-Language Golden Wire Vectors:** Byte-identical `Go 1.27+` (`go-zenon-v1`) and Rust (`zenon-rs`, `zeno-stf`) vectors across `AccountBlock v2`, `Momentum v3/v4`, `CompactDagVertex v2`, `ZenonCommitStateProto` (`1,538 B`), `99B` checkpoints, and `smt-v1`. | All Layers |
| **`G2`** | **Exhaustive Small-State Model Checking (`n = 4, 7`):** Exhaustive permutation check of `Mahi-Mahi` (`Profile C-AS`) wave commits and (if enabled) `Profile B` `DirectSkip` (`C02`) & `r + 3` maturity (`C01`). | Consensus |
| **`G3`** | **Lossless `13B/50B` Ordered Parent Bitmap & `34B` Delta `MAP_REPLY` Parity (`H16`):** `100%` identical traversals vs. uncompressed engine under `15%` delayed parents and `33` simultaneous equivocators within `< 0.2 Mbps` `Class 0` budget. | Consensus |
| **`G4`** | **Asynchronous Prefix Liveness & Pipelined `GF(2^256)` `RLC` `AVSS` Coin (`B01–B03, H05`):** Verified `epsilon > 0` wave progress under adaptive censorship, `1-bit` unique `S_w` interpolation (`T_coin = 1,366`), and `< 64 MB` RSS streamed `256`-wave `RBC` replenishment. | Consensus |
| **`G5`** | **Quantized `M = 4,096` Share Intersection & `2D AVID` Custody (`B04, H08, M08`):** Verified `2 * 2,731 - 4,096 == 1,366 == T_coin` across skewed stake distributions (`min w_i >= ceil(W/4096)`) and malicious `2D AVID` codeword injection. | Consensus & DA |
| **`G6`** | **3-Horizon Crash Recovery, `qc_wal` & `xmss_wal` (`H09, M04`):** `SIGKILL` / power-cut fault injection around Pebble `WriteBatch(Sync: true)`, `qc_wal` single-vote height lock, and `xmss_wal` `fdatasync` leaf high-water mark (`0` double-signs). | Storage & WAL |
| **`G7`** | **Disjoint-Commuting `F1 == F0` & `H_inc + 1` Rotation (`B05, M05`):** `256`-striped user execution + sequential Embedded Contract fold matches `SerialOracle F0` byte-for-byte across concurrent `RotateKey`, `RescueWithPoKoS`, and stale-`MomentumAcknowledged` attacks. | VM & Projection |
| **`G8`** | **Physical Raspberry Pi 5 WAN Qualification (`B08, M01`):** `>= 3` Pi 5 (`8 GB`, `1 TB` NVMe) nodes over shaped `100/25 Mbps` (`100–250 ms` RTT) sustaining 24h mixed load (`5 Hz` direct mesh + `1 Hz` QC + `AVSS` + `WHIR-SHA3-v1`) within `<= 6.5 GB` RSS, `<= 15 Mbps` control TX, and `<= 450 GB` projected steady-state NVMe. | Hardware Gate |
| **`G9`** | **Post-Quantum & `Equi-X` Fuzzing Gate (`H14, M12`):** `10^8` differential Go/Rust fuzz iterations for `Go 1.27` `crypto/mldsa`, pinned `fn-dsa v0.3` (`0` FPU instructions!), `SLH-DSA-128s`, `Equi-X` (`[E5]`) two-stage difficulty check, and Two-Lane `WitnessPlasma`. | Post-Quantum L1 |
| **`G10`** | **Pure-`SHA3` `WHIR-SHA3-v1` Soundness & Zero-Alloc Arena Audit (`H02, H07, M10`):** External cryptographic audit + mutation testing confirming `<= 2^-128` QROM soundness, `0` `Poseidon2` dependencies, `<= 131,072 B` cap, `0` heap allocs, and `<= 2.5 ms` Pi 5 runtime. | Proof-First ZK |

---

## 3. Supplemental Adversarial Gates (`ZP-Q11` – `ZP-Q22`, Adopted from `ZDC-ZP1-HR-001 §6`)

| Gate | Falsifiable Pass Criterion (`ZDC-ZP1-HR-001 §6` Mandate) | Blocks Stage |
|:---:|---|:---:|
| **`ZP-Q11`** | **Mechanized `Profile B` (`Steelhead`) Refinement Proof (`H10`):** TLA+/Apalache + Lean 4 refinement proving `LEDGER`/`CONTROL` safety & async liveness over compact ancestry + `M = 4,096` shares + `RLC` `AVSS`. *(Until `ZP-Q11` passes, `Profile C-AS` `Mahi-Mahi` is mandatory!)* | `Profile B` Opt-In |
| **`ZP-Q12`** | **Skewed-Stake Whale Coin Reveal Bound (`B01`):** Benchmark & wire-cap test proving a `10%–25%` stake whale's `PQCoinShareBundleProto` (`32B * s_i + 1,280B`) stays `<= 42 KiB` and never breaches Pi 5 `25 Mbps` TX. | Phase 1B |
| **`ZP-Q13`** | **`AVSS` Memory, `RBC` Replenishment & Bad-Dealer Exclusion (`B02, B03`):** Adversarial test with `33%` Byzantine dealers corrupting `ML-KEM-768` shares under unbounded delay, proving `< 64 MB` dealer RSS and `0` coin-exhaustion deadlocks across `10` consecutive `256`-wave bank rollovers. | Phase 1B |
| **`ZP-Q14`** | **End-to-End `MomentumPQQC` Formation & Equivocation Slash (`H09`):** Chaos test across partitions/burst cuts verifying `100%` unique `Momentum.Hash` QCs, `qc_wal` crash safety, monotonic `TimestampUnix`, and `0.65 Mbps` `/znn/dag/qc/v2` wire bound. | Phase 1B |
| **`ZP-Q15`** | **Direct Mesh Topology & `XMSS-SHAKE_22` Emergency Failover (`M01, M04`):** Live `N = 100` shaped network test measuring framed QUIC/Yamux bytes (`<= 8.5 Mbps` at `5 Hz` `FN-DSA` and `<= 6.5 Mbps` at `2 Hz` `XMSS-SHAKE_22`) + `SIGKILL` WOTS+ leaf-uniqueness test. | Phase 1B |
| **`ZP-Q16`** | **`AuthRegistry (#14)` Adversarial State-Machine & `H_inc + 1` Suite (`B05`):** Property tests attempting stale-`MomentumAcknowledged` key bypass, overlapping pending rotations, rogue-key PoP replay, and relayer front-running of `RescueWithPoKoS` (`0` bypasses). | Phase 1A |
| **`ZP-Q17`** | **Two-Lane Dynamic Plasma & `PoKoS` Anti-Starvation Simulation (`H01, H02`):** Sustained `SubmitBatch` saturation (`100` queued `128 KiB` proofs) proving `PoKoS` rescues still confirm every `1.0 s` (`1` reserved slot) alongside `>= 75` user blocks/s. | Phase 1A / 1C |
| **`ZP-Q18`** | **Sovereign Pi 5 `1-Year` Accelerated Storage & RAM Projection (`B08`):** Accelerated `31.5M`-Momentum retention/compaction soak plus `10M`-account `Equi-X` dust-creation test proving `<= 450 GB` NVMe and `<= 320 MB` `pubKeyHash` RAM cache. | Phase 1B |
| **`ZP-Q19`** | **`Equi-X` (`[E5]`) + `306B` Hash + `WitnessPlasma` Conformance (`H14`):** Cross-language Go/Rust vector suite verifying `HashX` compilation rejection, `EquiXSolution[16]` tree order, `uint128` difficulty effort product, and `+272` plasma accounting. | Phase 1A |
| **`ZP-Q20`** | **`WHIR-SHA3-v1` Worst-Case Verifier & Real Prover Benchmark (`H07, H12`):** Crafted maximal `131,072 B` adversarial proof fuzzing on Pi 5 (`<= 2.5 ms`, `0` heap allocs) + published reproducible `zeno-stf` Tier 1/2/3 wall-clock prove benchmarks. | Phase 1C |
| **`ZP-Q21`** | **`ChannelContract (#15)` & `SigLock` Formal Conservation & Snipe Suite (`B06, B07, B09, M07`):** Lean 4 conservation proof (`balA + balB + htlcSum == locked`) + adversarial last-second stale-close / HTLC-timeout race tests (`GraceExtension = 3,600` verified). | Phase 1D |
| **`ZP-Q22`** | **Reproducible `Phase 1.0` `go-zenon` vs. `go-zenon-v1` Benchmark (`whitepaper-vs-mainnet`):** Published open-source benchmark harness reproducing sync, `pebble/v2` commit, and parallel verification speedups on identical hardware against legacy `go-zenon`. | Phase 1.0 |

---

## 4. Extended `Bend 2.0.40 + Lean 4.34.0` Proof Suites (`test/bend/`)

Building atop `go-zenon-v1`'s `300` Lean-checked laws:
1. **Suite 12 (`dag_m4096_and_avss`):** `m4096_quorum_coin_identity` (`2*2731 - 4096 = 1366`, `B04`), `mahi_wave_safety`, and `avss_rlc_unique_interpolation` (`B01`).
2. **Suite 13 (`adapter_qc_and_hfork`):** `witness_excluded_unit_identity`, `qc_single_vote_uniqueness` (`H09`), `hfork_wallclock_preservation` (`H15`), and `disjoint_stripes_commute_with_f0` (`M05`).
3. **Suite 14 (`smt_v1_and_settlement`):** `smt_v1_zero_empty_soundness`, `five_state_credit_conservation`, and `settlement_escrow_minted_conservation`.
4. **Suite 15 (`pq_auth_and_channels`):** `h_inc_plus_1_key_immutability` (`B05`), `two_lane_plasma_includability` (`H02`), and `channel_htlc_conservation` (`B09`).
