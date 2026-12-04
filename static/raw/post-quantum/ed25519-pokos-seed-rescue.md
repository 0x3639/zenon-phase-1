---
id: ed25519-pokos-seed-rescue
title: Day-1 Ed25519-PoKoS Zero-Knowledge Seed Rescue & Classical Sunset
sidebar_label: Day-1 Ed25519-PoKoS Rescue
sidebar_position: 4
---

# Day-1 `Ed25519-PoKoS` Zero-Knowledge Seed Rescue & Classical Curve Sunset

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v2`):** Untouched hash-protected accounts (`Height == 0` on Zenon `0x00` `z1q...` addresses) expose their classical `Ed25519` public key the instant they broadcast a classical `UserReceive` or `RotateKey`—AND freezing unmigrated accounts at sunset would confiscate dormant holders. **Zenon Phase 1 solves both from Day 1 (`Spork #10`)** by deploying **`AuthRegistry.RescueWithPoKoS`** over the pure-`SHA3-256` `WHIR-SHA3-v1` STARK verifier (`M10` fix)! Any holder of a 24-word `BIP-39` mnemonic rotates an untouched or post-sunset `0x00` address to `ML-DSA-44` / `FN-DSA-512` / `SLH-DSA-128s` **without revealing `pubKey_A`**, while `v2` explicitly documents the pre-sunset `Height >= 1` exposed-key boundary (`H06` fix) and retires both `0x00` and hybrid `0x81` at `LegacyCryptoSunsetSpork` (`M09` fix).

---

## 1. Why `BIP-39` + `SLIP-0010` + `RFC 8032` Creates an Unbreakable Quantum Trapdoor

Every standard Zenon wallet (`syrius`, `znn_cli_dart`, `go-zenon-v1/internal/crypto/slip0010.go` + `ed25519.go`) derives a legacy `0x00` account via four deterministic steps:

```text
Step 1 (BIP-39):    seed64   = PBKDF2_HMAC_SHA512(mnemonic, "mnemonic" || passphrase, 2048)
Step 2 (SLIP-0010): master   = HMAC_SHA512("ed25519 seed", seed64)
                    child_0  = HMAC_SHA512(master.ChainCode, 0x00 || master.Key || 0x8000002c) // 44'
                    child_1  = HMAC_SHA512(child_0.ChainCode, 0x00 || child_0.Key || 0x80011ebc) // 73404'
                    leaf     = HMAC_SHA512(child_1.ChainCode, 0x00 || child_1.Key || (0x80000000 + idx))
Step 3 (RFC 8032):  h512     = SHA512(leaf.Key[0:32])
                    scalar_s = Clamp25519(h512[0:32])
                    pubKey_A = CompressEdwards([scalar_s] * B)
Step 4 (Zenon):     addr20   = 0x00 || FIPS202_SHA3_256(pubKey_A)[0:19]
```

**Where Shor's Algorithm Hits a Brick Wall:**
* Even when `pubKey_A` was previously published on-chain (`Height >= 1`), a quantum computer running Shor's algorithm **only recovers `scalar_s`** (inverting `[scalar_s] * B`).
* **A quantum computer CANNOT invert `SHA512(leaf.Key[0:32])` to find `leaf.Key[0:32]`!** Preimage search on `SHA-512` requires `2^128` sequential Grover evaluations (`>= 2^256` gates under `MAXDEPTH = 2^64`).
* And if `targetAddress` has `Height == 0` (receive-only cold storage), **not even `pubKey_A` is on-chain**!

---

## 2. Exact Security Boundary by Account State (`Height == 0` vs. `Height >= 1`, `H06` Fix)

To ensure zero ambiguity for users, exchanges, and Pillar operators, `ZNN-SPEC-PHASE1-v2` explicitly separates the three migration regimes (`H06`):

| Account State | Is `Ed25519` `pubKey_A` On-Chain? | Pre-Sunset (`Spork #10..#13`) Security Against a Hypothetical Early CRQC | Post-Sunset (`Spork #14: LegacyCryptoSunsetSpork`) Security Against CRQC |
|---|:---:|---|---|
| **Untouched `0x00` (`Height == 0`)** | **No** *(hashed behind `SHA3-256[0:19]`)* | **100% CRQC-Safe** when migrated via `AuthRegistry.RescueWithPoKoS` (`pubKey_A` is never revealed in mempool or blocks). | **100% CRQC-Safe Forever** via `RescueWithPoKoS`. |
| **Previously Active `0x00` (`Height >= 1`, Already Rotated)** | Yes *(historical)* | **100% CRQC-Safe** starting at `H_confirm + 1` (`B05`), because `activeRecord` rejects `0x00` signatures. | **100% CRQC-Safe Forever.** |
| **Previously Active `0x00` (`Height >= 1`, Unrotated)** | **Yes** | **VULNERABLE to an early CRQC prior to `Spork #14`!** Because `pubKey_A` is already public and raw `0x00` remains enabled pre-sunset, a CRQC could recover `scalar_s` via Shor and spend/front-run before rotation confirms. **Mandatory Mitigation:** Active `Height >= 1` accounts MUST execute `RotateKey` during Phase 1A–1D *before* CRQC emergence, and governance MUST activate `Spork #14` ahead of CRQC! | **100% CRQC-Safe once `Spork #14` activates before CRQC!** Once `Spork #14` disables `0x00`, knowing `scalar_s` from `pubKey_A` is useless—claiming an unrotated `Height >= 1` account after `Spork #14` requires `RescueWithPoKoS`, which requires `leaf.Key[0:32]` behind `SHA-512`! |

