---
id: iteration-changelog
title: "Iterative Hostile Reviews & Specification Changelog (v0 → v4)"
sidebar_label: Iteration Changelog (v0 → v4)
sidebar_position: 1
---

# Iterative Hostile Reviews & Specification Changelog (`v0 → v4`)

> **Why We Document Every Hostile Review Iteration — And Verify Every Claim Ourselves:** Following Mr. Kaine's architectural thesis—*"Only the vision and the architecture design will matter. The implementation will be done by AI"*—every revision of **Zenon Phase 1** is subjected to multi-model adversarial review against hash-pinned snapshots, and **every reviewer claim is independently checked against actual `go-zenon-v1` / `zenon-rs` / `go-zenon` / `znn_sdk_dart` source code and executable Python/Go math** before updating the specification.

---

## 1. Visual History of Specification Iterations (`Iteration 0` → `Iteration 5`)

```mermaid
flowchart LR
    I0["Iteration 0<br/>Momentum-Mahi v4<br/>(Initial Hybrid DAG Draft)"] -->|"Round 1A+1B<br/>41 IDs"| I2["Iteration 2<br/>ZNN-SPEC-PHASE1-v1<br/>(Commit 4f8e3c7)"]
    I2 -->|"Round 2 Review<br/>ZDC-ZP1-HR-001<br/>(37 IDs: 10B, 18H, 9M)"| I3["Iteration 3<br/>ZNN-SPEC-PHASE1-v2<br/>(Commit cee69c0)"]
    I3 -->|"Round 3 PQ Review<br/>ZDC-QS-DEEZ-HR-001<br/>(26 IDs + Source Check)"| I4["Iteration 4<br/>ZNN-SPEC-PHASE1-v3<br/>(104 IDs)"]
    I4 -->|"Round 4 Crypto & Source<br/>v4-RC3 Eval + R4-01..09<br/>(14 IDs + Live Go KATs)"| I5["Iteration 5 (Current)<br/>ZNN-SPEC-PHASE1-v4<br/>(118/118 SPEC-RESOLVED)"]
```

---

## 2. Summary Ledger of All Iterations & Pinned Snapshots (`118` Findings Tracked)

| Iteration | Spec Identifier | Audited Snapshot / Commit | Hostile Review Document(s) | Findings & Lifecycle Outcome |
|:---:|---|---|---|---|
| **0 → 1** | `Momentum-Mahi v4 → v5` | `zenon-consensus-upgrade` (`v4`) | [`ZDC-FRONTIER-MM4-HR-001` + `ZDC-MM-ER-01`](/docs/reviews/round-1-mm4-hr-001) (`TminusZ` + `Neon`) | **`31` IDs + `12` adapter rules:** Retired throwaway `2s` `Phase A`, repaired `DirectSkip`/`r+3`, added 3-horizon adapter, `2D AVID`, and Pi 5 `25 Mbps` shaper. |
| **1 → 2** | `MM v5 + PQ + Zeno → ZNN-SPEC-PHASE1-v1` | Unified into `0x3639/zenon-phase-1` (`4f8e3c7`) | [Cross-Stack `PQ-01 – PQ-10` Audit](/docs/reviews/round-1-mm4-hr-001) | **`10` IDs:** Replaced `Ed25519`/`BLS12-381`/`BN254` with `FN-DSA-512`, `ML-DSA-44`, `SLH-DSA-128s`, `AVSS` coin, pure-hash `WHIR` STARKs, `AuthRegistry (#14)`, and Day-1 `PoKoS`. |
| **2 → 3** | `ZNN-SPEC-PHASE1-v1 → ZNN-SPEC-PHASE1-v2` | Audited `4f8e3c7` → committed `cee69c0` | **[`ZDC-ZP1-HR-001` v1.0](/docs/reviews/round-2-zp1-hr-001-maintainer-response)** ([Verbatim](/docs/reviews/archive-zdc-zp1-hr-001-verbatim), `ChatGPT` + `Neon`) | **`37` IDs (`10B, 18H, 9M`):** `M=4,096` shares, `1-hop` mesh, `qc_wal`, Two-Lane Plasma, `WHIR-SHA3-v1`, `ChannelContract (#15)`, gates `ZP-Q11–Q22`. |
| **3 → 4** | `ZNN-SPEC-PHASE1-v2 → ZNN-SPEC-PHASE1-v3` | Audited `zenon-post-quantum@e5930af` + `go-zenon-v1@124b4ced` | **[`ZDC-QS-DEEZ-HR-001` v0.1](/docs/reviews/round-3-deez-pq-hr-001-maintainer-response)** ([Verbatim](/docs/reviews/archive-zdc-qs-deez-hr-001-verbatim), `TminusZ DeeZ`) | **`26` IDs (`12B, 12M, 2N`):** `0x02` `z1q{2,f,g,t}`, `Go 1.27` `crypto/mldsa` API, `H_inc` sunset, `179B` PoP, `pubKey_A`-bound `PoKoS`, `SunsetAnchorCheckpoint`, gates `ZP-Q23–Q26`. |
| **4 → 5 *(Current)*** | **`ZNN-SPEC-PHASE1-v3 → ZNN-SPEC-PHASE1-v4`** | Audited `v3` + `v4-Candidate-RC3` + `go-zenon-v1` + `go1.27` | **[Round 4 `v4-RC3` + Independent Crypto Audit](/docs/reviews/round-4-rc3-and-crypto-audit)** | **`14` IDs (`5` RC3 + `9` new `R4-01..09`):** `BoundSigningDigest` (`0x81` anti-stripping/ransomware), `O(1)` exposure resolver, `3` `MomentumVM` landmines (`#8–#10`), `2^-128` QROM `WHIR-SHA3-v1` (`<= 8k` Keccak perms), Pure-`SHA3` `HashRand-PQ` (`M_coin=256`, `stride=5`), `[0x00]/[0x01]` `smt-v1` + `[0x11]` sidecar, `ChannelContract` `...r7xsx2` + `FinalizeBasePayouts`, `MaxPreCRQCBitcoinHeight`, gates **`ZP-Q27–Q30`**. |

