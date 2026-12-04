---
id: pq-signatures-and-pure-hash-starks
title: NIST Post-Quantum Signatures & Pure-Hash WHIR / Plonky3 STARKs
sidebar_label: PQ Signatures & Pure-Hash STARKs
sidebar_position: 4
---

# NIST Post-Quantum Signatures & Pure-Hash `WHIR` / `Plonky3` STARKs

> **60-Second TL;DR:** **Zenon Phase 1** standardizes a **3-tier NIST signature suite** plus **1 transparent pure-hash proof system**—achieving `>= 128-bit` post-quantum security across accounts, consensus, and `Zeno` rollups with **zero elliptic curves and zero trusted setups**:
> - **`0x01` `ML-DSA-44` (FIPS 204):** Primary wallet & hardware-signer default (native Go 1.26 stdlib `crypto/mldsa`, 32B seed, zero CGo).
> - **`0x02` `FN-DSA-512` (FIPS 206):** Compact (`666 B` sig) pure-integer NTT tier—**mandatory default for Meta-DAG validator vertices (`PQ-01`)** and high-frequency accounts.
> - **`0x03` `SLH-DSA-SHAKE-128s` (FIPS 205):** Stateless pure-Keccak (`SHAKE256`) fallback (`0` lattice assumptions) for `SporkAddress`, `Settlement` admin, and cold vaults (plus optional epoch-bound `XMSS-SHAKE` validator keys).
> - **`0x10` `WHIR-Plonky3-SHA3` (Pure-Hash FRI-STARK):** `~65–120 KiB` validity proof verified in **`~1.5–2.5 ms` in pure Go**, powering `Settlement.SubmitBatch` (`Zeno`), `AuthRegistry.RescueWithPoKoS`, and `27x` PQ signature batch compression!

---

## 1. Byte-Exact NIST Signature Comparison

| Scheme (`algID`) | Standard | Math Assumption | Seed | Public Key (`PK`) | Signature (`Sig`) | 1st-Tx Wire (`PK+Sig`) | PK-Cached Repeat Wire | 1-Core Verify |
|---|---|:---:|:---:|---:|---:|---:|---:|---:|
| `Ed25519` (`0x00`) | RFC 8032 | Twisted Edwards *(Shor-Broken)* | `32 B` | `32 B` | `64 B` | `96 B` | `65 B` | `~35 µs` |
| **`ML-DSA-44` (`0x01`)** | **FIPS 204** | Module-LWE (Cat. 2) | **`32 B`** | **`1,312 B`** | **`2,420 B`** | **`3,734 B`** | **`2,421 B`** | **`~45 µs`** |
| **`FN-DSA-512` (`0x02`)** | **FIPS 206** | NTRU Lattice (Cat. 1) | **`32–64 B`** | **`897 B`** | **`666 B`** | **`1,565 B`** | **`667 B`** | **`~35 µs`** |
| **`SLH-DSA-SHAKE-128s` (`0x03`)** | **FIPS 205** | **Pure Keccak (`SHAKE256`)** | **`48 B`** | **`32 B`** | **`7,856 B`** | **`7,890 B`** | **`7,857 B`** | **`~1,800 µs`** |
| `Hybrid Ed+MLDSA44` (`0x81`) | Hybrid | Curve + Module-LWE | `64 B` | `1,344 B` | `2,484 B` | `3,830 B` | `2,485 B` | `~80 µs` |
| `XMSS-SHAKE_20_256` *(Validator Epoch)* | SP 800-208 | **Pure Keccak Merkle Tree** | `32 B` + round `r` | `64 B` | `2,820 B` | `2,884 B` | `2,821 B` | `~450 µs` |

### Why Each Tier Has a Distinct Role in Phase 1

1. **Why `ML-DSA-44` (`0x01`) Is the Default for User Wallets (`Syrius` & Hardware Signers):**
   * Ships in **Go 1.26's standard library (`crypto/mldsa`)** with zero external dependencies and zero CGo.
   * Matches the exact `128-bit` quantum security ceiling of Zenon's `SHA3-256` ledger hashes and 24-word `BIP-39` seeds (`ML-DSA-65` inflates cached txs by `+37%` without raising end-to-end security above `SHA3-256`).
   * Signing uses simple 32-bit integer rejection sampling (`q = 8,380,417`), making constant-time Ledger/Trezor and `libznn` mobile signing trivial.
2. **Why `FN-DSA-512` (`0x02`) Is Mandatory for Meta-DAG Consensus (`PQ-01`) & High-Frequency Accounts:**
   * **3.6x Smaller Signatures (`666 B` vs. `2,420 B`):** In `Momentum-Mahi` (`10` rounds/s across `N = 100` Pillars = `1,000` vertices/s), `ML-DSA-44` consumes `20.5 Mbps` ingress and overflows the Sovereign Raspberry Pi 5 `25 Mbps` uplink! Switching `VertexSig` and `MomentumQC` to **`FN-DSA-512` (`666 B`)** cuts validator header wire to **`6.50 Mbps` at `N=100`** (`1.95 Mbps` at `N=30`) and keeps a `67-of-100` `MomentumQC` at **`44.6 KiB`** once per second (`0.36 Mbps`)!
   * **100% Deterministic Integer Verification:** IEEE-754 floating-point FFTs are used **only during keygen/signing—never during verification**. `VerifyFNDSA512` executes pure 16-bit/32-bit integer Number-Theoretic Transforms (`h * s2 + s1 == c mod 12289` and integer norm bound `||(s1, s2)||^2 <= floor(beta^2)`), producing bit-identical verdicts across `x86_64`, `arm64` (Pi 5), and `riscv64`.
