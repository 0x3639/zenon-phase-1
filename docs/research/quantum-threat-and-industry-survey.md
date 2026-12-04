---
id: quantum-threat-and-industry-survey
title: Quantum Threat Model (Per-Relation Bit Bounds) & Peer L1 Survey
sidebar_label: Quantum Threat & L1 Survey
sidebar_position: 3
---

# Quantum Threat Model (Per-Relation Security Bounds) & Peer L1 Survey

> **60-Second TL;DR:** Cryptographically Relevant Quantum Computers (CRQCs) running **Shor's algorithm** (`O((log N)^3)`) break every elliptic-curve and bilinear-pairing primitive in polynomial time: `Ed25519` account/Momentum signatures, `secp256k1` bridges & `[k]G` PTLCs, `X25519` Noise handshakes, **`BLS12-381` aggregate signatures & threshold coins**, and **`BN254` Groth16 / KZG-PLONK SNARKs**. Rather than claiming a blanket "uniform `>= 128-bit` PQ security" across distinct hash and address widths (`H05` closed), **Zenon Phase 1 (`v2`)** specifies **exact per-relation classical, ideal Grover preimage, generic BHT/CNS collision, NIST `MAXDEPTH`, and QROM soundness bounds** across every subsystem.

---

## 1. Per-Relation Cryptographic Surface & Security-Level Audit (`H05` Closed)

Addressing `ZDC-ZP1-HR-001 (H05)`, preimage search, collision search, truncated address hashes, secret-sharing fields, and Fiat-Shamir interactive oracle reductions have **distinct** quantum query and circuit-depth complexities and MUST NOT be conflated:

| Subsystem | Phase 0 / Naive Primitive | Phase 1 (`v2`) Target Primitive | Classical Bits | Ideal Quantum Query Exponent | Depth-Limited (`NIST MAXDEPTH <= 2^96`) & Composition Notes |
|---|---|---|:---:|:---:|---|
| **Block, `smt-v1` & `2D AVID` Preimage** | `FIPS-202 SHA3-256` | `FIPS-202 SHA3-256` *(unchanged)* | `256` | `128` (Grover) | Serial reversible `Keccak-f[1600]` depth makes `2^128` physically unreachable. |
| **Merkle / Transcript Collision Resistance** | `FIPS-202 SHA3-256` | `FIPS-202 SHA3-256` *(pure-hash at all layers)* | `128` (Birthday) | `~85.3` (`BHT` w/ exponential QRAM) / `~102` (`CNS` QRAM-free) | Matches NIST Category 1–2 hash-collision standard (`FIPS 204/205` baseline). |
| **Unexposed `0x00`/`0x02` 20B Address** | `0x00 \|\| SHA3-256(pk)[0..19]` | `0x02 \|\| SHA3-256("zenon-pq-addr:v1" \|\| alg \|\| pk)[0..19]` | `152` preimage | **`76` (Serial Grover)** | **Distinct from 128-bit!** Safe in practice under `MAXDEPTH` (`2^76` serial `Keccak + keygen` cycles), not `128-bit` information-theoretic (`H05`). |
| **Wallet Seed & PQ KDF** | 24-word `BIP-39` + `SLIP-0010` | `HMAC-SHA512("zenon-pq-slip0010:v1")` | `256` | `128` (Grover) | Existing 24-word `BIP-39` mnemonics preserved unchanged. |
| **HTLC Preimage (`HtlcContract`)** | `SHA-256` / `SHA3-256` (`32B` secret) | `SHA-256` / `SHA3-256` (`32B` uniform secret) | `256` | `128` (Grover) | Normative multi-hop atomic swap & Lightning routing lock (`B07`). |
| **User `AccountBlock` Auth** | `Ed25519` (`0` PQ bits — Shor) | `ML-DSA-44` (Cat. 2), `FN-DSA-512` (Cat. 1), `SLH-DSA-128s` (Cat. 1) | `~128` | NIST Cat. `1–2` | Eliminates polynomial-time Shor key recovery (`Go 1.27+` `crypto/mldsa` `[E1]`). |
| **Meta-DAG & `MomentumPQQC`** | `Ed25519` / `BLS12-381` (`0` PQ) | **`FN-DSA-512` (`0x02`)** + `2 Hz` `XMSS-SHAKE_22` emergency | `~128` | NIST Cat. `1` / `SHAKE` | Fits `1-hop` validator mesh (`3.83–7.65 Mbps` TX `M01`) + dual-tree `XMSS` (`M04`). |
| **Async Common Coin (`AVSS`)** | `BLS12-381` (`0` PQ) / `v1` `GF(2^128)` (`64b` Grover) | **Pipelined `HashRand` + RLC Module-SIS over `GF(2^256)`** | **`256` secret** | **`128` (Grover) + Cat. 2 `M-SIS`** | Upgrading coin secrets from `GF(2^128)` → **`GF(2^256)` (`32 B`)** eliminates `v1`'s `64-bit` oracle exponent (`H05, B01–B03`). |
| **Validity Proofs (`Zeno` & `PoKoS`)** | `BN254` Groth16/PLONK (`0` PQ — Shor) | **Pure-`SHA3-256` `WHIR` / `Plonky3` FRI-STARK** | `>= 128` | **`>= 100–128` QROM** *(parameterized under `ZP-Q18`)* | **Zero algebraic inner hashes (`Poseidon2` excluded until proven)**; all Merkle layers use `FIPS-202 SHA3-256` (`M10`). |
| **Bitcoin Bridge (`d_btc`)** | `secp256k1` TSS | `SHA-256d` SPV STARK + **Pre-CRQC `BitVM2`** → *contingent* `BIP-360`/`OP_CAT` | `~100–128` *(Pre-CRQC)* | **`0` on BTC `P2TR`/`BN254` `[E3, E4]`** | Explicitly classified as **transitional pre-CRQC** on the Bitcoin side until Bitcoin L1 soft forks (`H11`). |
| **P2P Stream Encryption** | `Noise_XX_25519` / `RLPx` (`0` PQ) | `go-libp2p` **`X25519MLKEM768`** + `ML-DSA-44` `peer.ID` | `~192` | NIST Cat. `3` (`ML-KEM-768`) | Deployed in `Phase 1.0` (`crypto/mlkem`); retires `RLPx`. |

