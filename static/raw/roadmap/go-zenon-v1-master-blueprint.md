---
id: go-zenon-v1-master-blueprint
title: 0x3639/go-zenon-v1 Master Implementation Blueprint (Go 1.26, zenon-rs, syrius, zeno-stf)
sidebar_label: Go 1.26 Master Blueprint
sidebar_position: 2
---

# `0x3639/go-zenon-v1` Master Implementation Blueprint (`Go 1.26`)

> **60-Second TL;DR:** Maps the entire **Zenon Phase 1** architecture onto [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1)'s strictly acyclic `L0–L9` package graph (`CGO_ENABLED=0`), leveraging **Go 1.26's standard library (`crypto/mldsa` and `crypto/mlkem`)**, pure-integer `FN-DSA-512` NTT verification, pure-Keccak `SLH-DSA-SHAKE-128s`, a shared pure-Go `WHIR`/`Plonky3` STARK verifier (`internal/crypto/zkverify`), `ZDC-MM-ER-01`'s 3-horizon consensus adapter, `SettlementContract (#13)`, and `AuthRegistryContract (#14)`.

---

## 1. Unified `L0–L9` Acyclic Package Map (`0x3639/go-zenon-v1`)

```text
Layer 0:  internal/common          (uint64 SporkMask, Sporks #9..#14, ResourceManifest, CommitteeManifest)
          internal/crypto          (Go 1.26 crypto/mldsa, crypto/mlkem, fndsa512_ntt.go, slhdsa.go,
                                    slip0010_pq.go, avss_hashrand.go, zkverify/whir_sha3.go)
Layer 1:  internal/types           (0x02 PQUserAddrByte, Settlement #13, AuthRegistry #14)
          internal/trie/smtcore    (Frozen smt-v1 depth-256 SHA3-256 Sparse Merkle Tree core)
          internal/storage         (Pebble v2 VersionedStore + HotStateCache PK slot + 3-horizon batch)
Layer 2:  internal/codec           (Protobuf tags 22..25 on AccountBlock v2; tags 14..19 on Momentum v3/v4)
          internal/nom             (Unchanged 306B AccountBlock.ComputeHash; Momentum v3 & v4)
          internal/wallet          (m/44'/73404'/1'/alg'/idx' KDF + PoKoS client prover wrapper)
          internal/p2p             (go-libp2p X25519MLKEM768, ML-DSA-44 peer.ID, /znn/dag/*/v2, RLPx sunset)
Layer 3:  internal/pow             (Stateless WitnessPlasma + uint64 SporkMask + ~50 µs Equi-X verifier)
Layer 4:  internal/chain           (AccountStore[0x09] PK cache, Serial Oracle F0, 256-striped F1, NodeTree)
Layer 5:  internal/consensus       (ZDC-MM-ER-01 3-horizon adapter + PQ Steelhead [B] + PQ Mahi-Mahi [C-AS])
Layer 6:  internal/vm              (Kahn replay; AuthRegistry #14 [H+1 + PoKoS]; Settlement #13 [WHIR STARK];
                                    PTLC types 3..4; Stage-2 lock-free PQ + STARK preverifier)
Layer 7:  internal/protocol        (25/100 Mbps sliding-window shaper, 5-state byte credits, Class-0 recovery)
Layer 8:  internal/pillar          (FN-DSA-512 DAG worker, 50B bitmap codec, PQ HashRand/AVSS dealer/revealer)
          internal/rpc             (ledger.getProof, ledger.getStateRoot, embedded.auth.*, embedded.settlement.*)
Layer 9:  internal/node, cmd/*     (znnd, znnd-sentinel-d1, znnd state-tree prebuild, cmd/libznn PQ exports)
```

---

## 2. Core Go 1.26 Post-Quantum & Pure-Hash STARK Interfaces (`internal/crypto/`)

