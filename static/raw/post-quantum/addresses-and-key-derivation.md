---
id: addresses-and-key-derivation
title: "0x02 PQ Addresses, AuthRegistryContract (#14), H+1 Activation & Wallet KDF"
sidebar_label: "0x02 Addresses & AuthRegistry (#14)"
sidebar_position: 1
---

# `0x02` PQ Addresses, `AuthRegistryContract` (`#14`), `H+1` Activation & Wallet KDF

> **60-Second TL;DR:** Keep `types.Address` at **exact 20 bytes (`z1...` Bech32)** so all embedded contracts, ABI words, `AccountHeader`s (`60 B`), and `smt-v1` storage keys remain 100% unchanged. Introduce user class byte **`0x02`** (`PQUserAddrByte`) for fresh post-quantum accounts, deploy **`AuthRegistryContract` (`Embedded Contract #14`, collision-free alongside `SettlementContract #13`)** so existing `0x00` addresses with locked `Stake`, `Pillar`, or `Sentinel` positions rotate to a PQ key **in place** with **`ConfirmationMomentumHeight + 1` lock-free activation (`PQ-05`)**, and derive all PQ keys deterministically from existing 24-word `BIP-39` mnemonics.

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
| `0x01` | `ContractAddrByte` | `z1qxemdedded...` | Canonical Embedded Contract address (`#1..#12` Phase 0, `#13` `Settlement`, `#14` `AuthRegistry`) |
| **`0x02`** | **`PQUserAddrByte`** | **`z1z...` / `z1y...`** | **Native Post-Quantum user address** (`algID` in `{0x01, 0x02, 0x03, 0x81}`) |

---

## 2. Canonical `0x02` Address Derivation Formula

To prevent cross-algorithm preimage grinding, a `0x02` address hashes a domain-separated ASCII tag, the 1-byte `algID`, and the exact canonical public key encoding:

```text
DomainTag   = "zenon-pq-addr:v1"                 // 16 ASCII bytes
Preimage    = DomainTag || [algID] || pqPubKey   // 17 + len(pqPubKey) bytes
Digest      = FIPS202_SHA3_256(Preimage)         // 32 bytes
Address[0]  = 0x02
Address[1:] = Digest[0:19]                       // 19 bytes (152 bits -> 2^76 serial Grover)
```

| `algID` | Scheme | `len(pqPubKey)` | Exact `Preimage` Length | Allowed on `0x02` Address? |
|:---:|---|---:|---:|:---:|
| `0x01` | `ML-DSA-44` (FIPS 204) | `1,312 B` | `1,329 B` | Yes (Phase 1A Day 1) |
| `0x02` | `FN-DSA-512` (FIPS 206) | `897 B` | `914 B` | Yes (Phase 1A Day 1) |
| `0x03` | `SLH-DSA-SHAKE-128s` (FIPS 205) | `32 B` | `49 B` | Yes (Phase 1A Day 1) |
| `0x81` | `Hybrid Ed25519 + ML-DSA-44` | `1,344 B` | `1,361 B` | Yes (Transition Defense-in-Depth) |

---

## 3. In-Place Key Rotation via `AuthRegistryContract` (`Embedded Contract #14`)

### 3.1 Resolving Contract Slot Collision (`PQ-06` Fix)
In `Zeno-L2`, **`SettlementContract`** already occupies **Embedded Contract `#13`** (`z1qxemdeddedxsettlementxxxxxxxxxxqtmqrx9`). Zenon Phase 1 assigns **`AuthRegistryContract`** to **Embedded Contract `#14`** (`z1qxemdeddedxauthregystryxxxxxxxxx8c2v7m`), gated by `PQAccountsSpork` (`Spork #10`).

### 3.2 Why In-Place Key Rotation Is Mandatory on Zenon
Four embedded contracts bind high-value state to an immutable `0x00` `types.Address` that **cannot** be moved via `UserSend`:
1. **`PillarContract`:** `UpdatePillar` rotates `BlockProducingAddress` and `RewardWithdrawAddress`, **never `StakeAddress`** (`15,000 ZNN` locked; revoking destroys the Pillar slot permanently).
2. **`StakeContract`:** `1–12` month time-locked ZNN stakes can only be cancelled after expiration by the original `Address`.
3. **`SentinelContract` (`5,000 ZNN + 50,000 QSR`)** and **Governance (`SporkAddress`, `BridgeAdministrator`, `Settlement` Admin)**.

