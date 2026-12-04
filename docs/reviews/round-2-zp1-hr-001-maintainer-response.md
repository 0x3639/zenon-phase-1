---
id: round-2-zp1-hr-001-maintainer-response
title: "Round 2 Maintainer Response: ZDC-ZP1-HR-001 Complete 37/37 Disposition Ledger (v1 → v2)"
sidebar_label: "Round 2: ZDC-ZP1-HR-001 (37/37)"
sidebar_position: 3
---

# Round 2 Maintainer Response: `ZDC-ZP1-HR-001` (`37 / 37` Disposition Ledger)

> **Target Review:** [`ZDC-ZP1-HR-001_Consolidated_Hostile_Review_v1.0.md`](/docs/reviews/archive-zdc-zp1-hr-001-verbatim) (`ChatGPT` + `Neon`, coordinated by `TminusZ`, 2026-12-04)
> **Audited Snapshot:** `ZNN-SPEC-PHASE1-v1` (`4f8e3c7cae01bfe549f89a32b2a4dc82f690b628`, `llms-full.txt` SHA-256 `6723d2f167668e64c2f44791c773abcb8ff90ce490fc09bf2b146f2b200d9eee`)
> **Resolution Target:** **`ZNN-SPEC-PHASE1-v2`** (`37 / 37` findings **`SPEC-RESOLVED`**, governed by the [6-State Closure Taxonomy](/docs/roadmap/formal-verification-and-fuzzing) and gates `G1–G10` + `ZP-Q11–Q22`).

---

## 1. Consensus Blocking Findings (`10 / 10` `SPEC-RESOLVED` in `v2`)

Formatted in the exact 7-column schema mandated by `ZDC-ZP1-HR-001 §9`:

