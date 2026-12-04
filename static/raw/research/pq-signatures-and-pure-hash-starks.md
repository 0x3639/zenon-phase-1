---
id: pq-signatures-and-pure-hash-starks
title: NIST Post-Quantum Signatures (Go 1.27+) & Pure-SHA3 WHIR-SHA3-v1 STARKs (v3)
sidebar_label: PQ Signatures & WHIR STARKs
sidebar_position: 4
---

# NIST Post-Quantum Signatures (`Go 1.27+`) & Pinned Pure-`SHA3-256` `WHIR-SHA3-v1` STARKs (`v3`)

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v3`):** Reconciling `ZDC-ZP1-HR-001` and `ZDC-QS-DEEZ-HR-001` (`B01, B07, M04, M11, N01`), **Zenon Phase 1 `v3`** locks exact `Go 1.27.4`-verified APIs, `GOFIPS140` startup self-tests, witness vs. total-block compression ratios, and multiproof STARK byte derivations:
> - **`0x01` `ML-DSA-44` (FIPS 204):** Primary wallet default via **`Go 1.27+`** `crypto/mldsa` (`mldsa.NewPublicKey(mldsa.MLDSA44(), rawPub)`, `GOFIPS140 != v1.0.0` KAT self-test `B01`).
> - **`0x02` `FN-DSA-512` (Pinned `draft-FIPS-206` + `fn-dsa v0.3` KATs `M04`):** `666 B` signature verified via pure-integer NTT (`mod 12289`); `0.59 ms` ideal / `0.9–1.4 ms` realistic 4-core Pi 5 QC verify.
> - **`0x03` `SLH-DSA-SHAKE-128s` (FIPS 205) & `0x04` Dual-Tree `XMSS-SHAKE_22_256` (SP 800-208):** Pure-Keccak governance/cold-vault tier and `2 Hz` (`2,884 B` sig) emergency validator profile.
> - **`0x10` `WHIR-SHA3-v1` (Pure-`SHA3-256` STARK):** `41–60 KiB` analytical multiproof size (`<= 128 KiB = 131,072 B` single-proof hard cap inside `256 KiB/s` lane), `100%` `FIPS-202 SHA3-256` (`0` `Poseidon2` / `0` `BN254`).

---

## 1. Byte-Exact Post-Quantum Signature Suite & Caching Savings (`B01, M04, N01`)

| Scheme (`algID`) | Standard & Pinned Revision | Seed | Public Key (`PK`) | Signature (`Sig`) | 1st-Reveal Witness (`PK+Sig`) | Cached Witness (`Sig`) | Witness Savings (`N01`) | Full-Block Savings (`306B` Base, `N01`) |
|---|---|:---:|---:|---:|---:|---:|---:|---:|
| `Ed25519` (`0x00`) | RFC 8032 *(Sunset in `1E`)* | `32 B` | `32 B` | `64 B` | `98 B` *(v2)* | `65 B` | `33.7%` | `8.2%` |
| **`ML-DSA-44` (`0x01`)** | **Final FIPS 204** (`Go 1.27+` `crypto/mldsa`) | **`32 B`** | **`1,312 B`** | **`2,420 B`** | **`3,734 B`** | **`2,421 B`** | **`35.16%`** (`-1,313 B`) | **`32.50%`** (`4,040 -> 2,727 B`) |
| **`FN-DSA-512` (`0x02`)** | **Draft FIPS 206** (`fn-dsa v0.3` KATs) | **`32–64 B`** | **`897 B`** | **`666 B`** | **`1,565 B`** | **`667 B`** | **`57.38%`** (`-898 B`) | **`48.00%`** (`1,871 -> 973 B`) |
| **`SLH-DSA-128s` (`0x03`)** | **Final FIPS 205** (`SHAKE256`) | **`48 B`** | **`32 B`** | **`7,856 B`** | **`7,890 B`** | **`7,857 B`** | `0.42%` (`-33 B`) | `0.40%` (`8,196 -> 8,163 B`) |
| **`XMSS-SHAKE_22` (`0x04`)** | **Final SP 800-208** *(Validator only)* | `32 B` | `64 B` | `2,884 B` | *(In manifest)* | `2,885 B` | — | — |
| `Hybrid Ed+MLDSA44` (`0x81`) | RFC 8032 `AND` FIPS 204 *(Sunset in `1E`)* | `64 B` | `1,344 B` | `2,484 B` | `3,830 B` | `2,485 B` | `35.12%` (`-1,345 B`) | `32.52%` (`4,136 -> 2,791 B`) |

*(Note `N01`: "1st-Reveal Witness" occurs on `Height == 1` for a fresh un-precommitted `0x02` account; accounts registered via `AuthRegistry` (`RotateKey`, `RescueWithPoKoS`, or `PrecommitKey`) omit `PublicKeyWire` even on their very first `v2` block!)*

### Normative Toolchain & Draft-Standard Rules (`B01, M04`)
1. **`Go 1.27+` `crypto/mldsa` & `GOFIPS140` Startup KAT (`B01` Verified):**
   * `go.mod` pins `go 1.27.0+` (`golang/go#77626` `[E1]`).
   * **Critical Go 1.27 Runtime Check:** In Go 1.27, `crypto/mldsa` returns an error if compiled/executed under legacy `GOFIPS140=v1.0.0` (requiring default `GOFIPS140=off` or `>=v1.26.0`). Therefore, `znnd` executes a mandatory deterministic `ML-DSA-44` sign/verify KAT at process startup and refuses to boot if `crypto/mldsa` is disabled!
