---
id: ed25519-pokos-seed-rescue
title: Day-1 pubKey_A-Bound Ed25519-PoKoS Seed Rescue & Complete Contract Sunset
sidebar_label: Day-1 PoKoS & Complete Sunset
sidebar_position: 4
---

# Day-1 `pubKey_A`-Bound `Ed25519-PoKoS` Rescue & Complete Classical Sunset

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v3`):** Reconciling `ZDC-ZP1-HR-001` (`H06, M09, M10`) and `ZDC-QS-DEEZ-HR-001` (`B02, B06, B07, B08, B12, M05, M11`), **Zenon Phase 1 `v3`** makes zero-knowledge seed rescue and classical sunset mathematically airtight:
> 1. **Full `32-Byte` `pubKey_A` Binding on Exposed Accounts (`B06` fix):** Whenever `targetAddress` has `Height >= 1` (`legacyEd25519PK[32]` recorded on-chain), `R_PoKoS` binds **all `32 bytes` of `pubKey_A`** as a mandatory public input—raising post-sunset rescue security from `2^76` (address truncation) to **`~2^126` ideal Grover**! Untouched `Height == 0` accounts are honestly documented at `152-bit` (`2^76` ideal unbounded Grover / `> 2^100` gates at `MAXDEPTH = 2^64`).
> 2. **Works Across All `RFC 8032` `32-Byte` Seeds (`M05` fix):** Because `R_PoKoS` takes `leafSeed32` prior to `RFC 8032` `SHA-512` clamping, it rescues **12-word BIP-39, 24-word BIP-39, passphrased BIP-39, `go-zenon` Argon2id `KeyFile`s, and raw imported `32-byte` `RFC 8032` keys** alike!
> 3. **Complete Embedded-Contract Sunset (`B12` fix):** Phase 1E (`Spork #14`, enforced at `H_inc` `B02`) disables `0x00`, `0x81`, **`BridgeContract.Redeem` (`secp256k1` TSS minting)**, **`SwapContract.RetrieveAssets` (`secp256k1`)**, `Pillar.RegisterLegacy`, and completes a **zero-stranded-funds two-step `PtlcContract` `{0,1,2}` drain**.

---

## 1. Why `RFC 8032` `SHA-512` Key Expansion Blocks Shor — And Why `pubKey_A` Must Be Pinned (`B06` Fix)

Every standard Zenon wallet (`syrius`, `znn_cli_dart`, `go-zenon/wallet/keystore.go`, `go-zenon-v1/internal/crypto/ed25519.go`) derives its `Ed25519` public key from a `32-byte` `RFC 8032` private seed `seed32` (whether `seed32` came from `SLIP-0010` over a `12/24`-word `BIP-39` mnemonic, a `KeyFile`, or a raw `32-byte` key import `M05`):

```text
Step 1 (RFC 8032):  h512     = SHA512(seed32)
                    scalar_s = Clamp25519(h512[0:32])
                    pubKey_A = CompressEdwards([scalar_s] * B)     // 32 bytes (~252-bit group order)
Step 2 (Zenon):     addr20   = 0x00 || FIPS202_SHA3_256(pubKey_A)[0:19] // 19-byte (152-bit) truncation
```

### Closing the `152-Bit` Truncation Bypass on `Height >= 1` Accounts (`B06` Fix)
* **Shor's Limit:** Given `pubKey_A`, Shor's algorithm recovers `scalar_s` (`[scalar_s] * B`), **never `seed32`** behind `SHA-512`.
* **Why `v2`'s Address-Only `R_PoKoS` Needed Tightening (`B06`):** If `R_PoKoS` only checked `0x00 || SHA3-256(pubKey_A)[0:19] == targetAddress` (`152` bits), an unbounded-depth CRQC could ignore `SHA-512` inversion on the victim's `pubKey_A` and instead Grover-search random `seed32'` values for a *different* `pubKey_A'` colliding on the `19-byte` truncated address in `~2^76` ideal queries!
* **`v3` Fix:** `AccountStore` persists `legacyEd25519PK[32]` (`sub-key 0x0a`) for every `0x00` account with `Height >= 1`. When `AuthRegistry.RescueWithPoKoS` is called:
  * **If `Height >= 1` (`hasExposedPK = 1`):** `AuthRegistry` passes `expectedPubKeyA = AccountStore[0x0a]` (`32 B`) as a **mandatory public input** to `R_PoKoS`, requiring `CompressEdwards([s]B) == expectedPubKeyA` (**`~2^126` ideal Grover queries** bounded by the prime-order `Ed25519` subgroup `l ≈ 2^252`!).
  * **If `Height == 0` (`hasExposedPK = 0`):** Only `targetAddress` (`152` bits) exists anywhere on-chain, providing **`2^76` ideal unbounded-depth single-target Grover** (**`> 2^100` logical gates under NIST `MAXDEPTH = 2^64`**). *(Note: `PoKoS` proves knowledge of a valid `32-byte` `RFC 8032` pre-`SHA-512` seed, not `BIP-39` mnemonic provenance; raw clamped-scalar keys lacking a `32-byte` `RFC 8032` seed must rotate pre-sunset via `RotateKey` `M05`.)*