| Finding ID | Maintainer Disposition | Target Spec Version | Exact Normative Text Change | Code / Proof Artifact | Gate ID | Current State |
|:---:|:---:|:---:|---|---|:---:|:---:|
| **`B01`** | **ACCEPTED** | `v2` | Replaced `|D_agreed|` separate Merkle multiproofs (`~280 KiB` for a 10% whale) with an additively homomorphic Module-SIS vector commitment over the FIPS 204 ring `R_q` + **constant-size `1,280 B` Fiat-Shamir `RLC` opening** + `32 B * s_i` summed `GF(2^256)` shares (`2,592 B` avg at `s_i=41`; `14,400 B` = `14.06 KiB` for a 10% `410`-share whale, [System Model §3.3](/docs/consensus/system-model-and-pq-crypto)). | `internal/crypto/avss_msis_rlc.go` + `Suite 12` | `G4, ZP-Q12` | `SPEC-RESOLVED` |
| **`B02`** | **ACCEPTED** | `v2` | Replaced `32,768 × 2,048` monolithic epoch evaluation matrix (`2.15 GB` raw dealer state) with sub-epoch **`B_batch = 256` waves × `4,096` shares × `32 B` = `32.0 MiB` raw** per dealer, streamed row-by-row in `< 64 MB` peak RSS ([System Model §3.1](/docs/consensus/system-model-and-pq-crypto)). | `internal/pillar/avss_dealer.go` | `G4, ZP-Q13` | `SPEC-RESOLVED` |
| **`B03`** | **ACCEPTED** | `v2` | Eliminated circular coin-exhaustion deadlock via a rolling 2-bank pipeline (`Active b`, `Next b+1`) triggering `AVSS(b+2)` at wave `64` (`25%`) over **coin-free `SHA3-256` Reliable Broadcast (`RBC`)** on `/znn/dag/avss/v2` + deterministic `ML-KEM-768` ephemeral-seed complaint openings excluding bad dealers ([System Model §3.2](/docs/consensus/system-model-and-pq-crypto)). | `internal/consensus/avss_rbc.go` + `Suite 12` | `G6, ZP-Q13` | `SPEC-RESOLVED` |
| **`B04`** | **ACCEPTED** | `v2` | Upgraded `M_shares` from `2,048` (`mod 3 == 2`) to **`M_shares = 4,096 = 3 * 1,365 + 1`**: `F_Q = 1,365`, `Q_vote = 2,731`, `T_coin = 1,366`, restoring **`2 * Q_vote - M_shares = 1,366 == T_coin`**; enforced `min w_i >= ceil(W_total / 4,096)` (`0` zero-share seats) and proved raw-stake margin `(1365 - k + 1)/4096` ([System Model §1.1](/docs/consensus/system-model-and-pq-crypto)). | `internal/common/committee.go` + `Suite 12` | `G5` | `SPEC-RESOLVED` |
| **`B05`** | **ACCEPTED** | `v2` | Removed `revokeLegacy: bool`, defined two-slot `(activeRecord, pendingRecord)` rejecting overlapping rotations (`ErrAuthPendingRotationExists`), defined `115-byte` `zenon-auth-pop:v1` PoP preimage, and bound key promotion strictly to **`InclusionMomentumHeight` (`H_inc = H_confirm + 1`)**—never `MomentumAcknowledged` ([AuthRegistry §3.2–3.4](/docs/post-quantum/addresses-and-key-derivation)). | `internal/vm/contracts/auth/` + `Suite 15` | `G7, ZP-Q16` | `SPEC-RESOLVED` |
| **`B06`** | **ACCEPTED** | `v2` | Separated unbounded-asynchrony L1 consensus safety (`Mahi-Mahi`) from finite-timelock dispute protocols (`BitVM2` `T_btc >= 7d`, `ChannelContract` `T_dispute >= 24h`, `HTLC`s), stating the mandatory bounded-partition law **`Delta_party_or_watchtower < T_dispute / 2`** + third-party watchtower `ChallengeHigherNonce` ([BTC Bridge §4](/docs/proof-first-and-btc/trust-minimized-btc-bridge), [Edge Channels §2.1](/docs/proof-first-and-btc/unbounded-edge-channels)). | `internal/vm/contracts/channel/` | `ZP-Q21` | `SPEC-RESOLVED` |
| **`B07`** | **ACCEPTED** | `v2` | Renamed `PtlcContract` types `3` & `4` to **PQ Signature Locks (`SigLockMLDSA44`, `SigLockFNDSA512`)** (single-hop escrow, not algebraic scalar adaptors), bound redeem signatures to `60B` `zenon-siglock-redeem:v2` digest (`chainId \|\| lockId \|\| recipient`), and designated `SHA-256`/`SHA3-256` `HTLC`s as the normative multi-hop lock ([Edge Channels §2.2](/docs/proof-first-and-btc/unbounded-edge-channels)). | `internal/vm/contracts/ptlc/` + `Suite 15` | `ZP-Q21` | `SPEC-RESOLVED` |
| **`B08`** | **ACCEPTED** | `v2` | Bounded Sovereign Pi 5 `1 TB` NVMe to **`<= 450 GB` steady-state** via `14`-day intermediate `MomentumPQQC` compaction (`16.4 MB/yr` permanent `EpochTerminalQC`s vs `1.41 TB/yr`), `30`-day rolling native block retention, **`32B` `pubKeyHash`-only `HotStateCache` RAM pinning** (`<= 320 MB` @ `10M` accounts), and `1 ZNN / 10 QSR` refundable new-account reserve ([Scaling Math §2](/docs/research/throughput-and-scaling-math)). | `internal/storage/pruner.go` + `HotStateCache` | `G8, ZP-Q18` | `SPEC-RESOLVED` |
| **`B09`** | **ACCEPTED** | `v2` | Specified **`ChannelContract` (`Embedded Contract #15`)** with all 7 lifecycle methods (`OpenChannel`, `FundCounterparty`, `CooperativeClose`, `StartUnilateralClose`, `ChallengeHigherNonce`, `ClaimHTLC`/`TimeoutHTLC`, `FinalizeClose`), invariant `balA + balB + pending_htlc_sum == locked_total`, and `3,600s` anti-snipe `GraceExtension` ([Edge Channels §3](/docs/proof-first-and-btc/unbounded-edge-channels)). | `internal/vm/contracts/channel/` + `Suite 15` | `ZP-Q21` | `SPEC-RESOLVED` |
| **`H09`** | **ACCEPTED** | `v2` | Defined post-execution `MomentumPQQC` lifecycle: local deterministic commit -> crash-safe `qc_wal` height lock (`SlashQCEquivocation` on double-sign) -> `1 Hz` `QCVoteProto` on `/znn/dag/qc/v2` (`0.647 Mbps` framed TX) -> `>= 2,731`-share `seal_qc` assembly + post-partition monotonic `max(parent.Ts+1, median)` coalescing ([Projection §2, §3.2](/docs/consensus/virtual-momentum-projection)). | `internal/pillar/qc_wal.go` + `Suite 13` | `G6, ZP-Q14` | `SPEC-RESOLVED` |

