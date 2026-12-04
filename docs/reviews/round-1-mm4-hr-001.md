---
id: round-1-mm4-hr-001
title: "Round 1 Hostile Reviews: MM4-HR-001 (31 IDs), ZDC-MM-ER-01 & Cross-Stack PQ-01–10"
sidebar_label: "Round 1: MM4-HR-001 & PQ-01–10"
sidebar_position: 2
---

# Round 1 Hostile Review Record: `ZDC-FRONTIER-MM4-HR-001`, `ZDC-MM-ER-01` & `PQ-01–10`

> **Audit Provenance & Lifecycle Tracking (`ZDC-ZP1-HR-001 §5` Compliant):**
> - **Round 1A (`ZDC-FRONTIER-MM4-HR-001` + `ZDC-MM-ER-01`):** Conducted by `TminusZ` + `Neon` (Rounds 1–3) against `Momentum-Mahi v4`, producing `31` findings (`C01–C12`, `H01–H17`, `M01–M02`) and `12` adapter invariants (`HR-01–12`).
> - **Round 1B (`PQ-01 – PQ-10` Cross-Stack Audit):** Conducted when unifying `Momentum-Mahi v5`, `zenon-post-quantum`, and `Zeno-L2` into `ZNN-SPEC-PHASE1-v1`.
> - **Round 2 Re-Verification Note:** Where Round 2 (`ZDC-ZP1-HR-001`) identified that a Round-1 resolution was only **partially closed** in `v1` (specifically `PQ-02`/`C07` share congruence & `AVSS` sizing, `PQ-05` `AuthRegistry` `H_inc+1` & PoP, `PQ-07` `SigLock` vs `PTLC` naming & `ChannelContract`, `PQ-08` contingent `BIP-360`, `PQ-09` Two-Lane Plasma, `H08` Pi 5 `1 TB` NVMe budget, and `H14` `99 B` checkpoint length), the table below links directly to the completed `v2` upgrade!

---

## 1. Round 1B: Cross-Stack Post-Quantum × Consensus × Proof-First Ledger (`PQ-01` – `PQ-10`)

| ID | Severity | Original Cross-Stack Vulnerability | `ZNN-SPEC-PHASE1-v2` Normative Resolution | Gate(s) | Current State |
|:---:|:---:|---|---|:---:|:---:|
| **`PQ-01`** | **CRITICAL** | `ML-DSA-44` (`2,420 B`) on DAG vertices overflowed Sovereign Pi 5 `25 Mbps` TX cap. | `FN-DSA-512` (`666 B`) over direct `1-hop` validator mesh (`3.83–6.19 Mbps` at `5 Hz`) + dual-tree `2 Hz` `XMSS-SHAKE_22` (`5.57–6.51 Mbps`) fallback (`M01, M04`). | `G8, ZP-Q15` | `SPEC-RESOLVED` |
| **`PQ-02`** | **CRITICAL** | Shor breaks `BLS12-381` coins; concatenated PQ multi-sigs allow `2^88` subset grinding; `v1` `32,768`-wave `AVSS` had `2.15 GB` RAM & whale proof bloat. | Upgraded in `v2` (`B01–B04, H05`) to **`M = 4,096` shares + pipelined `256`-wave (`32 MiB`) `GF(2^256)` coin-free `RBC` `AVSS` + `1,280 B` `RLC` Module-SIS opening**. | `G4, ZP-Q12, ZP-Q13` | `SPEC-RESOLVED` |
| **`PQ-03`** | **CRITICAL** | `Zeno` `R1` `BN254` Groth16 wrapper is broken by Shor (`0` quantum bits). | Pure-`SHA3-256` **`WHIR-SHA3-v1`** (`<= 128 KiB` single proof in `256 KiB/s` lane, zero-alloc `256 KiB` arena, `<= 2.5 ms`, `0` `Poseidon2`/`BN254` `H02, H07, M10`). | `G10, ZP-Q20` | `SPEC-RESOLVED` |
| **`PQ-04`** | **HIGH** | Raw L1 PQ signatures (`667–2,421 B`) inflated batch bandwidth. | `DA_BATCHED` `Zeno` domains compress `1,000+` PQ sigs into one `90 KiB` (`92,160 B`) STARK (`26.3x` compression `M02, H03`) + `14d` L1 witness compaction (`B08`). | `G10, ZP-Q18` | `SPEC-RESOLVED` |
| **`PQ-05`** | **HIGH** | Intra-Momentum `RotateKey` raced Stage-2 parallel verify; sunset-only `PoKoS` exposed `H=0` keys. | Upgraded in `v2` (`B05, H06`) to strict **`InclusionMomentumHeight` (`H_inc + 1`)** promotion, two-slot `(active, pending)`, `115B` PoP, and Day-1 `PoKoS` (`1` reserved slot/s `H02`). | `G7, ZP-Q16, ZP-Q17` | `SPEC-RESOLVED` |
| **`PQ-06`** | **HIGH** | `uint8` `SporkMask` overflow; `#13` contract & `Momentum v3` version collisions. | `uint64 SporkMask`; `Settlement = #13`, `AuthRegistry = #14`, `Channel = #15`; `Momentum v3` (`smt-v1`) → `v4` (`1.0 s` DAG). | `G1` | `SPEC-RESOLVED` |
| **`PQ-07`** | **HIGH** | Sunsetting `secp256k1` `[k]G` PTLCs needed PQ edge channels & atomic routing. | Upgraded in `v2` (`B06, B07, B09, M07`) to **`ChannelContract (#15)`** 7-method state machine (`1,538 B` `fixed64`), `SHA-256` `HTLC` multi-hop, and recipient-bound PQ `SigLock`s `3..4`. | `ZP-Q21` | `SPEC-RESOLVED` |
| **`PQ-08`** | **HIGH** | Trusted `ML-DSA` TSS multisigs re-introduced custodial risk; Taproot faces long-exposure Shor risk. | Reconciled in `v2` (`H11`): `SHA-256` `HTLC` swaps (`100%` PQ today) + pre-CRQC `BitVM2` (`1-of-N` `[E3]`) → **contingent** `BIP-360 P2MR + OP_CAT` covenants (`OrderedVaultRedemption` fallback). | `G1, G10` | `SPEC-RESOLVED` |
| **`PQ-09`** | **MEDIUM** | `10 s` Dynamic Plasma constants mismatched `1.0 s` `Momentum v4` & `ProofWitness` size. | Upgraded in `v2` (`H01, H02`) to **Two-Lane `Momentum v4` admission** (`8.4M` BasePlasma + `256 KiB/s` `ProofWitness`, `<= 128 KiB`/proof, `PriceChangeDenominator = 200`). | `G9, ZP-Q17` | `SPEC-RESOLVED` |
| **`PQ-10`** | **MEDIUM** | Sentinel `D1` batch summaries & `2D AVID` certs used classical `Ed25519`/`BLS`. | `ML-DSA-44`/`FN-DSA-512` `WorkerBatchProto` (`NATIVE_FULL` on L1 `H08`) + bonded `FN-DSA-512` `CustodyCertProto` with objective equivocation slashing (`M08`). | `G5` | `SPEC-RESOLVED` |

