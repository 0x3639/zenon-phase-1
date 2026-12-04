---
id: audit-disposition-ledgers
title: "Unified Audit Ledgers: All 31 Frontier IDs (MM4-HR-001) + HR-01–12 + All 10 PQ-01–10 Findings"
sidebar_label: 41-Item Audit Ledgers
sidebar_position: 4
---

# Unified Audit Disposition Ledgers (`41+` Tracked Findings)

> **60-Second TL;DR:** This master ledger tracks **every single hostile-review and cross-stack audit finding** resolved in **Zenon Phase 1 (`ZNN-SPEC-PHASE1-v1`)**:
> 1. **Part A (`PQ-01` – `PQ-10`):** All **10 Post-Quantum × Meta-DAG × Proof-First `Zeno` cross-stack findings** uncovered when unifying NIST Post-Quantum Cryptography, `Momentum-Mahi v5`, and `Zeno-L2`.
> 2. **Part B (`C01` – `C12`, `H01` – `H17`, `M01` – `M02`, `HR-01` – `HR-12`):** All **31 findings** from `TminusZ`'s `ZDC-FRONTIER-MM4-HR-001` + all **12 adapter invariants** from `ZDC-MM-ER-01` (`Neon` Rounds 1–3).

---

## Part A: Cross-Stack Post-Quantum × Consensus × Proof-First Audit (`PQ-01` – `PQ-10`)