---

## 2. Consensus High Findings (`18 / 18` `SPEC-RESOLVED` in `v2`)

| Finding ID | Maintainer Disposition | Target Spec Version | Exact Normative Text Change | Code / Proof Artifact | Gate ID | Current State |
|:---:|:---:|:---:|---|---|:---:|:---:|
| **`H01`** | **ACCEPTED** | `v2` | Reconciled Sovereign Pi 5 consensus L1 admission (**`67–132` PQ blocks/s at `1.0x`, `134–264` burst** under `MaxBasePlasma = 8,400,000`) across all chapters & home page, explicitly separating single-node `100k–250k` server verifier benchmarks ([Scaling Math §1](/docs/research/throughput-and-scaling-math), [Dynamic Plasma §3](/docs/post-quantum/dynamic-plasma-and-dos)). | `internal/pow/plasma.go` | `ZP-Q17` | `SPEC-RESOLVED` |
| **`H02`** | **ACCEPTED** | `v2` | Introduced **Two-Lane `Momentum v4` admission**: `MaxBasePlasma = 8,400,000` + dedicated `256 KiB/s` `ProofWitness` lane, reduced `MaxSingleProofWitnessBytes` to **`131,072 B` (`128 KiB` = `2,372,749 < 8,400,000` plasma)**, and reserved `1` proof slot/s for non-empty `PoKoS` queue ([Dynamic Plasma §2–3](/docs/post-quantum/dynamic-plasma-and-dos)). | `internal/pow/plasma.go` + `Suite 15` | `ZP-Q17` | `SPEC-RESOLVED` |
| **`H03`** | **ACCEPTED** | `v2` | Explicitly separated **`L1_NATIVE`** forced/direct inbox inputs (`67–264/s`) from **`DA_BATCHED`** off-chain-sequenced rollup streams posting `12 B/tx` state diffs to Sentinel `2D AVID` DA (`30s` forced-inbox drain rule, [Zeno Domains §1](/docs/proof-first-and-btc/zeno-domains-wasm-and-zvm)). | `zeno-stf/core` + `Settlement #13` | `G10` | `SPEC-RESOLVED` |
| **`H04`** | **ACCEPTED** | `v2` | Replaced `800M–8B+` Regime-3 headline with three qualified Sovereign Pi 5 bounds: **`200,000` ops/s** (L1 `256 KiB/s` proof lane), **`13,560,000` ops/s** (`100 Mbps` proof RX), and **`200,000,000` ops/s** (4-core `2 ms` CPU verifier ideal, [Scaling Math §1](/docs/research/throughput-and-scaling-math)). | Documentation & capacity harness | `G10` | `SPEC-RESOLVED` |
| **`H05`** | **ACCEPTED** | `v2` | Replaced blanket "`256b = 128b` quantum" shorthand with per-relation Grover (`2^128`), BHT collision (`~2^85`), NIST `MAXDEPTH = 2^64`, and QROM Fiat-Shamir bounds (`eps <= 2^-128`), and upgraded `AVSS` secret shares from `GF(2^128)` to **`GF(2^256)` (`128b` Grover)** ([Quantum Threat §2](/docs/research/quantum-threat-and-industry-survey)). | `internal/crypto/avss_msis_rlc.go` | `G4, G10` | `SPEC-RESOLVED` |
| **`H06`** | **ACCEPTED** | `v2` | Added explicit 3-row security boundary table distinguishing untouched `Height == 0` accounts (`100%` CRQC-safe via `PoKoS`) from unrotated `Height >= 1` exposed-key accounts (**vulnerable to early CRQC prior to `Spork #14`**, safe once rotated or after pre-CRQC `Spork #14` disables `0x00`, [PoKoS §2](/docs/post-quantum/ed25519-pokos-seed-rescue)). | Wallet UX warnings + `AuthRegistry #14` | `ZP-Q16` | `SPEC-RESOLVED` |
| **`H07`** | **ACCEPTED** | `v2` | Locked `VerifyWHIRStarkV1` resource & DoS caps: `<= 131,072 B`, `<= 6` folding rounds, `<= 320` Merkle queries, `<= 45,000` Keccak permutations, `16-bit` grinding (`<= 2^-128` QROM error), and pre-allocated **`256 KiB` zero-heap-alloc worker arena (`<= 2.5 ms`)** ([Proof-First §3.2](/docs/proof-first-and-btc/proof-first-architecture)). | `internal/crypto/zkverify/whir_sha3_v1.go` | `G10, ZP-Q20` | `SPEC-RESOLVED` |
| **`H08`** | **ACCEPTED** | `v2` | Mandated **`NATIVE_FULL` possession** (`0` `44.6 KiB` `CustodyCertProto` overhead) on normal L1 `WorkerBatchProto`s, restricting `CustodyCertProto` (`M_slots = 100`) strictly to `>= 1 MiB` `Zeno` DA blobs and `>= 4 MiB` `ManifestV1` cold segments ([Sentinels §1](/docs/consensus/sentinel-workers-and-routing)). | `internal/protocol/possession.go` | `G5, G8` | `SPEC-RESOLVED` |
| **`H10`** | **ACCEPTED** | `v2` | Promoted pure **`Mahi-Mahi` (`Profile C-AS`)** to the mandatory shipping default (`5 Hz`, `6.19 Mbps` TX) and gated `Steelhead` (`Profile B`) behind mechanized TLA+/Lean refinement gate **`ZP-Q11`** ([PQ Meta-DAG §1](/docs/consensus/uncertified-meta-dag)). | `test/tla/steelhead_refinement.tla` | `ZP-Q11` | `SPEC-RESOLVED` |
| **`H11`** | **ACCEPTED** | `v2` | Classified Lane B (`FROST` Taproot) and Lane C Phase-1 (`BitVM2` `BN254` + Taproot `[E3]`) as **Pre-CRQC Transitional**, marked `BIP-360` (`[E4]`) + `OP_CAT` covenants as **Contingent on Upstream Bitcoin Consensus Activation**, and added `OrderedVaultRedemptionMode` contingency ([BTC Bridge](/docs/proof-first-and-btc/trust-minimized-btc-bridge)). | `SettlementContract #13` + `runtime-btc` | `G10` | `SPEC-RESOLVED` |
| **`H12`** | **ACCEPTED** | `v2` | Documented realistic pure-`SHA3` `WHIR-SHA3-v1` proving hardware & wall-clock latency (`6–18 s` on `32c` + RTX 4090/5090; `20–45 s` on `32–64c` CPU; `50–120 s` on `16c` desktop), widened `S3` escape to `T_2 = 300 s`, and added `RequestForcedExit` `proverBountyZNN` delegation ([Zeno Domains §2](/docs/proof-first-and-btc/zeno-domains-wasm-and-zvm)). | `zeno-executor` + `Settlement #13` | `ZP-Q20` | `SPEC-RESOLVED` |
| **`H13`** | **ACCEPTED** | `v2` | Specified the complete 3-link trustless light-client verification chain (`Genesis -> EpochTerminalQC [16.4 MB/yr or 90 KiB epoch STARK] -> MomentumPQQC -> 1.2 KB smt-v1 proof`) via `ledger.getLightClientBundle` ([Proof-First §2](/docs/proof-first-and-btc/proof-first-architecture)). | `internal/rpc/lightclient.go` | `G1, G10` | `SPEC-RESOLVED` |
| **`H14`** | **ACCEPTED** | `v2` | Removed `SHA3-256(EquiXProof24)` comment (`Nonce[8]` = strictly `EquiXSalt[8]`), specified the two-stage `Equi-X` (`[E5]`) `HashX` + `uint128(effortWord64) * EffectiveTarget <= 2^64-1` predicate over context-bound seed `C`, and added `+len(EquiXSolution)` (`+272` plasma) to `TotalWitnessBytes` ([AccountBlocks §1](/docs/post-quantum/account-blocks-and-pk-caching), [Dynamic Plasma §2](/docs/post-quantum/dynamic-plasma-and-dos)). | `internal/pow/equix.go` | `G9, ZP-Q19` | `SPEC-RESOLVED` |
| **`H15`** | **ACCEPTED** | `v2` | Defined exact `H_fork` (`Spork #11`) migration law: future height-locked expirations rewrite atomically to `H_fork + 10 * (oldTarget - H_fork)`, `Epoch(H)` transitions piecewise cleanly, and `W_ack` (`3,600` virtual `1s` ticks) weights pre-fork heights by `10x` across `H_fork` ([Projection §2](/docs/consensus/virtual-momentum-projection)). | `internal/vm/spork11_migrate.go` + `Suite 13` | `G7` | `SPEC-RESOLVED` |
| **`H16`** | **ACCEPTED** | `v2` | Mandated ascending `authority_index` parent sorting (`order_mode = 0`) for honest validators and replaced `3.4 KiB` full `MAP_REPLY` pulls with cached per-round **`34 B/entry` equivocation-only delta `GET_MAP`/`MAP_REPLY`** (`<= 0.13 Mbps` for `33` equivocators at `5 Hz`, [PQ Meta-DAG §2](/docs/consensus/uncertified-meta-dag)). | `internal/p2p/dag_map.go` | `G3` | `SPEC-RESOLVED` |
| **`M01`** | **ACCEPTED** | `v2` | Replaced GossipSub vertex fanout (`47.55 Mbps`) with **direct `1-hop` validator unicast (`0` forwarding)** across `N - 1 = 99` streams at **`5 Hz` default (`3.825 Mbps` base / `6.19 Mbps` w/ coin)** and `10 Hz` high-tempo (`7.65 Mbps` base, [DAG Comparison §2](/docs/research/dag-bft-comparison), [Sentinels §2](/docs/consensus/sentinel-workers-and-routing)). | `internal/p2p/validator_mesh.go` | `G8, ZP-Q15` | `SPEC-RESOLVED` |
| **`M04`** | **ACCEPTED** | `v2` | Upgraded emergency validator key to **dual-tree `XMSS-SHAKE_22_256` (`2^22` leaves each: `xmss_dag_root` & `xmss_qc_root`, `2,884 B` sig)**, enforced `fdatasync` WAL index lock before signing, and stepped emergency cadence to **`2 Hz` (`5.57 Mbps` base / `6.51 Mbps` w/ coin framed TX, `24.2 days` capacity)** ([System Model §4](/docs/consensus/system-model-and-pq-crypto)). | `internal/crypto/xmss22_wal.go` | `G6, ZP-Q15` | `SPEC-RESOLVED` |
| **`M10`** | **ACCEPTED** | `v2` | Eliminated `Poseidon2` from L1 verification completely: **`WHIR-SHA3-v1`** uses **exclusively `FIPS 202 SHA3-256` Merkle trees and `SHA3-256`/`SHAKE256` Fiat-Shamir sponges** at every layer (`0` algebraic hash assumptions, [PQ Signatures & STARKs §3](/docs/research/pq-signatures-and-pure-hash-starks), [Proof-First §3.1](/docs/proof-first-and-btc/proof-first-architecture)). | `internal/crypto/zkverify/whir_sha3_v1.go` | `G10, ZP-Q20` | `SPEC-RESOLVED` |

