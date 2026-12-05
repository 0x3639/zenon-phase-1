---
id: quantum-threat-and-industry-survey
title: Quantum Threat Model (Grover/MAXDEPTH/BHT Bounds, Bootstrap & Peer Survey)
sidebar_label: Quantum Threat & L1 Survey
sidebar_position: 3
---

# Quantum Threat Model (Per-Relation Security Bounds, Bootstrap & Peer L1 Survey)

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v3`):** Cryptographically Relevant Quantum Computers (CRQCs) running **Shor's algorithm** (`O((log N)^3)`) break every elliptic-curve and bilinear-pairing primitive in polynomial time: `Ed25519` account/Momentum signatures, `secp256k1` `BridgeContract`/`SwapContract` & `[k]G` PTLCs, `X25519` Noise handshakes, **`BLS12-381` threshold coins**, and **`BN254` Groth16 SNARKs**. Reconciling both `ZDC-ZP1-HR-001 (H05, H06, H11)` and `ZDC-QS-DEEZ-HR-001 (B05, B06, B11, M08, M10)`, **Zenon Phase 1 `v3`** specifies **exact per-relation classical, ideal unbounded Grover, Zalka `MAXDEPTH`-bounded quantum gate work, multi-target BHT, and post-CRQC historical bootstrap bounds**.

---

## 1. Per-Relation Cryptographic Surface & Security-Level Audit (`H05, B05, B06, M10`)

Preimage search, collision search, `152-bit` truncated address hashes, `PoKoS` seed commitments, and Fiat-Shamir QROM reductions have **distinct** query and circuit-depth complexities:

| Subsystem | Phase 0 / Naive Primitive | Phase 1 (`v3`) Target Primitive | Classical Bits | Ideal Unbounded Quantum Queries | Depth-Limited (`NIST MAXDEPTH = 2^64`) & Multi-Target Notes |
|---|---|---|:---:|:---:|---|
| **Block, `smt-v1` & `2D AVID` Preimage** | `FIPS-202 SHA3-256` | `FIPS-202 SHA3-256` *(unchanged)* | `256` | `2^128` (Grover) | `2^256 / 2^64 = 2^192` parallel depth-`2^64` runs (`> 2^204` gates). |
| **Merkle / Transcript Collision** | `FIPS-202 SHA3-256` | `FIPS-202 SHA3-256` *(pure-hash)* | `128` (Birthday) | `~2^85.3` (`BHT`) / `~2^102` (`CNS`) | Matches NIST Category 1–2 hash-collision standard (`M10`). |
| **Unregistered `20B` Address (`Height == 0`)** | `0x00 \|\| SHA3-256(pk)[0..19]` | `0x02 \|\| SHA3-256("zenon-pq-addr:v1" \|\| alg \|\| pk)[0..19]` | `152` preimage | **`2^76` single / `2^((152-u)/2)` multi-target** | Under Zalka's theorem at `MAXDEPTH = 2^64`, requires **`2^152 / 2^64 = 2^88` parallel depth-`2^64` runs (`> 2^103` gates)**! High-value cold vaults can lock full `256-bit` binding pre-spend via `AuthRegistry.PrecommitKey` (`B05`). |
| **Registered / Precommitted Account (`H >= 1`)** | `32B` `Ed25519` (`0` PQ) | `AccountStore[0x09]` / `AuthRegistry` `32B` `SHA3-256(pk)` | `256` | **`2^128` (Grover) + NIST Cat. `1–2`** | Full public key committed on-chain; `152-bit` truncation no longer applies! |
| **`Ed25519-PoKoS` (`Height >= 1` Exposed `0x00`)** | None | `WHIR-SHA3-v1` binding **full `32B` `pubKey_A`** (`B06` fix!) | `~252` | **`~2^126` (Grover over `RFC 8032` seeds)** | Binding `legacyEd25519PK[32]` eliminates `152-bit` address-collision bypass (`B06`)! |
| **`Ed25519-PoKoS` (`Height == 0` Untouched `0x00`)** | None | `WHIR-SHA3-v1` binding `19B` `targetAddress` | `152` | **`2^76` ideal / `> 2^100` gates (`MAXDEPTH=2^64`)** | Information-theoretically capped at `152` bits since only `addr20` is on-chain (`B06`). |
| **HTLC Preimage (`HtlcContract` / Channels)** | `SHA-256` (`32B`) | `SHA-256` / `SHA3-256` (**mandatory `256-bit` CSPRNG secret**) | `256` | `2^128` (Grover) | Wallets MUST forbid low-entropy user-chosen secrets (`M10`). |
| **Async Common Coin (`AVSS`)** | `BLS12-381` (`0` PQ) | **Pipelined `GF(2^256)` `HashRand` + `1,280 B` `RLC` M-SIS** | `256` secret | `2^128` (Grover) + Cat. 2 `M-SIS` | `32 MiB`/dealer streamed batch; coin-free `RBC` replenishment (`B01–B03, H05`). |
| **P2P Transport & Peer Auth** | `Noise_XX_25519` / `RLPx` | `X25519MLKEM768` (`crypto/tls`) + `znn-pq-tls` `ML-DSA-44` host ID | `~192` KEM / `~128` Auth | Cat. `3` KEM + Cat. `2` Sig | Disables classical `libp2p-noise` at `Spork #14`; consensus NEVER trusts `peer.ID` (`M08`). |