---

## 3. Iteration 5 Diff: What Changed from `v3` (+ `v4-RC3`) to `v4` (`ZNN-SPEC-PHASE1-v4`)

| Subsystem | `ZNN-SPEC-PHASE1-v3` / `v4-Candidate-RC3` | Verified Round-4 Finding ([Round 4 Ledger](/docs/reviews/round-4-rc3-and-crypto-audit)) | `ZNN-SPEC-PHASE1-v4` Normative Fix |
|---|---|---|---|
| **Hybrid `0x81` Auth & Path-C First Reveal** | `0x81` signed raw `msg` identically to `0x00`/`0x01`; allowed `0x81` on `0x00` Path-C first spend | **`R4-01`:** Relayer could strip `0x81 -> 0x00` without changing `Block.Hash`; CRQC attacker could ransomware-lock `0x00` victim's `AccountStore[0x09]`! | Mandatory **`BoundSigningDigest`** binding `(domainCtx, algID, SHA3-256(pubKeyWire), msg32)` (live `go1.27` KAT `b7444ca3...`) + **`0x81` forbidden on unregistered `0x00` Path-C reveals** (`Gate ZP-Q27`) |
| **Legacy `Ed25519` Exposure Tracking** | `v3` checked `Height >= 1`; `RC3` proposed `Step 0a` genesis-wide migration + `Step 0c` pre-content write | **`R4-RC3-C01` + `R4-02`:** `GenesisReceive` at `H=1` is unsigned (`0` PK!), while `RC3 Step 0a/0c` stalls `smt-v1` and splits `AccountBlock.ChangesHash`! | **`O(1)` `ResolveLegacyEd25519Exposure`**: `AccountStore[0x0a]` -> post-content `AuthRegistry[0x03]` (`< 15 KiB`) -> `ByHeight(1..2)`, failing closed if pruned (`Gate ZP-Q27`) |
| **`go-zenon-v1` `MomentumVM` Supervisor** | Missed `momStore` snapshot timing, `ContractReceive` `targetMA` store, and hardcoded `Version: 1` | **`R4-03` (`momentum_vm.go:167`, `vm.go:671, 758, 813`):** Stale `momStore`, `H_ack` vs `H_inc` contract context, missing `DeletePtlcReclaimLock`, and `Version: 1` bricking contracts at `Spork #14`! | Documented Landmines `#8–#10`: reconstruct `postPromoStore`, pass `(InclusionHeight, InclusionMomentumStore)`, delete `ReclaimLock`, and emit `Version = 2` contract blocks post-`Spork #10` (`Gate G7, ZP-Q27`) |
| **`WHIR-SHA3-v1` QROM & Cortex-A76 Latency** | `112b` query + `16b` grind (`64b` QROM!); `45,000` Keccak perms (`17.1 ms` on Cortex-A76 w/o `FEAT_SHA3`!) | **`R4-04`:** `CMS19` halves classical query/grinding bits in QROM; Pi 5 BCM2712 Cortex-A76 is `ARMv8.2` without `FEAT_SHA3` (`~380 ns`/perm) | Upgraded to **`256-bit` ext field + `32-bit` grind + `[56,32,23]`/`[112,64,45]` queries** (`57–86 KiB`, `<= 2^-128` QROM) and tightened `MaxSHA3KeccakPermutations` to **`8,000` (`<= 3.5 ms` Cortex-A76)** (`Gate G10, ZP-Q29`) |
| **PQ Common Coin & `Mahi-Mahi` Waves** | `GF(2^256)` + `R_q` `Module-SIS RLC` (`1,280 B`, `RBC` `1,981 Mbps`) + `period = 1` overlapping waves (`5` coins/s!) | **`R4-05`:** `char 2` vs `mod 8,380,417` mismatch, `736 B/elem` `R_q` overflow, `1.98 Gbps` `RBC`, lattice dependency in `0x04` mode, and `5x` coin rate! | Replaced with **Pure-`SHA3-256` `HashRand-PQ`** (`M_coin = 256`, `c_i <= 13`, `2.03 MiB` matrix, `AVID-FP` `0.69–1.34 Mbps`, `0` lattices + `HQC-192`) + **`stride = 5` non-overlapping waves (`1.0 Hz` coin = `5.32–6.37 Mbps` TX)** (`Gate G4, ZP-Q28`) |
| **Zalka `MAXDEPTH`, `smt-v1` & `[0x11]` Sidecar** | Wrote `2^88` parallel runs (`= 2^152` classical work!); unprefixed `smt-v1`; inline `[0x02]` witness | **`R4-06, R4-07, C03`:** Zalka is `M = 2^(24+2d), W = 2^(88+d)`; `64B` leaf vs internal collision; `14d` witness pruning broke `30d` `ChangesHash`! | Fixed Zalka math, added **`[0x00]/[0x01]` `smt-v1` tags** + `LP(x)` witness framing, and moved raw `ProofWitness` to Pebble **`[0x11]` sidecar** outside `MomentumChanges` (`Gate ZP-Q29`) |
| **`ChannelContract (#15)`, `FN-DSA` & BTC Seal** | Invalid `...9n4k2p` Bech32; `ClaimHTLC` gated on `finalizeAtHeight`; `FinalizeClose` gated on `htlc_sum == 0` | **`R4-08, R4-09`:** Failed BIP-173 checksum; HTLC dispute lockout & dust hostage bug; `64B` vs `32B` `fn-dsa` seed; post-CRQC BTC `OP_RETURN` spoofing | Fixed to **`z1qxemdeddedxchannelxxxxxxxxxxxxxxr7xsx2`**, enabled **immediate in-`CLOSING` `ClaimHTLC`** + **`FinalizeBasePayouts`**, `32B` `fn-dsa v0.3` seed, and **`BitcoinAnchorHeight <= MaxPreCRQCBitcoinHeight`** (`Gate ZP-Q30`) |

