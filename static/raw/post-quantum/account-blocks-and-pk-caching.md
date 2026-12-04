---
id: account-blocks-and-pk-caching
title: AccountBlock v2, Equi-X Predicate, PK Hash Caching & Rolling Pruning
sidebar_label: AccountBlock v2 & PK Caching
sidebar_position: 2
---

# `AccountBlock v2`, `Equi-X` Predicate, `pubKeyHash` Caching & Rolling Pruning

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v2`):** Activate `AccountBlock.Version = 2` under `PQAccountsSpork` (`Spork #10`) while keeping the **exact `306-byte` `AccountBlock.ComputeHash()` preimage** unchanged! Prefix `PublicKey` (tag 22) and `Signature` (tag 23) with a 1-byte `algID`, cap prunable `ProofWitness` (tag 24) at **`<= 131,072 B` (`128 KiB`, `H02` fix)**, enforce a two-stage **`Equi-X` (`[E5]`) client PoW predicate** where `Nonce[8]` is strictly `EquiXSalt[8]` (`H14` fix), pin only **`32-byte` `pubKeyHash` digests in RAM** (`B08` fix), and bound Sovereign Pi 5 NVMe usage to `<= 450 GB` via `30`-day rolling block retention + witness pruning.

---

## 1. Exact `306-Byte` `AccountBlock.ComputeHash()` Preimage & `Equi-X` Predicate (`H14` Fix)

In `go-zenon-v1/internal/nom/account_block.go:124-166`, `AccountBlock.Hash` hashes a fixed `306-byte` stack buffer:

```text
Bytes   0..8   : be_u64(Version)               // 1 -> 2 post-PQAccountsSpork
Bytes   8..16  : be_u64(ChainIdentifier)       // 1 on Alphanet
Bytes  16..24  : be_u64(BlockType)             // 1..5
Bytes  24..56  : PreviousHash[32]
Bytes  56..64  : be_u64(Height)
Bytes  64..104 : MomentumAcknowledged[40]      // Hash[32] || be_u64(Height)
Bytes 104..124 : Address[20]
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

### Normative `Equi-X` (`[E5]`) Client PoW Verification (`Version >= 2`)

`ZDC-ZP1-HR-001` (`H14`) identified two ambiguities in `v1`: a prose comment mentioning `SHA3-256(EquiXProof24)[0:8]` vs `EquiXSalt[8]`, and how a fixed `16-byte` `Equi-X` (`8` × `uint16`) solution encodes variable `Difficulty`. **`ZNN-SPEC-PHASE1-v2` locks the exact deterministic `Equi-X` specification (`tevador/equix` `[E5]`):**

1. **`Nonce[8]` Definition:**
   * If `Difficulty == 0`: `Nonce[8]` MUST be `[8]byte{0}` and `len(EquiXSolution) == 0` (`ErrABInvalidPoW` otherwise).
   * If `Difficulty > 0`: `Nonce[8]` is strictly the client-chosen **`EquiXSalt[8]`** hashed at bytes `298..306` of `ComputeHash()`, and `len(EquiXSolution)` (`tag 25`) MUST equal **`16` bytes** (`8` little-endian `uint16` indices `(i_0, ..., i_7)`).
2. **Context-Bound Challenge Seed (`C`):**
   ```text
   C = FIPS202_SHA3_256(
         "zenon-equix:v2"        || // 14 ASCII bytes
         be_u64(ChainIdentifier) || // 8 bytes
         Address[20]             || // 20 bytes
         PreviousHash[32]        || // 32 bytes
         Nonce[8]                   // 8-byte EquiXSalt (total = 82 bytes)
       )                            // 32-byte HashX program seed
   ```
   *(Binding `(ChainIdentifier, Address, PreviousHash)` prevents precomputing `Equi-X` puzzles across accounts or heights while allowing wallets to mine `PoW` before picking `MomentumAcknowledged`, matching Zenon's existing `GetPoWData` ergonomics!)*
3. **Two-Stage `Equi-X` Solution & Variable `Difficulty` Check:**
   * **Stage A (`HashX` + `Equi-X` Tree Check `[E5]`):** Compile the deterministic register/branch program `H_C = HashX_Compile(C)` (rejecting unusable programs per `[E5]`), verify canonical index tree ordering (`i_0 < i_1`, `i_2 < i_3`, ..., strict pairwise distinctness), and verify the three-layer 16-bit XOR/sum cancellation conditions of `Equi-X` over `H_C(i_0)..H_C(i_7)`. *(Each valid `Equi-X` solution represents `~2^16` expected `HashX` evaluations and verifies in `< 25 µs` with `O(1)` memory.)*
   * **Stage B (Continuous Effort Target Check):** Compute
     ```text
     effortDigest = FIPS202_SHA3_256("zenon-equix-effort:v2" || C[32] || EquiXSolution[16])
     effortWord64 = be_u64(effortDigest[0:8])
     ```
     Require exact unsigned 128-bit product **`uint128(effortWord64) * uint128(EffectiveEquiXTarget(Difficulty)) <= 2^64 - 1`**, where `EffectiveEquiXTarget(Difficulty) = max(1, Difficulty >> 16)` (accounting for the `2^16` work already embedded in each valid `Equi-X` solution).
4. **Witness Binding of `ProofWitness` (`tag 24`):**
   `ProofWitness` (`<= 131,072 B = 128 KiB`, `H02`) is allowed **only** on `Settlement.SubmitBatch` and `AuthRegistry.RescueWithPoKoS`. `block.Data` embeds `proofDigest = SHA3-256(ProofWitness)` (`32 B`), binding `ProofWitness` to `block.Hash` and `Signature` while keeping `ProofWitness` **100% prunable after finality**.

---

## 2. Canonical `algID` Witness Wire Envelope (`Version == 2`)

```text
PublicKeyWire := []byte{}                       // Omitted when cached in AccountStore[0x09] or AuthRegistry!
              OR [algID] || RawPublicKeyBytes

