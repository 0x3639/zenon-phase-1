---
id: proof-first-architecture
title: "Proof-First Architecture: smt-v1 StateRoot, Settlement (#13) & Pure-SHA3 WHIR STARKs"
sidebar_label: Proof-First & WHIR-SHA3-v1
sidebar_position: 1
---

# Proof-First Architecture: `smt-v1` StateRoot, `SettlementContract` (`#13`) & Pure-`SHA3` `WHIR` STARKs

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v2`):** *"Consensus orders. Executors compute. Settlement anchors."*
> Reconciling `ZDC-ZP1-HR-001` (`H02, H07, H13, M02, M10`), **Zenon Phase 1 `v2`** locks a 100% pure-`SHA3-256` Proof-First verification surface:
> 1. **Stateless Light-Client Chain (`Momentum v3+`, `H13` fix):** Light clients verify Genesis -> `EpochTerminalQC` (`16.4 MB/yr` or `1` `90 KiB` epoch header STARK) -> target `MomentumPQQC` -> **`1.2 KB` `smt-v1` Sparse Merkle Proof** with zero RPC trust.
> 2. **Pure-`SHA3-256` `WHIR-SHA3-v1` Profile (`M10, H07` fix):** Eliminates both `BN254` pairings (`PQ-03`) and `Poseidon2` algebraic-hash assumptions (`M10`), enforcing hard L1 verifier resource caps (`<= 131,072 B = 128 KiB` single proof `H02`, `<= 320` Merkle queries, `<= 2.5 ms` in a zero-alloc `256 KiB` arena).
> 3. **Post-Quantum Signature Compression (`M02` fix):** One `90 KiB` (`92,160 B`) STARK batch proves `1,000+` `ML-DSA-44` / `FN-DSA-512` signatures (`2.42 MB` raw)—a **`26.3x` wire compression**!

---

## 1. Why Proof-First Solves Dual-Ledger Programmability & Post-Quantum Bloat Together

Programmability fails on dual-ledger architectures whenever execution lands on the wrong layer (`[R36]`):
* Executing smart contracts on individual user account-chains destroys shared-state atomicity.
* Executing WASM or EVM bytecode inside `Momentum` consensus forces every Sovereign Raspberry Pi 5 Pillar to re-execute heavy global VM workloads.

**The Proof-First Separation of Duties (`v2`):**

```mermaid
flowchart LR
    U["User / Sequencer<br/>L1_NATIVE or DA_BATCHED"] -->|"Order / Commit"| S["Zenon L1: Settlement (#13)<br/>Input Chain + DA Custody Root"]
    S -->|"1.2 KB smt-v1 Proof"| EX["Off-Chain zeno-stf Worker (Rust)<br/>Applies Batch -> Witness + Roots"]
    EX --> PR["Off-Chain zkVM Prover<br/>Recursive WHIR-SHA3-v1 Pure-SHA3 STARK"]
    PR -->|"SubmitBatch + <=128 KiB ProofWitness"| V["Zenon L1: VerifyWHIRStark (<=2.5 ms)<br/>Accept == Instant Finality (S1)!"]