### Correction to `v4`: Rescue Proof Strength (24 December 2026)

* **What was wrong:** `v4` claimed `<= 2^-128` QROM soundness for the seed-rescue proof. That relied on a conjecture [disproved in late 2025](https://eprint.iacr.org/2025/2046).
* **Corrected claim:** `~143` classical / `~72` quantum bits, proven. See [Proof Strength and Parameters](/docs/post-quantum/ed25519-pokos-seed-rescue#proof-strength-and-parameters).
* **Decision:** Keep `28` queries. No consensus parameter changes.
* **Also corrected:** Rescue proof size (`~122 KiB`, not `57–86 KiB`), measured proving and verification times, and the implementation spec's Merkle query cap (`256`, not `320`).
* **Not covered:** The `SubmitBatch` proof target, which is not implemented yet.

---

## 4. Iteration 4 Diff Summary (`v2` `cee69c0` → `v3`, Round 3 `ZDC-QS-DEEZ-HR-001`)

* **Native `0x02` Bech32 & `Go 1.27+` KAT (`N02, B01`):** Fixed `0x02` Bech32 prefix table to **`z1q{2,f,g,t}...`**, published live `ML-DSA-44` golden vector `z1qgyf208a5mven54xccm2fg93e7cu0l022alugr`, and added `AssertMLDSAReady()` startup check.
* **`H_inc` Sunset, `179B` PoP, `pubKey_A`-Bound `PoKoS` & `SunsetAnchorCheckpoint` (`B02, B03, B05, B06, B11, B12, M06–M09`):** Enforced `Spork #14` at `InclusionMomentumHeight`, bound `32B` `pubKey_A` in `R_PoKoS`, halted `Bridge`/`Swap`/`PTLC` classical unlocks, aligned `0x1f -> uint64` `SporkMask`, and added `>= 85%` stake readiness signaling.

---

## 5. Complete Review Archive Navigation

1. **[Round 1 Ledger (`MM4-HR-001` `31` IDs + `ZDC-MM-ER-01` + `PQ-01–10`)](/docs/reviews/round-1-mm4-hr-001)**
2. **[Round 2 Maintainer Response (`ZDC-ZP1-HR-001` `37/37` Disposition)](/docs/reviews/round-2-zp1-hr-001-maintainer-response)** · **[Verbatim `ZDC-ZP1-HR-001` v1.0](/docs/reviews/archive-zdc-zp1-hr-001-verbatim)**
3. **[Round 3 Independent Verification & Response (`ZDC-QS-DEEZ-HR-001` `26/26` Disposition)](/docs/reviews/round-3-deez-pq-hr-001-maintainer-response)** · **[Verbatim `ZDC-QS-DEEZ-HR-001` v0.1](/docs/reviews/archive-zdc-qs-deez-hr-001-verbatim)**
4. **[Round 4 Independent Cryptographic & Source Audit (`v4-Candidate-RC3` + `R4-01–R4-09` `14/14` Disposition)](/docs/reviews/round-4-rc3-and-crypto-audit)**