```go title="internal/crypto/pq_wire.go"
package crypto

import (
	"crypto/ed25519"
	"crypto/mldsa"
)

const (
	AlgEd25519         uint8 = 0x00 // Sunset in Spork #14
	AlgMLDSA44         uint8 = 0x01 // FIPS 204 (Go 1.26 stdlib crypto/mldsa)
	AlgFNDSA512        uint8 = 0x02 // FIPS 206 (Integer NTT mod 12289 — Meta-DAG + Compact Accounts)
	AlgSLHDSA128s      uint8 = 0x03 // FIPS 205 (Pure Keccak SHAKE256 — Governance & Cold Vaults)
	AlgXMSSShake20     uint8 = 0x04 // SP 800-208 (Epoch-bound pure-Keccak validator fallback)
	AlgProofWHIRSha3   uint8 = 0x10 // Pure-hash WHIR/Plonky3 FRI-STARK (Settlement #13 & PoKoS #14)
	AlgHybridEdMLDSA44 uint8 = 0x81 // Transition defense-in-depth

	MLDSA44PubKeySize  = 1312
	MLDSA44SigSize     = 2420
	FNDSA512PubKeySize = 897
	FNDSA512SigSize    = 666
	SLHDSA128sPubSize  = 32
	SLHDSA128sSigSize  = 7856
	MaxProofWitnessLen = 262_144 // 256 KiB hard ceiling on AccountBlock.ProofWitness
)

func VerifyMLDSA44(rawPub, msg, rawSig []byte, domainCtx string) bool {
	if len(rawPub) != MLDSA44PubKeySize || len(rawSig) != MLDSA44SigSize {
		return false
	}
	pk, err := mldsa.NewPublicKey(mldsa.MLDSA44(), rawPub)
	if err != nil {
		return false
	}
	return mldsa.Verify(pk, msg, rawSig, &mldsa.Options{Context: domainCtx}) == nil
}
```

```go title="internal/crypto/zkverify/whir_sha3.go"
package zkverify

// VerifyWHIRStark verifies a transparent, post-quantum WHIR / Plonky3 FRI-STARK receipt
// using FIPS-202 SHA3-256 Merkle commitments and KoalaBear/Goldilocks extension fields.
// Shared by SettlementContract.SubmitBatch (#13) and AuthRegistry.RescueWithPoKoS (#14).
// Pure Go (CGO_ENABLED=0), zero floating-point ops, never panics on malformed bytes.
func VerifyWHIRStark(vkeyCommitment [32]byte, publicInputsDigest [32]byte, proofWire []byte) bool
```

---

## 3. Engine-Neutral Consensus Seam (`internal/consensus/engine/seam.go`)

Replaces `seam.go`'s placeholder Narwhal structs with the `ZDC-MM-ER-01` 3-horizon adapter (`Ingest`, `DeriveNext`, `DrainPrefix`, `AckPersisted`, `Recover`), feeding `PublicMomentumProjector.ProjectOneSecondMomentum` (`1.0 s` `Momentum v4` sealed by `MomentumPQQCProto` and gated by `SerialOracle F0 == StripedAccountPool F1`).

---

## 4. Cross-Client & Ecosystem Parity (`zenon-rs`, `syrius`, `zeno-stf`)

1. **`0x3639/zenon-rs` (Rust Node):** Uses audited RustCrypto `ml-dsa`, `slh-dsa`, `ml-kem`, Thomas Pornin's pure-integer `fn-dsa` verifier, and `plonky3`/`whir` verifier crates—tested continuously in the 6-node mixed `go-zenon-v1 + zenon-rs` adversarial fuzzer across live Sporks `#9..#14`.
2. **`syrius` (Dart/Flutter Wallet):** Inherits Go 1.26's constant-time `crypto/mldsa`, `FN-DSA-512` signer, `0x02` address KDF, and `PoKoS` prover directly via `cmd/libznn` C-ABI exports—zero handwritten Dart lattice math.
3. **`Zeno` (`zeno-stf` + `zeno-executor`):** Outputs compressed recursive `WHIR`/`Plonky3` STARK proofs (`AlgProofWHIRSha3 = 0x10`) directly—eliminating the `gnark` `BN254` Groth16 Docker/60GB-RAM wrapper step completely!
