---
id: addresses-and-key-derivation
title: "0x02 PQ Addresses, AuthRegistryContract (#14), H_inc+1 Activation & Wallet KDF"
sidebar_label: "0x02 Addresses & AuthRegistry (#14)"
sidebar_position: 1
---

# `0x02` PQ Addresses, `AuthRegistryContract` (`#14`), `H_inc+1` Activation & Wallet KDF

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v2`):** Keep `types.Address` at **exact 20 bytes (`z1...` Bech32)** so all embedded contracts, ABI words, `AccountHeader`s (`60 B`), and `smt-v1` storage keys remain 100% unchanged. Introduce user class byte **`0x02`** (`PQUserAddrByte`) for fresh post-quantum accounts, deploy **`AuthRegistryContract` (`Embedded Contract #14`, collision-free alongside `SettlementContract #13`)** with **two-slot `(activeRecord, pendingRecord)` state, byte-exact Proof-of-Possession (`zenon-auth-pop:v1`), and strict `InclusionMomentumHeight + 1` (`H_inc + 1`) activation (`B05` fix)**, and derive all PQ keys deterministically from existing 24-word `BIP-39` mnemonics using **`Go 1.27+` `crypto/mldsa` (`M12` fix)**.

---

## 1. Preserving the 20-Byte `types.Address` Invariant

In `go-zenon-v1/internal/types/address.go:11-28`, `Address` is a `[20]byte` value type permeated throughout consensus:
* Every ABI `"address"` parameter across all embedded contracts (`internal/codec/abi/`) unpacks into `[20]byte`.
* `types.AccountHeader` (`internal/types/account_header.go`) is a fixed `60-byte` tuple `Address[20] || Hash[32] || Height[8]` sorted lexicographically inside `Momentum.Content`.
* `AccountBlock.ComputeHash()` (`internal/nom/account_block.go:152-153`) places `Address` at bytes `104..124` and `ToAddress` at `124..144` of the fixed `306-byte` preimage.

Zenon's existing **class byte `addr[0]`** cleanly namespaces post-quantum accounts inside the exact 20-byte envelope:

| `addr[0]` | Constant Name | Bech32 Prefix (`HRP = "z"`) | Meaning & Payable Status |
|:---:|---|---|---|
| `0x00` | `UserAddrByte` | `z1q...` | Legacy `Ed25519` user address (rotatable in place via `AuthRegistryContract #14`) |
| `0x01` | `ContractAddrByte` | `z1qxemdedded...` | Canonical Embedded Contract address (`#1..#12` Phase 0, `#13` `Settlement`, `#14` `AuthRegistry`, `#15` `Channel`) |
| **`0x02`** | **`PQUserAddrByte`** | **`z1z...` / `z1y...`** | **Native Post-Quantum user address** (`algID` in `{0x01, 0x02, 0x03}`, plus `0x81` pre-sunset) |

---

## 2. Canonical `0x02` Address Derivation Formula

To prevent cross-algorithm preimage grinding, a `0x02` address hashes a domain-separated ASCII tag, the 1-byte `algID`, and the exact canonical public key encoding:

```text
DomainTag   = "zenon-pq-addr:v1"                 // 16 ASCII bytes
Preimage    = DomainTag || [algID] || pqPubKey   // 17 + len(pqPubKey) bytes
Digest      = FIPS202_SHA3_256(Preimage)         // 32 bytes
Address[0]  = 0x02
Address[1:] = Digest[0:19]                       // 19 bytes (152 bits -> 2^76 serial Grover; 2^50.7 BHT collision)
```

| `algID` | Scheme | `len(pqPubKey)` | Exact `Preimage` Length | Allowed on `0x02` Address? |
|:---:|---|---:|---:|:---:|
| `0x01` | `ML-DSA-44` (FIPS 204) | `1,312 B` | `1,329 B` | Yes (Phase 1A Day 1, permanent) |
| `0x02` | `FN-DSA-512` (FIPS 206 draft) | `897 B` | `914 B` | Yes (Phase 1A Day 1, permanent) |
| `0x03` | `SLH-DSA-SHAKE-128s` (FIPS 205) | `32 B` | `49 B` | Yes (Phase 1A Day 1, permanent) |
| `0x81` | `Hybrid Ed25519 + ML-DSA-44` | `1,344 B` | `1,361 B` | Transitional only (retired at `LegacyCryptoSunsetSpork` `M09`) |