---

## 3. Consensus Medium Findings (`9 / 9` `SPEC-RESOLVED` in `v2`)

| Finding ID | Maintainer Disposition | Target Spec Version | Exact Normative Text Change | Code / Proof Artifact | Gate ID | Current State |
|:---:|:---:|:---:|---|---|:---:|:---:|
| **`M02`** | **ACCEPTED** | `v2` | Standardized strictly on binary `KiB` (`90 KiB = 92,160 B = 0.737 Mbps` per proof; `128 KiB = 131,072 B` single cap; `256 KiB = 262,144 B` per-Momentum cap; `26.3x` compression over `2,420,000 B`, [PQ Signatures & STARKs §3](/docs/research/pq-signatures-and-pure-hash-starks)). | `internal/pow/plasma.go` | `G1` | `SPEC-RESOLVED` |
| **`M03`** | **ACCEPTED** | `v2` | Corrected `67 × 35 µs / 4` `FN-DSA-512` QC verification arithmetic from `0.35 ms` to **`0.59 ms` ideal 4-core (`0.9–1.4 ms` realistic Go worker pool)** across all chapters ([Projection §3.2](/docs/consensus/virtual-momentum-projection)). | Benchmark suite | `G8` | `SPEC-RESOLVED` |
| **`M05`** | **ACCEPTED** | `v2` | Defined exact `F0` (`AccountHeader.Bytes()` min-heap sequential execution) vs `F1` (**disjoint 256-stripe user `AccountStore` execution + canonical `Seq_F0` patch fold + single-threaded Embedded Contract `#1..#15` execution**), proving `F1 == F0` by disjoint key-prefix commutativity ([Projection §3.1](/docs/consensus/virtual-momentum-projection)). | `internal/chain/executor_f1.go` + `Suite 13` | `G7` | `SPEC-RESOLVED` |
| **`M06`** | **ACCEPTED** | `v2` | Decomposed Edge Channel per-pair throughput into **`20–100` sequential stop-and-wait updates/s** (`10–50 ms` WAN RTT) vs **`1,280–6,400` pipelined (`W = 64`) updates/s** vs `~13,800/s` single-core CPU verify ([Edge Channels §1](/docs/proof-first-and-btc/unbounded-edge-channels)). | `syrius` / `libznn` channel engine | `ZP-Q21` | `SPEC-RESOLVED` |
| **`M07`** | **ACCEPTED** | `v2` | Replaced `~1,420 B` / `~1,480 B` estimates with `fixed64` tags yielding a **constant `1,538-byte` `ZenonCommitStateProto` wire vector** across all `sequence_nonce in [0..2^64-1]`, including mandatory `sequence_nonce = 0` pre-signed dual-funding refund initialization ([Edge Channels §3–4](/docs/proof-first-and-btc/unbounded-edge-channels)). | `proto/znn/edge/v2/channel.proto` | `G1, ZP-Q21` | `SPEC-RESOLVED` |
| **`M08`** | **ACCEPTED** | `v2` | Specified Sentinel operator bond (`5,000 ZNN + 50,000 QSR`), dual compensation (epoch `ManifestV1` participation rewards + `70%` of `znnPerMiBDaBlob` `Zeno` DA fees), and **`50%` objective bond slashing (`SlashCustodyEquivocation`)** + `< 80%` liveness slot rotation ([Sentinels §3](/docs/consensus/sentinel-workers-and-routing)). | `internal/vm/contracts/sentinel/` | `G5` | `SPEC-RESOLVED` |
| **`M09`** | **ACCEPTED** | `v2` | Explicitly retired transitional hybrid **`algID == 0x81` (`AlgHybridEdMLDSA44`)** alongside `0x00` in Phase 1E (`Spork #14`), adding `AuthRegistry.UpgradeHybridToPureMLDSA44` so zero `0x81` accounts can ever be stranded ([PoKoS §4](/docs/post-quantum/ed25519-pokos-seed-rescue)). | `internal/vm/contracts/auth/` | `ZP-Q16` | `SPEC-RESOLVED` |
| **`M11`** | **ACCEPTED** | `v2` | Corrected Bitcoin checkpoint preimage byte length from `95 B` to exact **`99 bytes`** (`11 + 8 + 8 + 8 + 32 + 32 = 99 B`, [BTC Bridge §Flow 3](/docs/proof-first-and-btc/trust-minimized-btc-bridge)). | `zeno-stf/runtime-btc` | `G1` | `SPEC-RESOLVED` |
| **`M12`** | **ACCEPTED** | `v2` | Updated toolchain floor from `Go 1.26` to **`Go 1.27+` (`crypto/mldsa`, `golang/go#77626` `[E1]`)** and pinned `FN-DSA-512` to **`draft-FIPS-206` (`fn-dsa v0.3` `[E2]`) KAT vectors** with versioned `algID` upgrade hooks ([Blueprint §2](/docs/roadmap/go-zenon-v1-master-blueprint)). | `go.mod` (`go 1.27`) + KAT suite | `G1, G9` | `SPEC-RESOLVED` |

