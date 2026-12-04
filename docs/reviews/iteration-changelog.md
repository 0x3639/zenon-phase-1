---
id: iteration-changelog
title: "Iterative Hostile Reviews & Specification Changelog (v0 → v2)"
sidebar_label: Iteration Changelog (v0 → v2)
sidebar_position: 1
---

# Iterative Hostile Reviews & Specification Changelog (`v0 → v2`)

> **Why We Document Every Hostile Review Iteration:** Following Mr. Kaine's architectural thesis—*"Only the vision and the architecture design will matter. The implementation will be done by AI"*—every revision of **Zenon Phase 1** is subjected to multi-model adversarial review (`ChatGPT Pro`, `Neon`, `Claude Opus`, `Gemini`) against hash-pinned `llms-full.txt` snapshots before production consensus code is finalized. This section records **every review iteration**, **the exact pinned commit audited**, **what broke**, and **what changed**.

---

## 1. Visual History of Specification Iterations (`Iteration 0` → `Iteration 3`)

```mermaid
flowchart LR
    I0["Iteration 0<br/>Momentum-Mahi v4<br/>(Initial Hybrid DAG Draft)"] -->|"Round 1A Hostile Review<br/>ZDC-FRONTIER-MM4-HR-001 (31 IDs)<br/>+ ZDC-MM-ER-01 (HR-01..12)"| I1["Iteration 1<br/>Momentum-Mahi v5 +<br/>Standalone PQ Draft"]
    I1 -->|"Round 1B Unification Audit<br/>Cross-Stack PQ-01..PQ-10<br/>(10 Critical/High Collisions)"| I2["Iteration 2<br/>ZNN-SPEC-PHASE1-v1<br/>(Commit 4f8e3c7)"]
    I2 -->|"Round 2 Hostile Review<br/>ZDC-ZP1-HR-001 (37 IDs:<br/>10 Blocking, 18 High, 9 Med)"| I3["Iteration 3 (Current)<br/>ZNN-SPEC-PHASE1-v2<br/>(78/78 SPEC-RESOLVED + ZP-Q11..22)"]
```

---

## 2. Summary Ledger of All Iterations & Pinned Snapshots

| Iteration | Spec Identifier | Audited Snapshot / Commit | Hostile Review Document(s) | Findings & Lifecycle Outcome |
|:---:|---|---|---|---|
| **0 → 1** | `Momentum-Mahi v4 → v5` | `zenon-consensus-upgrade` (`v4`) | [`ZDC-FRONTIER-MM4-HR-001` + `ZDC-MM-ER-01`](/docs/reviews/round-1-mm4-hr-001) (`TminusZ` + `Neon`) | **`31` IDs + `12` adapter rules:** Retired throwaway `2s` `Phase A`, repaired `DirectSkip`/`r+3`, added 3-horizon adapter, `2D AVID` custody, and Pi 5 `25 Mbps` shaper. |
| **1 → 2** | `MM v5 + PQ + Zeno → ZNN-SPEC-PHASE1-v1` | Unified into `0x3639/zenon-phase-1` (`4f8e3c7cae01bfe549f89a32b2a4dc82f690b628`, `llms-full.txt` SHA-256 `6723d2f1...`) | [Cross-Stack `PQ-01 – PQ-10` Audit](/docs/reviews/round-1-mm4-hr-001) | **`10` IDs:** Replaced `Ed25519`/`BLS12-381`/`BN254` with `FN-DSA-512`, `ML-DSA-44`, `SLH-DSA-128s`, `AVSS` coin, pure-hash `WHIR` STARKs, `AuthRegistry (#14)`, Day-1 `PoKoS`, and Phase 1.0 `go-zenon-v1` launchpad. |
| **2 → 3 *(Current)*** | **`ZNN-SPEC-PHASE1-v1 → ZNN-SPEC-PHASE1-v2`** | Audited `4f8e3c7` (`214,033 B` `llms-full.txt`) | **[`ZDC-ZP1-HR-001` v1.0](/docs/reviews/round-2-zp1-hr-001-maintainer-response)** ([Verbatim Archive](/docs/reviews/archive-zdc-zp1-hr-001-verbatim), `TminusZ` + `ChatGPT` + `Neon`) | **`37` deduplicated IDs (`10` Blocking, `18` High, `9` Medium):** `37 / 37` **`SPEC-RESOLVED`** in `v2` + adopted 6-state closure vectors & supplemental gates **`ZP-Q11 – ZP-Q22`**. |

---

## 3. Side-by-Side Diff: What Changed from `v1` (`4f8e3c7`) to `v2` (`ZNN-SPEC-PHASE1-v2`)