---

## 2. Five Quantum Attack Vectors & Exact Scope Boundaries (`H06, B11, B12`)

1. **Long-Exposure Shor Theft on Revealed Keys (`Height >= 1` vs. `Height == 0` — `H06`):**
   * Exposed `Height >= 1` `0x00` accounts **MUST** rotate via `AuthRegistry.RotateKey` prior to CRQC arrival (or rely on `Spork #14` disabling `0x00` prior to CRQC, after which `pubKey_A`-bound `RescueWithPoKoS` provides `~2^126` Grover security `B06`).
2. **Post-CRQC Long-Range Genesis History Forgery (`B11` Fix):**
   * Because Phase 0 (`2021`) through Phase 1A Momentums were signed by classical `Ed25519` Pillar keys, a future CRQC could invert 2021 Pillar keys and forge an alternate pre-PQ chain from Genesis (`Height = 1`).
   * **Normative Fix:** At `Spork #14` (`LegacyCryptoSunsetSpork`, activated pre-CRQC), Zenon seals **`SunsetAnchorCheckpoint = (Height_sunset, MomentumHash_sunset, StateRoot_sunset, CommitteeHash_sunset)`** into both node parameters (`common/params.go`) and **Bitcoin's `SHA-256d` PoW chain (`99-byte` checkpoints)**. Because `Momentum.PreviousHash` is a `256-bit` `SHA3-256` chain, one pre-CRQC `32-byte` digest cryptographically freezes 100% of classical Phase 0 history forever (`Gate ZP-Q25`).
3. **Embedded-Contract Classical Backdoors (`BridgeContract`, `SwapContract`, `PtlcContract` — `B12` Fix):**
   * Sunsetting `0x00` user blocks is useless if `BridgeContract.Redeem` (`secp256k1` ECDSA TSS minting) or `SwapContract.RetrieveAssets` (`secp256k1`) remain active! Phase 1E (`Spork #14`) halts all classical embedded-contract signature paths with a two-step `PtlcContract` drain (`Gate ZP-Q26`).
4. **Proof-System Soundness Collapse (`BN254` Pairing Forgery — `PQ-03`):**
   * Closed via pure-`SHA3-256` `WHIR-SHA3-v1` (`0` `BN254` pairings, `0` `Poseidon2`).
5. **Harvest-Now-Decrypt-Later (`HNDL`) & Peer MITM (`M08`):**
   * `X25519MLKEM768` closes `HNDL` in `v1.1`; `znn-pq-tls` `ML-DSA-44` certificates close active post-CRQC peer impersonation.

---

## 3. Peer L1 Survey (2025–2026)

> **Plain-English Visual Guide:** For a human-friendly breakdown of why Zenon selected each NIST standard and how it stacks up against Algorand, QRL/Zond, Sui, Aptos, Solana, Ethereum, and Bitcoin, see **[Quantum Algos & L1 Comparison (Visual)](/docs/post-quantum/quantum-algorithms-and-industry-comparison)**.

![How Zenon's Quantum Upgrade Compares to Other Blockchains](/img/phase1/03-pq-blockchain-comparison.svg)

| Ecosystem | Live Primitives vs. Announced / Contingent Roadmaps | Normative Lesson for `Zenon Phase 1 (v3)` |
|---|---|---|
| **Bitcoin (`BIP-360 P2MR`, `OP_CAT`)** | *Contingent unactivated BIPs `[E4]`*; `BitVM2` `[E3]` uses `P2TR` + `BN254` today. | Classify `FROST` & `BitVM2` as **pre-CRQC transitional vaults**; keep `BIP-360`/`OP_CAT` covenants contingent (`H11`). |
| **Solana (Dec 2026 PQ Roadmap & Anza Prototype)** | Announced roadmap + experimental `ed25519-pokos` prototype (`~400 KB` uncompressed proof w/ temporary classical link). | Do not extrapolate prototype benchmarks: build `WHIR-SHA3-v1` outer compression (`41–60 KiB` multiproof) and gate mainnet on measured `ZP-Q20` runs (`B07, M11`). |
| **Algorand, Sui & Aptos** | Integer-NTT `Falcon` verify and decoupled `Address` / `AuthenticationKey` registries. | `AuthRegistryContract (#14)` decouples 20B `types.Address` from active PQ keys under `H_inc + 1` semantics (`B05`). |