---

## 2. Exact Security Boundary by Account Cohort (`H06` + `B06` Reconciled)

| Legacy `0x00` Cohort | On-Chain Secret Bound | Pre-Sunset (`Spork #10..#13`) Status | Post-Sunset (`Spork #14`, Enforced at `H_inc` `B02`) Status |
|---|---|---|---|
| **Untouched `0x00` (`Height == 0`)** | `152-bit` `addr20` (`pubKey_A` unrevealed) | Migrate Day 1 via sponsor-submitted `RescueWithPoKoS` (`0` `Ed25519` key exposure `B08, B09`). | Permanent `RescueWithPoKoS` (`2^76` ideal unbounded Grover; `> 2^100` gates at `MAXDEPTH = 2^64`). |
| **Active `0x00` (`Height >= 1`, Rotated Pre-CRQC)** | `256-bit` `AuthRegistry` PQ key | **100% CRQC-Safe** from `H_confirm + 1` (`activeRecord` rejects `0x00` & prevents `PoKoS` override `B08`). | **100% CRQC-Safe Forever** (`2^128` Grover + NIST Cat. `1–2`). |
| **Dormant `0x00` (`Height >= 1`, Unrotated)** | `32-byte` `legacyEd25519PK` pinned in `AccountStore[0x0a]` | **Vulnerable if CRQC arrives BEFORE `Spork #14`!** Active holders MUST rotate via `RotateKey` pre-CRQC (`B09`). | **Protected at `~2^126` Grover once `Spork #14` activates pre-CRQC!** `0x00` sigs are disabled at `H_inc`, and `R_PoKoS` requires `seed32` matching all `32 B` of `legacyEd25519PK` (`B06`)! |

---

## 3. Exact `R_PoKoS` Pure-`SHA3` STARK Relation (`circuitId = 0x01`, `B06, B08, M10`)

### Public Inputs (`x` — Reconstructed Deterministically by `AuthRegistryContract #14`)
* `genesisHash[32]` & `chainIdentifier` (`uint64`)
* `targetAddress[20]`: `0x00` address (`authState.activePubKeyHash == 0 && pendingEffectiveHeight == 0`, never overriding existing PQ authority `B08`)
* `hasExposedPK` (`uint8` in `{0, 1}`) & `expectedPubKeyA[32]` (`AccountStore[0x0a]` when `hasExposedPK == 1`, else `[32]byte{0}`)
* `popDigest[32]`: Exact `SHA3-256` of the `179-byte` `zenon-auth-pop:v3` preimage (`opByte = 0x02`, binding sponsor `senderBlock.Address`, `senderBlock.Height`, `algId`, and `SHA3-256(newPublicKey)` against front-running `B08, M06`)

*(Sponsor & Zero-Balance Flow `B08`: Any funded/PoW `0x02` sponsor account submits `RescueWithPoKoS`. At `H_confirm + 1`, `targetAddress` claims pending `UserReceive`s feelessly using client `Equi-X` PoW with `0` initial ZNN/QSR balance!)*

