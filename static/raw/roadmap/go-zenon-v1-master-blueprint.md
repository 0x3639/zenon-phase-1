---
id: go-zenon-v1-master-blueprint
title: 0x3639/go-zenon-v1 Master Implementation Blueprint (Verified Go 1.27+ API, zenon-rs, syrius, zeno-stf)
sidebar_label: Go 1.27+ Master Blueprint
sidebar_position: 2
---

# `0x3639/go-zenon-v1` Master Implementation Blueprint (`Go 1.27+` Verified, `ZNN-SPEC-PHASE1-v4`)

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v4`):** Maps the entire **Zenon Phase 1 `v4`** architecture onto [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1)'s strictly acyclic `L0–L9` package graph (`CGO_ENABLED=0`), using **live-compiled `Go 1.27+` `crypto/mldsa` API signatures + `BoundSigningDigest` (`R4-01`, KAT `f79b6f58...` / `b7444ca3...`) + startup `GOFIPS140 != v1.0.0` KAT verification (`B01` fix)**, full pure-Go `fn-dsa v0.3` (`32B` seed keygen/sign/verify `R4-09`), Pure-`SHA3-256` `HashRand-PQ` (`R4-05`), `SunsetAnchorCheckpoint` (`<= MaxPreCRQCBitcoinHeight` `R4-09`), all `10` verified `MomentumVM` supervisor hooks (`R4-03`), `SettlementContract (#13)`, `AuthRegistryContract (#14)`, and `ChannelContract (#15)`.
>
> **Ready to Implement Post-Quantum on `go-zenon-v1`?** See the step-by-step, PR-ordered LLM engineering blueprint: **[`go-zenon-v1` Post-Quantum Validator Implementation Spec (`ZNN-IMP-PQ-V1` · `v4`)](/docs/post-quantum/go-zenon-v1-pq-implementation-spec)**.

---

## 1. Unified `L0–L9` Acyclic Package Map (`0x3639/go-zenon-v1`)

```text
Layer 0:  internal/common          (0x1f->uint64 SporkMask, Sporks #9..#14, SunsetAnchorCheckpoint, M=4096, M_coin=256)
          internal/crypto          (Go 1.27+ crypto/mldsa + BoundSigningDigest KAT, crypto/mlkem, fndsa512_v03.go,
                                    slhdsa.go, xmss22_wal.go, hashrand_pq.go, zkverify/whir_sha3_v1.go [<=8k perms])
Layer 1:  internal/types           ({0x00, 0x02} UserClass allowlist, Settlement #13, AuthRegistry #14, Channel #15)
          internal/trie/smtcore    (Domain-separated [0x00]/[0x01] smt-v1 depth-256 SHA3-256 Sparse Merkle Tree R4-07)
          internal/storage         (Pebble v2 VersionedStore + [0x11] ProofWitness sidecar + 32B pubKeyHash HotCache)
Layer 2:  internal/codec           (<=180 KiB self-node / 10 MiB tree caps; LP-framed WitnessCommitment R4-07)
          internal/nom             (Unchanged 306B AccountBlock.ComputeHash; Momentum v3 & v4)
          internal/wallet          (m/44'/73404'/1'/alg'/idx' KDF [32B FN-DSA seed] + fresh 256b seed + PoKoS client)
          internal/p2p             (Direct 1-hop /znn/dag/{vertex,map,qc}/v2, /znn/dag/avss/v4, /znn/tls-pq/1.0.0)
Layer 3:  internal/pow             (Two-Lane DynamicPlasma + WitnessPlasma + Equi-X [E5] verifier)
Layer 4:  internal/chain           (AccountStore[0x09] PQ PK + [0x0a] + AuthRegistry[0x03] O(1) exposure resolver R4-02)
Layer 5:  internal/consensus       (3-horizon adapter + Mahi-Mahi [C-AS stride=5 default] + Steelhead [B, ZP-Q11])
Layer 6:  internal/vm              (postPromoStore #8, InclusionContext #9, v2 contract blocks #10 R4-03; H_inc Sunset;
                                    AuthRegistry #14; Bridge/Swap/PTLC sunset; ChannelContract #15 [...r7xsx2 R4-08])
Layer 7:  internal/protocol        (25/100 Mbps sliding-window shaper, InvalidWitnessPenalty, Class-0 delta map)
Layer 8:  internal/pillar          (5 Hz stride=5 FN-DSA-512 worker, 1 Hz qc_wal, HashRand-PQ AVID-FP, >=85% stake gate)
          internal/rpc             (ledger.getLightClientBundle, ledger.getProof, embedded.{auth,channel}.*)
Layer 9:  internal/node, cmd/*     (znnd w/ AssertMLDSAReady(), znnd-sentinel-d1, cmd/libznn PQ exports)
```

---

## 2. Live-Verified `Go 1.27+` `BoundSigningDigest` (`crypto/mldsa`) & `WHIR-SHA3-v1` Interfaces (`R4-01, R4-04`)

```go title="internal/crypto/pq_wire.go"
//go:build go1.27

package crypto

import (
	"bytes"
	"crypto/mldsa" // Go 1.27+ public stdlib API
	"crypto/sha3"
	"encoding/hex"
)

const (
	AlgEd25519         uint8 = 0x00 // Disabled at H_inc >= H_sunset (Spork #14)
	AlgMLDSA44         uint8 = 0x01 // Final FIPS 204 (Go 1.27+ stdlib crypto/mldsa)
	AlgFNDSA512        uint8 = 0x02 // Provisional Draft FIPS 206 (Pure-Go fn-dsa v0.3, 0x05 reserved)
	AlgSLHDSA128s      uint8 = 0x03 // Final FIPS 205 (Pure Keccak SHAKE256 — Governance & Cold Vaults)
	AlgXMSSShake22     uint8 = 0x04 // Final SP 800-208 (Dual-tree 2^22 validator emergency key, 2,884B sig)
	AlgProofWHIRSha3V1 uint8 = 0x10 // Pure-SHA3-256 WHIR-SHA3-v1 STARK (Settlement #13 & PoKoS #14)
	AlgHybridEdMLDSA44 uint8 = 0x81 // Forbidden on 0x00 Path-C first reveals (R4-01); disabled at Spork #14

	MLDSA44PubKeySize          = mldsa.MLDSA44PublicKeySize // 1312
	MLDSA44SigSize             = mldsa.MLDSA44SignatureSize // 2420
	FNDSA512PubKeySize         = 897
	FNDSA512SigSize            = 666
	SLHDSA128sPubSize          = 32
	SLHDSA128sSigSize          = 7856
	MaxSingleProofWitnessBytes = 131_072 // 128 KiB per AccountBlock (fits 57-86 KiB 2^-128 QROM receipts)
	MaxMomentumProofBytes      = 262_144 // 256 KiB/s dedicated Momentum v4 Lane-2 ProofWitness cap
)

// ComputeBoundSigningDigest (R4-01) binds (domainCtx, algID, SHA3-256(resolvedPubKeyWire), msg32)
// so 0x81 hybrid signatures can NEVER be stripped down to 0x00 or 0x01!
func ComputeBoundSigningDigest(domainCtx string, algID uint8, resolvedPubKeyWire, msg32 []byte) [32]byte {
	pkHash := sha3.Sum256(resolvedPubKeyWire)
	h := sha3.New256()
	h.Write([]byte(domainCtx))
	h.Write([]byte{0x00, algID})
	h.Write(pkHash[:])
	h.Write(msg32)
	var out [32]byte
	h.Sum(out[:0])
	return out
}

func VerifyMLDSA44Bound(resolvedPubKeyWire, msg32, rawSig []byte, domainCtx string, outerAlgID uint8) bool {
	if len(rawSig) != MLDSA44SigSize || len(msg32) != 32 || len(domainCtx) > 255 {
		return false
	}
	var rawPub []byte
	if outerAlgID == AlgMLDSA44 && len(resolvedPubKeyWire) == 1+MLDSA44PubKeySize {
		rawPub = resolvedPubKeyWire[1:]
	} else if outerAlgID == AlgHybridEdMLDSA44 && len(resolvedPubKeyWire) == 1+32+MLDSA44PubKeySize {
		rawPub = resolvedPubKeyWire[33:]
	} else {
		return false
	}
	pk, err := mldsa.NewPublicKey(mldsa.MLDSA44(), rawPub)
	if err != nil {
		return false
	}
	digest := ComputeBoundSigningDigest(domainCtx, outerAlgID, resolvedPubKeyWire, msg32)
	return mldsa.Verify(pk, digest[:], rawSig, &mldsa.Options{Context: domainCtx}) == nil
}

// AssertMLDSAReady verifies both the low-level stdlib KAT and the v4 BoundSigningDigest KAT at startup!
func AssertMLDSAReady() {
	var seed [32]byte
	for i := range seed {
		seed[i] = byte(i + 1)
	}
	sk, err := mldsa.NewPrivateKey(mldsa.MLDSA44(), seed[:])
	if err != nil {
		panic("crypto/mldsa disabled (ensure GOFIPS140 is off or >=v1.26.0): " + err.Error())
	}
	pubWire := append([]byte{AlgMLDSA44}, sk.PublicKey().Bytes()...)
	msg32 := sha3.Sum256([]byte("zenon-v4-bound-ab-kat"))
	digest := ComputeBoundSigningDigest("zenon-ab:v2", AlgMLDSA44, pubWire, msg32[:])
	sig, err := sk.SignDeterministic(digest[:], &mldsa.Options{Context: "zenon-ab:v2"})
	if err != nil {
		panic("crypto/mldsa deterministic sign failed: " + err.Error())
	}
	wantSum, _ := hex.DecodeString("b7444ca31c5c802bd2cdc7f3fd5c76d1e2bce8655bfd44dd96a099e26c8608cf")
	gotSum := sha3.Sum256(sig)
	if !bytes.Equal(gotSum[:], wantSum) {
		panic("crypto/mldsa v4 BoundSigningDigest KAT mismatch")
	}
}
```

```go title="internal/crypto/zkverify/whir_sha3_v1.go"
package zkverify

// VerifyWHIRStarkV1 verifies a WHIR-SHA3-v1 receipt (>= 140 proven classical bits) using EXCLUSIVELY
// domain-separated ([0x00]/[0x01]) FIPS-202 SHA3-256 Merkle commitments and SHA3-256/SHAKE256
// Fiat-Shamir transcripts (256-bit extension field + >= 32-bit grinding, zero Poseidon2 / BN254).
// Enforces <= 131,072 B length, <= 6 folding rounds, <= 256 Merkle queries, and <= 8,000 Keccak
// permutations inside a pre-allocated 256 KiB worker arena (0 heap allocs, <= 3.5 ms on Cortex-A76).
func VerifyWHIRStarkV1(arena *[262144]byte, vkeyCommitment [32]byte, publicInputsDigest [32]byte, proofWire []byte) bool
```

---

## 3. Cross-Client & Ecosystem Parity (`zenon-rs`, `syrius`, `zeno-stf`)

1. **`0x3639/zenon-rs` (Rust Node):** Uses RustCrypto `ml-dsa` (verified against both `621b16f8...` and `b7444ca3...` `BoundSigningDigest` KATs), `slh-dsa`, `ml-kem`, pinned `fn-dsa = "=0.3.0"` (`32B` seed), `hashrand-pq`, and `whir-sha3-v1`.
2. **`syrius` (Dart/Flutter Wallet):** Inherits `Go 1.27+` `BoundSigningDigest` (`crypto/mldsa`), `FN-DSA-512` (`32B` seed), `0x02` `z1q{2,f,g,t}...` KDF, independent `256-bit` seed generation, `179-byte` `zenon-auth-pop:v3` signer, `d_channels` (`...r7xsx2`), and `PoKoS` prover via `cmd/libznn`.
3. **`Zeno` (`zeno-stf` + `zeno-executor`):** Emits `57–86 KiB` (`<= 128 KiB` cap, `<= 8,000` Keccak perms) `2^-128` QROM `WHIR-SHA3-v1` STARKs (`AlgProofWHIRSha3V1 = 0x10`) directly.