| ID | Severity | Cross-Stack Collision / Vulnerability | Normative `Zenon Phase 1` Resolution |
|:---:|:---:|---|---|
| **`PQ-01`** | **CRITICAL** | `ML-DSA-44` (`2,420 B`) on `1,000` DAG vertices/s (`N=100, 10 Hz`) consumes `20.5 Mbps` RX and overflows the Sovereign Raspberry Pi 5 `25 Mbps` TX cap on empty headers alone. | Mandate **`FN-DSA-512` (`666 B`)** (plus epoch-bound pure-Keccak `XMSS-SHAKE` fallback) for Meta-DAG `VertexSig` and `MomentumPQQC` (`1.95–6.50 Mbps` at `N=30..100`, [PQ DAG §2](/docs/consensus/uncertified-meta-dag)). |
| **`PQ-02`** | **CRITICAL** | Shor's algorithm breaks `BLS12-381` `ThresholdCoin`, while concatenated PQ multi-sigs allow adversaries to grind `binom(N, 2f+1)` subsets to bias leaders and destroy mandatory async liveness. | Replace `BLS12-381` DKG with **Post-Quantum `HashRand` / Shamir `AVSS` (`SHA3-256` Merkle + `ML-KEM-768` + RS degree check)** over `M = 2,048` shares locked at `Joint-Epoch Freeze`—unique (`1-bit`) and 100% PQ-safe ([PQ Crypto §3](/docs/consensus/system-model-and-pq-crypto)). |
| **`PQ-03`** | **CRITICAL** | `Zeno` `R1` wraps STARK receipts in `BN254` Groth16/PLONK solely to fit `16 KiB` `AccountBlock.Data`; Shor recovers the `BN254` trapdoor and forges `SubmitBatch` proofs, draining L2 custody. | Ban elliptic pairings on Zenon L1; verify **transparent pure-hash `WHIR` / `Plonky3` FRI-STARKs (`SHA3-256`, `~65–120 KiB`, `~2 ms` pure Go)** via prunable `AccountBlock.ProofWitness <= 256 KiB` ([Proof-First §3](/docs/proof-first-and-btc/proof-first-architecture)). |
| **`PQ-04`** | **HIGH** | Raw L1 PQ signatures (`667–2,421 B`) were not amortized by Proof-First batching. | `Zeno` domains (`d_wasm`, `d_zvm`, `d_accounts`) verify 1,000+ PQ signatures inside one `~90 KiB` `WHIR` STARK (`27x` compression = `~90 B/tx`), plus L1 post-finality witness pruning ([Scaling Math §2](/docs/research/throughput-and-scaling-math)). |
| **`PQ-05`** | **HIGH** | Same-Momentum `AuthRegistry.RotateKey` + `newKey` blocks race `ContractReceive` and break lock-free Stage-2 parallel `PreverifyAccountBlock`; sunset-only `PoKoS` forced untouched `0x00` whales to expose `Ed25519` keys. | `RotateKey` activates strictly at **`ConfirmationMomentumHeight + 1`** (`1.0 s`); **`RescueWithPoKoS` activates on Day 1 (Phase 1A)** using shared `VerifyWHIRStark` so untouched `0x00` accounts never expose `Ed25519` keys ([AuthRegistry §3](/docs/post-quantum/addresses-and-key-derivation), [PoKoS §2](/docs/post-quantum/ed25519-pokos-seed-rescue)). |
| **`PQ-06`** | **HIGH** | `uint8` `SporkMask` overflows past 8 sporks; `AuthRegistry` collided with `SettlementContract (#13)`; Narwhal `Momentum v3` collided with `StateRootSpork` (`Momentum v3`). | Widen `SporkMask` to **`uint64`**; assign `Settlement = #13`, `AuthRegistry = #14`; sequence `Momentum v3` (`smt-v1`) → `Momentum v4` (`1.0 s` PQ Meta-DAG, [5-Stage Roadmap §2](/docs/roadmap/master-five-stage-roadmap)). |
| **`PQ-07`** | **HIGH** | Sunsetting Shor-broken `secp256k1` `[k]G` PTLCs (`pointType 0..2`) risked breaking Regime 4 Unbounded Edge Channels. | Add `PtlcContract` PQ types `3` (`ML-DSA-44`) & `4` (`FN-DSA-512`) (`32 B` `SHA3-256(pk)` lock) + off-chain `FN-DSA-512` Commit Channels + `128-bit` Grover-safe `SHA-256` Lightning `HTLC`s ([Edge Channels §2](/docs/proof-first-and-btc/unbounded-edge-channels)). |
| **`PQ-08`** | **HIGH** | Upgrading legacy TSS bridge to `15-of-22` `ML-DSA` Guardians reintroduced trusted multisig custody, while Bitcoin `P2TR` (`BitVM2`) faces post-CRQC Shor exposure. | Run `zBTC` on **`d_btc` `SHA-256d` SPV PQ-STARK** + `HTLC` swaps + `BitVM2` (`1-of-N`) today, migrating vaults to keyless **Bitcoin `BIP-360 P2MR` + `OP_CAT` STARK covenants** post-CRQC ([BTC Bridge §4](/docs/proof-first-and-btc/trust-minimized-btc-bridge)). |
| **`PQ-09`** | **MEDIUM** | `DynamicPlasma` `12.6M` limit was calibrated for `10 s` Momentums rather than `1.0 s` `Momentum v4`. | Calibrate `Momentum v4` (`1.0 s`) to `4,200,000` base plasma/s (`67–132` PQ L1 TPS steady, `1.0 MiB` cap) and scale `PriceChangeDenominator` `10x` (`20 → 200`, [Dynamic Plasma §3](/docs/post-quantum/dynamic-plasma-and-dos)). |
| **`PQ-10`** | **MEDIUM** | Sentinel `D1` batch summaries and `2D AVID` custody certs used classical `Ed25519` / `BLS12-381`. | Upgrade `WorkerBatchProto` signatures to `ML-DSA-44`/`FN-DSA-512` and `CustodyCert` slot signatures to `FN-DSA-512` over `SHA3-256` `2D AVID` roots ([Sentinels §2–3](/docs/consensus/sentinel-workers-and-routing)). |

---

## Part B: Frontier Hostile Review (`ZDC-FRONTIER-MM4-HR-001` `31/31` IDs) & `ZDC-MM-ER-01` (`HR-01–12`)

### 1. Critical Findings (`C01` – `C12`)

