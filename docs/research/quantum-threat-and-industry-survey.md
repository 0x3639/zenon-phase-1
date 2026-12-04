---
id: quantum-threat-and-industry-survey
title: Quantum Threat Model (go-zenon-v1, Consensus & ZK) and Peer L1 Survey
sidebar_label: Quantum Threat & L1 Survey
sidebar_position: 3
---

# Quantum Threat Model Across L1, Consensus & ZK Proofs + Peer L1 Survey

> **60-Second TL;DR:** Cryptographically Relevant Quantum Computers (CRQCs) running **Shor's algorithm** (`O((log N)^3)`) completely break every elliptic-curve and bilinear-pairing primitive across legacy blockchains and naive L2 designs: `Ed25519` account/Momentum signatures, `secp256k1` bridges & `[k]G` PTLCs, `X25519` Noise handshakes, **`BLS12-381` aggregate signatures & threshold coins**, and **`BN254` Groth16 / KZG-PLONK ZK-SNARKs**. By contrast, **Grover's algorithm** (`O(2^(n/2))` serial depth) leaves Zenon's `FIPS-202 SHA3-256` hashes, `smt-v1` state roots, `2D AVID` Merkle commitments, `HTLC` preimages, 24-word `BIP-39` mnemonics, `Argon2id` vaults, and **pure-hash `FRI`/`WHIR` STARKs** at **>= 128-bit post-quantum security**.

---

## 1. End-to-End Cryptographic Surface Audit (`go-zenon-v1` + Consensus + ZK)

Every cryptographic subsystem across `go-zenon-v1`, `Momentum-Mahi`, and `Zeno` was audited under both **Shor's algorithm** (abelian hidden subgroup / discrete log / pairings) and **Grover / BHT quantum search**:

| Subsystem | Current / Naive Primitive | Classical Bits | Quantum Bits | Phase 2 Verdict & Upgrade |
|---|---|:---:|:---:|---|
| **Block, `smt-v1` & `2D AVID` Hashes** | `FIPS-202 SHA3-256` (`internal/crypto/keccak.go`) | `256` preimage | `128` Grover | **SAFE** — Zero change to `ComputeHash()` or `smt-v1` |
| **Client PoW & `Equi-X`** | `SHA3-256` / `HashX + Equihash(60,3)` | Difficulty-bound | Quadratic | **SAFE** — Dynamic Plasma `NextWorkPrice` auto-adjusts |
| **Wallet Mnemonic & KDF** | 24-word `BIP-39` + `HMAC-SHA512` (`SLIP-0010`) | `256` | `128` Grover | **SAFE** — Add domain-separated PQ hardened path |
| **Keystore Encryption** | `Argon2id` + `AES-256-GCM` | `256` | `128` Grover | **SAFE** — Symmetric keystore format stays intact |
| **HTLC Atomic Swaps & Lightning** | `SHA3-256` / `SHA-256` (32B preimage) | `256` | `128` Grover | **SAFE** — Primary PQ cross-chain & Lightning lock |
| **Unexposed `0x00`/`0x02` Address** | `ClassByte \|\| SHA3-256(payload)[0..19]` | `152` preimage | `76` *serial* Grover | **SAFE UNEXPOSED** — Exceeds NIST `MAXDEPTH` (`2^64..2^96`) |
| **User `AccountBlock` Signatures** | `Ed25519` (`internal/crypto/ed25519.go`) | `~128` | **`0` (Broken — Shor)** | **CRITICAL** → `ML-DSA-44` (`0x01`), `FN-DSA-512` (`0x02`), `SLH-DSA-128s` (`0x03`) |
| **Meta-DAG Vertex & `MomentumQC`** | `Ed25519` / `BLS12-381` | `~128` | **`0` (Broken — Shor)** | **CRITICAL (`PQ-01`)** → **`FN-DSA-512` (`666 B`)** + epoch `XMSS-SHAKE` |
| **Async Common Coin (`Mahi-Mahi`)** | `BLS12-381` Unique Threshold Sig | `~128` | **`0` (Broken — Shor)** | **CRITICAL (`PQ-02`)** → **PQ `HashRand` / Shamir `AVSS` (`SHA3-256` + `ML-KEM-768`)** |
| **L2 Validity Proofs (`Zeno` `R1`)** | `BN254` Groth16 / KZG-PLONK wrapper | `~100–128` | **`0` (Broken — Shor)** | **CRITICAL (`PQ-03`)** → **Pure-hash `WHIR` / `Plonky3` FRI-STARK (`SHA3-256`)** |
| **PTLC Escrows (`PtlcContract`)** | `Ed25519` (`0`), `BIP-340` (`1`), `[k]G` (`2`) | `~128` | **`0` (Broken — Shor)** | **HIGH (`PQ-07`)** → Add PQ types `3` (`ML-DSA`) & `4` (`FN-DSA`); use `HTLC` for swaps |
| **Bitcoin Bridge (`d_btc` Vaults)** | `Taproot P2TR` (`secp256k1` + `BitVM2`) | `~128` | **`0` (Post-CRQC)** | **HIGH (`PQ-08`)** → `SHA-256d` SPV STARK + `BitVM2` → **`BIP-360 P2MR` + `OP_CAT` STARK** |
| **P2P Transport & Peer IDs** | `Noise_XX_25519` + `secp256k1` `peer.ID` / `RLPx` | `~128` | **`0` (HNDL + Shor)** | **HIGH** → `go-libp2p` **`X25519MLKEM768`** + `ML-DSA-44` `peer.ID`; retire `RLPx` |

---

## 2. Four Quantum Attack Vectors Specific to Dual-Ledger + ZK Rollup Chains

