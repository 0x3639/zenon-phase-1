---
id: proof-first-architecture
title: "Proof-First Architecture: smt-v1 StateRoot, Settlement (#13) & Pure-Hash STARKs"
sidebar_label: Proof-First & Pure-Hash STARKs
sidebar_position: 1
---

# Proof-First Architecture: `smt-v1` StateRoot, `SettlementContract` (`#13`) & Pure-Hash STARKs

> **60-Second TL;DR:** *"Consensus orders. Executors compute. Settlement anchors."*
> In **Zenon Phase 1**, Layer 1 transitions from a replay-bound embedded ledger into a **post-quantum Proof-First verification surface**:
> 1. **Stateless State Verification (`Momentum v3+`):** Every `Momentum` commits a 32-byte `SHA3-256` Sparse Merkle Tree (`smt-v1`) `StateRoot`, enabling **`1.2 KB` stateless inclusion/absence proofs** (`ledger.getProof`) with zero RPC trust.
> 2. **Zero Elliptic Pairings on L1 (`PQ-03` Fix):** Instead of `Zeno` `R1`'s quantum-vulnerable `BN254` Groth16/PLONK wrapper, `SettlementContract (#13)` verifies **recursive pure-hash `WHIR` / `Plonky3` FRI-STARKs (`SHA3-256` / `Keccak-f[1600]`, `~65–120 KiB` in prunable `ProofWitness`, `~1.5–2.5 ms` in pure Go, zero trusted setup)**!
> 3. **Post-Quantum Signature Batch Compression (`PQ-04`):** A single `~90 KiB` `Zeno` batch STARK proves **1,000+ `ML-DSA-44` / `FN-DSA-512` user signatures (`2.42 MB` raw)**—compressing post-quantum signature bandwidth by **`27x`** (`~90 B/tx` amortized)!

---

## 1. Why Proof-First Solves Dual-Ledger Programmability & Post-Quantum Bloat Together

Programmability fails on dual-ledger architectures whenever execution lands on the wrong layer (`[R36]`):
* Executing smart contracts on individual user account-chains destroys shared-state atomicity.
* Executing WASM or EVM bytecode inside `Momentum` consensus forces every Sovereign Raspberry Pi 5 Pillar to re-execute heavy global VM workloads.

**The Proof-First Separation of Duties:**

```mermaid
flowchart LR
    U["User / Wallet (Syrius)<br/>PQ AccountBlock v2"] -->|"CallL2 / Deposit"| S["Zenon L1: Settlement (#13)<br/>Assigns Ordinal & Input Chain"]
    S -->|"1.2 KB smt-v1 Proof"| EX["Off-Chain zeno-stf Worker (Rust)<br/>Applies Batch -> Witness + Roots"]
    EX --> PR["Off-Chain zkVM Prover<br/>Recursive WHIR / Plonky3 Pure-Hash STARK"]
    PR -->|"SubmitBatch + <=256 KiB ProofWitness"| V["Zenon L1: VerifyWHIRStark (~2 ms)<br/>Accept == Instant Finality (S1)!"]
```

1. **Zenon L1 Owns Canonical Input Ordering & Asset Custody:** Users submit ordinary feeless `AccountBlock v2` transactions (`CallL2`, `Deposit`, `DeployContractChunk`, `BuyStorage`). `SettlementContract (#13)` assigns monotonic `(domainId, ordinal)` indices and folds `(canonical_input_bytes, MomentumHeight, MomentumTimestamp, MomentumHash)` into the domain's **running `SHA3-256` input hash chain**—making executor censorship or reordering impossible.
2. **Off-Chain Executors Own Computation:** Pillar-operated `zeno-executor` nodes execute the Rust `zeno-stf` state transition off-chain and generate a **pure-hash `WHIR` / `Plonky3` STARK receipt**.
3. **`SettlementContract (#13)` Owns Instant Validity Finality (`S1`):** `SubmitBatch` verifies one proof in `~2 ms` pure Go. **Acceptance equals immediate cryptographic finality**—no 7-day optimistic challenge windows, no fraud-proof bisection games, and no watcher committees!

