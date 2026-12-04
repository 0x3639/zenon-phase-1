---
id: iteration-changelog
title: "Iterative Hostile Reviews & Specification Changelog (v0 → v3)"
sidebar_label: Iteration Changelog (v0 → v3)
sidebar_position: 1
---

# Iterative Hostile Reviews & Specification Changelog (`v0 → v3`)

> **Why We Document Every Hostile Review Iteration — And Verify Every Claim Ourselves:** Following Mr. Kaine's architectural thesis—*"Only the vision and the architecture design will matter. The implementation will be done by AI"*—every revision of **Zenon Phase 1** is subjected to multi-model adversarial review against hash-pinned snapshots, and **every reviewer claim is independently checked against actual `go-zenon-v1` / `go-zenon` / `znn_sdk_dart` source code and executable Python/Go math** before updating the specification.

---

## 1. Visual History of Specification Iterations (`Iteration 0` → `Iteration 4`)

```mermaid
flowchart LR
    I0["Iteration 0<br/>Momentum-Mahi v4<br/>(Initial Hybrid DAG Draft)"] -->|"Round 1A Review<br/>MM4-HR-001 (31 IDs)<br/>+ ER-01 (HR-01..12)"| I1["Iteration 1<br/>Momentum-Mahi v5 +<br/>Standalone PQ Draft"]
    I1 -->|"Round 1B Audit<br/>Cross-Stack PQ-01..10<br/>(10 Collisions)"| I2["Iteration 2<br/>ZNN-SPEC-PHASE1-v1<br/>(Commit 4f8e3c7)"]
    I2 -->|"Round 2 Review<br/>ZDC-ZP1-HR-001<br/>(37 IDs: 10B, 18H, 9M)"| I3["Iteration 3<br/>ZNN-SPEC-PHASE1-v2<br/>(Commit cee69c0)"]
    I3 -->|"Round 3 PQ Review<br/>ZDC-QS-DEEZ-HR-001<br/>(26 IDs + Source Check)"| I4["Iteration 4 (Current)<br/>ZNN-SPEC-PHASE1-v3<br/>(104/104 SPEC-RESOLVED)"]
```

---

## 2. Summary Ledger of All Iterations & Pinned Snapshots (`104` Findings Tracked)

| Iteration | Spec Identifier | Audited Snapshot / Commit | Hostile Review Document(s) | Findings & Lifecycle Outcome |
|:---:|---|---|---|---|
| **0 → 1** | `Momentum-Mahi v4 → v5` | `zenon-consensus-upgrade` (`v4`) | [`ZDC-FRONTIER-MM4-HR-001` + `ZDC-MM-ER-01`](/docs/reviews/round-1-mm4-hr-001) (`TminusZ` + `Neon`) | **`31` IDs + `12` adapter rules:** Retired throwaway `2s` `Phase A`, repaired `DirectSkip`/`r+3`, added 3-horizon adapter, `2D AVID`, and Pi 5 `25 Mbps` shaper. |
| **1 → 2** | `MM v5 + PQ + Zeno → ZNN-SPEC-PHASE1-v1` | Unified into `0x3639/zenon-phase-1` (`4f8e3c7`, `llms-full.txt` SHA-256 `6723d2f1...`) | [Cross-Stack `PQ-01 – PQ-10` Audit](/docs/reviews/round-1-mm4-hr-001) | **`10` IDs:** Replaced `Ed25519`/`BLS12-381`/`BN254` with `FN-DSA-512`, `ML-DSA-44`, `SLH-DSA-128s`, `AVSS` coin, pure-hash `WHIR` STARKs, `AuthRegistry (#14)`, and Day-1 `PoKoS`. |
| **2 → 3** | `ZNN-SPEC-PHASE1-v1 → ZNN-SPEC-PHASE1-v2` | Audited `4f8e3c7` → committed `cee69c0` (`llms-full.txt` SHA-256 `cea45549...`) | **[`ZDC-ZP1-HR-001` v1.0](/docs/reviews/round-2-zp1-hr-001-maintainer-response)** ([Verbatim](/docs/reviews/archive-zdc-zp1-hr-001-verbatim), `ChatGPT` + `Neon`) | **`37` IDs (`10B, 18H, 9M`):** `M=4,096` shares, pipelined `256`-wave `GF(2^256)` `RLC` `AVSS`, `1-hop` mesh, `qc_wal`, Two-Lane Plasma, `WHIR-SHA3-v1`, `ChannelContract (#15)`, gates `ZP-Q11–Q22`. |
| **3 → 4 *(Current)*** | **`ZNN-SPEC-PHASE1-v2 → ZNN-SPEC-PHASE1-v3`** | Audited `zenon-post-quantum@e5930af` + `go-zenon-v1@124b4ced` against `cee69c0` | **[`ZDC-QS-DEEZ-HR-001` v0.1](/docs/reviews/round-3-deez-pq-hr-001-maintainer-response)** ([Verbatim](/docs/reviews/archive-zdc-qs-deez-hr-001-verbatim), `TminusZ DeeZ`) | **`26` IDs (`12B, 12M, 2N`):** `12` accepted + `3` self-caught source fixes, `4` w/ technical corrections (`MAXDEPTH`, `KeyFile`, `IsUserAddress`, `41–60 KiB` `WHIR`), `10` already closed in `v2` + gates **`ZP-Q23–Q26`**. |