---

## 2. Round 1A: `ZDC-FRONTIER-MM4-HR-001` (`31` IDs) & `ZDC-MM-ER-01` (`HR-01–12`)

### Critical Findings (`C01` – `C12`)

| ID | Summary | `ZNN-SPEC-PHASE1-v2` Resolution | Gate(s) | Current State |
|:---:|---|---|:---:|:---:|
| **`C01`** | Immature `r' >= r + 2` indirect anchor missed `r + 2` cert intersection. | Indirect anchor restricted strictly to `r' >= r + 3` (`ZP-Q11`-gated `Profile B`). | `G2, ZP-Q11` | `SPEC-RESOLVED` |
| **`C02`** | `DirectSkip` evaluated vacuously `true` on empty candidate sets. | Requires `>= 2,731 / 4,096` explicit negative `r + 1` certificates (`Profile B`). | `G2, ZP-Q11` | `SPEC-RESOLVED` |
| **`C03`** | Custom non-overlapping hybrid lacked async termination proof. | **`Mahi-Mahi` (`Profile C-AS`)** is mandatory shipping default; `Steelhead` (`Profile B`) gated on `ZP-Q11` (`H10`). | `G4, ZP-Q11` | `SPEC-RESOLVED` |
| **`C04`** | `2 Delta` FastPath `Send` lost to earlier-sorting equivocator. | Baseline enforces **Order-Then-Execute (`F1`)**; `1-RTT` instant UX served by `ChannelContract (#15)`. | `G7, ZP-Q21` | `SPEC-RESOLVED` |
| **`C05`** | Summary-only votes did not prove contextual validity. | Full contextual execution in `F1` + `batch_digest` binding `summaries_root`. | `G7` | `SPEC-RESOLVED` |
| **`C06`** | Out-of-cut equivocation gossip split `AuthorBitmap`. | `AuthorBitmap` inspects strictly vertices & proofs **inside canonical `SubDAG`**. | `G7` | `SPEC-RESOLVED` |
| **`C07`** | Skewed stake broke 1-share-per-Pillar coin thresholds (`v1` `M=2,048` off by 1). | Upgraded in `v2` (`B04`) to **`M_shares = 4,096`** (`Q_vote = 2,731`, `T_coin = 1,366`, `2*Q - M == T_coin`, `min w_i >= ceil(W/4096)`). | `G5` | `SPEC-RESOLVED` |
| **`C08`** | Failed DKG lacked stake-exit freeze; `v1` epoch coin risked exhaustion. | `Joint-Epoch Freeze` locks unbonding exits + continuous `256`-wave coin-free `RBC` `AVSS` replenishment (`B03`). | `G6, ZP-Q13` | `SPEC-RESOLVED` |
| **`C09`** | Stake-weighted DA receipts let 1 whale sign `< k` shards. | Decoupled `M_slots = 100` equal custody slots (`rank >= 67`, bonded & slashable `M08`). | `G5` | `SPEC-RESOLVED` |
| **`C10`** | 1D Reed-Solomon allowed inconsistent codewords. | `2D AVID` row/column local re-encoding check prior to `FN-DSA-512` slot signature. | `G5` | `SPEC-RESOLVED` |
| **`C11`** | Throwaway `2s` `Phase A` DPoS+QC lacked view-change safety proof. | `Phase A` deleted; Phase 1.0–1A keeps `10 s` `LegacyDposV1`, cutting cleanly to Phase 1B (`Momentum v4`). | `G1` | `SPEC-RESOLVED` |
| **`C12`** | `BitVM2` checking only `MomentumQC` let corrupt Pillars drain BTC. | Vault verifies **both** `MomentumPQQC` **and** `d_btc` `WHIR-SHA3-v1` SPV proof (`H11` pre-CRQC / contingent `BIP-360` noted). | `G10` | `SPEC-RESOLVED` |