---

## 2. Frozen `smt-v1` State Tree (`common/trie`) & `1.2 KB` Stateless Client Proofs

Both `go-zenon-v1` (`Spork #9: StateRootSpork`, `Momentum v3+`) and `zeno-stf` pass the frozen **`smt-v1-test-vectors.json`** conformance suite (`[R36, R37]`):

* **Full-Depth-256 Binary Sparse Merkle Tree (`MSB-first`):**
  ```text
  EmptyHash                 = [32]byte{0}                        // Constant zero at all 256 levels
  LeafHash(path, value)     = FIPS202_SHA3_256(path[32] || value)
  InternalHash(left, right) = EmptyHash                          if left == 0 and right == 0
                              FIPS202_SHA3_256(left[32] || right[32]) otherwise
  ```
* **Strict Adapter Separation:**
  * **L1 `NodeTree` Adapter:** Hashes raw DB keys (`path = SHA3-256(dbKey)`) and folds empty values (`len(v) == 0`) to deletions for history-independence.
  * **L2 `zeno-stf` `CompactTree` Adapter:** Uses `path = SHA3-256(cid || local_key)` directly and preserves `len(v) == 0` as a present-empty leaf distinct from `EmptyHash`.
* **100% Post-Quantum Security (`R3` Closed):** Because `smt-v1` uses `FIPS-202 SHA3-256` throughout (accelerated inside `SP1` / `OpenVM` / `Plonky3` via raw `Keccak-f[1600]` precompiles), every state root and `1.2 KB` client proof already enjoys **`128-bit` post-quantum Grover security**.

---

## 3. Closing `PQ-03`: Native Pure-Hash `WHIR` / `Plonky3` Verification vs. `BN254` Wrapping

### Why `Zeno` `R1`'s `BN254` Groth16 / PLONK Wrapper Was Replaced
In `Zeno` `R1`, final STARK proofs were wrapped into `BN254` Groth16 (`~260 B`) solely because `AccountBlock.Data` was capped at `16,384 bytes`. Under Shor's algorithm, `BN254` has **`0` quantum security bits**—recovering the verifying key's discrete-log trapdoor lets an adversary forge `SubmitBatch` proofs for any domain (`d_wasm`, `d_zvm`, `d_btc`) and steal all custodied assets!

### Canonical `ProofWitness` Envelope & `VerifyWHIRStark` (`internal/crypto/zkverify`)
1. **`AccountBlock.Data` Stays Compact (`<= 15 KiB`):** `SubmitBatch` encodes the deterministic `BatchCommitment` (`303 B` header + asset flows + **`proofDigest = SHA3-256(ProofWitness)[32]`**) inside `block.Data` (`< 2 KiB`).
2. **Prunable `AccountBlock.ProofWitness` (`<= 256 KiB`, Protobuf Tag `24`):** Carries `[proofAlgID = 0x10] || WHIRStarkReceiptBytes` (`~65–120 KiB`), priced statlessly by `WitnessPlasma` (`17` plasma/B + `52,500` compute plasma).
3. **Five Public Inputs Verified Deterministically by `SettlementContract (#13)`:**
   * `vkeyDigest[32]`: Registered pure-hash circuit commitment (`vk_root` + guest program image digest) from `VerifierRegistry`.
   * `preStateRoot[32]`: Must equal the domain's current `postStateRoot`.
   * `postStateRoot[32]`: New `smt-v1` domain root.
   * `inputChainValue[32]`: Must equal `Settlement`'s on-chain running `SHA3-256` input hash chain at `endOrdinal`.
   * `batchOutputDigest[32]`: `SHA3-256(outboxRoot || assetFlowSummary || submitterAddress[20])`.
4. **Shared L1 Verifier:** The exact same `VerifyWHIRStark(vkeyDigest, publicInputsDigest, proofBytes)` function verifies **both** `Settlement.SubmitBatch (#13)` **and** `AuthRegistry.RescueWithPoKoS (#14)` in **`~1.5–2.5 ms` pure Go** (`CGO_ENABLED=0`)!