1. **Long-Exposure Shor Theft on Revealed Keys (`Height >= 1` & Pillar Producers):**
   * On Zenon, sending tokens to `z1q...` leaves the recipient's public key hidden (`152-bit` `SHA3-256` truncation). However, the moment the recipient claims funds with a **`BlockTypeUserReceive` (`3`)** block, `block.PublicKey` (`32 B`) is permanently recorded on-chain. Active Pillar producing keys are exposed every block.
   * **Phase 2 Defense:** Pillar consensus keys rotate to `FN-DSA-512` / `ML-DSA-44`, and **Day-1 `Ed25519-PoKoS` (`AuthRegistry.RescueWithPoKoS`)** allows untouched `0x00` holders (`Height = 0`) to bind a PQ key in zero knowledge **without ever revealing their `Ed25519` public key on-chain or in the mempool** (`PQ-05`).
2. **Proof-System Soundness Collapse (`BN254` Pairing Forgery — `PQ-03`):**
   * Unlike signature theft (which targets one account at a time), a quantum break of a `BN254` Groth16 or KZG-PLONK verifying key lets an attacker compute the hidden toxic-waste scalar `tau` **once** offline and mint unlimited unbacked `zBTC` or drain 100% of `SettlementContract` (`#13`) in a single block!
   * **Phase 2 Defense:** **Zero elliptic-curve pairings on Zenon L1.** Both `SettlementContract.SubmitBatch` and `AuthRegistry.RescueWithPoKoS` verify **transparent, hash-based `WHIR` / `Plonky3` FRI-STARKs** whose soundness reduces strictly to `SHA3-256` / `Keccak-f[1600]` collision/preimage resistance + Reed-Solomon proximity gaps.
3. **Asynchronous Liveness Assassination via Coin Prediction (`PQ-02`):**
   * If a quantum attacker recovers a `BLS12-381` DKG threshold secret key, they cannot forge `2f+1` honest DAG vertices if vertices use PQ signatures—**but they CAN predict every future asynchronous wave leader `L_w` before causal edges lock**, allowing targeted BGP/DDoS censorship to stall consensus forever!
   * **Phase 2 Defense:** Replace `BLS12-381` coins with **PQ `HashRand` / Shamir `AVSS`** (`SHA3-256` Merkle commitments + `ML-KEM-768` encrypted Shamir shares locked at `e - 2`).
4. **Harvest-Now-Decrypt-Later (`HNDL`) on Validator & Sentinel Gossip:**
   * Adversaries recording `Noise_XX_25519` TCP streams today can decrypt historical validator topologies once CRQCs arrive. Enabling Go 1.26's **`X25519MLKEM768`** in Pre-Fork `v1.1` closes `HNDL` immediately.

---

## 3. Industry Survey (2025–2026): Bitcoin, Solana, Sui, Aptos, Algorand & Ethereum

| Ecosystem | Post-Quantum Roadmap & Live Primitives | Architectural Lesson Integrated Into `Zenon Phase 2` |
|---|---|---|
| **Bitcoin (`BIP-360 P2MR` & `BIP-361`)** | `BIP-360` (`Pay-to-Merkle-Root`, SegWit v2) strips Taproot's exposed `secp256k1` key-path spend, locking UTXOs to a 32-byte Merkle root; `BIP-361` defines a phased legacy ECDSA/Schnorr sunset; `OP_CAT` (`BIP-347`) enables hash covenants & STARK verification in Tapscript. | `d_btc` vaults transition from `BitVM2` (`P2TR`) to **keyless `BIP-360 P2MR` + `OP_CAT` STARK-in-Tapscript covenants** (`PQ-08`), while Zenon's Phase 2E implements `BIP-361`-style sunset *with* permanent `PoKoS` rescue. |
| **Solana (`Tx v1`, `Quantumglow`, `Ed25519-PoKoS`)** | Expanded packets (`1,232 B → 4,096 B`), adopted **`FN-DSA-512` (`666 B`)** + **`ML-DSA-44`** for user txs (`18,500 TPS` cluster tests), replaced `BLS12-381` validator votes with hash trees (`Quantumglow`), and pioneered **`Ed25519-PoKoS`** STARK seed proofs. | Adopt **`FN-DSA-512` (`666 B`)** for Meta-DAG vertices & compact accounts (`PQ-01`) + **Day-1 `Ed25519-PoKoS`** over Zenon's exact `BIP-39 → SLIP-0010` (`m/44'/73404'`) circuit! |
| **Algorand (`Falcon-1024` State Proofs)** | Live mainnet deterministic integer-NTT `Falcon` verification across heterogeneous architectures (`v4.3–v5.0`) + Trezor Safe 5 hardware PoC. | Confirms **100% deterministic pure-integer NTT `FN-DSA` verification** (`mod 12289`, zero floating-point in consensus). |
| **Sui & Aptos (`ML-DSA`, `SLH-DSA`, AuthKey Rotation)** | Decouple `AccountAddress` from `AuthenticationKey` (`AIP-137`) + deterministic 32-byte BIP-39 `ML-DSA` seeds + `SLH-DSA-128s` vaults. | `AuthRegistryContract (#14)` decouples Zenon's 20-byte `types.Address` from its active PQ key so locked `Stake`, `Pillar`, and `Sentinel` slots rotate in place. |
| **Ethereum (`EIP-8051/8052`, Lean Consensus WHIR)** | `ML-DSA` & `Falcon` precompiles + `WHIR`/Plonky3 hash-based STARK aggregation for validator signatures and zkEVMs. | Validates **`WHIR` / `Plonky3` (`Keccak` / `Poseidon2` FRI-STARKs)** for `Zeno` batch proofs and PQ account-signature batch compression (`27x`). |