| ID | Summary | Disposition | Exact `Zenon Phase 1` Resolution & Gate |
|:---:|---|:---:|---|
| **`C01`** | Immature `r' >= r + 2` indirect anchor missed `r + 2` cert quorum intersection. | **REPAIRED** | Indirect anchor restricted strictly to `r' >= r + 3` ([PQ DAG §3](/docs/consensus/uncertified-meta-dag), `Suite 12`, `Gate G2`). |
| **`C02`** | `DirectSkip` evaluated vacuously `true` on empty local candidate sets. | **REPAIRED** | Requires `>= zeta_E` explicit `r + 1` negative parent evidence; silence never triggers `SKIP` ([PQ DAG §3](/docs/consensus/uncertified-meta-dag), `Gate G2`). |
| **`C03`** | Non-overlapping 5-round custom hybrid lacked async `2/3` support & termination proof. | **REPAIRED** | Replaced by **source-native `Steelhead` (`Profile B`)** + **overlapping-wave `Mahi-Mahi` (`Profile C-AS`)** (`epsilon > 0`, `Gate G4`). |
| **`C04`** | `2 Delta` FastPath `Send` could lose to earlier-sorting equivocator in `Algorithm 1`. | **SCOPED** | Baseline enforces **Order-Then-Execute (`F1`)**; `1-RTT` instant UX served by Regime 4 Edge Channels ([PQ DAG §3](/docs/consensus/uncertified-meta-dag)). |
| **`C05`** | Unvalidated summary-only `2 Delta` votes did not prove contextual validity. | **REPAIRED** | Full contextual execution in `F1` + mandatory `batch_digest` commitment over `summaries_root` ([Sentinels §2](/docs/consensus/sentinel-workers-and-routing)). |
| **`C06`** | Out-of-cut equivocation gossip in `AuthorBitmap` risked `Momentum.Hash` splits. | **REPAIRED** | `AuthorBitmap` inspects strictly vertices & `EquivocationProof`s **inside canonical `SubDAG`** ([Projection §3](/docs/consensus/virtual-momentum-projection), `Suite 13`). |
| **`C07`** | `(70,10,10,10)` stake weights broke 1-share-per-Pillar coin secrecy/threshold. | **REPAIRED** | Both consensus quorum (`1,366`) and PQ `AVSS` coin threshold (`683`) share the identical **`M = 2,048` quantized integer share map** ([PQ Crypto §1, §3](/docs/consensus/system-model-and-pq-crypto), `Gate G5`). |
| **`C08`** | Failed DKG fallback lacked joint-epoch stake freeze against exited Pillars. | **REPAIRED** | **`Joint-Epoch Freeze`** locks committee & all `Pillar`/`Stake` withdrawals until `CoinManifest(E+1)` finalizes ([PQ Crypto §4](/docs/consensus/system-model-and-pq-crypto), `Gate G6`). |
| **`C09`** | Stake-weighted DA receipts allowed 1 whale Pillar to sign `< k` shards. | **REPAIRED** | Decoupled `M_slots = 100` equal-index operator custody slots requiring distinct-index rank `>= k + margin` ([Sentinels §3](/docs/consensus/sentinel-workers-and-routing), `Gate G5`). |
| **`C10`** | 1D Reed-Solomon + Merkle allowed inconsistent codewords `(a, b, a+b+1)`. | **REPAIRED** | Mandated **`2D AVID` (`R6`) / `RedStuff` (`R5`)** row/column re-encoding verification prior to slot signature ([Sentinels §3](/docs/consensus/sentinel-workers-and-routing)). |
| **`C11`** | Throwaway `2s` `Phase A` DPoS+QC lacked a view-change safety proof. | **RETIRED** | `Phase A` deleted; Phase 1A keeps unchanged `10s` `LegacyDposV1` (`Momentum v3`), cutting straight to Phase 1B (`Momentum v4`, [Roadmap §1](/docs/roadmap/master-five-stage-roadmap)). |
| **`C12`** | `BitVM2` checking only `MomentumQC` let `>2/3` corrupt Pillars mint fake `zBTC` & drain BTC. | **REPAIRED** | Vault verifies **both** `MomentumPQQC` **and** `d_btc` `ZK_VALIDITY` SPV proof (`authorizedRelease <= burned <= provenBitcoinPoWLocks`, [BTC Bridge §4](/docs/proof-first-and-btc/trust-minimized-btc-bridge)). |

