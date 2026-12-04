---
id: audit-disposition-ledgers
title: "Master Audit Index: 78 Tracked Findings Across Round 1 (MM4/ER-01/PQ) & Round 2 (ZDC-ZP1-HR-001)"
sidebar_label: Master 78-Finding Audit Index
sidebar_position: 4
---

# Master Audit Disposition Index (`78` Tracked Findings Across Iterations `0 → 3`)

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v2`):** Every hostile review conducted against the Zenon Phase 1 architecture is permanently archived, diff-tracked by iteration, and governed by the **6-State Closure Taxonomy** (`OPEN -> SPEC-RESOLVED -> IMPLEMENTED -> PROVEN -> PHYSICALLY QUALIFIED -> CLOSED`, [Gates & Taxonomy](/docs/roadmap/formal-verification-and-fuzzing)):
> - **[Iteration Changelog (`v0 → v2`)](/docs/reviews/iteration-changelog):** Side-by-side record of what changed in every specification iteration.
> - **[Round 1 Ledger (`41` IDs: `MM4-HR-001` + `ZDC-MM-ER-01` + `PQ-01–10`)](/docs/reviews/round-1-mm4-hr-001):** Pre-unification & `v1` cross-stack unification audit ledger.
> - **[Round 2 Maintainer Response (`37/37` IDs: `ZDC-ZP1-HR-001`)](/docs/reviews/round-2-zp1-hr-001-maintainer-response):** Complete 7-column disposition ledger resolving all `10` Blocking, `18` High, and `9` Medium findings from the `4f8e3c7` (`ZNN-SPEC-PHASE1-v1`) hostile review.
> - **[Verbatim `ZDC-ZP1-HR-001` Archive](/docs/reviews/archive-zdc-zp1-hr-001-verbatim):** Unmodified consolidated ChatGPT + Neon hostile review report (`TminusZ`, Dec 2026).

---

## 1. Summary Rollup by Review Round & Current Lifecycle State

| Audit Round & Document ID | Target Snapshot | Findings Count | Current `ZNN-SPEC-PHASE1-v2` Status | Gate Ladder to Reach `CLOSED` |
|---|---|---:|---|---|
| **Round 1A · `ZDC-FRONTIER-MM4-HR-001` + `ZDC-MM-ER-01`** | `Momentum-Mahi v4 → v5` | **`31` IDs** (`C01–C12`, `H01–H17`, `M01–M02`) + `HR-01–12` | **`31 / 31 SPEC-RESOLVED`** *(re-verified against `v2` in [Round 1 Ledger](/docs/reviews/round-1-mm4-hr-001))* | `G1–G8`, `ZP-Q11–Q15` |
| **Round 1B · Cross-Stack `PQ × DAG × Zeno` Unification** | `MM v5 + PQ + Zeno → ZP1 v1` | **`10` IDs** (`PQ-01` – `PQ-10`) | **`10 / 10 SPEC-RESOLVED`** *(refined in `v2` under `B01–B09`)* | `G8–G10`, `ZP-Q12–Q21` |
| **Round 2 · `ZDC-ZP1-HR-001` Consolidated Hostile Review** | `ZP1 v1` (`4f8e3c7`, SHA-256 `6723d2f1...`) → `ZP1 v2` | **`37` IDs** (`10` Blocking, `18` High, `9` Medium) | **`37 / 37 SPEC-RESOLVED` in `ZNN-SPEC-PHASE1-v2`** ([Full 7-Column Ledger](/docs/reviews/round-2-zp1-hr-001-maintainer-response)) | `G1–G10` + **`ZP-Q11–Q22`** |

---

## 2. Quick Cross-Reference of the 10 Round-2 Blocking Fixes (`ZDC-ZP1-HR-001` → `v2`)

| ID | Blocking Defect in `v1` (`4f8e3c7`) | Exact `ZNN-SPEC-PHASE1-v2` Resolution | Normative Chapter & Gate |
|:---:|---|---|---|
| **`B01`** | Skewed-stake whale `AVSS` Merkle proof (`~280 KiB`) broke `25 Mbps` budget. | Additively homomorphic Module-SIS commitment + **constant `1,280 B` Fiat-Shamir `RLC` opening** (`2.53 KiB` avg; `14.06 KiB` 10% whale). | [System Model §3.3](/docs/consensus/system-model-and-pq-crypto) · `ZP-Q12` |
| **`B02`** | `32,768 × 2,048` epoch `AVSS` table required `2.15 GB` raw dealer RAM. | Sub-epoch **`B_batch = 256` waves (`32.0 MiB` raw, `< 64 MB` streamed RSS)** over `GF(2^256)`. | [System Model §3.1](/docs/consensus/system-model-and-pq-crypto) · `ZP-Q13` |
| **`B03`** | Coin exhaustion risked circular deadlock; missing bad-dealer exclusion. | Rolling 2-bank pipeline replenished at `25%` watermark over **coin-free `SHA3-256` `RBC`** + deterministic `ML-KEM-768` seed complaint exclusion. | [System Model §3.2](/docs/consensus/system-model-and-pq-crypto) · `ZP-Q13` |
| **`B04`** | `M = 2,048` (`mod 3 == 2`) broke `2*Q - M >= F + 1` (`684 > 683`) & allowed `0`-share seats. | Upgraded to **`M_shares = 4,096 = 3 * 1,365 + 1`**: `Q_vote = 2,731`, `T_coin = 1,366`, **`2*2,731 - 4,096 == 1,366 == T_coin`**, `min w_i >= ceil(W/4096)`. | [System Model §1.1](/docs/consensus/system-model-and-pq-crypto) · `G5` |
| **`B05`** | `AuthRegistry` `MomentumAcknowledged` race, undefined PoP bytes, `revokeLegacy` conflict. | Strict **`InclusionMomentumHeight` (`H_inc + 1`)** promotion, two-slot `(active, pending)`, `115B` `zenon-auth-pop:v1` PoP, dropped `revokeLegacy`. | [AuthRegistry §3.2–3.4](/docs/post-quantum/addresses-and-key-derivation) · `ZP-Q16` |
| **`B06`** | Claimed unconditional async safety for finite-timelock `BitVM2` & channel disputes. | Explicit bounded-partition law **`Delta_party < T_dispute / 2`** (`T_dispute >= 24h` channels, `>= 7d` `BitVM2`) + permissionless watchtowers. | [Edge Channels §2.1](/docs/proof-first-and-btc/unbounded-edge-channels) · `ZP-Q21` |
| **`B07`** | `SHA3-256(pk)` `PTLC` types `3..4` lacked `[k]G` scalar adaptor correlation & recipient binding. | Renamed to **PQ `SigLock`s** with `60B` recipient-bound redeem digest; **`SHA-256`/`SHA3-256` `HTLC`** is normative multi-hop lock. | [Edge Channels §2.2](/docs/proof-first-and-btc/unbounded-edge-channels) · `ZP-Q21` |
| **`B08`** | `1 Hz` `44.8 KiB` QCs (`1.41 TB/yr`) + native blocks overflowed `1 TB` Pi 5 NVMe; RAM PK bloat. | `14d` intermediate QC compaction (`16.4 MB/yr` `EpochTerminalQC`s), `30d` rolling blocks (`<= 450 GB`), `32B` `pubKeyHash` RAM cache, `1 ZNN/10 QSR` reserve. | [Scaling Math §2](/docs/research/throughput-and-scaling-math) · `ZP-Q18` |
| **`B09`** | Edge commit channels lacked an L1 adjudication contract & HTLC settlement machine. | Added **`ChannelContract (#15)`** with 7-method ABI, `balA + balB + htlcSum == locked_total`, and `3,600s` anti-snipe `GraceExtension`. | [Edge Channels §3](/docs/proof-first-and-btc/unbounded-edge-channels) · `ZP-Q21` |
| **`H09`** | `MomentumPQQC` lacked signing/collection protocol, double-sign WAL, and burst timestamp rule. | Added `qc_wal` height-locked single-vote rule, `/znn/dag/qc/v2` (`0.65 Mbps`), and monotonic `max(parent.Ts+1, median)` burst coalescing. | [Projection §2–3.2](/docs/consensus/virtual-momentum-projection) · `ZP-Q14` |

👉 **Continue to [06 · Iterative Hostile Reviews](/docs/reviews/iteration-changelog) for the full iteration-by-iteration history and `37/37` disposition tables.**