Every single architectural and numerical change made in Iteration 3 (`v1 → v2`) is summarized below for instant human inspection:

| Subsystem | `ZNN-SPEC-PHASE1-v1` (`4f8e3c7`) | Defect Identified in `ZDC-ZP1-HR-001` | `ZNN-SPEC-PHASE1-v2` Normative Fix |
|---|---|---|---|
| **Quantized Consensus & Coin Shares** | `M_shares = 2,048` (`Q = 1,366`, `T_coin = 683`); any `w_i > 0` admitted | **`B04`:** `2048 mod 3 == 2` caused `2*1366 - 2048 = 684 > 683`; small Pillars could round to `0` shares | **`M_shares = 4,096 = 3 * 1,365 + 1`**: `F_Q = 1,365`, `Q_vote = 2,731`, `T_coin = 1,366` (**`2*2,731 - 4,096 == 1,366 == T_coin`**); `min w_i >= ceil(W/4096)` (`0` zero-share seats) |
| **PQ Common Coin (`AVSS`)** | `32,768`-wave epoch table over `GF(2^128)` (`16B` shares) + `SHA3-256` Merkle multiproofs | **`B01, B02, B03, H05`:** `2.15 GB` dealer RAM (`B02`); `~280 KiB` whale Merkle openings (`B01`); epoch coin-exhaustion deadlock (`B03`); `64b` Grover field (`H05`) | **Pipelined `B_batch = 256` waves (`32.0 MiB` raw, `< 64 MB` streamed RSS)** over **`GF(2^256)` (`128b` Grover)**, replenished at `25%` watermark via **coin-free `SHA3-256` `RBC`**, with **constant `1,280 B` Fiat-Shamir `RLC` Module-SIS opening** (`2.53 KiB` avg / `14.06 KiB` 10% whale) |
| **Validator DAG Mesh & `MAP_REPLY`** | Mentioned `6-peer` GossipSub alongside `7.73 Mbps`; `3.4 KiB` full `MAP_REPLY` | **`M01, H16`:** `6-peer` GossipSub = `47.55 Mbps` (`> 25 Mbps` cap!); equivocator `order_mode=1` flooded `Class 0` | **Direct `1-hop` validator unicast (`0` GossipSub forwarding)** at **`5 Hz` default (`3.83 Mbps` base / `6.19 Mbps` w/ coin)** + **equivocation-only `34 B/entry` delta `MAP_REPLY`** |
| **`Steelhead` (`Profile B`) vs. `Mahi-Mahi` (`C-AS`)** | `Profile B` default; `Profile C-AS` fallback | **`H10`:** Compact ancestry + quantized shares + `AVSS` is a protocol delta lacking a `Steelhead` refinement proof | **`Profile C-AS` (`Mahi-Mahi`) is mandatory shipping default**; `Profile B` activates **only** after mechanized refinement gate **`ZP-Q11`** passes |
| **`MomentumPQQC` Formation (`seal_qc`)** | Wireframe `MomentumPQQCProto` only; claimed `0.35 ms` 4-core verify | **`H09, M03`:** Missing vote signing/collection protocol, double-sign WAL, post-partition timestamp rule; `67*35us/4 = 0.59 ms` | Added **`qc_wal` height-locked single-vote signing**, `/znn/dag/qc/v2` (`0.65 Mbps`), monotonic burst timestamp coalescing, and honest **`0.59 ms` ideal / `0.9–1.4 ms` realistic** 4c verify |
| **Emergency `XMSS` Fallback (`0x04`)** | Single `XMSS-SHAKE_20` (`2^20` leaves) at `10 Hz` (`> 25 Mbps`) | **`M04`:** DAG+QC leaf collision, reboot WOTS+ reuse risk, and `10 Hz` bandwidth overflow | **Dual-tree `XMSS-SHAKE_22_256` (`2^22` leaves each: `xmss_dag_root` & `xmss_qc_root`, `2,884 B` sig)**, `fdatasync` WAL high-water mark, **`2 Hz` (`5.57 Mbps` base / `6.51 Mbps` w/ coin, `24.2d`)** pace |
| **Go Toolchain & `FN-DSA` Pinning** | Cited `Go 1.26` stdlib `crypto/mldsa` and finalized `FIPS 206` | **`M12`:** Public `crypto/mldsa` landed in **`Go 1.27`** (`#77626` `[E1]`); `FIPS 206` is pre-final (`[E2]`) | Targets **`Go 1.27+` (`crypto/mldsa`)** and pins **`draft-FIPS-206` (`fn-dsa v0.3`) KAT vectors** across Go & Rust |
| **`AuthRegistry (#14)` & Sunset (`Spork #14`)** | Checked `MomentumAcknowledged` OR `H+1`; kept `revokeLegacy: bool`; omitted `0x81` sunset & `H >= 1` warning | **`B05, H06, M09`:** Stale `MomentumAcknowledged` bypassed rotation; undefined PoP bytes; `0x81` left active at sunset; `H>=1` pre-sunset Shor caveat missing | Strict **`InclusionMomentumHeight` (`H_inc + 1`)** promotion, two-slot `(active, pending)`, **`115 B` `zenon-auth-pop:v1` PoP**, dropped `revokeLegacy`, explicit `H>=1` table, and **`0x81` retired at `Spork #14`** |
| **Dynamic Plasma, `ProofWitness` & `Equi-X`** | `4.2M` plasma/s, `<= 256 KiB` single proof, `200–1,200` L1 TPS prose, `EquiXProof24` typo | **`H01, H02, H14, M02`:** `256 KiB` proof (`4.5M` plasma) exceeded `4.2M` cap! `SubmitBatch` could starve `PoKoS`; `Equi-X` difficulty & `+16B` witness unpriced | **Two-Lane `Momentum v4`:** `MaxBasePlasma = 8,400,000` (**`67–132` `1.0x` / `134–264` burst L1 txs/s**) + **`256 KiB/s` `ProofWitness` lane (`<= 128 KiB` = `2.37M` plasma/proof, `1` slot reserved for `PoKoS`)** + two-stage **`Equi-X` `[E5]` (`+272` plasma)** |
| **Sovereign Pi 5 Disk & RAM (`1 TB` NVMe)** | Claimed `0 GB/yr` extra disk while keeping `1 Hz` `44.8 KiB` QCs (`1.41 TB/yr`) + full PKs in RAM | **`B08, H08`:** `1.41 TB/yr` QCs + native blocks overflow `1 TB` NVMe; `44.6 KiB` `CustodyCert` bloated small L1 batches | `14d` intermediate QC compaction (**`16.4 MB/yr` `EpochTerminalQC`s**), `30d` rolling native blocks (**`<= 450 GB` total NVMe**), **`32B` `pubKeyHash` RAM cache**, `1 ZNN/10 QSR` reserve, and `NATIVE_FULL` L1 batches |
| **`WHIR` STARKs, `Zeno` & Light Clients** | Mentioned `Poseidon2` alongside "pure-hash"; `800M–8B` TPS; `1.2 KB` proof alone; desktop "seconds" proving | **`M10, H03, H04, H07, H12, H13`:** `Poseidon2` is algebraic; L1 vs DA domains conflated; missing `256 KiB` zero-alloc verifier bounds & light-client header chain | Locked **pure-`SHA3` `WHIR-SHA3-v1` (`0` `Poseidon2`)**, `256 KiB` zero-alloc arena (`<= 2.5 ms`), `L1_NATIVE` vs `DA_BATCHED`, **`200k / 13.56M / 200M` Pi 5 STARK bounds**, Tier 1–3 prover benchmarks + `S3` bounty, and `EpochTerminalQC` light-client chain |
| **Bitcoin `d_btc` & Edge `d_channels (#15)`** | Claimed unconditional async dispute safety; `PTLC 3..4` = `SHA3(pk)`; wire-only channels; `95B` checkpoint; unconditional `BIP-360` | **`B06, B07, B09, H11, M06, M07, M11`:** Missing `ChannelContract` state machine, `Delta < T/2` bound, `SigLock` vs `HTLC` distinction, `99B` checkpoint sum, and contingent `BIP-360` | Added **`ChannelContract (#15)` 7-method state machine**, constant **`1,538 B` `fixed64` wire vector**, `20–100` seq vs `1,280–6,400` pipelined updates/s, **`Delta < T_dispute/2`**, recipient-bound **PQ `SigLock`s**, **`99 B` checkpoint**, and pre-CRQC `BitVM2` vs contingent `BIP-360` |

---

## 4. Navigation to Individual Review Records

1. **[Round 1 Ledger (`MM4-HR-001` `31` IDs + `ZDC-MM-ER-01` + `PQ-01–10`)](/docs/reviews/round-1-mm4-hr-001)**
2. **[Round 2 Maintainer Response (`ZDC-ZP1-HR-001` `37/37` 7-Column Disposition + Python Checks)](/docs/reviews/round-2-zp1-hr-001-maintainer-response)**
3. **[Archived Verbatim Report: `ZDC-ZP1-HR-001` v1.0 (Unmodified)](/docs/reviews/archive-zdc-zp1-hr-001-verbatim)**
