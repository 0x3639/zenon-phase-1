---
id: account-blocks-and-pk-caching
title: AccountBlock v2, H_inc Sunset Enforcement, Context-Bound Preverify & PK Caching
sidebar_label: AccountBlock v2 & H_inc Rules
sidebar_position: 2
---

# `AccountBlock v2`, `H_inc` Sunset Enforcement, Context-Bound Preverify & PK Caching

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v3`):** Activate `AccountBlock.Version = 2` under `PQAccountsSpork` (`Spork #10`) while keeping the **exact `306-byte` `AccountBlock.ComputeHash()` preimage** unchanged! Reconciling `ZDC-QS-DEEZ-HR-001` (`B02, B03, M01, M02, M12, N01`), `v3` (1) enforces `SporkBitLegacyCryptoSunset` (`Spork #14`) strictly at **`InclusionMomentumHeight` (`H_inc`)** so old `MomentumAcknowledged` references can never bypass classical curve sunset (`B02` fix), (2) binds the full `(GenesisHash, ResolvedAlgID, ResolvedPubKeyHash, RotationNonce, SunsetBit, WitnessDigest)` tuple inside Stage-2 `PreverifiedBlock` (`M01` fix), (3) enforces Stage-1 pre-allocation witness byte caps (`M02` fix), and (4) updates `accountBlockVerifier.producer()` (`account_block.go:1075`) across all three PK-resolution paths (`B03/B08`).

---

## 1. Exact `306-Byte` `AccountBlock.ComputeHash()` Preimage & `Equi-X` Predicate (`H14`)

*(Note `M12`: Setting `Version = 2` changes bytes `0..8` of the `306-byte` preimage for new `v2` blocks—preventing cross-version hash collisions—while historical `Version = 1` blocks keep their exact original hashes forever!)*

```text
Bytes   0..8   : be_u64(Version)               // 1 (legacy) or 2 (post-PQAccountsSpork)
Bytes   8..16  : be_u64(ChainIdentifier)       // 1 on Alphanet
Bytes  16..24  : be_u64(BlockType)             // 1..5
Bytes  24..56  : PreviousHash[32]
Bytes  56..64  : be_u64(Height)
Bytes  64..104 : MomentumAcknowledged[40]      // Hash[32] || be_u64(Height)
Bytes 104..124 : Address[20]                   // Must be 0x00, 0x01 (embedded), or 0x02 (M12 allowlist!)
Bytes 124..144 : ToAddress[20]
Bytes 144..176 : Amount[32]
Bytes 176..186 : TokenStandard[10]
Bytes 186..218 : FromBlockHash[32]
Bytes 218..250 : SHA3_256(DescendantHashes)[32]
Bytes 250..282 : SHA3_256(Data)[32]
Bytes 282..290 : be_u64(FusedPlasma)
Bytes 290..298 : be_u64(Difficulty)
Bytes 298..306 : Nonce[8]                      // STRICTLY EquiXSalt[8] when Version >= 2 & Difficulty > 0!
```

* **Two-Stage `Equi-X` (`[E5]`) Verification (`Difficulty > 0` on `Version == 2`):**
  1. `C = SHA3-256("zenon-equix:v2" || be_u64(ChainId) || Address[20] || PreviousHash[32] || Nonce[8])`.
  2. `EquiXVerify(C, EquiXSolution[16]) == true` AND `uint128(be_u64(SHA3-256("zenon-equix-effort:v2" || C || EquiXSolution[16])[0:8])) * uint128(max(1, Difficulty >> 16)) <= 2^64 - 1`.

---

## 2. Era-Separated `InclusionMomentumHeight` (`H_inc`) Policy vs. `MomentumAcknowledged` (`B02` Fix)

In `go-zenon-v1/internal/vm/verifier/momentum.go:415`, Phase 0 evaluates `sporkMaskAtHeight(blk.MomentumAcknowledged.Height)`. `ZDC-QS-DEEZ-HR-001` (`B02`) proved that if `LegacyCryptoSunsetSpork` (`Spork #14`) were evaluated at `blk.MomentumAcknowledged.Height`, an attacker with a CRQC could continue submitting `Ed25519`-signed blocks after `H_sunset` by referencing `MomentumAcknowledged.Height = H_sunset - 1` within the `1-hour` (`W_ack = 3,600`) recency window!

**Normative `v3` Dual-Height Evaluation Law (`B02` Closed):**
1. **Authentication & Sunset Policy (`Evaluated Strictly at InclusionMomentumHeight = H_inc`):**
   * Whether `Version == 2` is permitted (`H_inc >= H_spork10`), which `ActiveKey` governs `block.Address` (`AuthRegistry` state committed prior to `H_inc`), and whether classical/hybrid suites `{Version == 1, algID == 0x00, algID == 0x81}` are forbidden (**`H_inc >= H_sunset`**) are **ALWAYS evaluated at the `Momentum.Height` (`H_inc`) including the block**—**NEVER at `block.MomentumAcknowledged.Height`**!
   * During historical sync/replay of a canonical `Momentum` at `H_inc < H_sunset`, the verifier evaluates `H_inc < H_sunset` and validates historical `Ed25519` blocks under their original inclusion-era rules; for any block included at `H_inc >= H_sunset` (or checked in mempool once `tipHeight + 1 >= H_sunset`), `Version == 1`, `0x00`, and `0x81` fail immediately with `ErrABLegacyCryptoDisabled`.