SignatureWire := [algID] || RawSignatureBytes
```

| `algID` | Constant | `len(PublicKeyWire)` (When Present) | `len(SignatureWire)` (Required on User Blocks) | Domain-Separated Signing Context |
|:---:|---|---:|---:|---|
| `0x00` | `AlgEd25519` *(pre-sunset only)* | `33 B` *(or `32 B` in `v1`)* | `65 B` *(or `64 B` in `v1`)* | `block.Hash[:]` (`32 B`) |
| **`0x01`** | **`AlgMLDSA44`** | **`1,313 B`** | **`2,421 B`** | `block.Hash[:]` with FIPS 204 `ctx = "zenon-ab:v2"` |
| **`0x02`** | **`AlgFNDSA512`** | **`898 B`** | **`667 B`** | `"zenon-ab:v2" \|\| block.Hash[:]` |
| **`0x03`** | **`AlgSLHDSA128s`** | **`33 B`** | **`7,857 B`** | `block.Hash[:]` with FIPS 205 `ctx = "zenon-ab:v2"` |
| `0x81` | `AlgHybridEdMLDSA44` *(pre-sunset `M09`)* | `1,345 B` | `2,485 B` | Both `Ed25519` AND `ML-DSA-44` (`ctx = "zenon-ab:v2"`) MUST verify |

Any malformed length or failed signature MUST return `vmerr.ErrABSignatureInvalid` (never panicking and never returning `ErrVerifierInternal`).

---

## 3. Public-Key Caching (`AccountStore[0x09]`) & `32B` `HotStateCache` Pinning (`B08` Fix)

Each user `AccountStore` (`internal/chain/account_store.go`) adds sub-key `PrefixAccountPubKey = [0x09]` storing `PublicKeyWire` (`[algID] || RawPublicKeyBytes`) on NVMe, while the in-RAM 256-shard `HotStateCache` pins **only the `32-byte` `pubKeyHash = SHA3-256(PublicKeyWire)`** (`<= 320 MB` RAM for `10M` accounts, reading full `PublicKeyWire` via Pebble's bounded LRU block cache):

1. **Resolution Precedence at `InclusionMomentumHeight` (`H_inc`):**
   * **Path A (`AuthRegistry` `activeRecord` Present):** Resolve `ActiveKey = authState.activePublicKey`; require `len(block.PublicKey) == 0` (`ErrABPublicKeyMustBeCached` otherwise).
   * **Path B (`AccountStore[0x09]` Populated):** Resolve `ActiveKey = AccountStore[0x09]`; require `len(block.PublicKey) == 0`.
   * **Path C (`First v2 Block` — Uncached):** Require `len(block.PublicKey) > 0`, verify `block.Address == DeriveAddress(block.PublicKey)`, verify `SignatureWire`, and persist `block.PublicKey` to `AccountStore[0x09]` inside the block's `storage.Patch`. *(First `UserReceive` creating a brand-new `AccountStore` enforces `MinNewAccountReserve` of `1 ZNN` or `10 QSR` to prevent zero-cost state-bloat Sybils `B08`.)*
2. **Peer-Quarantine Safety (`wrapIfBodyTampered`):**
   Update `internal/vm/verifier/momentum.go:331` so any uncommitted tampering of `PublicKey`, `Signature`, `ProofWitness`, or `EquiXSolution` inside a `DetailedMomentum` whose `blk.Header() == m.Content[i]` wraps as `vmerr.UncommittedBodyError`.

---

## 4. Sovereign Pi 5 Rolling Retention & Witness Pruning (`<= 450 GB` NVMe `B08` Fix)

Because `PublicKey` (`tag 22`), `Signature` (`tag 23`), `ProofWitness` (`tag 24`), and `EquiXSolution` (`tag 25`) are **never** folded into `AccountBlock.ComputeHash()`, `Momentum.ChangesHash`, or `smt-v1` `Momentum.StateRoot`:
* **Sovereign Raspberry Pi 5 Pillars (`WitnessArchive: false` default):**
  1. Compact witness tags `22..25` after `14` epochs (`1,209,600` `1s` Momentums).
  2. Compact intermediate `1 Hz` `MomentumPQQC`s older than `14` days into daily `EpochTerminalQC`s (`16.4 MB/yr` permanent).
  3. Retain a `30`-day rolling window of historical native `AccountBlock` bodies (`<= 250 GB`) alongside 100% of the live `smt-v1` state tree and full `Momentum` header chain—keeping total Sovereign Pi 5 NVMe usage **`<= 450 GB`** on a `1 TB` drive indefinitely!
* **Provisioned Archival Sentinels (`WitnessArchive: true`):** Retain 100% of historical `AccountBlock` bodies, PQ signatures, and STARK proofs inside erasure-coded `ManifestV1` archive segments (`2D AVID`, `H08`).