2. **Provisional `FN-DSA-512` (`0x02`) Governance (`M04`):**
   * Because NIST FIPS 206 remains in draft development, `0x02` is explicitly marked **provisional** until final FIPS 206 publication and cross-client Go/Rust KAT qualification (`Gate G9`). Stored `0x02` `algID` semantics are immutable once activated on mainnet; any post-activation FIPS 206 wire delta allocates a fresh `algID = 0x05`.

---

## 2. Analytical Sizing & Qualification of `WHIR-SHA3-v1` (`B07, M10, M11`)

Why did Anza's experimental `ed25519-pokos` prototype (`[A]` in `ZDC-QS-DEEZ-HR-001`) report `~400,848 B`, whereas `WHIR-SHA3-v1` targets `45–95 KiB` (`<= 128 KiB` cap)?
* **Root Cause:** Anza's prototype emitted an **uncompressed single-stage inner STARK without an outer `WHIR` / high-blowup proximity-folding recursion stage**.
* **Analytical Multiproof Byte Calculation (`SHA3-256` `32 B` Digests, `16-Bit` Grinding -> `112-Bit` Query Security):**
  * **`WHIR` (`rate = 1/4`, `3` folding rounds at depths `[18, 14, 10]`, `~28` queries/round):** `~855` deduplicated multiproof sibling hashes (`26.7 KiB`) + `10.5 KiB` `GF(p^4)` evaluations + `4 KiB` headers = **`~41.2 KiB`**.
  * **`Plonky3` Step-4 `FRI` (`rate = 1/8`, `38` queries across depths `[18, 14, 10, 6]`):** `~1,176` multiproof hashes (`36.8 KiB`) + `19.0 KiB` evaluations + `4 KiB` headers = **`~59.8 KiB`**.
  * **Conservative `90 KiB` (`92,160 B`) Planning Figure & `128 KiB` (`131,072 B`) Hard Cap:** Leaves `2x–3x` headroom above analytical `WHIR` size while fitting cleanly inside `Momentum v4`'s `256 KiB/s` `ProofWitness` lane (`2.37M < 8.40M` plasma).
* **Qualification Honesty (`B07, M11`):** All guest row counts (`~45k` target for `R_PoKoS`) and prove/verify latencies (`~0.75 s` laptop prove, `<= 2.5 ms` Pi 5 verify) are **projected engineering targets**, NOT claimed prior measurements—mainnet activation of `Spork #10` (`PoKoS`) and `Spork #12` (`Zeno`) is strictly gated on physical Raspberry Pi 5 + client benchmarks under **`Gate ZP-Q20`**.