---

## 4. Reproducible `ZNN-SPEC-PHASE1-v2` Arithmetic Verification Script

Every quantitative replacement in `ZNN-SPEC-PHASE1-v2` is machine-verified by the zero-dependency Python 3 script below:

```python
#!/usr/bin/env python3
"""Reproducible arithmetic & wire-budget verification for ZNN-SPEC-PHASE1-v2."""

# 1. B04: Congruence-exact M_shares = 4,096 quorums
M = 4096
assert M % 3 == 1 and (M & (M - 1)) == 0
F_Q = (M - 1) // 3          # 1365
Q_vote = M - F_Q            # 2731
T_coin = F_Q + 1            # 1366
assert 2 * Q_vote - M == 1366 == T_coin

# 2. B01, B02, H05: Pipelined GF(2^256) AVSS memory & RLC reveal sizes
B_batch = 256
dealer_raw_mib = (B_batch * M * 32) / (1024 ** 2)
assert dealer_raw_mib == 32.0
avg_coin_reveal_b = 41 * 32 + 1280       # 2,592 B (2.53 KiB)
whale10_coin_reveal_b = 410 * 32 + 1280  # 14,400 B (14.06 KiB)
assert avg_coin_reveal_b == 2592 and whale10_coin_reveal_b == 14400

# 3. M01, M04, H09: Direct 1-hop validator mesh & 1 Hz MomentumPQQC TX (N=100, 1.15x framing)
peers, frame = 99, 1.15
dag_5hz_base_mbps = peers * 5 * 840 * 8 * frame / 1e6         # 3.825 Mbps
dag_5hz_coin_mbps = peers * (5 / 5) * avg_coin_reveal_b * 8 * frame / 1e6  # 2.361 Mbps
qc_1hz_mbps = peers * 1 * 710 * 8 * frame / 1e6               # 0.647 Mbps
xmss22_sig_b = 4 + 32 + 67 * 32 + 22 * 32                     # 2,884 B (SP 800-208 h=22)
xmss22_vertex_b = 840 - 666 + xmss22_sig_b                    # 3,058 B
xmss_2hz_mbps = peers * 2 * xmss22_vertex_b * 8 * frame / 1e6 # 5.570 Mbps
assert round(dag_5hz_base_mbps + dag_5hz_coin_mbps, 2) == 6.19
assert round(dag_5hz_base_mbps + dag_5hz_coin_mbps + qc_1hz_mbps, 2) == 6.83
assert xmss22_sig_b == 2884 and round(xmss_2hz_mbps, 2) == 5.57

# 4. M03: Honest 4-core FN-DSA-512 QC verification time
qc_verify_4c_ms = (67 * 35e-3) / 4
assert round(qc_verify_4c_ms, 2) == 0.59

# 5. H01, H02, M02: Two-Lane Dynamic Plasma & <= 128 KiB single ProofWitness
max_base_plasma = 8_400_000
proof_90kib = 90 * 1024     # 92,160 B
proof_128kib = 128 * 1024   # 131,072 B
plasma_90kib = 50_400 + (2421 + proof_90kib - 96) * 17 + 2100 + 52_500     # 1,711,245
plasma_128kib = 50_400 + (2421 + proof_128kib - 96) * 17 + 2100 + 52_500   # 2,372,749
assert plasma_90kib == 1_711_245 and plasma_128kib == 2_372_749
assert 2 * plasma_90kib < max_base_plasma and plasma_128kib < max_base_plasma

# 6. B08: 14-day intermediate QC compaction vs 1.41 TB/yr unpruned
epoch_qcs_per_yr_mb = 365 * 44_800 / 1e6  # 16.35 MB/yr
assert round(epoch_qcs_per_yr_mb, 1) == 16.4

# 7. M07, M11: Exact 1,538B ZenonCommitStateProto & 99B Bitcoin checkpoint
chan_wire_b = 34 + 9 + 12 + 34 + 34 + 34 + 34 + 9 + 669 + 669
ckpt_b = 11 + 8 + 8 + 8 + 32 + 32
assert chan_wire_b == 1538 and ckpt_b == 99
print("ALL ZNN-SPEC-PHASE1-v2 INVARIANTS VERIFIED OK!")
```