### 3.3 `AuthRegistryContract` (`#14`) ABI & `H+1` Lock-Free Parallel Activation (`PQ-05` Fix)

```json
[
  {"type":"function","name":"RotateKey","inputs":[
    {"name":"algId","type":"uint8"},
    {"name":"newPublicKey","type":"bytes"},
    {"name":"newKeyPopSignature","type":"bytes"},
    {"name":"revokeLegacy","type":"bool"}
  ]},
  {"type":"function","name":"RescueWithPoKoS","inputs":[
    {"name":"targetAddress","type":"address"},
    {"name":"algId","type":"uint8"},
    {"name":"newPublicKey","type":"bytes"},
    {"name":"newKeyPopSignature","type":"bytes"}
  ]},
  {"type":"variable","name":"authRecord","inputs":[
    {"name":"algId","type":"uint8"},
    {"name":"publicKeyHash","type":"hash"},
    {"name":"publicKey","type":"bytes"},
    {"name":"legacyRevoked","type":"bool"},
    {"name":"effectiveMomentumHeight","type":"uint64"}
  ]}
]
```

*(Note: For `RescueWithPoKoS`, the `~65–110 KiB` pure-hash `WHIR`/`Plonky3` STARK proof is carried in the prunable `AccountBlock.ProofWitness` envelope rather than `block.Data`—see [Day-1 Ed25519-PoKoS Rescue](/docs/post-quantum/ed25519-pokos-seed-rescue).)*

#### Closing the Stage-2 Parallel Pre-Verification Race (`PQ-05` Fix)
If an account submitted `RotateKey` (`Height = k`) and a `newPublicKey`-signed block (`Height = k+1`) inside the **same** `Momentum` / `SubDAG`, lock-free parallel Stage-2 `PreverifyAccountBlock` would race `AuthRegistryContract`'s sequential `ContractReceive` execution!

**Normative `H+1` Rule:**
* When `AuthRegistryContract` executes `RotateKey` or `RescueWithPoKoS` inside `Momentum` height `H`, it writes `effectiveMomentumHeight = H + 1` (`1.0 s` later under `Momentum v4`).
* User blocks whose `MomentumAcknowledged.Height >= effectiveMomentumHeight` (or committed in Momentums `>= H + 1`) resolve `ActiveKey = authRecord.publicKey`; blocks in Momentum `H` continue resolving the pre-`H` active key.
* **Result:** Within every `Momentum` / `SubDAG` batch, **every account's active authentication key is 100% immutable across the entire batch**, preserving lock-free `GOMAXPROCS` Stage-2 parallel verification with zero intra-batch state hazards!

---

## 4. Deterministic `BIP-39` Key Derivation (Zero New Seed Phrases)

To guarantee strict cryptographic domain separation from classical `SLIP-0010` (`"ed25519 seed"`), post-quantum keys derive from the user's **existing 24-word `BIP-39` mnemonic** (`bip39Seed64`) under a dedicated master HMAC key and hardened subtree:

```text
Master Node:    HMAC-SHA512(Key = "zenon-pq-slip0010:v1", Data = bip39Seed64)
Derivation:     m / 44' / 73404' / 1' / <algId>' / <accountIndex>'
```

| `algId'` Segment | Target Scheme | Deterministic Key Extraction from 32-Byte Leaf `SLIP0010Key.Key` |
|:---:|---|---|
| `1'` (`0x80000001`) | `ML-DSA-44` | `mldsa.NewPrivateKey(mldsa.MLDSA44(), leaf.Key[0:32])` (Go 1.26 stdlib) |
| `2'` (`0x80000002`) | `FN-DSA-512` | `SHAKE256("zenon-fndsa512-keygen:v1" \|\| leaf.Key[0:32], 64)` → FIPS 206 deterministic keygen |
| `3'` (`0x80000003`) | `SLH-DSA-SHAKE-128s` | `SHAKE256("zenon-slhdsa128s-keygen:v1" \|\| leaf.Key[0:32], 48)` → `(SK.seed, SK.prf, PK.seed)` |