```

1. **Zenon L1 Owns Canonical Input Ordering & Asset Custody:** Supports both `L1_NATIVE` forced/direct inputs (`CallL2`, `Deposit`) and `DA_BATCHED` high-throughput rollup batches anchored over Sentinel `2D AVID` DA (`H03`).
2. **Off-Chain Executors Own Computation:** Pillar-operated `zeno-executor` nodes execute the deterministic Rust `zeno-stf` state transition off-chain and generate a **`WHIR-SHA3-v1` STARK receipt**.
3. **`SettlementContract (#13)` Owns Instant Validity Finality (`S1`):** `SubmitBatch` verifies one `<= 128 KiB` proof (`H02`) in `~2.0 ms` pure Go. **Acceptance equals immediate cryptographic finality**—zero 7-day fraud challenge windows.

---

## 2. Frozen `smt-v1` State Tree & Complete Light-Client Verification Chain (`H13` Fix)

Both `go-zenon-v1` (`Spork #9: StateRootSpork`, `Momentum v3+`) and `zeno-stf` pass the frozen **`smt-v1-test-vectors.json`** conformance suite (`[R36, R37]`):

```text
EmptyHash                 = [32]byte{0}                        // Constant zero at all 256 levels
LeafHash(path, value)     = FIPS202_SHA3_256(path[32] || value)
InternalHash(left, right) = EmptyHash                          if left == 0 and right == 0
                            FIPS202_SHA3_256(left[32] || right[32]) otherwise
```

### Complete End-to-End Trustless Light-Client & Post-CRQC Bootstrap Chain (`H13` + `B11` Fix)
Reconciling `ZDC-ZP1-HR-001 (H13)` and `ZDC-QS-DEEZ-HR-001 (B11 — Post-CRQC Genesis History Forgery)`, `ZNN-SPEC-PHASE1-v3` specifies both the **pre-CRQC classical history freeze** and the **3-link light-client chain (`ledger.getLightClientBundle`)**:

0. **Link 0 — Pre-CRQC `SunsetAnchorCheckpoint` (`B11` Fix):**
   * Phase 0 (`2021`) through Phase 1A headers were signed by classical `Ed25519` Pillar keys (`0` post-CRQC Shor resistance against long-range genesis fabrication).
   * When `Spork #14` (`LegacyCryptoSunsetSpork`) activates **ahead of CRQC**, `SunsetAnchorCheckpoint = (H_sunset, MomentumHash_sunset, StateRoot_sunset, CommitteeHash_sunset)` is permanently pinned in node `common/params.go` **and** anchored in Bitcoin's `SHA-256d` PoW chain (`99-byte` checkpoints). Because `Momentum.PreviousHash` and `AccountBlock.Hash` are `256-bit` `SHA3-256` links, verifying `MomentumHash_sunset` freezes **100% of classical 2021–Phase 1A history** against post-CRQC forgery without re-signing a single historical block (`Gate ZP-Q25`)!
1. **Link 1 — Post-Sunset Committee Chain (`16.4 MB/yr` OR `90 KiB` STARK):**
   * From `CommitteeHash_sunset` (or Genesis pre-CRQC) forward, every `EpochTerminalMomentum` (`Height mod 86,400 == 0`) commits `NextCommitteeHash = SHA3-256(CommitteeManifest(E + 1))` and carries an unpruned PQ `EpochTerminalQC` (`>= 2,731 / 4,096` shares of `P_E`, `~44.8 KiB` = `16.4 MB/yr`), optionally compressed into **one `~90 KiB` `WHIR-SHA3-v1` Epoch-Chain STARK (`circuitId = 0x03`)**.
2. **Link 2 — Epoch `E` to Target `Momentum v4` Header (`~45.2 KiB`):**
   * Verify `MomentumPQQC` (`>= 2,731 / 4,096` shares under `CommitteeManifest(E)`) over `qcMsg` binding `(ChainId, Epoch, Height, Momentum.Hash)`, authenticating `Momentum.StateRoot`.
3. **Link 3 — `Momentum.StateRoot` to Account / Contract Key (`1.2 KB`):**
   * Verify the `smt-v1` binary Sparse Merkle inclusion or non-membership proof against `Momentum.StateRoot`.

---

## 3. Normative `WHIR-SHA3-v1` L1 Verifier Contract (`H02, H07, M02, M10` Fix)

### 3.1 Pure `FIPS 202 SHA3-256` Commitment & Sponge Mandate (`M10` Fix)
To uphold the strict claim that L1 STARK soundness relies solely on NIST standard symmetric primitives (`0` algebraic hash assumptions), **`WHIR-SHA3-v1` forbids `Poseidon2`, `Rescue`, or `Monolith` anywhere in L1-verified receipts**:
* **Trace & Folding Merkle Trees:** 100% `FIPS 202 SHA3-256` (`32-byte` digests, `128-bit` Grover preimage margin, `>= 85-bit` BHT multi-target collision resistance).
* **Fiat-Shamir Transcript:** Domain-separated `SHA3-256` / `SHAKE256` sponge (`"zenon-whir-sha3:v1"`).
* **Soundness Budget (`H07`):** Total soundness error `eps_total = eps_ali + sum(eps_fold_i) + eps_query + eps_grind <= 2^-128` in the Quantum Random Oracle Model (`QROM`), using canonical list-decoding proximity gaps + `16-bit` Fiat-Shamir PoW grinding (`<= 65,536` `SHA3-256` hashes by the prover).

### 3.2 Hard Resource Caps Inside `internal/crypto/zkverify` (`H02, H07, M02` Fix)

| Verifier Parameter | Normative Hard Cap (`v2`) | Rationale |
|---|---:|---|
| `proofAlgID` | `0x10` (`WHIR-SHA3-v1`) | Explicit versioned L1 verifier dispatch |
| `MaxSingleProofWitnessBytes` | **`131,072 B` (`128 KiB`)** | Fits `2.37M < 8.40M` `MaxBasePlasmaInMomentum` (`H02`) |
| Standard `SubmitBatch` / `PoKoS` Size | **`92,160 B` (`90 KiB`)** | Exact `0.737 Mbps` per proof (`2` proofs/s = `180 KiB/s <= 256 KiB/s` `M02`) |
| `MaxFoldingRounds` | `6` | Bounds polynomial evaluation loop depth |
| `MaxTotalMerkleQueries` | `320` | Caps worst-case `SHA3-256` branch verifications |
| `MaxSHA3KeccakPermutations` | `45,000` | Enforces **`<= 2.5 ms`** worst-case CPU on Pi 5 Cortex-A76 |
| Verifier Scratch Arena | **`256 KiB` pre-allocated/worker** | **`0` dynamic heap allocations (`0` GC amplification DoS `H07`)** |

Any receipt violating any cap above returns `vmerr.ErrInvalidStarkProof` in `< 50 µs` before executing folding rounds.

### 3.3 Five Public Inputs Verified Deterministically by `SettlementContract (#13)`
1. `vkeyDigest[32]`: Registered `WHIR-SHA3-v1` circuit commitment from `VerifierRegistry`.
2. `preStateRoot[32]`: Must equal the domain's current `postStateRoot`.
3. `postStateRoot[32]`: New `smt-v1` domain root.
4. `inputChainValue[32]`: Must equal `Settlement`'s running `SHA3-256` input chain at `endOrdinal` (plus verified `daBlobCommitment` for `DA_BATCHED` domains `H03`).
5. `batchOutputDigest[32]`: `SHA3-256(outboxRoot || assetFlowSummary || submitterAddress[20])`.