2. **Data-Payload Plasma & Recency (`MomentumAcknowledged` Preserved Where Safe):**
   * `IsCanonical(block.MomentumAcknowledged)`, `VirtualAge(H_inc, H_ack) <= W_ack`, and `Sequencer` `frontConfHeight <= H_ack` (`account_block.go:1000`) retain Zenon's source-native rules unchanged.

---

## 3. Stage-1 Hard Bounds (`M02`), Context-Bound `PreverifiedBlock` (`M01`) & `producer()` (`B03/B08`)

### 3.1 Stage-1 Pre-Allocation Wire Admission (`M02` Fix)
Before allocating `PreverifiedBlock` or invoking any cryptographic verifier, P2P / RPC decoders enforce exact per-`algID` byte ceilings:
* `len(PublicKeyWire) in {0, 33, 898, 1313, 1345}` (matched exact to `PublicKeyWire[0]` when non-empty).
* `len(SignatureWire) in {65, 667, 2421, 2485, 7857}` (matched exact to `SignatureWire[0]`).
* `len(ProofWitness) == 0` unless `ToAddress in {SettlementContract, AuthRegistryContract}` AND `len(ProofWitness) <= 131,072` (`128 KiB`).
* `len(EquiXSolution) in {0, 16}`.
* Peers delivering malformed witness lengths or failing Stage-2 signature/STARK checks accrue immediate per-peer `InvalidWitnessPenalty` points in `internal/protocol/budget.go` before touching VM state.

### 3.2 Full-Context `PreverifiedBlock` Keying (`M01` Fix)
Updating `go-zenon-v1/internal/vm/verifier/account_block.go:85`, a cached Stage-2 `PreverifiedBlock` verdict (`SigOK == true`) is valid at Stage-3 admission in `Momentum H_inc` **if and only if** every field of the 8-tuple below matches the canonical state committed at `H_inc - 1`:

```text
PreverifyAuthTuple := (
  GenesisMomentumHash[32],
  ChainIdentifier,
  block.Hash[32],
  ResolvedAlgID,                 // 0x01, 0x02, 0x03 (or 0x00, 0x81 pre-sunset)
  ResolvedPubKeyHash[32],        // SHA3-256(ActivePublicKeyWire) at H_inc - 1
  AuthRotationNonce,             // authState.rotationNonce at H_inc - 1
  IsLegacySunsetActive(H_inc),   // H_inc >= H_sunset
  SHA3_256(PublicKeyWire || SignatureWire || ProofWitness || EquiXSolution)[32]
)
```

If an account rotates keys, reorgs, or crosses `H_sunset` while a block sits in mempool, `PreverifyAuthTuple` mismatches and forces deterministic re-evaluation (`0` stale-cache bypasses, `0` ABA key-reuse bugs).

### 3.3 Updated `accountBlockVerifier.producer()` Resolution (`account_block.go:1075`, `B03/B08` Fix)
1. **Path A (`AuthRegistry` `activeRecord` Present — covers rotated `0x00`, `PoKoS`-rescued `0x00`, `PrecommitKey` `0x02`, and rotated `0x02`):**
   * Require `len(block.PublicKey) == 0` (`ErrABPublicKeyMustBeCached`), resolve `ActiveKey = authState.activePublicKey`, and **skip `PubKeyToAddress` check** (since `AuthRegistry` already verified ownership/PoKoS at registration!).
2. **Path B (`AccountStore[0x09]` Populated — repeat blocks on unrotated `0x02` or `v2`-cached `0x00`):**
   * Require `len(block.PublicKey) == 0` and resolve `ActiveKey = AccountStore[0x09]`.
3. **Path C (`First v2 Reveal` — uncached & un-registered in `AuthRegistry`):**
   * Require `len(block.PublicKey) > 0`; if `block.Address[0] == 0x02`, assert `DerivePQAddress(block.PublicKey) == block.Address`; if `block.Address[0] == 0x00` (pre-sunset only!), assert `PubKeyToAddress(block.PublicKey[1:]) == block.Address`; persist `block.PublicKey` to `AccountStore[0x09]` (and for `0x00` blocks of any version, persist `legacyEd25519PK[32]` on first reveal to bind future `R_PoKoS` proofs `B06`!).

---

## 4. Exact Witness vs. Block Savings (`N01`) & Rolling Sovereign Retention (`B08`)

* **Key-Omission Byte Savings (`N01`):** Caching `PublicKeyWire` saves `1,313 B` on `ML-DSA-44` (**`35.16%` of witness**, **`32.50%` of full `4,040 B` block**) and `898 B` on `FN-DSA-512` (**`57.38%` of witness**, **`48.00%` of full `1,871 B` block**).
* **Sovereign Pi 5 Retention (`B08` + `B11`):** Witness compaction (`> 14` days) and `30`-day rolling native block retention (`<= 450 GB` on `1 TB` NVMe) run strictly behind finalized `EpochTerminalQC`s and `SunsetAnchorCheckpoint` (`B11`), while `WitnessArchive: true` Sentinels retain 100% of historical witnesses in `ManifestV1` coded segments.
