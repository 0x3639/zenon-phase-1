---
id: account-blocks-and-pk-caching
title: AccountBlock v2, algID Witness Envelope, PK Caching & Witness Pruning
sidebar_label: AccountBlock v2 & PK Caching
sidebar_position: 2
---

# `AccountBlock v2`, `algID` Witness Envelope, PK Caching & Witness Pruning

> **60-Second TL;DR:** Activate `AccountBlock.Version = 2` under `PQAccountsSpork` (`Spork #10`) while keeping the **exact `306-byte` `AccountBlock.ComputeHash()` preimage** unchanged across both post-quantum signatures and `Equi-X` client PoW! Prefix `PublicKey` (tag 22) and `Signature` (tag 23) with a 1-byte `algID`, add optional prunable `ProofWitness` (tag 24, `<= 256 KiB`) for `Zeno` `SubmitBatch` and `Ed25519-PoKoS`, cache each account's PQ `PublicKey` once in `AccountStore[0x09]`, and require `PublicKey = nil` on all subsequent blocks—saving **`1,313 B`** per `ML-DSA-44` tx and **`898 B`** per `FN-DSA-512` tx.

---

## 1. Preserving the Exact `306-Byte` `AccountBlock.ComputeHash()` Preimage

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
Bytes 298..306 : Nonce[8]                      // SHA3-256 PoW nonce OR SHA3-256(EquiXProof24)[0:8]!
```

:::tip Unified `ComputeHash()` Reconciliation (`Equi-X` + PQ + STARK Witnesses)
1. **`PublicKey` (tag 22)**, **`Signature` (tag 23)**, **`ProofWitness` (tag 24)**, and **`EquiXSolution` (`16 B`, tag 25)** all sit **outside** `ComputeHash()`!
2. When `Equi-X` client PoW is used (`Difficulty > 0` on `Version == 2`), `Nonce[8]` stores the 8-byte `Equi-X` salt hashed inside `ComputeHash()`, while `EquiXSolution[16]` is verified as part of the witness—keeping `ComputeHash()` at **exact `306` bytes** in all modes!
3. When `ProofWitness` (`tag 24`) is non-empty (used exclusively by `Settlement.SubmitBatch` and `AuthRegistry.RescueWithPoKoS`), `block.Data` embeds `proofDigest = SHA3-256(ProofWitness)` (`32 B`), cryptographically binding `ProofWitness` to `block.Hash` and the sender's PQ signature while keeping `ProofWitness` **100% prunable after finality**!
:::

---

## 2. Canonical `algID` Witness Wire Envelope (`Version == 2`)

```text
PublicKeyWire := []byte{}                       // Omitted when cached in AccountStore[0x09] or AuthRegistry!
              OR [algID] || RawPublicKeyBytes

SignatureWire := [algID] || RawSignatureBytes
```

| `algID` | Constant | `len(PublicKeyWire)` (When Present) | `len(SignatureWire)` (Required on User Blocks) | Domain-Separated Signing Context |
|:---:|---|---:|---:|---|
| `0x00` | `AlgEd25519` | `33 B` *(or `32 B` in `v1`)* | `65 B` *(or `64 B` in `v1`)* | `block.Hash[:]` (`32 B`) |
| **`0x01`** | **`AlgMLDSA44`** | **`1,313 B`** | **`2,421 B`** | `block.Hash[:]` with FIPS 204 `ctx = "zenon-ab:v2"` |
| **`0x02`** | **`AlgFNDSA512`** | **`898 B`** | **`667 B`** | `"zenon-ab:v2" \|\| block.Hash[:]` |
| **`0x03`** | **`AlgSLHDSA128s`** | **`33 B`** | **`7,857 B`** | `block.Hash[:]` with FIPS 205 `ctx = "zenon-ab:v2"` |
| `0x81` | `AlgHybridEdMLDSA44` | `1,345 B` | `2,485 B` | Both `Ed25519` AND `ML-DSA-44` (`ctx = "zenon-ab:v2"`) MUST verify |

Any malformed length or failed signature MUST return `vmerr.ErrABSignatureInvalid` (never panicking and never returning `ErrVerifierInternal`).

---

## 3. Sequential Account-Chain Public-Key Caching (`AccountStore[0x09]`)

Each user `AccountStore` (`internal/chain/account_store.go`) adds sub-key `PrefixAccountPubKey = [0x09]` storing `PublicKeyWire` (`[algID] || RawPublicKeyBytes`), mirrored inside the lock-free 256-shard `HotStateCache`:

1. **Resolution Precedence (Deterministic & Lock-Free in Stage 2):**
   * **Path A (`AuthRegistry` Active Record with `effectiveMomentumHeight <= currentMomentumHeight`):** Resolve `ActiveKey = authRecord.publicKey`; require `len(block.PublicKey) == 0` (`ErrABPublicKeyMustBeCached` otherwise).
   * **Path B (`AccountStore[0x09]` Populated):** Resolve `ActiveKey = AccountStore[0x09]`; require `len(block.PublicKey) == 0`.
   * **Path C (`First v2 Block` — Uncached):** Require `len(block.PublicKey) > 0`, verify `block.Address == DeriveAddress(block.PublicKey)`, verify `SignatureWire`, and persist `block.PublicKey` to `AccountStore[0x09]` inside the block's `storage.Patch`.
2. **Peer-Quarantine Safety (`wrapIfBodyTampered`):**
   Update `internal/vm/verifier/momentum.go:331` so any uncommitted tampering of `PublicKey`, `Signature`, `ProofWitness`, or `EquiXSolution` inside a `DetailedMomentum` whose `blk.Header() == m.Content[i]` wraps as `vmerr.UncommittedBodyError`—preventing malicious peers from getting valid `Momentum.Hash` headers blacklisted.

---

## 4. Post-Finality Witness Pruning (`0 GB/yr` Extra Sovereign Disk Growth)

Because `PublicKey` (`tag 22`), `Signature` (`tag 23`), and `ProofWitness` (`tag 24`) are **never** folded into `AccountBlock.ComputeHash()`, `Momentum.ChangesHash`, or `smt-v1` `Momentum.StateRoot`:
* **Sovereign Raspberry Pi 5 Pillars (`WitnessArchive: false` default):** Retain full witnesses for the most recent `14` epochs (`1,209,600` `1s` Momentums) to serve syncing peers, then background-compact witness tags `22..24` out of historical `AccountBlock` records while preserving every `306-byte` header, `Data`, `smt-v1` state root, and `MomentumQC`!
* **Provisioned Archival Sentinels (`WitnessArchive: true`):** Retain 100% of historical signatures and STARK proofs inside `ManifestV1` coded archive segments (`2D AVID`).