---

## 3. Iteration 4 Diff: What Changed from `v2` (`cee69c0`) to `v3` (`ZNN-SPEC-PHASE1-v3`)

| Subsystem | `ZNN-SPEC-PHASE1-v2` (`cee69c0`) | Verified Round-3 Finding (`ZDC-QS-DEEZ-HR-001` + Source Check) | `ZNN-SPEC-PHASE1-v3` Normative Fix |
|---|---|---|---|
| **Native `0x02` Bech32 Prefix & Golden Vector** | Listed `z1z... / z1y...` for `addr[0] = 0x02` | **`DEEZ-N02`:** `0x02 = 0b00000_010` has top 5 bits `0` (`'q'`), encoding as `z1q{2,f,g,t}...` | Fixed table to **`z1q2 / z1qf / z1qg / z1qt`** (`100%` CEX `^z1q` regex safe!), added `{0x00, 0x02}` class allowlist (`DEEZ-M12`), and published live-compiled `go1.27.4` `ML-DSA-44` golden vector `z1qgyf208a5mven54xccm2fg93e7cu0l022alugr` |
| **`Go 1.27+` `crypto/mldsa` API & `GOFIPS140`** | Used `mldsa.NewPublicKey44` shorthand; no `GOFIPS140` check | **Self-Caught (`DEEZ-B01` check on `go1.27.4`):** Real API is `mldsa.NewPublicKey(mldsa.MLDSA44(), ...)`; `GOFIPS140=v1.0.0` disables `crypto/mldsa`! | Updated blueprint to live-compiled `go1.27.4` functions + mandatory startup `AssertMLDSAReady()` deterministic KAT (`621b16f8...`) |
| **Sunset Enforcement Boundary (`Spork #14`)** | `AuthRegistry` used `H_inc`, but `Spork #14` boundary vs `MomentumAcknowledged` wasn't split | **`DEEZ-B02` (`momentum.go:415`):** Evaluating `Spork #14` at `H_ack` left a `1-hour` (`W_ack`) post-sunset `Ed25519` bypass | Enforced `SporkBitLegacyCryptoSunset` strictly at **`InclusionMomentumHeight` (`H_inc >= H_sunset`)** while replaying `H_inc < H_sunset` under original era rules (`Gate ZP-Q23`) |
| **`AuthRegistry (#14)` PoP, Races & `PrecommitKey`** | `115B` PoP (`90B` header typo); implicit `rotationNonce`; `152b` cold addresses | **`DEEZ-B03, B05, M06`:** Competing `Send->Receive` races, cross-genesis devnet replay, `152b` (`2^76` ideal / `2^88` `MAXDEPTH=2^64`) cold vaults | Added `expectedRotationNonce` ABI param, **`179-byte` `zenon-auth-pop:v3` PoP** binding `GenesisHash[32]` + `prevAuthHash[32]`, `PrecommitKey` (`256b` cold-vault lock), and 3-path `producer()` rule |
| **`Ed25519-PoKoS` `pubKey_A` Binding & Seeds** | Checked `19B` `targetAddress` on all accounts; prose said "24-word BIP-39" | **`DEEZ-B06, M05`:** Omitting `32B` `pubKey_A` on `Height >= 1` accounts dropped post-sunset security from `~2^126` to `2^76`! | Persisted `legacyEd25519PK[32]` (`AccountStore[0x0a]`) and bound **all `32 B` of `pubKey_A`** in `R_PoKoS` for `Height >= 1` (**`~2^126` Grover**); generalized prose to all `RFC 8032` `32B` seeds + independent fresh `256b` seed option (`Gate ZP-Q24`) |
| **Post-CRQC Historical Genesis Bootstrap** | Relied on `Genesis -> EpochTerminalQC` chain | **`DEEZ-B11`:** 2021–Phase 1A Momentums use `Ed25519`, allowing post-CRQC genesis fork fabrication | Added **`SunsetAnchorCheckpoint`** at `Spork #14` pinned in `params.go` + Bitcoin `SHA-256d` `99B` checkpoints, freezing 100% of classical history via `SHA3-256` (`Gate ZP-Q25`) |
| **Embedded-Contract Sunset (`Spork #14`)** | Disabled `PTLC` `{0..2}` `Create` and `Pillar.RegisterLegacy` | **`DEEZ-B12` + Self-Caught Grep:** `BridgeContract.Redeem` (`secp256k1` ECDSA mint!) & `SwapContract.RetrieveAssets` (`secp256k1`) were still open! | Halted `BridgeContract` ECDSA methods & `SwapContract.RetrieveAssets`, added zero-stranded-funds two-step `PtlcContract` `{0..2}` drain preserving post-expiry `Reclaim`, and required pre-sunset admin PQ rotation (`Gate ZP-Q26`) |
| **`SporkMask` Bits, Stage-2 Cache, `libp2p` & Readiness** | Conflated `ImplementedSporks[8]` with `pow` bits; `6`-block spork delay | **`DEEZ-M01, M02, M07, M08, M09, N01`:** `plasma.go:48` uses 5-bit `0x1f` (`DP = 1<<3`); `60s` spork delay unsafe for hard forks | Aligned `0x1f -> uint64` `SporkMask` verbatim, added 8-tuple `PreverifyAuthTuple` + Stage-1 witness caps, `/znn/tls-pq/1.0.0` `ML-DSA-44` peer auth, **`>= 85%` active-stake 2-epoch readiness gate**, and exact witness (`35.2%/57.4%`) vs block (`32.5%/48.0%`) `%` tables |

