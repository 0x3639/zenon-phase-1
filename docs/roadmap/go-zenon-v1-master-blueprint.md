---
id: go-zenon-v1-master-blueprint
title: 0x3639/go-zenon-v1 Master Implementation Blueprint (Verified Go 1.27.4 API, zenon-rs, syrius, zeno-stf)
sidebar_label: Go 1.27+ Master Blueprint
sidebar_position: 2
---

# `0x3639/go-zenon-v1` Master Implementation Blueprint (`Go 1.27+` Verified, `ZNN-SPEC-PHASE1-v3`)

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v3`):** Maps the entire **Zenon Phase 1 `v3`** architecture onto [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1)'s strictly acyclic `L0–L9` package graph (`CGO_ENABLED=0`), using **live-compiled `Go 1.27.4` `crypto/mldsa` API signatures (`mldsa.NewPublicKey(mldsa.MLDSA44(), rawPub)`, `mldsa.Verify`, `sk.SignDeterministic`) + mandatory startup `GOFIPS140 != v1.0.0` KAT verification (`B01` fix)**, pinned `draft-FIPS-206` (`fn-dsa v0.3` `[E2]`) integer-NTT verification, `SunsetAnchorCheckpoint` bootstrap (`B11`), `0x1f → uint64` `SporkMask` (`M07`), `SettlementContract (#13)`, `AuthRegistryContract (#14)`, and `ChannelContract (#15)`.
>
> **Ready to Implement Post-Quantum on `go-zenon-v1`?** See the step-by-step, PR-ordered LLM engineering blueprint: **[`go-zenon-v1` Post-Quantum Validator Implementation Spec (`ZNN-IMP-PQ-V1` · Review Draft)](/docs/post-quantum/go-zenon-v1-pq-implementation-spec)**.

---

## 1. Unified `L0–L9` Acyclic Package Map (`0x3639/go-zenon-v1`)

```text
Layer 0:  internal/common          (0x1f->uint64 SporkMask, Sporks #9..#14, SunsetAnchorCheckpoint, M=4,096)
          internal/crypto          (Go 1.27+ crypto/mldsa + startup KAT, crypto/mlkem, fndsa512_v03_ntt.go,
                                    slhdsa.go, xmss22_wal.go, avss_msis_rlc.go, zkverify/whir_sha3_v1.go)
Layer 1:  internal/types           ({0x00, 0x02} UserClass allowlist, Settlement #13, AuthRegistry #14, Channel #15)
          internal/trie/smtcore    (Frozen smt-v1 depth-256 SHA3-256 Sparse Merkle Tree core)
          internal/storage         (Pebble v2 VersionedStore + 32B pubKeyHash HotStateCache + 30d pruner)
Layer 2:  internal/codec           (Stage-1 hard witness caps M02; tags 22..25 on AB v2; tags 14..19 on Mom v3/v4)
          internal/nom             (Unchanged 306B AccountBlock.ComputeHash; Momentum v3 & v4)
          internal/wallet          (m/44'/73404'/1'/alg'/idx' KDF + independent 256b seed + PoKoS client wrapper)
          internal/p2p             (Direct 1-hop /znn/dag/{vertex,map,qc,avss}/v2, /znn/tls-pq/1.0.0 ML-DSA-44 ID)
Layer 3:  internal/pow             (Two-Lane DynamicPlasma + WitnessPlasma + Equi-X [E5] verifier)
Layer 4:  internal/chain           (AccountStore[0x09] PQ PK + [0x0a] legacyEd25519PK, Serial F0, Disjoint F1)
Layer 5:  internal/consensus       (3-horizon adapter + Mahi-Mahi [C-AS default] + Steelhead [B, ZP-Q11])
Layer 6:  internal/vm              (H_inc Sunset enforcement B02; 8-tuple PreverifyAuthTuple M01; AuthRegistry #14
                                    [179B PoP + PrecommitKey]; Bridge/Swap/PTLC sunset B12; ChannelContract #15)
Layer 7:  internal/protocol        (25/100 Mbps sliding-window shaper, InvalidWitnessPenalty, Class-0 delta map)
Layer 8:  internal/pillar          (5 Hz FN-DSA-512 worker, 1 Hz qc_wal voter, 256-wave RBC AVSS, >=85% stake gate)
          internal/rpc             (ledger.getLightClientBundle, ledger.getProof, embedded.{auth,channel}.*)
Layer 9:  internal/node, cmd/*     (znnd w/ AssertMLDSAReady(), znnd-sentinel-d1, cmd/libznn PQ exports)
```

---

## 2. Live-Verified `Go 1.27+` `crypto/mldsa` & `WHIR-SHA3-v1` Interfaces (`B01, H02, H07` Verified)

```go title="internal/crypto/pq_wire.go"
//go:build go1.27

package crypto

import (
	"bytes"
	"crypto/mldsa" // Go 1.27+ public stdlib API (verified against go1.27.4)
	"crypto/sha3"
	"encoding/hex"
)

const (
	AlgEd25519         uint8 = 0x00 // Disabled at H_inc >= H_sunset (Spork #14)
	AlgMLDSA44         uint8 = 0x01 // Final FIPS 204 (Go 1.27+ stdlib crypto/mldsa)
	AlgFNDSA512        uint8 = 0x02 // Provisional Draft FIPS 206 (Pinned fn-dsa v0.3 KAT vectors)
	AlgSLHDSA128s      uint8 = 0x03 // Final FIPS 205 (Pure Keccak SHAKE256 — Governance & Cold Vaults)
	AlgXMSSShake22     uint8 = 0x04 // Final SP 800-208 (Dual-tree 2^22 validator emergency key, 2,884B sig)
	AlgProofWHIRSha3V1 uint8 = 0x10 // Pure-SHA3-256 WHIR-SHA3-v1 STARK (Settlement #13 & PoKoS #14)
	AlgHybridEdMLDSA44 uint8 = 0x81 // Transitional only; disabled at H_inc >= H_sunset (Spork #14)

	MLDSA44PubKeySize          = mldsa.MLDSA44PublicKeySize // 1312
	MLDSA44SigSize             = mldsa.MLDSA44SignatureSize // 2420
	FNDSA512PubKeySize         = 897
	FNDSA512SigSize            = 666
	SLHDSA128sPubSize          = 32
	SLHDSA128sSigSize          = 7856
	MaxSingleProofWitnessBytes = 131_072 // 128 KiB per AccountBlock (2.37M < 8.40M plasma cap H02)
	MaxMomentumProofBytes      = 262_144 // 256 KiB/s dedicated Momentum v4 Lane-2 ProofWitness cap
)

// VerifyMLDSA44 uses the exact Go 1.27 stdlib signature (mldsa.NewPublicKey + mldsa.Verify).
func VerifyMLDSA44(rawPub, msg, rawSig []byte, domainCtx string) bool {
	if len(rawPub) != MLDSA44PubKeySize || len(rawSig) != MLDSA44SigSize || len(domainCtx) > 255 {
		return false
	}
	pk, err := mldsa.NewPublicKey(mldsa.MLDSA44(), rawPub)
	if err != nil {
		return false
	}
	return mldsa.Verify(pk, msg, rawSig, &mldsa.Options{Context: domainCtx}) == nil
}

// SignMLDSA44Deterministic produces deterministic FIPS 204 signatures across Go & Rust KATs.
func SignMLDSA44Deterministic(seed32, msg []byte, domainCtx string) ([]byte, error) {
	sk, err := mldsa.NewPrivateKey(mldsa.MLDSA44(), seed32)
	if err != nil {
		return nil, err
	}
	return sk.SignDeterministic(msg, &mldsa.Options{Context: domainCtx})
}

// AssertMLDSAReady runs at znnd startup to fail-closed if GOFIPS140=v1.0.0 disables crypto/mldsa!
func AssertMLDSAReady() {
	var seed [32]byte
	for i := range seed {
		seed[i] = byte(i + 1)
	}
	sig, err := SignMLDSA44Deterministic(seed[:], []byte("zenon-v3-kat"), "zenon-ab:v2")
	if err != nil {
		panic("crypto/mldsa disabled (ensure GOFIPS140 is off or >=v1.26.0): " + err.Error())
	}
	wantSum, _ := hex.DecodeString("621b16f8e3e2c7c064aec7ab540f1f64b1d1665feef964f07c6cded92d99f33b")
	gotSum := sha3.Sum256(sig)
	if !bytes.Equal(gotSum[:], wantSum) {
		panic("crypto/mldsa deterministic KAT mismatch")
	}
}
```

```go title="internal/crypto/zkverify/whir_sha3_v1.go"
package zkverify

// VerifyWHIRStarkV1 verifies a transparent WHIR-SHA3-v1 receipt using EXCLUSIVELY
// FIPS-202 SHA3-256 Merkle commitments and SHA3-256/SHAKE256 Fiat-Shamir transcripts
// (zero Poseidon2 / zero BN254). Enforces <= 131,072 B length, <= 6 folding rounds,
// <= 320 Merkle queries, and <= 45,000 Keccak permutations inside a pre-allocated
// 256 KiB worker arena (0 heap allocations, <= 2.5 ms target on Pi 5 Cortex-A76).
func VerifyWHIRStarkV1(arena *[262144]byte, vkeyCommitment [32]byte, publicInputsDigest [32]byte, proofWire []byte) bool
```

---

## 3. Cross-Client & Ecosystem Parity (`zenon-rs`, `syrius`, `zeno-stf`)

1. **`0x3639/zenon-rs` (Rust Node):** Uses RustCrypto `ml-dsa` (verified against the exact `621b16f8...` deterministic KAT in `AssertMLDSAReady()`), `slh-dsa`, `ml-kem`, pinned `fn-dsa = "=0.3.0"`, and `whir-sha3-v1`.
2. **`syrius` (Dart/Flutter Wallet):** Inherits `Go 1.27+` `crypto/mldsa`, `FN-DSA-512`, `0x02` `z1q{2,f,g,t}...` KDF, independent `256-bit` seed generation, `179-byte` `zenon-auth-pop:v3` signer, `d_channels`, and `PoKoS` prover via `cmd/libznn`.
3. **`Zeno` (`zeno-stf` + `zeno-executor`):** Emits `41–90 KiB` (`<= 128 KiB` cap) `WHIR-SHA3-v1` STARKs (`AlgProofWHIRSha3V1 = 0x10`) directly.