---

## 3. In-Place Key Rotation via `AuthRegistryContract` (`Embedded Contract #14`)

### 3.1 Why In-Place Key Rotation Is Mandatory on Zenon
Four embedded contracts bind high-value state to an immutable `0x00` `types.Address` that **cannot** be moved via `UserSend`:
1. **`PillarContract`:** `UpdatePillar` rotates `BlockProducingAddress` and `RewardWithdrawAddress`, **never `StakeAddress`** (`15,000 ZNN` locked; revoking destroys the Pillar slot permanently).
2. **`StakeContract`:** `1–12` month time-locked ZNN stakes can only be cancelled after expiration by the original `Address`.
3. **`SentinelContract` (`5,000 ZNN + 50,000 QSR`)** and **Governance (`SporkAddress`, `BridgeAdministrator`, `Settlement` Admin)**.

### 3.2 `AuthRegistryContract` (`#14`) `v2` ABI & Two-Slot State Machine (`B05` Fix)

In `ZNN-SPEC-PHASE1-v2`, `AuthRegistryContract` eliminates the ambiguous `revokeLegacy: bool` parameter (every confirmed rotation unconditionally supersedes the previous authentication key at `H_confirm + 1`), maintains explicit `(activeRecord, pendingRecord)` slots, and enforces a canonical Proof-of-Possession (`PoP`) transcript:

```json
[
  {"type":"function","name":"RotateKey","inputs":[
    {"name":"algId","type":"uint8"},
    {"name":"newPublicKey","type":"bytes"},
    {"name":"newKeyPopSignature","type":"bytes"}
  ]},
  {"type":"function","name":"RescueWithPoKoS","inputs":[
    {"name":"targetAddress","type":"address"},
    {"name":"algId","type":"uint8"},
    {"name":"newPublicKey","type":"bytes"},
    {"name":"newKeyPopSignature","type":"bytes"}
  ]},
  {"type":"variable","name":"authState","inputs":[
    {"name":"activeAlgId","type":"uint8"},
    {"name":"activePubKeyHash","type":"hash"},
    {"name":"activePublicKey","type":"bytes"},
    {"name":"pendingAlgId","type":"uint8"},
    {"name":"pendingPubKeyHash","type":"hash"},
    {"name":"pendingPublicKey","type":"bytes"},
    {"name":"pendingEffectiveHeight","type":"uint64"},
    {"name":"rotationNonce","type":"uint64"}
  ]}
]
```

*(For `RescueWithPoKoS`, the `<= 128 KiB` pure-hash `WHIR-SHA3-v1` STARK proof is carried in the prunable `AccountBlock.ProofWitness` envelope—see [Day-1 Ed25519-PoKoS Rescue](/docs/post-quantum/ed25519-pokos-seed-rescue).)*

### 3.3 Byte-Exact Proof-of-Possession (`newKeyPopSignature`) Transcript (`B05` Fix)

To prevent rogue-key registration, replay across chains/heights, or mempool front-running, `AuthRegistryContract` reconstructs the exact `78-byte` `popPreimage` and verifies `newKeyPopSignature` under `(algId, newPublicKey)` before accepting `RotateKey` (`opByte = 0x01`, `targetAddress = senderBlock.Address`) or `RescueWithPoKoS` (`opByte = 0x02`):

```text
popPreimage (90 bytes):
  Bytes  0..17 : "zenon-auth-pop:v1"                 // 17 ASCII bytes
  Bytes 17..25 : be_u64(ChainIdentifier)             // 8 bytes (1 on Alphanet)
  Byte  25     : opByte                              // 0x01 = RotateKey, 0x02 = RescueWithPoKoS
  Bytes 26..46 : targetAddress[20]                   // 20 bytes
  Bytes 46..66 : senderBlock.Address[20]             // 20 bytes (binds relayer on PoKoS!)
  Bytes 66..74 : be_u64(senderBlock.Height)          // 8 bytes (prevents intra-account replay)
  Bytes 74..82 : be_u64(authState.rotationNonce)     // 8 bytes (monotonic rotation counter)
  Byte  82     : algId                               // 1 byte in {0x01, 0x02, 0x03, 0x81*}
  Bytes 83..115: SHA3_256(newPublicKey)[32]          // 32 bytes (total = 115 bytes)

popDigest = FIPS202_SHA3_256(popPreimage)            // 32 bytes
```

