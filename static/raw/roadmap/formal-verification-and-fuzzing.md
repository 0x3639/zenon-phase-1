---
id: formal-verification-and-fuzzing
title: 6-State Closure Taxonomy, Bend + Lean Proofs & Gates G1–G10 + ZP-Q11–Q26
sidebar_label: Gates G1–G10 & ZP-Q11–Q26
sidebar_position: 3
---

# 6-State Closure Taxonomy, `Bend + Lean` Proofs & Qualification Gates (`G1–G10` + `ZP-Q11–Q26`)

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v3`):** Governed by the **6-State Closure Taxonomy** (`OPEN -> SPEC-RESOLVED -> IMPLEMENTED -> PROVEN -> PHYSICALLY QUALIFIED -> CLOSED`), **Zenon Phase 1 `v3`** enforces **26 conjunctive qualification gates**: core gates **`G1–G10`**, Round-2 supplemental gates **`ZP-Q11–Q22`** (`ZDC-ZP1-HR-001`), and Round-3 supplemental post-quantum & sunset gates **`ZP-Q23–Q26`** (`ZDC-QS-DEEZ-HR-001`). **No Spork may activate on mainnet until every applicable gate reaches `CLOSED`.**

---

## 1. Mandatory 6-State Audit Closure Taxonomy

| Closure State | Required Falsifiable Artifact |
|:---:|---|
| **`OPEN`** | Confirmed defect or underspecification without normative specification text. |
| **`SPEC-RESOLVED`** | Normative specification updated in `zenon-phase-1` with byte-exact formulas, state machines, and internally consistent arithmetic (`0` contradictions). |
| **`IMPLEMENTED`** | Clean-room `CGO_ENABLED=0` Go `1.27+` (`go-zenon-v1`) and/or Rust (`zenon-rs`, `zeno-stf`) implementation merged with deterministic unit + golden-vector tests. |
| **`PROVEN`** | Mechanized `Bend 2.0.40 + Lean 4.34.0` / `TLA+` / `Apalache` theorem or cryptographic soundness bound discharged with `0` `sorry` axioms. |
| **`PHYSICALLY QUALIFIED`** | Sustained 24h+ benchmark/fault-injection run on physical `RFC-00` hardware (`>= 3` Raspberry Pi 5 `8 GB` nodes over shaped `100/25 Mbps` WAN). |
| **`CLOSED`** | All four upstream artifacts (`SPEC-RESOLVED + IMPLEMENTED + PROVEN + PHYSICALLY QUALIFIED`) archived and hash-pinned in CI. |

---

## 2. Core 10-Gate Mainnet Qualification Ladder (`G1–G10`)

| Gate | Falsifiable Pass Criterion (`ZNN-SPEC-PHASE1-v3`) | Scope |
|:---:|---|---|
| **`G1`** | **Pinned Commits & Cross-Language Golden Wire Vectors:** Byte-identical `Go 1.27+` (`AssertMLDSAReady` KAT `621b16f8...`, golden `0x02` `z1qgyf208a5...` vector `N02`) and Rust vectors across `AccountBlock v2`, `179B` PoP (`M06`), `ZenonCommitStateProto` (`1,538 B`), `99B` checkpoints, and `smt-v1`. | All Layers |
| **`G2`** | **Exhaustive Small-State Model Checking (`n = 4, 7`):** Exhaustive permutation check of `Mahi-Mahi` (`Profile C-AS`) wave commits and (if enabled) `Profile B` `DirectSkip` (`C02`) & `r + 3` maturity (`C01`). | Consensus |
| **`G3`** | **Lossless `13B/50B` Ordered Parent Bitmap & `34B` Delta `MAP_REPLY` Parity (`H16`):** `100%` identical traversals vs. uncompressed engine under `15%` delayed parents and `33` simultaneous equivocators within `< 0.2 Mbps` `Class 0` budget. | Consensus |
| **`G4`** | **Asynchronous Prefix Liveness & Pipelined `GF(2^256)` `RLC` `AVSS` Coin (`B01–B03, H05`):** Verified `epsilon > 0` wave progress, `1-bit` unique `S_w` interpolation (`T_coin = 1,366`), and `< 64 MB` RSS streamed `256`-wave `RBC` replenishment. | Consensus |
| **`G5`** | **Quantized `M = 4,096` Share Intersection & `2D AVID` Custody (`B04, H08, M08`):** Verified `2 * 2,731 - 4,096 == 1,366 == T_coin` across skewed stake distributions (`min w_i >= ceil(W/4096)`) and malicious `2D AVID` codeword injection. | Consensus & DA |
| **`G6`** | **3-Horizon Crash Recovery, `qc_wal` & `xmss_wal` (`H09, M04`):** `SIGKILL` fault injection around Pebble `WriteBatch(Sync: true)`, `qc_wal` single-vote height lock, and `xmss_wal` `fdatasync` leaf high-water mark (`0` double-signs). | Storage & WAL |
| **`G7`** | **Disjoint-Commuting `F1 == F0`, `H_inc + 1` & 8-Tuple `PreverifiedBlock` (`B03, B05, M01, M05`):** `256`-striped user execution + sequential Embedded Contract fold matches `SerialOracle F0` byte-for-byte across competing `RotateKey` generations, `PrecommitKey`, and ABA cache-poisoning attempts. | VM & Projection |
| **`G8`** | **Physical Raspberry Pi 5 WAN Qualification (`B08, M01, M02`):** `>= 3` Pi 5 (`8 GB`, `1 TB` NVMe) nodes over shaped `100/25 Mbps` (`100–250 ms` RTT) sustaining 24h mixed valid + malformed-witness attack load within `<= 6.5 GB` RSS, `<= 15 Mbps` control TX, and `<= 450 GB` projected NVMe. | Hardware Gate |
| **`G9`** | **Post-Quantum, `/znn/tls-pq/1.0.0` & `Equi-X` Fuzzing Gate (`H14, M04, M08`):** `10^8` differential Go/Rust fuzz iterations for `Go 1.27+` `crypto/mldsa`, provisional `fn-dsa v0.3` (`0` FPU instructions!), `SLH-DSA-128s`, `/znn/tls-pq/1.0.0` downgrade rejection, and `Equi-X` `[E5]`. | Post-Quantum L1 |
| **`G10`** | **Pure-`SHA3` `WHIR-SHA3-v1` Soundness & Zero-Alloc Arena Audit (`H02, H07, M10`):** External cryptographic audit + mutation testing confirming `<= 2^-128` QROM soundness, `0` `Poseidon2` dependencies, `<= 131,072 B` cap, and `0` heap allocs. | Proof-First ZK |

---

## 3. Supplemental Adversarial Gates (`ZP-Q11` – `ZP-Q26`, Rounds 2 & 3)

| Gate | Falsifiable Pass Criterion | Blocks Stage |
|:---:|---|:---:|
| **`ZP-Q11`** | **Mechanized `Profile B` (`Steelhead`) Refinement Proof (`H10`):** TLA+/Lean refinement proof; until `CLOSED`, `Profile C-AS` (`Mahi-Mahi`) is mandatory. | `Profile B` Opt-In |
| **`ZP-Q12`** | **Skewed-Stake Whale Coin Reveal Bound (`B01`):** Proves `10%–25%` whale `PQCoinShareBundleProto` stays `<= 42 KiB`. | Phase 1B |
| **`ZP-Q13`** | **`AVSS` Memory, `RBC` Replenishment & Bad-Dealer Exclusion (`B02, B03`):** `< 64 MB` dealer RSS & `0` deadlocks across `10` bank rollovers with `33%` corrupt dealers. | Phase 1B |
| **`ZP-Q14`** | **End-to-End `MomentumPQQC` Formation & Equivocation Slash (`H09`):** `100%` unique `Momentum.Hash` QCs, `qc_wal` crash safety, and `0.65 Mbps` wire bound. | Phase 1B |
| **`ZP-Q15`** | **Direct Mesh Topology & `XMSS-SHAKE_22` Emergency Failover (`M01, M04`):** Live `N = 100` shaped test (`<= 6.51 Mbps` at `2 Hz` `XMSS-SHAKE_22`) + `SIGKILL` leaf-uniqueness check. | Phase 1B |
| **`ZP-Q16`** | **`AuthRegistry (#14)` Competing-Generation, `PrecommitKey` & `179B` PoP Suite (`B03, B05, M06`):** Exhaustive two-intent `Send->Receive` race, cross-genesis replay, and address-bricking rejection tests. | Phase 1A |
| **`ZP-Q17`** | **Two-Lane Dynamic Plasma, `0x1f->uint64` Mask & `PoKoS` Anti-Starvation (`H01, H02, M07`):** Saturated `SubmitBatch` queue test proving `1` reserved `PoKoS` slot/s + bit-exact Phase 0 `0x1f` replay parity. | Phase 1A / 1C |
| **`ZP-Q18`** | **Sovereign Pi 5 `1-Year` Accelerated Storage & RAM Projection (`B08`):** Proves `<= 450 GB` NVMe and `<= 320 MB` `pubKeyHash` RAM cache under `10M`-account dust pressure. | Phase 1B |
| **`ZP-Q19`** | **`Equi-X` (`[E5]`) + `306B` Hash + `WitnessPlasma` Conformance (`H14`):** Cross-language Go/Rust vector suite for `HashX` compilation, `uint128` effort target, and `+272` plasma. | Phase 1A |
| **`ZP-Q20`** | **`WHIR-SHA3-v1` Verifier & Real Client/Server Prover Benchmark (`B07, H07, H12, M11`):** Physical Pi 5 verifier (`<= 2.5 ms`, `0` allocs) + measured laptop/mobile `R_PoKoS` & Tier 1–3 `zeno-stf` benchmarks. | Phase 1A / 1C |
| **`ZP-Q21`** | **`ChannelContract (#15)`, `SigLock` & `256b` `HTLC` Conservation Suite (`B06, B07, B09, M07, M10`):** Lean 4 conservation proof + `GraceExtension = 3,600` anti-snipe & `92B` `SigLock` recipient-binding tests. | Phase 1D |
| **`ZP-Q22`** | **Reproducible `Phase 1.0` `go-zenon` vs. `go-zenon-v1` Benchmark:** Published open-source sync/storage/verification benchmark harness on identical hardware. | Phase 1.0 |
| **`ZP-Q23`** | **Era-Separated `H_inc` Sunset vs. `MomentumAcknowledged` Replay Suite (`DEEZ-B02, M09`):** Proves `Ed25519` (`0x00`) and `0x81` blocks referencing `H_ack < H_sunset` are rejected at `H_inc >= H_sunset` while historical `H_inc < H_sunset` sync replays cleanly, plus `>= 85%` stake-readiness spork gate test. | Phase 1E |
| **`ZP-Q24`** | **`pubKey_A`-Bound `R_PoKoS` Soundness & Cohort Conformance (`DEEZ-B06, B08, M05`):** QROM knowledge-soundness proof + test vectors verifying `32B` `expectedPubKeyA` binding on `Height >= 1` accounts (`~2^126` Grover), zero-balance sponsor submission, and `12/24`-word + `KeyFile` + raw `RFC 8032` seed coverage. | Phase 1A |
| **`ZP-Q25`** | **Post-CRQC `SunsetAnchorCheckpoint` Long-Range Fork Rejection (`DEEZ-B11`):** Adversarial genesis-sync test feeding a freshly booted node a forged Phase 0 `Ed25519` chain with higher classical slot count, proving `100%` rejection via `SunsetAnchorCheckpoint` + Bitcoin `99B` PoW verification. | Phase 1E |
| **`ZP-Q26`** | **Complete Embedded-Contract Classical Sunset & Zero-Stranded-Funds Drain (`DEEZ-B12`):** End-to-end state tests verifying `BridgeContract.Redeem`/`ChangeTssECDSAPubKey`, `SwapContract.RetrieveAssets`, `Pillar.RegisterLegacy`, and `PtlcContract` `{0,1,2}` `Unlock` are disabled at `H_inc >= H_sunset` while post-expiry `PtlcContract.Reclaim` returns 100% of funds. | Phase 1D / 1E |

---

## 4. Extended `Bend 2.0.40 + Lean 4.34.0` Proof Suites (`test/bend/`)

1. **Suite 12 (`dag_m4096_and_avss`):** `m4096_quorum_coin_identity` (`2*2731 - 4096 = 1366`), `mahi_wave_safety`, and `avss_rlc_unique_interpolation`.
2. **Suite 13 (`adapter_qc_and_hfork`):** `witness_excluded_unit_identity`, `qc_single_vote_uniqueness`, `hfork_wallclock_preservation`, and `disjoint_stripes_commute_with_f0`.
3. **Suite 14 (`smt_v1_and_settlement`):** `smt_v1_zero_empty_soundness`, `five_state_credit_conservation`, and `settlement_escrow_minted_conservation`.
4. **Suite 15 (`pq_auth_plasma_and_sunset`):** `h_inc_sunset_and_key_immutability` (`DEEZ-B02, B03`), `per_suite_witness_plasma_monotonicity` (`W_2 > W_1 >= 96` for fixed `(algID, hasProofWitness)`, `DEEZ-M07`), `two_lane_plasma_includability`, and `channel_htlc_conservation`.