---

## 2. Four Quantum Attack Vectors & Exact Scope Boundaries

1. **Long-Exposure Shor Theft on Revealed Keys (`Height >= 1` vs. `Height == 0` — `H06` Clarified):**
   * Untouched `z1q...` addresses (`Height == 0`) hide `pubKey_A` behind `152-bit` `SHA3-256` (`2^76` serial Grover) and can migrate with **zero public-key exposure** via Day-1 `AuthRegistry.RescueWithPoKoS`.
   * **Important Pre-Sunset Caveat (`H06`):** Any `0x00` account that *already* published a `UserSend` or `UserReceive` (`Height >= 1`) has `pubKey_A` on-chain! Until `Phase 1E` (`LegacyCryptoSunsetSpork`) disables `Ed25519`, a CRQC arriving *before* that user rotates could forge a classical `RotateKey`. Therefore, exposed `Height >= 1` accounts **MUST** rotate via `AuthRegistry.RotateKey` prior to CRQC arrival; `PoKoS` is **not** a retroactive shield against pre-sunset classical theft!
2. **Proof-System Soundness Collapse (`BN254` Pairing Forgery — `PQ-03`):**
   * Shor recovers a `BN254` Groth16/PLONK trapdoor once and forges arbitrary `SubmitBatch` proofs. Phase 1 bans pairings on Zenon L1, verifying pure-`SHA3-256` `WHIR`/`Plonky3` STARKs pinned under `ZP-Q18` (`M10`).
3. **Asynchronous Liveness Assassination via Coin Prediction (`PQ-02`, `B01–B03`):**
   * Replaced by continuous coin-free `RBC`-replenished `AVSS` over `GF(2^256)` with RLC Module-SIS commitments.
4. **Harvest-Now-Decrypt-Later (`HNDL`) on Validator Gossip:**
   * Closed in `Phase 1.0` via `X25519MLKEM768`.

---

## 3. Peer L1 Survey (2025–2026): Bitcoin, Solana, Algorand, Sui, Aptos & Ethereum

| Ecosystem | Live Primitives vs. Contingent Proposals | Normative Lesson for `Zenon Phase 1 (v2)` |
|---|---|---|
| **Bitcoin (`BIP-360 P2MR`, `BIP-361`, `OP_CAT`)** | *Contingent unactivated BIPs:* `BIP-360` removes Taproot key-path spends; `OP_CAT` (`BIP-347`) enables STARK covenants; Bitcoin Core 30.0 raised default `datacarriersize` to `100,000 B` `[E2]`. | Never assume unactivated Bitcoin soft forks are live (`H11`): classify `FROST` & `BitVM2` (`[E3, E4]`) as **pre-CRQC transitional vaults**, keeping `BIP-360`/`OP_CAT` covenants on a contingent research track. |
| **Solana (`Tx v1`, `Quantumglow`, `Ed25519-PoKoS`)** | `FN-DSA-512` (`666 B`) + `ML-DSA-44`, hash-tree consensus (`Quantumglow`), and STARK `Ed25519-PoKoS` seed proofs. | Adopt `FN-DSA-512` for `1-hop` Meta-DAG vertices + Day-1 `Ed25519-PoKoS` with explicit pre-sunset eligibility boundaries (`H06`). |
| **Algorand, Sui & Aptos** | Deterministic integer-NTT `Falcon` verification (Algorand) and decoupled `AccountAddress` / `AuthenticationKey` rotation (Sui/Aptos). | `AuthRegistryContract (#14)` decouples 20B `types.Address` from active PQ keys under strict `InclusionMomentumHeight` (`H+1`) semantics (`B05`). |
| **Ethereum (`WHIR` / `Plonky3` Lean Consensus)** | Transparent hash-based `WHIR` proximity proofs replacing pairing commitments. | Pin pure-`SHA3-256` `WHIR` configuration & QROM parameters under `ZP-Q18` (`M10`). |