---

## 3. Exact `R_PoKoS` Pure-Hash STARK Relation (`circuitId = 0x01`, `M10` Fix)

### Public Inputs (`x` — Reconstructed Deterministically by `AuthRegistryContract #14`)
* `chainIdentifier`: `uint64` (`1` on Alphanet)
* `targetAddress`: `20-byte` `0x00` Zenon address (`authState.activePubKeyHash` and `pendingEffectiveHeight` MUST both be zero)
* `newKeyCommitment`: `SHA3-256("zenon-pokos-bind:v2" || be_u64(chainId) || targetAddress[20] || senderAddress[20] || be_u64(senderBlock.Height) || [algId] || SHA3-256(newPublicKey))` (`32 B` — binds destination PQ key, relayer `senderAddress`, and `senderBlock.Height`, making mempool front-running or replay impossible!)

### Private Witness (`w` — Never Leaves User's Device)
* `leafSeed32`: `32-byte` `SLIP-0010` child key `leaf.Key[0:32]`

### Verified Constraints Inside `WHIR-SHA3-v1` (`Goldilocks` / `KoalaBear` Field + Pure `SHA3-256` Merkle & Transcript)
1. Compute `h512 = SHA512(leafSeed32)`.
2. Clamp `s = h512[0:32]` per RFC 8032 (`s[0] &= 248`, `s[31] &= 127`, `s[31] |= 64`).
3. Compute fixed-base Edwards25519 scalar multiplication `A = [s]B` over `GF(2^255 - 19)` (`~28,000` trace rows) and serialize compressed 32-byte `pubKey_A`.
4. Assert `0x00 || FIPS202_SHA3_256(pubKey_A)[0:19] == targetAddress`.
5. Commit trace and proximity-folding layers using **exclusively `FIPS 202 SHA3-256` Merkle trees and `SHA3-256` Fiat-Shamir challenges (`WHIR-SHA3-v1`, zero `Poseidon2` algebraic hash assumptions `M10`)** at `>= 128-bit` post-quantum soundness (`<= 2^-128` soundness error in QROM).

* **Performance:** `~45,000` Plonky3 rows; client prove time **`~0.75 s` on laptop / mobile (`Syrius`)**; serialized `ProofWitness` **`~88–94 KiB` (`<= 128 KiB` cap `H02`)**; validator pure-Go verify time **`~2.0 ms`**; `1` reserved STARK slot/Momentum whenever `PoKoS` queue is non-empty (`H02`).

---

## 4. Phase 1E Classical & Hybrid Curve Sunset (`Spork #14: LegacyCryptoSunsetSpork`, `M09` Fix)

Once ecosystem wallets, Pillars, Sentinels, and exchanges complete PQ rotation (or immediately via emergency governance upon any credible CRQC milestone):
1. **Disable All Classical AND Hybrid Schemes (`M09` Fix):**
   `accountBlockVerifier` rejects `Version == 1`, **`algID == 0x00` (`AlgEd25519`)**, and **transitional hybrid `algID == 0x81` (`AlgHybridEdMLDSA44`)** across 100% of user blocks.
   * **Hybrid `0x81` Migration Path:** Accounts using `0x81` rotate cleanly to pure `0x01` (`ML-DSA-44`), `0x02` (`FN-DSA-512`), or `0x03` (`SLH-DSA-128s`) via `AuthRegistry.RotateKey` prior to `Spork #14`. Even after `Spork #14`, `AuthRegistryContract` permits a one-time `UpgradeHybridToPureMLDSA44` call signed solely by the `ML-DSA-44` half (`bytes[33:1345]`) of an existing `0x81` key so zero `0x81` accounts can ever be stranded!
2. **Disable Classical Embedded Locks & Legacy Pillar Keys:**
   `PtlcContract` rejects `Create` for classical `pointType` in `{0, 1, 2}`, and `Pillar.RegisterLegacy` (`secp256k1`) is disabled.
3. **Permanent `RescueWithPoKoS` Guarantee:**
   **`AuthRegistry.RescueWithPoKoS` (`circuitId = 0x01`, pure `SHA3-256` STARK) remains enabled forever**, guaranteeing zero-confiscation sovereign recovery for every 24-word `BIP-39` holder decades into the post-quantum era.
