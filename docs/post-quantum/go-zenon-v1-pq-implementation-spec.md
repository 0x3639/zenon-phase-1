---
id: go-zenon-v1-pq-implementation-spec
title: "go-zenon-v1 Post-Quantum Validator Implementation Spec (ZNN-IMP-PQ-V1 · Review Draft)"
sidebar_label: "go-zenon-v1 PQ Implementation Spec"
sidebar_position: 5
---

# `0x3639/go-zenon-v1` Post-Quantum Validator Implementation Spec (`ZNN-IMP-PQ-V1`)

:::info Review Draft & Direct LLM Agent Input
- **Status:** `DRAFT FOR REVIEW` (derived from normative `ZNN-SPEC-PHASE1-v3`, source-audited against `0x3639/go-zenon-v1@1c6e3d8` and live `go1.27.1`).
- **Target Codebase:** [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1) (`CGO_ENABLED=0`, `Go 1.27+`).
- **Standalone LLM File:** [`/raw/post-quantum/go-zenon-v1-pq-implementation-spec.md`](pathname:///raw/post-quantum/go-zenon-v1-pq-implementation-spec.md) (feed directly to an AI coding agent alongside the `go-zenon-v1` repository).
- **Normative References:** [0x02 Addresses & AuthRegistry (#14)](/docs/post-quantum/addresses-and-key-derivation) · [AccountBlock v2 & H_inc Rules](/docs/post-quantum/account-blocks-and-pk-caching) · [Two-Lane Plasma & SporkMask](/docs/post-quantum/dynamic-plasma-and-dos) · [Day-1 PoKoS & Complete Sunset](/docs/post-quantum/ed25519-pokos-seed-rescue) · [Go 1.27+ Blueprint](/docs/roadmap/go-zenon-v1-master-blueprint).
:::

## 1. Purpose, Scope & Hard Invariants

This specification is a **byte-exact, file-anchored engineering blueprint** for upgrading the [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1) full node and Pillar validator (`@1c6e3d8`, currently `go 1.26.0`) to full Post-Quantum capability **prior to** the Phase 1B Meta-DAG consensus swap.

### 1.1 In-Scope Deliverables (This Upgrade Series)
1. **Toolchain & PQ Cryptographic Core (`L0`):** Upgrade `go.mod` to `go 1.27.0`+, wire `crypto/mldsa` (`ML-DSA-44`, FIPS 204) with mandatory startup `AssertMLDSAReady()` KAT (`GOFIPS140 != v1.0.0`), pure-Go integer-NTT `FN-DSA-512` (`draft-FIPS-206` / pinned `fn-dsa v0.3` KATs), pure-Keccak `SLH-DSA-SHAKE-128s` (FIPS 205), transitional `AlgHybridEdMLDSA44` (`0x81`), PQ `SLIP-0010` KDF, and pure-`SHA3-256` `WHIR-SHA3-v1` zero-alloc verifier seam (`<= 128 KiB`).
2. **Phase 1A State & Account Layer (`Spork #9: StateRootSpork` + `Spork #10: PQAccountsSpork`):**
   - Frozen `smt-v1` depth-256 `SHA3-256` Sparse Merkle Tree committing `Momentum.StateRoot` on **`Momentum v3`**.
   - **`AccountBlock v2`** preserving the exact `306-byte` `ComputeHash()` preimage while adding `ProofWitness` (tag `24`) and `EquiXSolution` (tag `25`), Stage-1 pre-allocation witness bounds, and `InvalidWitnessPenalty` peer scoring.
   - `20-byte` `0x02` PQ user addresses (`z1q{2,f,g,t}...`) + fail-closed `{0x00, 0x02}` sender class allowlist.
   - **`AuthRegistryContract` (`Embedded #14`, `z1qxemdeddedxauthxxxxxxxxxxxxxxxxx2a36sk`)**: `RotateKey`, `RescueWithPoKoS`, `PrecommitKey`, `UpgradeHybridToPureMLDSA44`, exact `179-byte` `GenesisHash`-bound PoP, `expectedRotationNonce`, `H_confirm + 1` promotion, and `pubKey_A`-bound `Ed25519-PoKoS` (`AccountStore[0x0a]` + pre-Spork-#10 `ByHeight(1)` fallback).
   - `AccountStore[0x09]` public-key caching + `32 B` `pubKeyHash` RAM pinning in `HotStateCache`.
   - `uint64 SporkMask` widening (preserving Phase 0 `0x1f` bits `0..4` verbatim), stateless `WitnessPlasma`, two-stage `Equi-X` verification, and `1`-slot/Momentum `PoKoS` anti-starvation in `ContentSelector`.
   - **`LegacyDposV1` PQ Pillar production & seal verification** supporting both in-place rotated `0x00` Pillars and native `0x02` producer addresses on `Momentum v3`.
3. **PQ P2P Transport (`v1.1` / `Phase 1A`):** `X25519MLKEM768` TLS 1.3 + `/znn/tls-pq/1.0.0` `ML-DSA-44` host identity in `internal/p2p/libp2p`, disabling classical `noise.ID` at `Spork #14`.
4. **Stake-Coordinated Hard-Fork Governance & Complete Classical Sunset (`Spork #14: LegacyCryptoSunsetSpork`):**
   - On-chain **`>= 85%` active-stake `MaxProtocolVersion` readiness across `2` consecutive epochs** + `HardForkEnforcementDelay = 8,640` (`24h`) for `Sporks #9..#14`.
   - Era-separated **`InclusionMomentumHeight` (`H_inc`)** enforcement closing the `W_ack` bypass (`DEEZ-B02`).
   - Complete embedded-contract sunset (`BridgeContract` ECDSA, `SwapContract`, `Pillar.RegisterLegacy`, zero-stranded-funds `PtlcContract` `{0,1,2}` drain) + **`SunsetAnchorCheckpoint`** genesis-forgery protection (`DEEZ-B11, B12`).

### 1.2 Explicitly Out of Scope (Deferred to Subsequent Specs)
* Phase 1B `Mahi-Mahi` / `Steelhead` Meta-DAG consensus, `M=4,096` quantized shares, pipelined `GF(2^256)` `AVSS` coin, `Momentum v4` (`1.0 s`), `MomentumPQQC`, and `H_fork` `10x` height rescaling.
* Phase 1C `SettlementContract (#13)` `Zeno` domains (`d_wasm`, `d_zvm`, `d_accounts`) — only the reserved `SettlementContract` address constant is pinned here to prevent numbering collisions.
* Phase 1D `d_btc` SPV bridge and `ChannelContract (#15)`.

### 1.3 Non-Negotiable Engineering Invariants for the Implementing LLM
1. **Zero CGo (`CGO_ENABLED=0`):** Every cryptographic verifier, `Equi-X` solver/verifier, `WHIR-SHA3-v1` verifier, and trie implementation MUST compile with `CGO_ENABLED=0` across `linux/amd64`, `linux/arm64` (Raspberry Pi 5), and `darwin/arm64`.
2. **100% Phase 0 Alphanet Replay Parity:** For every Momentum `H` where `Spork #9` and `Spork #10` are inactive, `AccountBlock.ComputeHash()`, `AccountBlock.ChangesHash`, `Momentum.ComputeHash()`, `Momentum.ChangesHash`, Protobuf, RLP, JSON, and all 74 existing `vmerr` verdicts MUST remain **bit-for-bit identical** to `go-zenon-v1@1c6e3d8`. Never write `[0x09]` or `[0x0a]` to `AccountStore` when `SporkBitPQAccounts` is inactive!
3. **Acyclic `L0–L9` Layering:** Preserve `go-zenon-v1`'s strict package DAG (`common/crypto` → `types/trie/storage` → `codec/nom/wallet/p2p` → `pow` → `chain` → `consensus` → `vm` → `protocol` → `pillar/rpc` → `node/cmd`). No upward imports or import cycles.
4. **Fail-Closed Parsing & Zero Panics:** Every wire decoder, signature verifier, ABI unpacker, and STARK verifier MUST validate lengths before allocating and return typed sentinel errors—never panic on hostile bytes.
5. **No Speculative `TODO` Stubs on Consensus Paths:** Every consensus check must be completely implemented and tested. Where external prover/circuit qualification (`WHIR-SHA3-v1` `R_PoKoS` circuit `ZP-Q20`) is gated prior to mainnet spork activation, enforce the exact `VerifyWHIRStarkV1` verifier contract and test with deterministic KAT proofs.

---

## 2. Ordered PR Implementation Graph (`PR-PQ-01` → `PR-PQ-08`)

Implement and verify strictly in topological order so `go test -race ./...` stays green after every single PR:

```mermaid
flowchart TD
    P1["PR-PQ-01 · L0 Go 1.27+ & PQ Crypto<br/>crypto/mldsa KAT, fn-dsa v0.3 NTT, SLH-DSA, PQ KDF, WHIR API"]
    P2["PR-PQ-02 · L0-L1 Params, uint64 Sporks, 0x02 Addr & smt-v1<br/>params.go, spork.go, address.go (#14 AuthRegistry), trie/smtcore"]
    P3["PR-PQ-03 · L2 Wire Codecs & Stage-1 Caps<br/>AccountBlock v2 (tags 24..25), Momentum v3 (tag 14), budget penalty"]
    P4["PR-PQ-04 · L3-L4 WitnessPlasma, Equi-X & AccountStore [0x09/0x0a]<br/>uint64 SporkMask, equix.go, spork_index.go, HotStateCache 32B hash"]
    P5["PR-PQ-05 · L5-L6 AuthRegistry #14, H_inc Verifiers & PQ DPoS Seals<br/>contracts/auth, ContractRegistry uint64, account_block/momentum/legacy_dpos"]
    P6["PR-PQ-06 · L6-L8 >=85% Spork Gate, Pillar Worker & Phase 1E Sunset<br/>spork.go, pillar/worker+selector, Bridge/Swap/PTLC sunset, SunsetAnchor"]
    P7["PR-PQ-07 · L2/L8/L9 PQ P2P (/znn/tls-pq/1.0.0), Wallet, RPC & znnd<br/>libp2p X25519MLKEM768+MLDSA44, PQKeyPair, embedded.auth.*, AssertMLDSAReady"]
    P8["PR-PQ-08 · Full Conformance, Fuzzing & Gate Qualification<br/>G1, G7, G9, ZP-Q16, Q17, Q19, Q20, Q23-Q26 + Alphanet replay"]

    P1 --> P2 --> P3 --> P4 --> P5 --> P6 --> P7 --> P8
```

---

## 3. Critical `go-zenon-v1@1c6e3d8` Codebase Landmines (Read Before Editing!)

Direct audit of `go-zenon-v1@1c6e3d8` uncovered **7 concrete landmines** that will break compilation, sync, or consensus if missed:

| # | Exact File & Line in `go-zenon-v1@1c6e3d8` | Existing Behavior | Required PQ Fix |
|:---:|---|---|---|
| **1** | `internal/vm/verifier/momentum.go:384,388` (`wrapIfBodyTampered`) | Hardcodes `len(blk.PublicKey) > 32 \|\| len(blk.Signature) > 64` to classify body tampering. | Replace with `ExceedsMaxWitnessBounds(blk)` (`v1`: `32/64`; `v2`: exact per-`algID` lengths + `ProofWitness <= 131,072` + `EquiXSolution <= 16`). Otherwise every `v2` error is miswrapped as `UncommittedBodyError`! |
| **2** | `internal/consensus/engine/legacy_dpos.go:281-305` (`VerifyMomentumProducer`) | Hardcodes `len(m.PublicKey) == 32` and derives `producerAddr := types.PubKeyToAddress(m.PublicKey)`. | On `v3+`, a rotated `0x00` Pillar signs with a PQ key whose hash does **not** equal its `0x00` address! Resolve `expectedProducer` from `ElectionData` for `(tick, m.TimestampUnix)`, then match `m.PublicKey` against `AuthRegistry(expectedProducer)` (Path A), `DerivePQAddress` (`0x02`), or `PubKeyToAddress` (`0x00` pre-sunset). |
| **3** | `internal/vm/verifier/momentum.go:468` & `account_block.go` | Evaluates spork masks exclusively at `blk.MomentumAcknowledged.Height` (`H_ack`). | Split heights (`DEEZ-B02`): evaluate `Version == 2` permission, `AuthRegistry` active key, and `SporkBitLegacyCryptoSunset` (`#14`) strictly at **`InclusionMomentumHeight` (`H_inc`)** (mempool: `frontierHeight + 1`), never `H_ack`! |
| **4** | `internal/chain/account_store.go:67-84` (`AccountChanges`) | Any write to `AccountStore` outside `[0x00, 0x01, 0x02]` enters `AccountBlock.ChangesHash`. | Write `AccountStore[0x09]` / `[0x0a]` **ONLY when `SporkBitPQAccounts` is active at `H_inc`**. For pre-Spork-#10 `0x00` accounts (`Height >= 1`) that never send again before `RescueWithPoKoS`, fall back to reading `ByHeight(1).PublicKey` (`32 B`) for `expectedPubKeyA`! |
| **5** | `internal/vm/supervisor/registry.go:19,225` (`ContractRegistry`) | Stores fixed `[32]map[types.Address]*compiledContract` indexed by 5-bit `uint8`. | Do NOT allocate `[1<<14]` arrays! Replace with a `uint64`-keyed cache (`sync.RWMutex` or `atomic.Pointer[map[uint64]...]`) compiling each normalized `uint64` mask on demand while fast-pathing `normMask <= 0x1f` into the existing `[32]` array for zero Phase 0 overhead. |
| **6** | `internal/common/params.go:51,260,612` & tests (`types_test.go`, `chain_test.go`, `pillar_test.go`) | Tests index `cfg.ImplementedSporks[0..7]` directly (`[0]` Accel, `[5]` DP, `[6]` Refund, `[7]` Epoch). | **Preserve exact indices `0..7`!** Append `#9 StateRootSpork` at `[8]`, `#10 PQAccountsSpork` at `[9]`, `#14 LegacyCryptoSunsetSpork` at `[10]` (`[11]SporkDef`), and add `types.EmbeddedContractsForSporkMask(mask uint64)` so `AutoReceiver` polls `AuthRegistry` post-Spork-#10 without breaking `len(EmbeddedContractsList()) == 12` tests. |
| **7** | `internal/pillar/worker.go:197` (`NewPillarWorker`) | Hardcodes `len(cfg.ProducerKey.Public) != 32 \|\| len(cfg.ProducerKey.Private) != 64`. | Accept a unified `wallet.Signer` / `*wallet.PQKeyPair` (or `KeyPair` supporting `AlgID in {0x00, 0x01, 0x02, 0x03}`), and allow signing `Momentum v3` with `AlgID`-tagged PQ keys once `Spork #10` activates. |

---

## 4. Detailed Package-by-Package Implementation Spec

### `PR-PQ-01` — Layer 0: `Go 1.27+` Toolchain & `internal/crypto` PQ Primitives

#### 4.1.1 Toolchain & Startup Self-Test (`go.mod`, `internal/crypto/pq_wire.go`)
* Bump `go.mod`: `go 1.27.0` (verified on `go1.27.1` / `go1.27.4`). Maintain `CGO_ENABLED=0`.
* Create `internal/crypto/pq_wire.go` with exact algorithm IDs, wire sizes, and domain-separation tags:

```go title="internal/crypto/pq_wire.go"
package crypto

import (
	"bytes"
	"crypto/mldsa"
	"crypto/sha3"
	"encoding/hex"
	"errors"
)

const (
	AlgEd25519         uint8 = 0x00 // Legacy RFC 8032 (disabled at H_inc >= H_sunset)
	AlgMLDSA44         uint8 = 0x01 // FIPS 204 (Go 1.27+ stdlib crypto/mldsa)
	AlgFNDSA512        uint8 = 0x02 // Draft FIPS 206 (pinned fn-dsa v0.3 pure-integer NTT)
	AlgSLHDSA128s      uint8 = 0x03 // FIPS 205 (SLH-DSA-SHAKE-128s pure Keccak)
	AlgXMSSShake22     uint8 = 0x04 // SP 800-208 (reserved for Phase 1B validator emergency)
	AlgProofWHIRSha3V1 uint8 = 0x10 // Pure-SHA3-256 WHIR-SHA3-v1 STARK receipt
	AlgHybridEdMLDSA44 uint8 = 0x81 // Transitional Ed25519 AND ML-DSA-44 (disabled at H_sunset)

	// Raw cryptographic key & signature byte sizes (without 1-byte algID wire prefix).
	Ed25519PubKeySize     = 32
	Ed25519SigSize        = 64
	MLDSA44PubKeySize     = mldsa.MLDSA44PublicKeySize // 1312
	MLDSA44SigSize        = mldsa.MLDSA44SignatureSize // 2420
	FNDSA512PubKeySize    = 897
	FNDSA512SigSize       = 666
	SLHDSA128sPubKeySize  = 32
	SLHDSA128sSigSize     = 7856
	HybridPubKeySize      = Ed25519PubKeySize + MLDSA44PubKeySize // 1344
	HybridSigSize         = Ed25519SigSize + MLDSA44SigSize       // 2484

	// Wire sizes ([1B algID] || rawBytes) for AccountBlock v2 & Momentum v3.
	WireEd25519PubSize    = 1 + Ed25519PubKeySize    // 33
	WireEd25519SigSize    = 1 + Ed25519SigSize       // 65
	WireMLDSA44PubSize    = 1 + MLDSA44PubKeySize    // 1313
	WireMLDSA44SigSize    = 1 + MLDSA44SigSize       // 2421
	WireFNDSA512PubSize   = 1 + FNDSA512PubKeySize   // 898
	WireFNDSA512SigSize   = 1 + FNDSA512SigSize      // 667
	WireSLHDSA128sPubSize = 1 + SLHDSA128sPubKeySize // 33
	WireSLHDSA128sSigSize = 1 + SLHDSA128sSigSize    // 7857
	WireHybridPubSize     = 1 + HybridPubKeySize     // 1345
	WireHybridSigSize     = 1 + HybridSigSize        // 2485

	MaxSingleProofWitnessBytes = 131_072 // 128 KiB hard cap per AccountBlock
	EquiXSolutionSize          = 16      // 8 x uint16 little-endian indices

	// Canonical domain separation contexts (MUST NEVER be reused across roles).
	DomainAccountBlockV2 = "zenon-ab:v2"
	DomainMomentumV3     = "zenon-mom:v3"
	DomainAuthPopV3      = "zenon-auth-pop:v3"
	DomainPQAddressV1    = "zenon-pq-addr:v1"
	DomainPQSLIP0010V1   = "zenon-pq-slip0010:v1"
	DomainTLSExporterV1  = "zenon-tls-pq-auth:v1"
)
```

* **Exact `ML-DSA-44` Verification & Startup KAT (`B01`):**
  * `VerifyMLDSA44(rawPub, msg, rawSig []byte, domainCtx string) bool`: checks `len(rawPub) == 1312 && len(rawSig) == 2420 && len(domainCtx) <= 255`, parses `pk, err := mldsa.NewPublicKey(mldsa.MLDSA44(), rawPub)`, returns `err == nil && mldsa.Verify(pk, msg, rawSig, &mldsa.Options{Context: domainCtx}) == nil`.
  * `SignMLDSA44Deterministic(seed32, msg []byte, domainCtx string) ([]byte, error)`: uses `mldsa.NewPrivateKey(mldsa.MLDSA44(), seed32)` + `sk.SignDeterministic(msg, &mldsa.Options{Context: domainCtx})`.
  * **`AssertMLDSAReady()`** (called at top of `cmd/znnd/main.go` and `cmd/libznn`): derives key from `seed = [0x01..0x20]`, verifies `SHA3-256(pk.Bytes()) == 941049da6dbfb141f770f075f7968f243cd4533e9719f121be0eb7c5f8ee7645`, signs `"zenon-v3-kat"` with context `"zenon-ab:v2"`, verifies `SHA3-256(sig) == 621b16f8e3e2c7c064aec7ab540f1f64b1d1665feef964f07c6cded92d99f33b`, and panics fail-closed on any error (catching `GOFIPS140=v1.0.0`).
* **Domain Separation for Non-Context Schemes (`Ed25519`, `FN-DSA-512`, `SLH-DSA`, `Hybrid`):**
  * `0x01` (`ML-DSA-44`): passes `domainCtx` via native FIPS 204 `&mldsa.Options{Context: domainCtx}` over raw `msg`.
  * `0x00` (`Ed25519` inside `v2` / `0x81` half): signs `SHA3-256(domainCtx || [0x00] || msg)` (while legacy `v1` `AccountBlock` / `v1..v2` `Momentum` continue signing raw `Hash[:]` unchanged!).
  * `0x02` (`FN-DSA-512`, `internal/crypto/fndsa512_v03_ntt.go`): pure-Go integer-NTT (`mod 12289`, **zero floating-point instructions in verify!**) implementing pinned `draft-FIPS-206` / `fn-dsa v0.3` domain-separated `M' = [0x00, len(domainCtx)] || domainCtx || msg`. Must pass pinned `fn-dsa v0.3` cross-language KATs (`Gate G9`).
  * `0x03` (`SLH-DSA-SHAKE-128s`, `internal/crypto/slhdsa.go`): pure-Go FIPS 205 `SLH-DSA-SHAKE-128s` (`n=16, h=63, d=7, a=12, k=14, w=16`) using Go stdlib `crypto/sha3.NewSHAKE256()`, passing native FIPS 205 context `M' = [0x00, len(domainCtx)] || domainCtx || msg`. Must pass official NIST ACVP FIPS 205 KAT vectors.
  * `0x81` (`AlgHybridEdMLDSA44`): `rawPub = edPub[32] || mldsaPub[1312]`, `rawSig = edSig[64] || mldsaSig[2420]`. Verification returns `true` **iff BOTH** `VerifyEd25519(edPub, SHA3-256(domainCtx || [0x00] || msg), edSig)` **AND** `VerifyMLDSA44(mldsaPub, msg, mldsaSig, domainCtx)` succeed.
* **Unified Dispatch Helper (`VerifyPQWireSignature`):**
  ```go
  // ValidatePQPubKeyWire checks [algID] || rawPub exact byte length before allocation/verify.
  func ValidatePQPubKeyWire(pubWire []byte) (algID uint8, rawPub []byte, err error)

  // ValidatePQSigWire checks [algID] || rawSig exact byte length before allocation/verify.
  func ValidatePQSigWire(sigWire []byte) (algID uint8, rawSig []byte, err error)

  // VerifyPQWireSignature verifies sigWire over msg under pubWire and domainCtx.
  // Rejects mismatched algIDs between pubWire[0] and sigWire[0] fail-closed.
  func VerifyPQWireSignature(pubWire, msg, sigWire []byte, domainCtx string) bool
  ```
* **PQ `SLIP-0010` Derivation (`internal/crypto/slip0010.go`):**
  * Add `DeriveZenonPQKey(bip39Seed []byte, algID uint8, accountIndex uint32) (SLIP0010Key, error)` using master HMAC key `"zenon-pq-slip0010:v1"` and hardened path `m / 44' / 73404' / 1' / <algID>' / <accountIndex>'` (rejecting `algID not in {0x01, 0x02, 0x03}`).
  * Key extraction from `leaf.Key[0:32]`:
    * `0x01`: `mldsa.NewPrivateKey(mldsa.MLDSA44(), leaf.Key[:])`
    * `0x02`: `SHAKE256("zenon-fndsa512-keygen:v1" || leaf.Key[:], 64)` -> pinned `fn-dsa v0.3` keygen
    * `0x03`: `SHAKE256("zenon-slhdsa128s-keygen:v1" || leaf.Key[:], 48)` -> FIPS 205 `(SK.seed[16], SK.prf[16], PK.seed[16])`
* **Pure-`SHA3-256` `WHIR-SHA3-v1` Verifier (`internal/crypto/zkverify/whir_sha3_v1.go`):**
  * Implement zero-allocation verifier with hard pre-check bounds: `len(proofWire) <= 131_072`, `proofWire[0] == 0x10`, `foldingRounds <= 6`, `totalMerkleQueries <= 320`, `keccakPerms <= 45_000`, `16-bit` PoW grinding check, exclusively `FIPS-202 SHA3-256` / `SHAKE256` (`0` Poseidon2 / `0` BN254), using caller-provided `arena *[262144]byte`.
  * Define `R_PoKoS` (`circuitId = 0x01`) public-input digest helper:
    ```text
    publicInputsDigest = SHA3_256(
      "zenon-pokos-pi:v3" ||
      genesisHash[32] ||
      be_u64(chainIdentifier) ||
      targetAddress[20] ||
      hasExposedPK[1] ||       // 0x00 (Height==0) or 0x01 (Height>=1)
      expectedPubKeyA[32] ||   // [32]byte{0} iff hasExposedPK==0; exact 32B Ed25519 PK iff 1
      popDigest[32]            // SHA3-256 of exact 179B zenon-auth-pop:v3 preimage
    )
    ```

---

### `PR-PQ-02` — Layers 0–1: Params, `SporkId`s, `0x02` Addresses, Embedded `#14` & `smt-v1`

#### 4.2.1 `internal/types/spork.go` & `internal/common/params.go`
* **New Canonical Spork IDs** (continuing `go-zenon-v1`'s exact `0x01..0x07` numbering convention):
  * `StateRootSpork          = SporkId{31: 0x09}` (`Bit 8 = 1 << 8`)
  * `PQAccountsSpork         = SporkId{31: 0x0a}` (`Bit 9 = 1 << 9`, **implies `StateRootSpork` Bit 8**)
  * `LegacyCryptoSunsetSpork = SporkId{31: 0x0e}` (`Bit 13 = 1 << 13`, **implies `PQAccountsSpork` Bit 9 & `StateRootSpork` Bit 8**)
* Keep `ImplementedSporks[0..7]` in **exact existing order**, extending to `[11]SporkDef` (`[8] StateRootSpork`, `[9] PQAccountsSpork`, `[10] LegacyCryptoSunsetSpork`) and updating `ProtocolParamsConfig.Validate()` and `types.IsImplementedSpork`.
* Add immutable fields to `common.ProtocolParamsConfig`:
  * `AccountBlockVersionV2 uint64` (`2`)
  * `MomentumVersionV3 uint64` (`3`)
  * `HardForkEnforcementDelay uint64` (`8_640` = `1` full `24h` epoch on `10 s` ticks)
  * `HardForkReadinessStakeBps uint64` (`8_500` = `85.00%` active Pillar stake across `2` consecutive epochs)
  * `HardForkReadinessEpochs uint64` (`2`)
  * `Phase1AMaxBasePlasmaInMomentum uint64` (`16_800_000`)
  * `Phase1AMaxProofWitnessBytes uint64` (`524_288` = `512 KiB / 10 s`)
  * `SunsetAnchorCheckpoint SunsetCheckpoint` (`Height uint64`, `MomentumHash [32]byte`, `StateRoot [32]byte`, `CommitteeHash [32]byte`; zero-valued until `Spork #14` activates and is pinned in release params).

#### 4.2.2 `internal/types/address.go`
* Add class byte and helpers:
  ```go
  const PQUserAddrByte byte = 0x02 // Encodes as z1q2 / z1qf / z1qg / z1qt in BIP-173 Bech32

  // DerivePQAddress computes [0x02] || SHA3-256("zenon-pq-addr:v1" || [algID] || rawPub)[0..19].
  // Rejects unsupported algIDs (only 0x01, 0x02, 0x03, 0x81 allowed).
  func DerivePQAddress(algID uint8, rawPub []byte) (Address, error)

  // IsPQUserAddress reports whether a[0] == 0x02.
  func (a Address) IsPQUserAddress() bool { return a[0] == PQUserAddrByte }

  // IsAllowedUserSenderClass enforces the fail-closed {0x00, 0x02} allowlist (DEEZ-M12).
  func (a Address) IsAllowedUserSenderClass() bool {
      return a[0] == UserAddrByte || a[0] == PQUserAddrByte
  }
  ```
* Pin canonical embedded contract addresses (verified via BIP-173 Bech32):
  ```go
  // SettlementContract (#13, reserved for Phase 1C) = z1qxemdeddedxsettlementxxxxxxxxxxxh5rx6j
  SettlementContract = Address{
      0x01, 0xb3, 0xb6, 0xe5, 0xad, 0xcb, 0x4d, 0x0c, 0xad, 0x7f,
      0xce, 0xf3, 0x35, 0x98, 0xc6, 0x31, 0x8c, 0x63, 0x18, 0xc6,
  }
  // AuthRegistryContract (#14, active under Spork #10) = z1qxemdeddedxauthxxxxxxxxxxxxxxxxx2a36sk
  AuthRegistryContract = Address{
      0x01, 0xb3, 0xb6, 0xe5, 0xad, 0xcb, 0x4d, 0xde, 0x2e, 0xe6,
      0x31, 0x8c, 0x63, 0x18, 0xc6, 0x31, 0x8c, 0x63, 0x18, 0xc6,
  }
  ```
* Keep `EmbeddedContractsList()` returning the original 12 Phase 0 contracts for backward test compatibility, and add **`EmbeddedContractsForSporkMask(mask uint64) []Address`** which appends `AuthRegistryContract` when `mask & SporkBitPQAccounts != 0`.

#### 4.2.3 Frozen `smt-v1` Sparse Merkle Tree (`internal/trie/smtcore/`)
* Implement the frozen `smt-v1` depth-256 binary `SHA3-256` Sparse Merkle Tree:
  * `EmptyHash = [32]byte{0}` at all 256 levels.
  * `LeafPath(logicalKey) = SHA3-256(logicalKey)` (32 bytes, MSB-first bit walk).
  * `LeafHash(path[32], value) = SHA3-256(path || value)`.
  * `InternalHash(left, right) = EmptyHash` if `left == 0 && right == 0`, else `SHA3-256(left || right)`.
  * **Keys committed into `StateRoot`:** All live logical keys in `MomentumChanges` excluding ephemeral block/momentum history indices `[0x00, 0x01, 0x02]` — specifically `[0x03]||addr||[0x03..0x07, 0x09, 0x0a]` (balances, contract storage, chainPlasma, received markers, sequencer cursor, cached PK, legacy Ed25519 PK) and `[0x04]` mailboxes. Persist SMT nodes under dedicated Pebble namespace `[0x10] || nodeHash[32]` (outside `MomentumChanges` so `Momentum.ChangesHash` semantics remain intact!).
  * Provide `Prove(logicalKey) (SMTProof, error)` and stateless `VerifySMTProof(root, logicalKey, value, proof) bool` (`<= 1.2 KB` typical proof).

---

### `PR-PQ-03` — Layer 2: `AccountBlock v2`, `Momentum v3` & Stage-1 Witness Caps

#### 4.3.1 `internal/nom/account_block.go`
* Add two fields to `nom.AccountBlock`:
  ```go
  ProofWitness  []byte // Protobuf tag 24; RLP optional elem 23; JSON "proofWitness" (nullable base64)
  EquiXSolution []byte // Protobuf tag 25; RLP optional elem 24; JSON "equiXSolution" (nullable base64)
  ```
* **`ComputeHash()` MUST NOT CHANGE!** Bytes `0..306` remain identical (`Version = 2` naturally domain-separates `v2` hashes at bytes `0..8`; `PublicKey`, `Signature`, `ProofWitness`, and `EquiXSolution` all stay outside the `306-byte` preimage!).
* **Wire Serialization Rules (Zero Phase 0 Regression):**
  * **Protobuf (`SerializeProto` / `DeserializeAccountBlockProto`):** Emit tag `24` iff `len(ProofWitness) > 0`; emit tag `25` iff `len(EquiXSolution) > 0`. Both tags occupy 2-byte varint tags (`>= 16`).
  * **RLP (`EncodeRLP` / `DecodeAccountBlockRLP`):** Exact trailing-zero optional trim matching `Momentum`'s pattern (`momentum.go:392`):
    * `22` elements if `len(ProofWitness) == 0 && len(EquiXSolution) == 0` (**100% byte-identical for all Phase 0 `v1` blocks!**)
    * `23` elements if `len(ProofWitness) > 0 && len(EquiXSolution) == 0`
    * `24` elements if `len(EquiXSolution) > 0` (encoding `ProofWitness` as `0x80` if empty)
    * Reject `> 24` elements, AND reject `v1` blocks with `len(ProofWitness) > 0 || len(EquiXSolution) > 0`!
  * **JSON (`MarshalJSON` / `UnmarshalJSON`):** Emit `"proofWitness"` and `"equiXSolution"` only when `Version >= 2` or non-empty (preserving existing Phase 0 JSON test fixtures!).
  * Update `Copy()` and `EqualBytes()` to deep-copy and compare `ProofWitness` and `EquiXSolution`.

#### 4.3.2 `internal/nom/momentum.go`
* Add `StateRoot types.Hash` to `nom.Momentum` (`Proto` tag `14`, `RLP` optional elem `14`, `JSON` `"stateRoot"` emitted when `Version >= 3 || StateRoot != ZeroHash`).
* **`ComputeHash()` (`momentum.go:132`):**
  * `Version < 2`: `160 B` (unchanged).
  * `Version == 2`: `176 B` (unchanged).
  * `Version >= 3`: **`208 B`** — append `m.StateRoot[:]` at bytes `176..208`!
* Update `snapshotHashPreimage` and `hashPreimageEqual` in `internal/vm/verifier/momentum.go:56-85` to include `StateRoot`!

#### 4.3.3 Stage-1 Pre-Allocation Wire Admission (`internal/protocol/wire.go` & `budget.go`)
* Add `ValidateAccountBlockWitnessCaps(blk *nom.AccountBlock) error` enforced immediately upon decode in `DecodeTxMsg`, `DecodeNewBlockMsg`, `DecodeBlocksMsg`, and `rpc.ledger.publishRawTransaction`:
  * If `blk.Version == 1`: `len(PublicKey) <= 32`, `len(Signature) <= 64`, `len(ProofWitness) == 0`, `len(EquiXSolution) == 0`.
  * If `blk.Version == 2`:
    * `len(PublicKey)` in `{0, 33, 898, 1313, 1345}` AND when non-empty MUST match exact `PublicKey[0]` `algID` size (`crypto.ValidatePQPubKeyWire`).
    * `len(Signature)` in `{0, 65, 667, 2421, 2485, 7857}` (`0` only for embedded senders) AND when non-empty MUST match `Signature[0]` `algID` size (`crypto.ValidatePQSigWire`).
    * `len(ProofWitness) == 0` UNLESS `blk.ToAddress == types.AuthRegistryContract || blk.ToAddress == types.SettlementContract` AND `len(ProofWitness) <= 131_072` (`128 KiB`).
    * `len(EquiXSolution)` in `{0, 16}` (`16` required iff `blk.Difficulty > 0`).
* Add `ChargeInvalidWitness(weight uint64)` to `internal/protocol/budget.go` (`InvalidWitnessPenalty = 512` lookup-units per malformed PQ witness or failed Stage-2 STARK/signature verify), disconnecting/quarantining abusive peers before touching VM locks (`DEEZ-M02`).

---

### `PR-PQ-04` — Layers 3–4: `uint64 SporkMask`, `WitnessPlasma`, `Equi-X` & `AccountStore[0x09]/[0x0a]`

#### 4.4.1 `internal/pow/plasma.go` & `internal/pow/equix.go`
* Widen `type SporkMask uint64` preserving Phase 0 bits `0..4` (`0x1f`) **byte-for-byte**:
  ```go
  const (
      SporkBitAccelerator        SporkMask = 1 << 0  // 0x0001
      SporkBitBridgeAndLiquidity SporkMask = 1 << 1  // 0x0002 (implies bit 0)
      SporkBitHtlc               SporkMask = 1 << 2  // 0x0004 (implies bits 1, 0)
      SporkBitDynamicPlasma      SporkMask = 1 << 3  // 0x0008
      SporkBitPtlc               SporkMask = 1 << 4  // 0x0010
      // Non-pow Phase 0 runtime flags (tracked in ChainSporkSet):
      SporkBitLibp2p             SporkMask = 1 << 5  // 0x0020
      SporkBitEmbeddedRefund     SporkMask = 1 << 6  // 0x0040
      SporkBitEpochRewardTerms   SporkMask = 1 << 7  // 0x0080
      // Phase 1A & 1E spork bits:
      SporkBitStateRoot          SporkMask = 1 << 8  // 0x0100 (#9)
      SporkBitPQAccounts         SporkMask = 1 << 9  // 0x0200 (#10, implies bit 8)
      SporkBitLegacyCryptoSunset SporkMask = 1 << 13 // 0x2000 (#14, implies bits 9, 8)
  )
  ```
* Register `AuthRegistryContract` (`#14`, deployed iff `SporkBitPQAccounts` is active) and its 4 verified selectors in `embeddedMethodBasePlasma`:
  * `RotateKey(uint8,uint64,bytes,bytes)` (`[4]byte{0xeb, 0x35, 0xf1, 0x42}`): `EmbeddedSimplePlasma` (`52,500`)
  * `RescueWithPoKoS(address,uint8,bytes,bytes)` (`[4]byte{0x60, 0xc3, 0xb4, 0x70}`): `EmbeddedSimplePlasma` (`52,500`)
  * `PrecommitKey(address,uint8,bytes,bytes)` (`[4]byte{0x3a, 0x1c, 0x6d, 0xf1}`): `EmbeddedSimplePlasma` (`52,500`)
  * `UpgradeHybridToPureMLDSA44(uint64,bytes)` (`[4]byte{0xe2, 0x04, 0x3a, 0x81}`): `EmbeddedSimplePlasma` (`52,500`)
  * Also register `PillarContract` methods `SetMaxProtocolVersion(uint16)` (`[4]byte{0xc8, 0x07, 0xdc, 0x32}`) and `RegisterPQConsensusKeys(bytes,bytes,bytes,bytes,bytes)` (`[4]byte{0x0c, 0xf3, 0x40, 0xef}`) under `SporkBitPQAccounts` (`EmbeddedSimplePlasma`).
* **Stateless `WitnessPlasma(block)` (applied iff `SporkBitPQAccounts` active AND `block.Version >= 2` AND `!types.IsEmbeddedAddress(block.Address)`):**
  ```go
  const (
      ABWitnessBytePlasma     uint64 = 17
      WitnessBaselineBytes    uint64 = 96
      SigPlasmaEd25519        uint64 = 0
      SigPlasmaMLDSA44        uint64 = 2_100
      SigPlasmaFNDSA512       uint64 = 1_050
      SigPlasmaSLHDSA128s     uint64 = 42_000
      SigPlasmaHybridEdMLDSA  uint64 = 3_150
      StarkPlasmaWHIRSha3V1   uint64 = 52_500
  )
  ```
  * `totalW = len(PublicKey) + len(Signature) + len(ProofWitness) + len(EquiXSolution)`
  * `excessW = max(0, totalW - 96)`
  * `algID = block.Signature[0]` (if `len(Signature) > 0`; checked after Stage-1 wire bounds)
  * `WitnessPlasma = excessW*17 + SigVerifyPlasma(algID) + (52_500 if len(ProofWitness) > 0 else 0)`
  * `CanonicalBasePlasma = LegacyBasePlasma + WitnessPlasma`.
* **Two-Stage `Equi-X` (`internal/pow/equix.go`, `[E5]`):**
  * For `block.Version >= 2 && block.Difficulty > 0`:
    1. Require `len(block.EquiXSolution) == 16`.
    2. `C = SHA3-256("zenon-equix:v2" || be_u64(ChainIdentifier) || Address[20] || PreviousHash[32] || Nonce.Data[8])`.
    3. Verify pure-Go `EquiXVerify(C, block.EquiXSolution)` (Tor `HashX` 8-leaf 60-bit sum tree, `< 25 µs`).
    4. Compute `effortWord = be_u64(SHA3-256("zenon-equix-effort:v2" || C || block.EquiXSolution)[0:8])`, `effTarget = max(1, block.Difficulty >> 16)`, and assert `bits.Mul64(effortWord, effTarget)` has `hi == 0` (i.e., `uint128(effortWord) * uint128(effTarget) <= math.MaxUint64`).
  * Keep existing `CheckPoWNonce` / `CheckPoWNonceLegacy` **unchanged** for `block.Version == 1`.

#### 4.4.2 `internal/chain/account_store.go`, `spork_index.go` & `internal/storage/hotcache.go`
* Add two new logical `AccountStore` keys in `internal/chain/account_store.go`:
  ```go
  KeyAccountCachedPublicKey  byte = 0x09 // [0x09] -> [algID] || rawPubKey (cached PQ/v2 PK)
  KeyAccountLegacyEd25519PK  byte = 0x0a // [0x0a] -> raw 32-byte Ed25519 pubKey_A (DEEZ-B06)
  ```
* Expose `GetCachedPublicKey()`, `SetCachedPublicKey(pubWire []byte)`, `GetLegacyEd25519PK()`, `SetLegacyEd25519PK(pk32 [32]byte)`.
* In `internal/storage/hotcache.go`: for `[0x03]||addr||[0x09]`, store ONLY the `32-byte` `SHA3-256(pubWire)` digest in RAM (`<= 320 MB` at 10M accounts, `B08`), reading full `898–1,345 B` key bytes from Pebble's bounded block cache on demand.
* In `internal/chain/spork_index.go`: add `stateRoot`, `pqAccounts`, `legacySunset` fast entries to `sporkSnapshot`, widen `SporkMaskAt(height) uint64` & `SporkMaskForFrontierAtHeight` with downward closure (`LegacyCryptoSunset => PQAccounts => StateRoot` alongside Phase 0 `Htlc => BridgeAndLiquidity => Accelerator`).

---

### `PR-PQ-05` — Layers 5–6: `AuthRegistryContract (#14)`, Era-Separated Verifiers & PQ DPoS Seals

#### 4.5.1 New Error Sentinels (`internal/vm/vmerr/errors.go`)
Preserve all 74 existing `AllVerifierVerdicts()` verbatim and append:
* `ErrABUnsupportedAddressClass` (`"account-block sender address class is not supported"`)
* `ErrABLegacyCryptoDisabled` (`"legacy classical cryptography is disabled after sunset"`)
* `ErrABPublicKeyMustBeCached` (`"account-block publicKey must be omitted once cached or registered"`)
* `ErrABWitnessBoundsInvalid` (`"account-block witness violates algorithm byte bounds"`)
* `ErrABProofWitnessInvalid` (`"account-block proofWitness is invalid"`)
* `ErrMStateRootMismatch` (`"momentum stateRoot does not match computed smt-v1 root"`)
* `ErrMProofWitnessTooBig` (`"momentum proofWitness bytes exceed lane cap"`)
* `ErrAuthStaleGeneration`, `ErrAuthPendingRotationExists`, `ErrAuthInvalidPop`, `ErrAuthTargetAlreadyPQ`, `ErrAuthAddressDerivationMismatch`, `ErrAuthInvalidPoKoS`, `ErrSporkReadinessNotMet`.

#### 4.5.2 `AuthRegistryContract (#14)` (`internal/vm/contracts/auth/`)
* **Storage Layout inside `[0x04]`:**
  * `PrefixAuthRecord = 0x01`: `[0x01] || targetAddr[20]` → ABI-encoded `authRecord(uint8 activeAlgId, bytes activePublicKey, uint64 rotationNonce, uint8 pendingAlgId, bytes pendingPublicKey, uint64 pendingEffectiveHeight)`
  * `PrefixPendingIndex = 0x02`: `[0x02] || be_u64(pendingEffectiveHeight) || targetAddr[20]` → `be_u64(1)` (enables `O(k)` deterministic promotion at start of `MomentumVM.ApplyMomentum` without scanning all accounts!).
* **Exact `179-Byte` `zenon-auth-pop:v3` Preimage (`DEEZ-M06`):**
  ```text
  popPreimage (exact 179 bytes):
    [  0: 17] "zenon-auth-pop:v3"            (17 B)
    [ 17: 25] be_u64(ChainIdentifier)        ( 8 B)
    [ 25: 57] GenesisMomentumHash[32]        (32 B)
    [ 57: 58] opByte                         ( 1 B: 0x01=Rotate, 0x02=PoKoS, 0x03=Precommit, 0x04=HybridStrip)
    [ 58: 78] targetAddress[20]              (20 B)
    [ 78: 98] senderBlock.Address[20]        (20 B)
    [ 98:106] be_u64(senderBlock.Height)     ( 8 B)
    [106:114] be_u64(expectedRotationNonce)  ( 8 B)
    [114:146] prevActivePubKeyHash[32]       (32 B; [32]byte{0} on first registration)
    [146:147] algId                          ( 1 B in {0x01, 0x02, 0x03, 0x81*})
    [147:179] SHA3_256(newPublicKey)[32]     (32 B)
  popDigest = SHA3_256(popPreimage)          (32 B)
  ```
  Verify `newKeyPopSignature` (`[algId] || rawSig`) over `popDigest[:]` under `[algId] || newPublicKey` with domain context `"zenon-auth-pop:v3"` (for `opByte == 0x04`, verify using the `ML-DSA-44` half of the existing `0x81` `activePublicKey`).
* **Four Methods & State Transitions:**
  1. **`RotateKey(uint8 algId, uint64 expectedRotationNonce, bytes newPublicKey, bytes newKeyPopSignature)`** (`0xeb35f142`):
     * `targetAddress = sendBlock.Address` (must satisfy `IsAllowedUserSenderClass`).
     * Reject `Amount != 0`; reject `algId == 0x81` if `H_inc >= H_sunset`; reject `algId not in {0x01, 0x02, 0x03, 0x81}`.
     * Load `rec` (zero if absent). Require `rec.PendingEffectiveHeight == 0` (`ErrAuthPendingRotationExists`) AND `expectedRotationNonce == rec.RotationNonce` (`ErrAuthStaleGeneration`).
     * Verify `179 B` PoP (`opByte = 0x01`, `prevActivePubKeyHash = SHA3-256(rec.ActivePublicKey)` or zero if empty).
     * **Atomically** increment `rec.RotationNonce++` (immediately neutralizing any competing in-flight `RotateKey` `UserSend` signed by the old key!), store `(pendingAlgId, pendingPublicKey, pendingEffectiveHeight = H_confirm + 1)`, and write `[0x02] || be_u64(H_confirm + 1) || targetAddress`.
  2. **`PrecommitKey(address targetAddress, uint8 algId, bytes newPublicKey, bytes newKeyPopSignature)`** (`0x3a1c6df1`):
     * Callable by any sponsor (`senderBlock.Address` bound in PoP).
     * Require `targetAddress[0] == 0x02`, `AccountStore(targetAddress).Identifier().Height == 0`, `rec.ActiveAlgId == 0 && rec.PendingEffectiveHeight == 0`, **`DerivePQAddress(algId, newPublicKey) == targetAddress`** (blocks griefing/bricking!), and valid `179 B` PoP (`opByte = 0x03`, `expectedRotationNonce = 0`, `prevActivePubKeyHash = 0`).
     * Stages `(pendingAlgId, pendingPublicKey, pendingEffectiveHeight = H_confirm + 1)` and increments `RotationNonce` to `1`.
  3. **`RescueWithPoKoS(address targetAddress, uint8 algId, bytes newPublicKey, bytes newKeyPopSignature)`** (`0x60c3b470`):
     * Callable by any sponsor (`senderBlock.Address` bound in PoP & STARK public inputs).
     * Require `targetAddress[0] == 0x00`, `rec.ActiveAlgId == 0 && rec.PendingEffectiveHeight == 0` (`ErrAuthTargetAlreadyPQ`), `algId in {0x01, 0x02, 0x03}` (never `0x81`), and `len(sendBlock.ProofWitness) > 0`.
     * **Resolve `expectedPubKeyA` (`DEEZ-B06` + pre-Spork-#10 fallback):**
       * Read `acct = ms.GetAccountStore(targetAddress)`; `hh = acct.Identifier()`.
       * If `hh.Height == 0`: `hasExposedPK = 0`, `expectedPubKeyA = [32]byte{0}`.
       * If `hh.Height >= 1`: `hasExposedPK = 1`. First read `acct.GetLegacyEd25519PK()` (`[0x0a]`); if absent (pre-Spork-#10 account!), read `blk1, _ := acct.ByHeight(1)` and extract its `32 B` `Ed25519` public key (`ErrVerifierInternal` if missing).
     * Verify `179 B` PoP (`opByte = 0x02`), compute `publicInputsDigest`, and verify `zkverify.VerifyWHIRStarkV1(&arena, R_PoKoS_VKey, publicInputsDigest, sendBlock.ProofWitness)`.
     * Stage `(pendingAlgId, pendingPublicKey, pendingEffectiveHeight = H_confirm + 1)` and set `RotationNonce = 1`.
  4. **`UpgradeHybridToPureMLDSA44(uint64 expectedRotationNonce, bytes newKeyPopSignature)`** (`0xe2043a81`):
     * Requires `rec.ActiveAlgId == 0x81`, `rec.PendingEffectiveHeight == 0`, `expectedRotationNonce == rec.RotationNonce`.
     * Extracts `mldsaPub = rec.ActivePublicKey[32:1344]`, verifies `179 B` PoP (`opByte = 0x04`) under `ML-DSA-44` alone (callable even AFTER `Spork #14` sunset!), increments `RotationNonce++`, and stages `(0x01, mldsaPub, H_confirm + 1)`.
* **Deterministic Promotion Crank (`MomentumVM.ApplyMomentum` Step 0):**
  * Before executing any `AccountBlock` in `Momentum` `m` (`H_inc = m.Height`), iterate `AuthRegistry` prefix `[0x02] || be_u64(0) .. [0x02] || be_u64(m.Height) || 0xff...` on `momStore`: for each due `targetAddr`, promote `active = pending`, zero `pending`, delete the `[0x02]` index key, and record the mutations in `momOverlay` (included in `Momentum.ChangesHash` and `smt-v1` `StateRoot`!).

#### 4.5.3 Era-Separated AccountBlock & Momentum Verification (`internal/vm/verifier/`)
* **`account_block.go`:**
  * Pass explicit `inclusionHeight uint64` (`H_inc`) into `accountBlockVerifier` (in `MomentumVM`: `m.Height`; in mempool/RPC: `frontierHeight + 1`).
  * **Step 1 (`version`):** If `SporkBitPQAccounts` inactive at `H_inc`: require `Version == 1`. If active and `!IsSunset(H_inc)`: allow `Version in {1, 2}`. If `IsSunset(H_inc)`: require **`Version == 2`** (`ErrABLegacyCryptoDisabled`).
  * **Step 3 (`blockType`):** For non-embedded senders, enforce `block.Address.IsAllowedUserSenderClass()` (`{0x00, 0x02}`, else `ErrABUnsupportedAddressClass`). Reject `0x02` senders before `SporkBitPQAccounts` activates.
  * **8-Tuple `PreverifiedBlock` (`account_block.go:45`):** Extend `PreverifiedBlock` with `PreverifyAuthTuple` (`GenesisHash`, `ChainID`, `BlockHash`, `ResolvedAlgID`, `ResolvedPubKeyHash`, `RotationNonce`, `SunsetActive`, `WitnessDigest`). Any mismatch forces full re-verification (`DEEZ-M01`).
  * **3-Path `signature()` & `producer()` (`account_block.go:1163-1200`):**
    1. **Path A (`AuthRegistry` `activeRecord` present at `H_inc`):** Require `Version == 2` and `len(block.PublicKey) == 0` (`ErrABPublicKeyMustBeCached`). Resolve `pubWire = [activeAlgId] || activePublicKey`. If `IsSunset(H_inc)` and `activeAlgId == 0x81`, permit **only** `ToAddress == AuthRegistryContract && sel == UpgradeHybridToPureMLDSA44` using the `ML-DSA-44` half! Verify `VerifyPQWireSignature(pubWire, block.Hash[:], block.Signature, DomainAccountBlockV2)`. Skip `PubKeyToAddress` check.
    2. **Path B (`AccountStore[0x09]` present):** Require `Version == 2`, `len(block.PublicKey) == 0`. Resolve `pubWire = AccountStore[0x09]`. Reject `pubWire[0] in {0x00, 0x81}` if `IsSunset(H_inc)`. Verify `VerifyPQWireSignature`.
    3. **Path C (First Reveal — no `AuthRegistry` record and no `[0x09]`):**
       * If `Version == 1`: pre-sunset only (`!IsSunset(H_inc)`), `Address[0] == 0x00`, existing `32 B` `Ed25519` + `PubKeyToAddress` check.
       * If `Version == 2`: require `len(block.PublicKey) > 0`; validate `pubWire`; reject `algID in {0x00, 0x81}` if `IsSunset(H_inc)`; if `Address[0] == 0x02`, assert `DerivePQAddress(algID, rawPub) == block.Address`; if `Address[0] == 0x00`, assert `algID in {0x00, 0x81}` and `PubKeyToAddress(edPub32) == block.Address`. Verify `VerifyPQWireSignature`.
       * During VM commit (`SporkBitPQAccounts` active): write `AccountStore[0x09] = pubWire` (and if `Address[0] == 0x00` and `[0x0a]` empty, write `AccountStore[0x0a] = edPub32`).
* **`momentum.go` & `internal/consensus/engine/legacy_dpos.go`:**
  * `expectedVersion`: `v1` pre-DP, `v2` post-DP, **`v3`** when `SporkBitStateRoot` is active at `prevM.Height`.
  * `VerifyMomentumStaticWithPreverified`:
    * `Version <= 2`: unchanged `32 B` `Ed25519` over `m.Hash[:]`.
    * `Version == 3`: if `len(m.PublicKey) == 32` (unrotated pre-sunset Pillar), verify classical `Ed25519` over `m.Hash[:]`; else parse `[algID] || rawPub` and verify `VerifyPQWireSignature(m.PublicKey, m.Hash[:], m.Signature, DomainMomentumV3)`.
  * `VerifyMomentumProducer` (`legacy_dpos.go:274`):
    * Resolve the unique elected producer `expectedProducer` for `(ed, tick, m.TimestampUnix)` via `election.ExpectedSlotProducer`.
    * On `Version <= 2`: keep exact existing `len == 32` + `PubKeyToAddress(m.PublicKey) == expectedProducer`.
    * On `Version == 3`:
      * Check `AuthRegistry` on `parent` for `expectedProducer` (post-promotion state for `m.Height`):
        * If active PQ record exists: require `bytes.Equal(m.PublicKey, activePubWire)` (rejecting `0x81` after `H_sunset`).
        * Else if `expectedProducer[0] == 0x02`: require `DerivePQAddress(m.PublicKey) == expectedProducer`.
        * Else (`0x00` unrotated): require `!IsSunset(m.Height)` AND `len(m.PublicKey) == 32 && types.PubKeyToAddress(m.PublicKey) == expectedProducer`.
  * Enforce `Momentum v3` Lane-2 proof witness budget: `sum(len(blk.ProofWitness)) <= 524_288` (`512 KiB / 10 s`, `ErrMProofWitnessTooBig`) and recompute/verify `m.StateRoot == computedSmtRoot` (`ErrMStateRootMismatch`).

---

### `PR-PQ-06` — Layers 6–8: `>= 85%` Spork Readiness Gate, Pillar Worker & Phase 1E Sunset

#### 4.6.1 Stake-Signaled Hard-Fork Readiness (`internal/vm/contracts/pillar/` & `spork/`)
* Add `Pillar.SetMaxProtocolVersion(uint16 version)` (`0xc807dc32`, stored at `PrefixPillarProtoVersion = 0x07 || SHA3_256(name)` inside `PillarContract`, callable by Pillar `ownerAddress` or `producingAddress`) + `Pillar.RegisterPQConsensusKeys(...)` (`0x0cf340ef`, staging hook for Phase 1B).
* Track per-epoch active-stake readiness at epoch rollover (`EpochStats` weight of active Pillars with `MaxProtocolVersion >= v`).
* In `Spork.ActivateSpork` (`internal/vm/contracts/spork/spork.go:292`):
  * For hard-fork sporks (`StateRootSpork`, `PQAccountsSpork`, `LegacyCryptoSunsetSpork`):
    1. Require **`>= 85%` (`8,500 bps`) of active Pillar stake weight** signaled `MaxProtocolVersion >= RequiredVersion(id)` across the **entire preceding `2` epochs** (`ErrSporkReadinessNotMet`).
    2. Set `info.EnforcementHeight = frontier.Height + cfg.HardForkEnforcementDelay` (`8,640` Momentums = `24h`, instead of `6`!).
    3. Additionally for `LegacyCryptoSunsetSpork (#14)`: require `SporkAddress`, `BridgeAdministrator`, and `>= 85%` of active Pillar stake weight (both `ownerAddress` and `producingAddress`) to hold active PQ (`{0x01, 0x02, 0x03}`) records in `AuthRegistry`!

#### 4.6.2 Complete Phase 1E Embedded-Contract Sunset (`H_inc >= H_sunset`, `DEEZ-B12`)
When `SporkBitLegacyCryptoSunset` is active at `H_inc`:
1. **`BridgeContract` (`internal/vm/contracts/bridge/`):** Reject `Redeem`, `WrapToken`, `UpdateWrapRequest`, `UnwrapToken`, and `ChangeTssECDSAPubKey` with `ErrABLegacyCryptoDisabled`. Keep admin governance/emergency halt readable.
2. **`SwapContract` (`internal/vm/contracts/swap/swap.go`):** Reject `RetrieveAssets` with `ErrABLegacyCryptoDisabled`.
3. **`PillarContract` (`internal/vm/contracts/pillar/pillar.go`):** Reject `RegisterLegacy` with `ErrABLegacyCryptoDisabled`.
4. **`PtlcContract` (`internal/vm/contracts/ptlc/ptlc.go`):**
   * Reject `Create`, `CreateWithReclaimLock`, `Unlock`, `ProxyUnlock`, and `ReclaimWithSignature` for `pointType in {0, 1, 2}` with `ErrABLegacyCryptoDisabled`.
   * **Zero-Stranded-Funds Guarantee:** Explicitly keep **`Reclaim(id)`** enabled after `ptlcInfo.ExpirationTime` back to `ptlcInfo.TimeLocked` for `pointType in {0, 1, 2}` **even if a legacy `ptlcReclaimLock` (`pointType in {0, 1}`) was attached**!
5. **`SunsetAnchorCheckpoint` (`DEEZ-B11`):** In `internal/protocol/downloader.go` and `reorg.go`, when `params.Config().SunsetAnchorCheckpoint.Height > 0`, reject any peer chain whose height `>= SunsetAnchorCheckpoint.Height` fails to match `(Height, MomentumHash, StateRoot)` byte-for-byte, and never allow reorgs below `SunsetAnchorCheckpoint.Height`.

#### 4.6.3 Pillar Worker & Selector (`internal/pillar/worker.go`, `selector.go`, `updater.go`)
* Update `PillarWorker` (`worker.go:197`) to accept a PQ-capable `wallet.Signer` (`Ed25519` pre-sunset, or `ML-DSA-44` / `FN-DSA-512` / `SLH-DSA-128s` post-`Spork #10`) so rotated `0x00` and native `0x02` Pillars sign `Momentum v3` with `DomainMomentumV3`.
* Update `ContentSelector` (`selector.go`):
  * Add `MaxProofWitnessBytes` (`524,288 B` on `v3`) budget to `Budgets`.
  * Reserve **`1` proof slot per Momentum** for `AuthRegistry.RescueWithPoKoS` whenever a valid `PoKoS` block is waiting in `UserQueues` (anti-starvation `H02, ZP-Q17`).
  * Ensure `SelectAndBuildMomentum` computes and sets `StateRoot` on `Momentum v3`.
* Update `AutoReceiver` (`updater.go:132`) to call `types.EmbeddedContractsForSporkMask(sporkMask)` so `AuthRegistryContract` receives are auto-generated cleanly once `Spork #10` activates.

---

### `PR-PQ-07` — Layers 2, 8 & 9: PQ `libp2p`, PQ Wallet, RPC & `znnd` Startup KAT

1. **PQ P2P Transport (`internal/p2p/libp2p/server.go`):**
   * Register custom libp2p security transport **`/znn/tls-pq/1.0.0`** using Go 1.27+ `crypto/tls` with `MinVersion: tls.VersionTLS13`, `CurvePreferences: []tls.CurveID{tls.X25519MLKEM768}`, and mutual `ML-DSA-44` host-key proof over `tlsConn.ExportKeyingMaterial(DomainTLSExporterV1, nil, 32)` (closing both HNDL and active peer MITM `DEEZ-M08`).
   * Order security transports `[/znn/tls-pq/1.0.0, noise.ID]` pre-sunset; disable `noise.ID` completely once `Spork #14` activates (`0` downgrade path).
   * Consensus safety MUST NEVER trust `peer.ID`.
2. **Wallet & KeyStore (`internal/wallet/`):**
   * Add `PQKeyPair` (`AlgID uint8`, `PublicKeyWire []byte`, `Seed32 [32]byte`, `Address types.Address`) with `Zeroize()`, `SignAccountBlockV2(blk)`, `SignMomentumV3(m)`, and `SignAuthPopV3(preimage179)`.
   * Add `KeyStore.DerivePQKeyPair(algID uint8, index uint32)` (`m/44'/73404'/1'/<algID>'/<index>'`) AND `NewIndependentPQKeyPair(algID uint8)` (fresh `256-bit` CSPRNG seed option `DEEZ-M05`).
3. **JSON-RPC (`internal/rpc/`):**
   * Add `embedded.auth.getAuthRecord(address)` and `embedded.auth.getPendingRotation(address)`.
   * Add `ledger.getStateProof(keyHex, height)` returning `(stateRoot, valueHex, smtProof)`.
   * Expose `proofWitness`, `equiXSolution` on `AccountBlock` JSON and `stateRoot` on `Momentum` JSON.
4. **Node Startup KAT (`cmd/znnd/main.go`):**
   * Call `crypto.AssertMLDSAReady()` as the very first check in `run()` before reading DB or opening network sockets.

---

### `PR-PQ-08` — Mandatory Verification Matrix & Qualification Gates

Every PR MUST pass `CGO_ENABLED=0 go test -race ./...` plus the specific qualification gates below before merge:

| Gate | Exact Test Suite to Implement in `go-zenon-v1` | Pass Criterion |
|:---:|---|---|
| **`G1`** | `internal/crypto/pq_kat_test.go`, `internal/types/pq_address_test.go`, `internal/nom/pq_codec_test.go` | Exact match on `go1.27` `ML-DSA-44` KAT (`621b16f8...`, `z1qgyf208a5mven54xccm2fg93e7cu0l022alugr`), `0x02` `z1q{2,f,g,t}` Bech32 prefixes, `179 B` PoP, `smt-v1-test-vectors.json`, and 100% Phase 0 replay parity. |
| **`G7` / `ZP-Q16`** | `internal/vm/contracts/auth/auth_test.go`, `internal/vm/verifier/pq_verifier_test.go` | Competing two-`RotateKey` `Send -> Receive` race (`ErrAuthStaleGeneration`), `PrecommitKey` anti-bricking, cross-genesis replay rejection, 3-path `producer()`, 8-tuple `PreverifyAuthTuple` ABA cache test, rotated `0x00` Pillar `Momentum v3` seal test, and deep reorg rollback across `H_confirm + 1`. |
| **`ZP-Q17`** | `internal/pow/pq_plasma_test.go`, `internal/pillar/pq_selector_test.go` | Bit-exact Phase 0 `0x1f` `SporkMask` parity, per-suite `WitnessPlasma` monotonicity (`W_2 > W_1 >= 96`), and `1` reserved `PoKoS` slot under saturated proof queue. |
| **`G9` / `ZP-Q19`** | `internal/crypto/pq_fuzz_test.go`, `internal/pow/equix_test.go`, `internal/p2p/libp2p/pq_tls_test.go` | Zero panics under `go test -fuzz` on malformed `ML-DSA-44` / `FN-DSA-512` (verified `0` FPU instructions!) / `SLH-DSA-128s` / `Equi-X` / `/znn/tls-pq/1.0.0` downgrade attempts. |
| **`ZP-Q20`** | `internal/crypto/zkverify/whir_sha3_v1_test.go` | `testing.AllocsPerRun == 0` inside `256 KiB` arena, `<= 2.5 ms` verify target on Raspberry Pi 5 (`arm64`), rejects `> 131,072 B` / `> 320` queries / `> 45,000` Keccak perms in `< 50 µs`. |
| **`ZP-Q23`–`Q26`** | `internal/vm/verifier/sunset_test.go`, `internal/protocol/sunset_anchor_test.go` | Rejects `0x00`/`0x81`/`v1` referencing `H_ack < H_sunset` at `H_inc >= H_sunset` while replaying `H_inc < H_sunset` cleanly; `>= 85%` 2-epoch readiness gate; `32 B` `pubKey_A` binding for both post-Spork-#10 and pre-Spork-#10 `H>=1` `PoKoS`; forged genesis chain rejected by `SunsetAnchorCheckpoint`; `Bridge`/`Swap`/`Pillar.RegisterLegacy`/`PTLC {0..2}` halted while post-expiry `Ptlc.Reclaim` returns 100% of funds. |

---

## 5. Open Review Checklist (Sign Off Before Running LLM Implementation)

Before handing this spec to an autonomous coding agent, reviewers should explicitly confirm these **5 architectural decisions**:

1. **Contract Address & Spork ID Pinning:** Confirm `AuthRegistryContract = z1qxemdeddedxauthxxxxxxxxxxxxxxxxx2a36sk`, `SettlementContract = z1qxemdeddedxsettlementxxxxxxxxxxxh5rx6j`, and Spork IDs `0x09` (`StateRootSpork`), `0x0a` (`PQAccountsSpork`), `0x0e` (`LegacyCryptoSunsetSpork`) align with `zenon-rs` and `syrius`.
2. **Provisional `FN-DSA-512` (`0x02`) Pure-Go Library Choice:** Decide whether `PR-PQ-01` writes a clean-room pure-Go integer-NTT `fn-dsa v0.3` package in `internal/crypto/fndsa512_v03_ntt.go` (recommended for zero external dependency risk and `0`-FPU auditability) or pins an audited pure-Go module.
3. **Shipping `PoKoS` Circuit Qualification (`ZP-Q20`):** Confirm whether `Spork #10` ships `AuthRegistry` with `RescueWithPoKoS` enabled immediately once `WHIR-SHA3-v1` `R_PoKoS` passes `ZP-Q20`, OR gates `RescueWithPoKoS` behind an explicit `R_PoKoS_VKey != ZeroHash` constant so `RotateKey` + `PrecommitKey` + `0x02` accounts can deploy to devnet while `R_PoKoS` benchmarks finalize.
4. **Pillar `MaxProtocolVersion` Storage Path:** Confirm storing Pillar readiness via `Pillar.SetMaxProtocolVersion(uint16)` (keeping `Momentum.Data` strictly empty `ErrMDataMustBeZero` on `v1..v3`) vs. encoding a version header inside `Momentum.Data`. *(This spec defaults to `Pillar.SetMaxProtocolVersion` to preserve `ErrMDataMustBeZero` invariants cleanly!)*
5. **`smt-v1` Backfill at `Spork #9` Activation Height:** Decide whether `StateRoot` builds incrementally from Genesis (`Height = 1`, cleanest for fresh sync) plus a deterministic one-time snapshot migration from live `Pebble` state for already-synced nodes upgrading to `v1.1` before `Spork #9` enforcement height.

---

## 6. Copy-Paste LLM Coding Agent Execution Prompt

Use this prompt directly with your coding agent inside `/Users/user/Github/go-zenon-v1`:

```text
You are upgrading 0x3639/go-zenon-v1 (baseline commit 1c6e3d8) to implement the Post-Quantum
validator upgrade defined in ZNN-IMP-PQ-V1:
  https://0x3639.com/zenon-phase-1/raw/post-quantum/go-zenon-v1-pq-implementation-spec.md

Execution rules:
1. Work strictly in PR order: PR-PQ-01 -> PR-PQ-02 -> ... -> PR-PQ-08. Complete, test, and
   verify each PR slice before starting the next.
2. Hard invariants:
   - CGO_ENABLED=0 pure Go on Go 1.27+. No CGo, no floating-point math in consensus/verify.
   - Respect the strictly acyclic L0-L9 package layering; never introduce import cycles.
   - 100% Alphanet Phase 0 historical replay parity: zero changes to hashes, RLP, Protobuf,
     ChangesHash, or the 74 existing vmerr verdicts prior to Spork #9/#10 activation.
   - Address every codebase landmine in Section 3 (momentum.go:384 wrapIfBodyTampered,
     legacy_dpos.go:281 rotated 0x00 Pillar seals, H_inc vs H_ack sunset enforcement,
     pre-Spork-#10 ByHeight(1) expectedPubKeyA fallback, uint64 ContractRegistry cache,
     ImplementedSporks[0..7] index stability, and PillarWorker PQ signer support).
3. After each PR slice, run:
   CGO_ENABLED=0 go test -race ./...
   and report exact files changed, tests added, and gate verification results before advancing.
```