3. **Why `SLH-DSA-SHAKE-128s` (`0x03`) Protects Governance & Cold Vaults:**
   * Stateless (immune to multi-device leaf-index reuse footguns of `XMSS`/`Winternitz`), `32-byte` public key, and relies **100% on `Keccak-f[1600]` (`SHAKE256`)**—surviving even a hypothetical algebraic breakthrough against all lattice cryptography!

---

## 2. Pure-Hash Validity Proofs: Why `WHIR` / `Plonky3` Replaces `BN254` Groth16 / PLONK (`PQ-03`)

In [`Zeno-L2` `ZK_VALIDITY` research (`R1`, `R4`)](https://github.com/Zeno-L2/zeno-docs), `SP1` and `RISC Zero` compress a `~200–300 KiB` STARK execution receipt into a `~260 B` Groth16 or `~868 B` PLONK SNARK over **`BN254`** solely to fit inside `go-zenon`'s legacy `16 KiB` `AccountBlock.Data` limit.

:::danger Why `BN254` Wrapping Is Unacceptable for Zenon Phase 1
1. **Zero Quantum Security (`0` bits under Shor):** A CRQC recovers the `BN254` discrete-log trapdoor from the public verifying key in polynomial time and **forges arbitrary `SubmitBatch` validity proofs**, draining 100% of `ZNN`, `QSR`, and `zBTC` held in `SettlementContract (#13)`!
2. **Trusted Setup & `98-bit` Classical Ceiling:** `R1` already flagged that `SP1`'s Groth16 ceremony had only 18 non-public participants ("Red" rating on L2BEAT), and `BN254`'s tower-NFS security is only `~100 bits` classically.
:::

### The Phase 1 Solution: Native Recursive `WHIR` / `Plonky3` Pure-Hash STARK Verification on L1

Instead of wrapping a post-quantum STARK inside a quantum-broken elliptic-curve SNARK just to save `80 KiB` of prunable witness space, **Zenon Phase 1 verifies the recursive compressed pure-hash STARK directly in Go (`internal/crypto/zkverify`)** via a dedicated prunable **`ProofWitness` field (`<= 256 KiB`)**:

| Proof System Property | `BN254` Groth16 / PLONK *(Rejected)* | **`WHIR` / `Plonky3` Recursive FRI-STARK (`0x10`)** *(Adopted)* |
|---|---:|---:|
| **Cryptographic Assumption** | `BN254` Elliptic Pairings + Trusted SRS | **Pure `SHA3-256` / `Keccak-f[1600]` + Reed-Solomon Proximity** |
| **Post-Quantum Security** | **`0 bits` (Broken by Shor)** | **`>= 128 bits` (Conjectured / Proven Proximity Bounds)** |
| **Trusted Setup Ceremony** | Required (Toxic Waste Risk) | **None (`100%` Transparent Public Coins)** |
| **Serialized Proof Size** | `260 – 868 B` | **`65 – 120 KiB`** *(carried in prunable `ProofWitness`, excluded from `StateRoot`)* |
| **Pure-Go Verify Time (Pi 5 / Desktop)** | `~2.2 – 4.5 ms` (pairings) | **`~1.4 – 2.6 ms`** *(pure `Keccak` Merkle paths + 31/64-bit field arithmetic!)* |
| **Shared L1 Consumers** | `Settlement` only | **Both `Settlement.SubmitBatch (#13)` AND `AuthRegistry.RescueWithPoKoS (#14)`!** |

### Bandwidth & Storage Impact on a Raspberry Pi 5 Pillar
* Even if `Zeno` domains (`d_wasm`, `d_zvm`, `d_btc`) settle **1 batch every `1.0 s` Momentum** (`90 KiB` proof), `90 KiB/s = 0.72 Mbps`—less than **`3%` of a Pi 5's `25 Mbps` uplink**!
* Inside that single `90 KiB` proof, a `Zeno` domain can verify **1,000+ `ML-DSA-44` user transactions** that would have required **`2.42 MB` (`19.4 Mbps`)** of individual L1 signatures—achieving a **`27x` post-quantum bandwidth compression** (`PQ-04`)!
* Because `ProofWitness` (like `AccountBlock.Signature`) is excluded from `AccountBlock.ComputeHash()` and `smt-v1` `StateRoot`, non-archival Pillars prune `ProofWitness` blobs after `FinalityRollbackWindow`, adding **`0 GB/year` of permanent NVMe bloat**.