### High, Medium & Adapter Findings (`H01` – `H17`, `M01` – `M02`, `HR-01` – `HR-12`)

| ID(s) | Summary | `ZNN-SPEC-PHASE1-v2` Resolution & Gate | Current State |
|:---:|---|---|:---:|
| **`H01–H04`** | Cross-epoch FastPath, Kahn equivalence, WAL/Pebble crash, `0`-indexed rounds. | `F1` baseline, disjoint-commuting `F1 == F0` (`M05`, `G7`), single `pebble.Batch(Sync: true)` before `AckPersisted` (`G6`), `0`-indexed rounds. | `SPEC-RESOLVED` |
| **`H05`** | Unaudited custom crypto risk. | `Go 1.27+` stdlib `crypto/mldsa` + `crypto/mlkem` (`M12`), pinned `fn-dsa v0.3` (`[E2]`), pure-`SHA3` `WHIR-SHA3-v1` (`M10`, `G9, G10`). | `SPEC-RESOLVED` |
| **`H06–H07`** | Unverified lazy pulls; fixed 4-Pillar home routing censorship. | `NATIVE_FULL` L1 batch possession (`H08`) + progressive routing (`Rank 1 -> 2..5 -> 10% D0` bypass). | `SPEC-RESOLVED` |
| **`H08–H09`** | Datacenter Pillar creep & `177 Mbps` parent lists. | Sovereign Pi 5 floor (`<= 8.95 Mbps` direct mesh TX `M01`, `<= 450 GB` rolling NVMe `B08`, `34B` delta `MAP_REPLY` `H16`, `G3, G8, ZP-Q18`). | `SPEC-RESOLVED` |
| **`H10–H12`** | Conflated TPS ceilings & unbounded uncommitted memory. | Reconciled `67–264` Pi 5 L1 txs/s (`H01`), `L1_NATIVE` vs `DA_BATCHED` (`H03`), `200k/13.6M/200M` STARK bounds (`H04`), `25/100 Mbps` 5-state shaper. | `SPEC-RESOLVED` |
| **`H13–H14`** | BTC deep-reorg liability & truncated `44B` checkpoint. | Tiered `K_conf = 6/12/36` + auto-`PAUSE_RELAY`; exact **`99-byte` full-256-bit checkpoint** (`M11` fix) + `MomentumPQQC` check. | `SPEC-RESOLVED` |
| **`H15–H17`** | `smt-v1` parity, `ZVM` `1s` timestamps, & qualification gates. | Frozen `smt-v1` + light-client chain (`H13`), monotonic post-partition `1s` coalescing (`H09`), `H_fork` rescaling, and `G1–G10 + ZP-Q11–Q22`. | `SPEC-RESOLVED` |
| **`M01–M02, HR-01..12`** | Stream IDs, clock quarantine, and 3-horizon adapter laws. | `/znn/dag/{vertex,map,qc,avss,batch}/v2`, `FutureTimestampQuarantine`, and witness-excluded `unit_semantic_digest`. | `SPEC-RESOLVED` |