### Private Witness (`w`) & Verified Constraints (`WHIR-SHA3-v1`)
* Private witness: `seed32[32]` (`RFC 8032` `32-byte` `Ed25519` seed).
* Constraints:
  1. `h512 = SHA512(seed32)`; `s = Clamp25519(h512[0:32])`; `pubKey_A = CompressEdwards([s]B)`.
  2. Assert `0x00 || FIPS202_SHA3_256(pubKey_A)[0:19] == targetAddress`.
  3. **If `hasExposedPK == 1`: Assert `pubKey_A == expectedPubKeyA` (`32-byte` exact equality `B06`!).**
  4. Absorb all public inputs `(genesisHash, chainIdentifier, targetAddress, hasExposedPK, expectedPubKeyA, popDigest)` into the `SHA3-256`/`SHAKE256` Fiat-Shamir sponge (`<= 2^-128` QROM error).
* *Projected Engineering Targets (Pending `Gate ZP-Q20` Physical Qualification `B07, M11`):* `~45k` Plonky3 rows, `~42–90 KiB` `WHIR-SHA3-v1` receipt (`<= 128 KiB` hard cap), `~0.75 s` laptop prove target, `<= 2.5 ms` Pi 5 verify target.

---

## 4. Complete Phase 1E Classical & Contract Sunset (`Spork #14`, `B02, B11, B12, M09` Fix)

Auditing `go-zenon-v1/internal/vm/contracts/` identified four classical-curve embedded contract surfaces alongside user `AccountBlock`s. **`SporkBitLegacyCryptoSunset` (`Spork #14`) enforces a complete, zero-stranded-funds sunset strictly at `InclusionMomentumHeight` (`H_inc >= H_sunset`, `B02`):**

1. **Governance Precondition:** `ActivateSpork(#14)` reverts unless `SporkAddress`, `BridgeAdministrator`, and `>= 85%` of active Pillar stake (`M09`) already hold active PQ (`{0x01, 0x02, 0x03}`) authentication records!
2. **User & Hybrid `AccountBlock` Sunset (`M09`):** Rejects `AccountBlock.Version == 1`, `algID == 0x00` (`Ed25519`), and `algID == 0x81` (`AlgHybridEdMLDSA44`) at `H_inc >= H_sunset` (`AuthRegistry.UpgradeHybridToPureMLDSA44` remains callable using the `ML-DSA-44` half of an existing `0x81` record).
3. **`BridgeContract` Classical ECDSA Halt (`B12` Critical Fix):**
   * Permanently disables legacy `BridgeContract.Redeem` (`secp256k1` `DecompressedTssECDSAPubKey` ECDSA minting!), `WrapToken`, and `ChangeTssECDSAPubKey` (`methods_admin.go:530, 670`) so a CRQC breaking old TSS guardian keys can **never** mint unbacked bridged ZTS tokens! Cross-chain liquidity runs on `SettlementContract (#13)` (`d_btc` + PQ bridges).
4. **`SwapContract` & `PillarContract` Legacy `secp256k1` Sunset (`B12` Fix):**
   * Disables `SwapContract.RetrieveAssets` (`secp256k1` 2021 genesis swap claims) and `PillarContract.RegisterLegacy` (`secp256k1`).
5. **Two-Step Zero-Stranded-Funds `PtlcContract` `{0, 1, 2}` Drain (`B12` Fix):**
   * **Step A (At Phase 1D `Spork #13`):** `PtlcContract.Create` and `CreateWithReclaimLock` cap `expirationTime <= MaxClassicalPtlcExpiry` (or forbid `{0, 1, 2}` creation entirely once `SigLock` types `3 & 4` activate), draining in-flight classical escrows ahead of `Spork #14`.
   * **Step B (At Phase 1E `Spork #14`):** Disables classical curve-witness methods `Unlock`, `ProxyUnlock`, and `ReclaimWithSignature` for `pointType in {0, 1, 2}`, while **explicitly permitting post-expiry `Reclaim(id)` back to `ptlcInfo.timeLocked`** (even if a legacy `ptlcReclaimLock` in `{0, 1}` was attached) so **zero escrowed tokens can ever be permanently stranded**!
6. **Pre-CRQC Historical Genesis Anchor (`SunsetAnchorCheckpoint`, `B11` Fix):**
   * Seals `(H_sunset, MomentumHash_sunset, StateRoot_sunset, CommitteeHash_sunset)` onto Bitcoin (`SHA-256d`) and node `params.go` (`Gate ZP-Q25`).
7. **Permanent `RescueWithPoKoS`:** Remains open forever for all `RFC 8032` `32-byte` seed holders.