* **Verification:** `VerifySignature(algId, newPublicKey, ctx="zenon-auth-pop-sig:v2", msg=popDigest, sig=newKeyPopSignature)` MUST succeed (`ErrAuthInvalidPoP` otherwise). After `SporkBitLegacyCryptoSunset` (`Spork #14`), `algId` MUST be in `{0x01, 0x02, 0x03}` (`0x00` and `0x81` are rejected `M09`).

### 3.4 Strict `InclusionMomentumHeight` (`H_inc`) Activation & Overlapping Rotation Rule (`B05` Fix)

`ZDC-ZP1-HR-001` (`B05`) identified that evaluating key rotation against `block.MomentumAcknowledged.Height` would allow an attacker holding a compromised old key to sign blocks referencing an older `MomentumAcknowledged.Height < effectiveMomentumHeight` and still include them after rotation! **`ZNN-SPEC-PHASE1-v2` closes every race unconditionally:**

1. **Single Pending Slot (`ErrAuthPendingRotationExists`):**
   If `pendingEffectiveHeight != 0 && H_inc < pendingEffectiveHeight`, any subsequent `RotateKey` or `RescueWithPoKoS` targeting `targetAddress` reverts with `ErrAuthPendingRotationExists`.
2. **Confirmation at `H_confirm` -> Promotion at Boundary `H_confirm + 1`:**
   When `AuthRegistryContract`'s `ContractReceive` block executes in `Momentum` `H_confirm`, it writes `pendingRecord` with `pendingEffectiveHeight = H_confirm + 1` and increments `rotationNonce`.
   At the deterministic epoch/height transition **before** Stage-2 parallel verification of `Momentum` `H_inc = H_confirm + 1`, every `pendingRecord` with `pendingEffectiveHeight <= H_inc` atomically promotes into `activeRecord` (`pendingEffectiveHeight = 0`).
3. **Strict `H_inc`-Only Evaluation (`MomentumAcknowledged` Never Selects Keys):**
   Stage-2 `PreverifyAccountBlock(block, H_inc)` resolves `ActiveKey(block.Address)` strictly from the state committed prior to `H_inc`—**never** from `block.MomentumAcknowledged.Height`! Any queued mempool blocks for `targetAddress` signed under the superseded key automatically fail Stage-2 verification at `H_inc >= H_confirm + 1` and are evicted on promotion.

---

## 4. Deterministic `BIP-39` Key Derivation (`Go 1.27+` Toolchain `M12`)

To guarantee strict cryptographic domain separation from classical `SLIP-0010` (`"ed25519 seed"`), post-quantum keys derive from the user's **existing 24-word `BIP-39` mnemonic** (`bip39Seed64`) under a dedicated master HMAC key and hardened subtree:

```text
Master Node:    HMAC-SHA512(Key = "zenon-pq-slip0010:v1", Data = bip39Seed64)
Derivation:     m / 44' / 73404' / 1' / <algId>' / <accountIndex>'
```

| `algId'` Segment | Target Scheme | Deterministic Key Extraction from 32-Byte Leaf `SLIP0010Key.Key` |
|:---:|---|---|
| `1'` (`0x80000001`) | `ML-DSA-44` | `mldsa.NewPrivateKey44(leaf.Key[0:32])` (**`Go 1.27+` stdlib `crypto/mldsa`**, `golang/go#77626` `[E1]`) |
| `2'` (`0x80000002`) | `FN-DSA-512` | `SHAKE256("zenon-fndsa512-keygen:v1" \|\| leaf.Key[0:32], 64)` -> pinned `draft-FIPS-206` (`fn-dsa v0.3`) KAT keygen (`M12`) |
| `3'` (`0x80000003`) | `SLH-DSA-SHAKE-128s` | `SHAKE256("zenon-slhdsa128s-keygen:v1" \|\| leaf.Key[0:32], 48)` -> FIPS 205 `(SK.seed, SK.prf, PK.seed)` |