### 2. High, Medium & Adapter Findings (`H01` – `H17`, `M01` – `M02`, `HR-01` – `HR-12`)

| ID(s) | Summary | Exact `Zenon Phase 1` Resolution |
|:---:|---|---|
| **`H01`** | FastPath cross-epoch lock transfer. | Closed by `Order-Then-Execute (F1)` baseline + `EpochTerminalDescriptor` (`HR-09`). |
| **`H02`** | Kahn topo-sort serial equivalence. | Normative `SerialOracle (F0) == StripedAccountPool (F1)` byte-equality gate (`Gate G7`). |
| **`H03`** | Crash between DAG commit and state write. | 3-horizon persistence; single `pebble.Batch(Sync: true)` *before* `AckPersisted` (`Gate G6`). |
| **`H04`** | `0`-indexed vs `1`-indexed round convention. | Strictly `0`-indexed rounds `r >= 0` across all schemas and coin domains. |
| **`H05`** | Unaudited custom crypto risk. | Go 1.26 stdlib `crypto/mldsa` & `crypto/mlkem` + audited Pornin `FN-DSA` integer NTT + audited `WHIR`/`Plonky3` (`Gates G9, G10`). |
| **`H06`** | Unverified lazy payload pulls on strong vote. | Mandatory full `WorkerBatchProto` + `summaries_root` possession before strong-linking. |
| **`H07`** | Fixed 4-Pillar home routing censorship. | Progressive routing (`Rank 1` → `Rank 2..5` → open `D0` broadcast w/ `10%` Pillar `D0` reserve). |
| **`H08`** | Datacenter Pillar spec evicted sovereign nodes. | Raspberry Pi 5 (`4c, 8GB, 1 TB NVMe, 100/25 Mbps`) enforced as mandatory validator floor (`Gate G8`). |
| **`H09`** | Explicit parent hashes (`177 Mbps` at `N=400`). | Lossless `50B` `IZ/parents/v2` bitmap + `OrderedParentRoot` (`1.95–6.50 Mbps` w/ `FN-DSA-512`, `Gate G3`). |
| **`H10, H11`** | Conflated raw blocks/s, split payments & DA ceilings. | Separated Pi 5 L1 payments/s, datacenter L1 ceilings, prover-gated DA bounds (Regimes 1–3), and `0`-byte Unbounded Edge Channels (Regime 4). |
| **`H12`** | Unbounded global uncommitted memory/bandwidth. | Node-wide `25/100 Mbps` sliding-window shaper + `Class 0` recovery pool + 5-state byte credits (`Suite 14`). |
| **`H13`** | Bitcoin deep-reorg liability. | Tiered `K_conf = 6 / 12 / 36` + `MaxBatchMint` + `ProveBitcoinReorg` auto-`PAUSE_RELAY`. |
| **`H14`** | Truncated `44B` Bitcoin checkpoint (`64b` collision). | Untruncated `95B` full-256-bit checkpoint commitment + mandatory `MomentumPQQC` check. |
| **`H15, H16`** | `Zeno-L2` `smt-v1`/`Momentum v3` & `ZVM` `1s` Unix timestamps. | Byte-exact `smt-v1` & `Momentum v3` parity + coalesced `1.0 s` integer-second `Momentum v4` (`MomentumsPerEpoch = 86,400`). |
| **`H17`** | Paper spec vs. qualified implementation. | Conjunctive 10-Gate Qualification Ladder (`G1–G10`) required prior to mainnet Spork activation. |
| **`M01, M02`** | Protocol ID naming & clock-skew blacklisting. | Unified `/znn/dag/{vertex,map,batch}/v2` IDs + `FutureTimestampQuarantine` retry heap. |
| **`HR-01..12`** | `ZDC-MM-ER-01` 3-horizon adapter invariants. | Adopted verbatim (`SemanticDigest` excludes witnesses, `LEDGER`/`CONTROL` isolation, pin GC, `EPOCH_CLOSED`, `Class 0` recovery). |
