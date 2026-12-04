---
id: ed25519-pokos-seed-rescue
title: Day-1 Ed25519-PoKoS Zero-Knowledge Seed Rescue & Classical Sunset
sidebar_label: Day-1 Ed25519-PoKoS Rescue
sidebar_position: 4
---

# Day-1 `Ed25519-PoKoS` Zero-Knowledge Seed Rescue & Classical Curve Sunset

> **60-Second TL;DR:** Every blockchain migrating off elliptic curves faces a painful trap: untouched hash-protected accounts (`Height = 0` on Zenon `0x00` `z1q...` addresses) expose their classical `Ed25519` public key the instant they broadcast a `UserReceive` or `RotateKey` transaction—AND freezing unmigrated accounts at sunset locks out dormant long-term holders. **Zenon Phase 1 solves both from Day 1 (`Spork #10`, `PQ-05` fix)** by deploying **`AuthRegistry.RescueWithPoKoS`** over the shared pure-Go `WHIR`/`Plonky3` STARK verifier! Any holder of a 24-word `BIP-39` mnemonic can rotate an untouched or dormant `0x00` address to `ML-DSA-44` / `FN-DSA-512` / `SLH-DSA-128s` **without ever revealing their `Ed25519` public key or signing with `Ed25519`**—both before and permanently after `LegacyCryptoSunsetSpork` (`Spork #14`).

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
* Even if `pubKey_A` was previously exposed on-chain (`Height >= 1`), a quantum computer running Shor's algorithm **only recovers `scalar_s`** (inverting `[scalar_s] * B`).
* **A quantum computer CANNOT invert `SHA512(leaf.Key[0:32])` to find `leaf.Key`!** Preimage search on 512-bit `SHA-512` requires `> 2^128` sequential Grover evaluations.
* And if `targetAddress` has `Height == 0` (receive-only cold storage), **not even `pubKey_A` is on-chain**!

---

## 2. Why Enabling `RescueWithPoKoS` on Day 1 (Phase 1A) Fixes `PQ-05`

In earlier drafts, `RescueWithPoKoS` was deferred until the final legacy-sunset spork—forcing untouched `0x00` whales who wanted to claim unreceived `UserSend`s during Phase 1A–1D to publish `pubKey_A` in a classical `BlockTypeUserReceive` first (exposing `pubKey_A` in the mempool and on-chain!).

In **Zenon Phase 1**:
1. **Shared Pure-Go STARK Verifier (`internal/crypto/zkverify`):** Both `AuthRegistry.RescueWithPoKoS (#14)` and `Settlement.SubmitBatch (#13)` call the **exact same `VerifyWHIRStark` pure-Go verifier** (`~1,200 LoC`, zero CGo, `SHA3-256` / `Keccak-f[1600]` transcript).
2. **Zero-Exposure Onboarding for Receive-Only `0x00` Accounts:**
   * Alice holds `100,000 ZNN` in unreceived sends at untouched `z1q_alice` (`Height = 0`).
   * Using a fresh PQ relayer/fee-payer `0x02` account (derived from the *exact same* 24-word mnemonic! Free via client `Equi-X` PoW!), Alice submits `AuthRegistry.RescueWithPoKoS(z1q_alice, AlgMLDSA44, newPQPubKey, popSig)` with the `~85 KiB` STARK proof in `AccountBlock.ProofWitness`.
   * At `Momentum H + 1`, `z1q_alice`'s active authentication key is `newPQPubKey` (`legacyRevoked = true`). Alice now claims all unreceived `ZNN` using `ML-DSA-44`—**her `Ed25519` public key is NEVER revealed at any point in history**!

---

## 3. Exact `R_PoKoS` Pure-Hash STARK Relation (`circuitId = 0x01`)

### Public Inputs (`x` — Reconstructed Deterministically by `AuthRegistryContract #14`)
* `chainIdentifier`: `uint64` (`1` on Alphanet)
* `targetAddress`: `20-byte` `0x00` Zenon address (`authRecord` MUST NOT already exist in `AuthRegistry`)
* `newKeyCommitment`: `SHA3-256("zenon-pokos-bind:v1" || [algId] || newPublicKey || senderAddress[20])` (`32 B` — cryptographically binds the STARK to both the destination PQ key and the submitting `AccountBlock.Address`, making mempool front-running mathematically impossible!)

### Private Witness (`w` — Never Leaves User's Device)
* `leafSeed32`: `32-byte` `SLIP-0010` child key `leaf.Key[0:32]`

### Verified Constraints Inside `WHIR` / `Plonky3` (`KoalaBear` / `Goldilocks` Field + `SHA3-256` Merkle)
1. Compute `h512 = SHA512(leafSeed32)`.
2. Clamp `s = h512[0:32]` per RFC 8032 (`s[0] &= 248`, `s[31] &= 127`, `s[31] |= 64`).
3. Compute fixed-base Edwards25519 scalar multiplication `A = [s]B` over `GF(2^255 - 19)` using precomputed window lookup tables (`~28,000` trace rows) and serialize compressed 32-byte `pubKey_A`.
4. Assert `0x00 || FIPS202_SHA3_256(pubKey_A)[0:19] == targetAddress`.
5. Absorb `(chainIdentifier, targetAddress, newKeyCommitment)` into the `SHA3-256` Fiat-Shamir sponge before sampling FRI/WHIR query challenges (`>= 128-bit` post-quantum soundness, `0` grinding bits or `16-bit` PoW grinding).

* **Performance:** `~45,000` Plonky3 rows; client prove time **`~0.7 s` on laptop / mobile (`Syrius`)**; serialized `ProofWitness` **`~78–96 KiB`**; validator pure-Go verify time **`~1.9 ms`**.

---

## 4. Phase 1E Classical Curve Sunset (`Spork #14: LegacyCryptoSunsetSpork`)

Once ecosystem wallets, Pillars, Sentinels, and exchanges complete PQ rotation (or immediately upon any credible CRQC milestone):
1. `accountBlockVerifier` rejects `Version == 1` and `algID == 0x00` (`Ed25519`) across **100% of accounts**.
2. `PtlcContract` rejects `Create` for classical `pointType` in `{0, 1, 2}`, and `Pillar.RegisterLegacy` (`secp256k1`) is disabled.
3. **`AuthRegistry.RescueWithPoKoS` remains enabled permanently**, guaranteeing zero-confiscation sovereign recovery for every 24-word `BIP-39` holder decades into the post-quantum era.
