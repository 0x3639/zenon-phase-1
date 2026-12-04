---
id: go-zenon-v1-master-blueprint
title: 0x3639/go-zenon-v1 Master Implementation Blueprint (Go 1.27+, zenon-rs, syrius, zeno-stf)
sidebar_label: Go 1.27+ Master Blueprint
sidebar_position: 2
---

# `0x3639/go-zenon-v1` Master Implementation Blueprint (`Go 1.27+`, `ZNN-SPEC-PHASE1-v2`)

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v2`):** Maps the entire **Zenon Phase 1 `v2`** architecture onto [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1)'s strictly acyclic `L0–L9` package graph (`CGO_ENABLED=0`), targeting **`Go 1.27+` (`crypto/mldsa` `[E1]`, `crypto/mlkem`, `crypto/tls` `X25519MLKEM768` — `M12` fix)**, pinned `draft-FIPS-206` (`fn-dsa v0.3` `[E2]`) integer-NTT verification, pure-Keccak `SLH-DSA-SHAKE-128s`, a zero-alloc `256 KiB`-arena `WHIR-SHA3-v1` STARK verifier (`<= 128 KiB` single proof `H02, H07, M10`), pipelined `GF(2^256)` `RLC` `AVSS` (`B01–B03`), `SettlementContract (#13)`, `AuthRegistryContract (#14)`, and `ChannelContract (#15)` (`B09`).

---

## 1. Unified `L0–L9` Acyclic Package Map (`0x3639/go-zenon-v1`)

```text
Layer 0:  internal/common          (uint64 SporkMask, Sporks #9..#14, CommitteeManifest M=4,096)
          internal/crypto          (Go 1.27+ crypto/mldsa, crypto/mlkem, fndsa512_v03_ntt.go,
                                    slhdsa.go, xmss22_wal.go, avss_msis_rlc.go, zkverify/whir_sha3_v1.go)
Layer 1:  internal/types           (0x02 PQUserAddrByte, Settlement #13, AuthRegistry #14, Channel #15)
          internal/trie/smtcore    (Frozen smt-v1 depth-256 SHA3-256 Sparse Merkle Tree core)
          internal/storage         (Pebble v2 VersionedStore + 32B pubKeyHash HotStateCache + 30d pruner)
Layer 2:  internal/codec           (Protobuf tags 22..25 on AccountBlock v2; tags 14..19 on Momentum v3/v4)
          internal/nom             (Unchanged 306B AccountBlock.ComputeHash; Momentum v3 & v4)
          internal/wallet          (m/44'/73404'/1'/alg'/idx' KDF + PoKoS client prover wrapper)
          internal/p2p             (Direct 1-hop /znn/dag/{vertex,map,qc,avss}/v2, X25519MLKEM768)
Layer 3:  internal/pow             (Two-Lane DynamicPlasma + WitnessPlasma + Equi-X [E5] verifier)
Layer 4:  internal/chain           (AccountStore[0x09] PK store, Serial Oracle F0, Disjoint Stripes F1)
Layer 5:  internal/consensus       (3-horizon adapter + Mahi-Mahi [C-AS default] + Steelhead [B, ZP-Q11])
Layer 6:  internal/vm              (Disjoint F1==F0; AuthRegistry #14 [H_inc+1 + PoP]; Settlement #13;
                                    ChannelContract #15 [7-method state machine]; SigLock types 3..4)
Layer 7:  internal/protocol        (25/100 Mbps sliding-window shaper, 5-state byte credits, Class-0 delta map)
Layer 8:  internal/pillar          (5 Hz FN-DSA-512 DAG worker, 1 Hz qc_wal voter, 256-wave RBC AVSS)
          internal/rpc             (ledger.getLightClientBundle, ledger.getProof, embedded.{auth,channel}.*)
Layer 9:  internal/node, cmd/*     (znnd, znnd-sentinel-d1, znnd state-tree prebuild, cmd/libznn PQ exports)
```

---

## 2. Core `Go 1.27+` Post-Quantum & `WHIR-SHA3-v1` Interfaces (`M12, H02, H07` Fix)

```go title="internal/crypto/pq_wire.go"
//go:build go1.27

package crypto

import (
	"crypto/mldsa" // Go 1.27+ public stdlib API (golang/go#77626 [E1])
)

const (
	AlgEd25519         uint8 = 0x00 // Disabled in Spork #14 (LegacyCryptoSunsetSpork)
	AlgMLDSA44         uint8 = 0x01 // FIPS 204 (Go 1.27+ stdlib crypto/mldsa)
	AlgFNDSA512        uint8 = 0x02 // Draft FIPS 206 (Pinned fn-dsa v0.3 KAT vectors, mod 12289 NTT)
	AlgSLHDSA128s      uint8 = 0x03 // FIPS 205 (Pure Keccak SHAKE256 — Governance & Cold Vaults)
	AlgXMSSShake22     uint8 = 0x04 // SP 800-208 (Dual-tree 2^22 pure-Keccak validator emergency key)
	AlgProofWHIRSha3V1 uint8 = 0x10 // Pure-SHA3-256 WHIR-SHA3-v1 STARK (Settlement #13 & PoKoS #14)
	AlgHybridEdMLDSA44 uint8 = 0x81 // Transitional only; disabled alongside 0x00 in Spork #14 (M09)

	MLDSA44PubKeySize          = 1312
	MLDSA44SigSize             = 2420
	FNDSA512PubKeySize         = 897
	FNDSA512SigSize            = 666
	SLHDSA128sPubSize          = 32
	SLHDSA128sSigSize          = 7856
	MaxSingleProofWitnessBytes = 131_072 // 128 KiB per AccountBlock (2.37M < 8.40M plasma cap H02!)
	MaxMomentumProofBytes      = 262_144 // 256 KiB/s dedicated Momentum v4 Lane-2 ProofWitness cap
)

func VerifyMLDSA44(rawPub, msg, rawSig []byte, domainCtx string) bool {
	if len(rawPub) != MLDSA44PubKeySize || len(rawSig) != MLDSA44SigSize {
		return false
	}
	pk, err := mldsa.NewPublicKey44(rawPub)
	if err != nil {
		return false
	}
	return pk.Verify(msg, rawSig, domainCtx) == nil
}
```

```go title="internal/crypto/zkverify/whir_sha3_v1.go"
package zkverify

// VerifyWHIRStarkV1 verifies a transparent WHIR-SHA3-v1 receipt using EXCLUSIVELY
// FIPS-202 SHA3-256 Merkle commitments and SHA3-256/SHAKE256 Fiat-Shamir transcripts
// (zero Poseidon2 / zero BN254). Enforces <= 131,072 B length, <= 6 folding rounds,
// <= 320 Merkle queries, and <= 45,000 Keccak permutations inside a pre-allocated
// 256 KiB worker arena (0 heap allocations, <= 2.5 ms worst-case on Pi 5 Cortex-A76).
func VerifyWHIRStarkV1(arena *[262144]byte, vkeyCommitment [32]byte, publicInputsDigest [32]byte, proofWire []byte) bool
```

---

## 3. Engine-Neutral Consensus Seam (`internal/consensus/engine/seam.go`)

Connects `Mahi-Mahi` (`Profile C-AS` default) or `Steelhead` (`Profile B`, gated by `ZP-Q11`) through the 3-horizon adapter (`Ingest`, `DeriveNext`, `DrainPrefix`, `AckPersisted`, `Recover`) into `PublicMomentumProjector.ProjectOneSecondMomentum`, followed by `qc_wal`-locked `/znn/dag/qc/v2` partial vote broadcast (`H09`).

---

## 4. Cross-Client & Ecosystem Parity (`zenon-rs`, `syrius`, `zeno-stf`)

1. **`0x3639/zenon-rs` (Rust Node):** Uses RustCrypto `ml-dsa`, `slh-dsa`, `ml-kem`, pinned `fn-dsa = "=0.3.0"` (`[E2]`), and `whir-sha3-v1` verifier—tested in differential fuzzing against `go-zenon-v1` across Sporks `#9..#14`.
2. **`syrius` (Dart/Flutter Wallet):** Inherits `Go 1.27+` `crypto/mldsa`, `FN-DSA-512`, `0x02` address KDF, `zenon-auth-pop:v1` signer, `d_channels` state engine, and `PoKoS` prover via `cmd/libznn`.
3. **`Zeno` (`zeno-stf` + `zeno-executor`):** Emits `<= 128 KiB` `WHIR-SHA3-v1` STARKs (`AlgProofWHIRSha3V1 = 0x10`) directly (`0` `gnark` `BN254` wrapper).
