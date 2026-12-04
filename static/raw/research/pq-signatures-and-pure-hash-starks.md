---
id: pq-signatures-and-pure-hash-starks
title: NIST Post-Quantum Signatures & Pinned Pure-SHA3 WHIR STARKs (v2)
sidebar_label: PQ Signatures & WHIR STARKs
sidebar_position: 4
---

# NIST Post-Quantum Signatures & Pinned Pure-`SHA3-256` `WHIR` STARKs (`v2`)

> **60-Second TL;DR:** Closing `ZDC-ZP1-HR-001` Findings **`M12`**, **`M10`**, **`M02`**, **`M03`**, and **`H02`**, **Zenon Phase 1 (`v2`)** pins exact toolchain, standard revisions, and proof-verifier boundaries:
> - **`0x01` `ML-DSA-44` (FIPS 204):** Primary wallet default via **Go 1.27+** standard library `crypto/mldsa` (`#77626` `[E1]`, `CGO_ENABLED=0`).
> - **`0x02` `FN-DSA-512` (Pinned Draft FIPS 206 + `c-fn-dsa` Vectors):** `666 B` signature verified via pure-integer NTT (`mod 12289`); `0.59 ms` ideal 4-core work for a 67-signer `MomentumPQQC` (`M03`).
> - **`0x03` `SLH-DSA-SHAKE-128s` (FIPS 205) & `0x04` Dual-Tree `XMSS-SHAKE_22_256` (SP 800-208):** Pure-Keccak (`SHAKE256`) governance/cold-vault tier and `2 Hz` degraded emergency validator profile (`M04`).
> - **`0x10` `WHIR-SHA3-v1` (Pure-`SHA3-256` FRI/WHIR STARK):** `<= 128 KiB` (`131,072 B`) single-proof ceiling inside a dedicated `256 KiB/s` `ProofWitness` lane (`H02`); **uses `FIPS-202 SHA3-256` at every Merkle & recursion layer** (no unproved algebraic inner hashes `M10`), gated by independent security audit & Pi 5 benchmarks (`ZP-Q18`).

---

## 1. Byte-Exact Post-Quantum Signature Suite & Toolchain Pins (`M12`, `M04` Closed)

| Scheme (`algID`) | Standard & Pinned Revision | Seed | Public Key (`PK`) | Signature (`Sig`) | 1st-Tx Wire (`PK+Sig`) | PK-Cached Repeat Wire | 1-Core Reference Verify |
|---|---|:---:|---:|---:|---:|---:|---:|
| `Ed25519` (`0x00`) | RFC 8032 *(Sunset in Phase 1E)* | `32 B` | `32 B` | `64 B` | `96 B` | `65 B` | `~35 µs` |
| **`ML-DSA-44` (`0x01`)** | **Final NIST FIPS 204** (`Go 1.27+` `crypto/mldsa` `[E1]`) | **`32 B`** | **`1,312 B`** | **`2,420 B`** | **`3,734 B`** | **`2,421 B`** | **`~45 µs`** |
| **`FN-DSA-512` (`0x02`)** | **Draft NIST FIPS 206 (`ipd-v1`)** + Pornin `fn-dsa` `v0.3` vectors | **`32–64 B`** | **`897 B`** | **`666 B`** | **`1,565 B`** | **`667 B`** | **`~35 µs`** |
| **`SLH-DSA-SHAKE-128s` (`0x03`)** | **Final NIST FIPS 205** (`internal/crypto/keccak.go`) | **`48 B`** | **`32 B`** | **`7,856 B`** | **`7,890 B`** | **`7,857 B`** | **`~1,800 µs`** |
| **`XMSS-SHAKE_22_256` (`0x04`)** | **Final NIST SP 800-208** *(Dual-key `2 Hz` emergency validator)* | `32 B` + `u32 idx` | `64 B` | `2,884 B` | `2,949 B` | `2,885 B` | `~480 µs` |
| `Hybrid Ed+MLDSA44` (`0x81`) | RFC 8032 `AND` FIPS 204 *(Retired in Phase 1E `M09`)* | `64 B` | `1,344 B` | `2,484 B` | `3,830 B` | `2,485 B` | `~80 µs` |