---

## 4. Iteration 3 Diff Summary (`v1` `4f8e3c7` → `v2` `cee69c0`, Round 2 `ZDC-ZP1-HR-001`)

* **Quantized Shares (`B04`):** `M_shares: 2,048 → 4,096` (`Q_vote = 2,731`, `T_coin = 1,366`, `2*Q_vote - M == 1,366 == T_coin`, `min w_i >= ceil(W/4096)`).
* **Pipelined `GF(2^256)` `AVSS` Coin (`B01–B03, H05`):** `32,768`-wave `GF(2^128)` (`2.15 GB` RAM, `~280 KiB` whale Merkle proofs) → `256`-wave (`32 MiB` streamed) `GF(2^256)` banks replenished over coin-free `SHA3-256` `RBC` with constant `1,280 B` `RLC` Module-SIS opening (`2.53 KiB` avg / `14.06 KiB` 10% whale).
* **Mesh, `MomentumPQQC` & `XMSS` (`H09, H10, H16, M01, M03, M04`):** Direct `1-hop` validator unicast (`6.19 Mbps` at `5 Hz`), `34 B` delta `MAP_REPLY`, `qc_wal` `/znn/dag/qc/v2`, `Mahi-Mahi` (`C-AS`) shipping default (`Steelhead` gated on `ZP-Q11`), and dual-tree `2 Hz` `XMSS-SHAKE_22_256` (`2,884 B` sig).
* **Two-Lane Plasma, `WHIR-SHA3-v1`, Pi 5 Storage & `ChannelContract #15` (`B06–B09, H01–H08, H11–H15, M02, M06–M12`):** `8.4M` BasePlasma + `256 KiB/s` `ProofWitness` (`<= 128 KiB`/proof, `1` reserved `PoKoS` slot), pure-`SHA3` `WHIR-SHA3-v1` (`0` `Poseidon2`), `<= 450 GB` rolling Pi 5 NVMe (`16.4 MB/yr` `EpochTerminalQC`s), `99 B` BTC checkpoints, pre-CRQC `BitVM2` vs contingent `BIP-360`, and 7-method `ChannelContract (#15)` (`1,538 B` `fixed64` wire).

---

## 5. Complete Review Archive Navigation

1. **[Round 1 Ledger (`MM4-HR-001` `31` IDs + `ZDC-MM-ER-01` + `PQ-01–10`)](/docs/reviews/round-1-mm4-hr-001)**
2. **[Round 2 Maintainer Response (`ZDC-ZP1-HR-001` `37/37` Disposition)](/docs/reviews/round-2-zp1-hr-001-maintainer-response)** · **[Verbatim `ZDC-ZP1-HR-001` v1.0](/docs/reviews/archive-zdc-zp1-hr-001-verbatim)**
3. **[Round 3 Independent Verification & Response (`ZDC-QS-DEEZ-HR-001` `26/26` Disposition)](/docs/reviews/round-3-deez-pq-hr-001-maintainer-response)** · **[Verbatim `ZDC-QS-DEEZ-HR-001` v0.1](/docs/reviews/archive-zdc-qs-deez-hr-001-verbatim)**