### Normative Conformance & Draft-Standard Governance (`M12` Fix)
1. **Go Toolchain Floor (`Go 1.27+`):** Public `crypto/mldsa` was added in **Go 1.27** (`#77626` `[E1]`). Phase 1A pins `go 1.27.0+` in `go.mod` (`crypto/mldsa` + `crypto/mlkem` verified against NIST ACVP vectors).
2. **`FN-DSA-512` Draft-to-Final Pinning:** Because NIST FIPS 206 (`FN-DSA`) transitioned through Initial Public Draft, `algID = 0x02` is pinned to frozen padded `666-byte` signature / `897-byte` public-key encodings and domain-prefix specification (`fn-dsa` `v0.3` byte-exact KATs across Go and Rust). If final FIPS 206 alters the domain-separation header byte prior to `Spork #10`, `algID = 0x02` adopts final FIPS 206 before mainnet activation; if altered post-activation, a versioned `algID = 0x05` is allocated cleanly without mutating `0x02`.
3. **Normalized `MomentumPQQC` Verification Work (`M03` Fix):** At `~35 µs`/sig single-core, verifying a `67`-signature `FN-DSA-512` `MomentumPQQC` requires `67 * 35 µs = 2.345 ms` total CPU work, or **`0.59 ms` ideal 4-core wall-clock bound** (`~0.8–1.2 ms` target on physical Cortex-A76 Pi 5 under `ZP-Q13`).

---

## 2. Consensus-Complete Pure-`SHA3-256` `WHIR` STARK Specification (`M10`, `H02`, `M02` Closed)

To eliminate `Zeno` `R1`'s quantum-broken `BN254` pairing wrapper (`PQ-03`) **without** relying on unverified custom parameters or inner algebraic hashes (`M10`), Phase 1 (`v2`) freezes the normative proof profile **`WHIR-SHA3-v1` (`proofAlgID = 0x10`)**:

| Parameter | Frozen `WHIR-SHA3-v1` Specification (`ZP-Q18` Target) |
|---|---|
| **Base & Extension Field** | `KoalaBear` (`p = 2^31 - 2^24 + 1`) with degree-`4` binomial extension `GF(p^4)` (`~124-bit` field challenge space, boosted via `2`-challenge repetition to `> 128-bit` soundness error). |
| **Merkle & Sponge Hash (ALL Layers)** | **`FIPS-202 SHA3-256` / `Keccak-f[1600]` exclusively across inner guest recursion AND outer `WHIR` layers** (algebraic hashes such as `Poseidon2` are **excluded** from `0x10` so soundness never rests on algebraic Gröbner/interpolation conjectures `H05, M10`). |
| **Fiat-Shamir & Grinding** | `SHAKE256("zenon-whir-fs:v1" \|\| be_u64(chainId) \|\| vkeyId[32] \|\| publicInputsDigest[32])` + `16-bit` proof-of-work grinding witness inside the transcript; QROM soundness reduction documented under `ZP-Q18`. |
| **Hard Byte Envelope (`H02`, `M02`)** | **`MaxSingleProofWitnessBytes = 131,072` (`128.0 KiB`)**; **`MaxProofWitnessBytesPerMomentum = 262,144` (`256.0 KiB/s` = `2.097 Mbps`)**. Standard `90 KiB` (`92,160 B`) proof = **`0.737 Mbps` raw** at `1` proof/s (`M02`). |
| **Versioned Verifier Registry** | Keyed by `(proofAlgID, vkeyId)` so proof-system upgrades (`0x11`, etc.) rotate cleanly under `MinRuntimeUpgradeDelay` without hard-coding a single vendor crate into consensus forever (`M10`). |
| **Implementation Qualification (`ZP-Q18`)** | Mainnet activation requires pinned reference + Go/Rust verifier commits, independent cryptographic audit, `10,000+` valid/malformed cross-language vectors, and measured Pi 5 CPU/RSS benchmarks (projected `~1.5–4.0 ms` verify, treated as a **qualification target**, not an unmeasured guarantee). |
