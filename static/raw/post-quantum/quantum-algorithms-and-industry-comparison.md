---
id: quantum-algorithms-and-industry-comparison
title: "How Zenon Picked Its Quantum Algorithms & How It Compares to Other Blockchains"
sidebar_label: "Quantum Algos & L1 Comparison (Visual)"
sidebar_position: 1
---

# How Zenon Picked Its Quantum Algorithms & How It Compares to Other Blockchains

> **New to post-quantum cryptography?** Start with the jargon-free primer first: **[Post-Quantum Zenon Explained in Plain English](/docs/post-quantum/plain-english-overview)** (with visual charts, everyday analogies, and wallet upgrade walkthroughs).

:::tip Plain-English TL;DR (Click Any Graphic to Expand & Zoom)
* **Why not just pick one quantum algorithm?** Because no single post-quantum signature wins on every trade-off. Zenon Phase 1 pairs **NIST-standardized lattice signatures** (`ML-DSA-44` for everyday wallets + compact `FN-DSA-512` for fast consensus and instant mobile verification) with **pure hash-based safety nets** (`SLH-DSA-128s` for cold vaults and `XMSS` for emergency validator backup).
* **Are they NIST recommended?** **Yes.** Every primitive in Zenon's stack is either a **finalized NIST standard** (`FIPS 204`, `FIPS 205`, `FIPS 203`, `SP 800-208`, `FIPS 202`) or an **active NIST-selected draft** (`Draft FIPS 206` for `FN-DSA-512`, explicitly guarded with provisional version IDs).
* **Built for iPhone proof verification:** Validators do not need to run on tiny hardware, but **everyday users need to verify balances, STARK receipts, and consensus Quorum Certificates directly on an iPhone** without trusting a centralized RPC server. Keeping signatures compact (`666 B` consensus sigs) and proofs tiny (`1.2 KB` state proofs, `< 1 ms` pure-SHA3 STARKs on Apple Silicon / `<= 3.5 ms` on Cortex-A76) makes direct phone verification effortless.
* **Keep your seed, address, and stakes:** Like Sui and Aptos, Zenon rotates keys **in place** (`AuthRegistry #14`) — holders keep their exact 24-word recovery phrase, existing address, and locked Stakes/Pillars/Sentinels. Even untouched wallets can rescue funds years later via pure-hash zero-knowledge proofs (`Ed25519-PoKoS`).
:::

---

## 1. Why Zenon Uses a 4-Tool NIST Toolkit (Not Just One Algorithm)

Today's blockchains rely on elliptic-curve signatures (`Ed25519`, `secp256k1`, `BLS12-381`) that are tiny (`64 B`) and fast, but completely broken by a future Cryptographically Relevant Quantum Computer (CRQC) running Shor's algorithm.

Post-quantum signatures involve real engineering trade-offs between **signature size**, **verification speed**, **implementation simplicity**, and **mathematical diversity**. Rather than forcing every role onto one compromised algorithm, Zenon Phase 1 tags every key and signature with a 1-byte algorithm ID (`algID`) and assigns each NIST standard to the job it does best:

![How Zenon Picked Its Quantum-Safe Toolkit — NIST Standards Explained](/img/phase1/02-zenon-pq-suite-for-humans.svg)

### Each Tool in Plain English

1. **`ML-DSA-44` (`0x01`, CRYSTALS-Dilithium) — The Everyday Workhorse**
   * **What it protects:** Default user wallets and P2P node identities.
   * **Why it won:** It is **NIST's primary general-purpose post-quantum signature standard (Final FIPS 204)**. It uses straightforward integer math (no floating-point edge cases), caches public keys on-chain (`AccountStore[0x09]`) to shrink repeat transactions by `35.16%`, and ships natively inside **Go 1.27+'s standard library (`crypto/mldsa`)** — zero third-party crypto dependencies.
2. **`FN-DSA-512` (`0x02`, Falcon) — The Compact Speedster**
   * **What it protects:** Phase 1B 1-second Meta-DAG consensus (`Momentum-Mahi`) and an opt-in compact wallet tier.
   * **Why it won:** Signatures are **`3.6×` smaller** than `ML-DSA-44` (`666 B` vs `2,420 B`) and verify in **`~35 µs`** using pure-integer NTT math (zero floating-point instructions during verification). That keeps validator mesh traffic under `4 Mbps` for 100 Pillars, halves Plasma costs for compact wallets, and lets an **iPhone verify consensus Quorum Certificates in under a millisecond**.
   * **Honest Draft Guardrail:** Because NIST FIPS 206 is still finalizing, `0x02` is explicitly marked **provisional** and pinned to `fn-dsa v0.3` test vectors. Algorithm IDs are immutable once live — if final FIPS 206 adjusts wire bytes, Zenon cleanly allocates a fresh ID (`0x05`) instead of breaking existing keys.
3. **`SLH-DSA-SHAKE-128s` (`0x03`, SPHINCS+) — The Hash-Only Safe**
   * **What it protects:** Long-term cold vaults, treasuries, and network governance (`SporkAddress`).
   * **Why it won:** Built **100% from Keccak (`SHAKE256`) hashing — zero lattice assumptions**. Even in the worst-case scenario where a future math breakthrough weakened lattice cryptography, cold vaults and governance remain completely untouched. The trade-off is larger signatures (`7,856 B`), which barely matters for rare, high-value vault spends.
4. **`XMSS-SHAKE_22_256` (`0x04`) + `ML-KEM-768` + Pure-`SHA3` STARKs — Belt + Suspenders**
   * **`XMSS` (NIST SP 800-208):** Gives validator consensus its own zero-lattice emergency fallback (`2 Hz` degraded pace with `fdatasync` WAL leaf protection) so the chain can keep finalizing even if lattices were ever compromised.
   * **`ML-KEM-768` (Final FIPS 203):** Runs inside Go's native `X25519MLKEM768` TLS 1.3 handshake on Day 1, blocking *Harvest-Now-Decrypt-Later* eavesdropping on node traffic immediately.
   * **Pure `SHA3-256` `WHIR-SHA3-v1` STARKs (`0x10`):** Powers dormant wallet seed rescue (`Ed25519-PoKoS`) and `Zeno` rollup settlement using only `FIPS 202` `SHA3-256` — zero elliptic-curve pairings (`BN254`) and zero newer algebraic hashes (`Poseidon2`).

---

## 2. Why This Matters for Mobile (iPhone) Proof Verification

A Pillar validator can run on standard server hardware — decentralizing Zenon does **not** require forcing every validator onto a pocket board. What truly protects everyday sovereignty is **making sure an iPhone can verify the chain itself without trusting any centralized server or RPC provider**:

* **Instant Balance & State Proofs (`1.2 KB`):** Every Momentum commits a canonical `SHA3-256` Sparse Merkle Tree (`smt-v1`) `StateRoot`. Your phone checks a `1.2 KB` proof directly against the header.
* **Sub-Millisecond Consensus Checks (`FN-DSA-512`):** Compact `666 B` Quorum Certificate signatures mean a mobile wallet downloads only **`~16.4 MB/year`** of `EpochTerminalQC` checkpoints and verifies each certificate in `< 1 ms` with pure-integer arithmetic.
* **Rescue Proofs (`~122 KiB`):** The seed-rescue proof has `~143` classical / `~72` quantum bits of [proven strength](/docs/post-quantum/ed25519-pokos-seed-rescue#proof-strength-and-parameters). It currently verifies in `~6.2 ms` on an Apple M5 Max; faster verification remains a target.
* **Fast Rollup Proofs (target: `< 1 ms` on iPhone / `<= 3.5 ms` on Pi 5):** Pure-`SHA3-256` `WHIR-SHA3-v1` STARK receipts (`57–86 KiB` at full `2^-128` QROM security, `<= 128 KiB` hard cap, `MaxSHA3KeccakPermutations = 8,000`) verify in sub-millisecond time on modern Apple Silicon with `FEAT_SHA3` (`<= 3.5 ms` worst-case on Cortex-A76) — zero elliptic curves, zero trusted setups.

---

## 3. NIST Standardization Status at a Glance

| Zenon Role (`algID`) | Algorithm | NIST Standard | Status | Math Family |
|---|---|---|---|---|
| **Default Wallets & P2P ID** (`0x01`) | `ML-DSA-44` (Dilithium) | **FIPS 204** | **Final Standard** (Aug 2024) — Primary NIST recommendation | Lattice (Module-LWE / SIS) |
| **Compact Tier & Consensus** (`0x02`) | `FN-DSA-512` (Falcon) | **Draft FIPS 206** | **NIST-selected / Draft** (pinned provisional; immutable `algID`) | Lattice (NTRU) |
| **Cold Vaults & Governance** (`0x03`) | `SLH-DSA-SHAKE-128s` (SPHINCS+) | **FIPS 205** | **Final Standard** (Aug 2024) — Stateless hash backstop | Hash-based (Stateless) |
| **Emergency Consensus** (`0x04`) | `XMSS-SHAKE_22_256` | **SP 800-208** | **Final Recommendation** (Oct 2020) | Hash-based (Stateful) |
| **P2P TLS & `AVSS` Encryption** | `ML-KEM-768` (Kyber) | **FIPS 203** | **Final Standard** (Aug 2024) — Primary NIST KEM | Lattice (Module-LWE) |
| **Hashing, `smt-v1` & STARKs** (`0x10`) | `SHA3-256` / `SHAKE256` | **FIPS 202** | **Final Standard** (2015) | Symmetric / Sponge |

---

## 4. How Zenon Compares to Other Blockchains

Across the industry, major Layer-1 ecosystems are converging on the exact same core lessons — **NIST standards, accounts-first phasing, decoupled in-place key rotation, and hash-based fallbacks** — while making very different trade-offs around hardware, throughput, and dormant wallet recovery.

![How Zenon's Quantum Upgrade Compares to Other Blockchains](/img/phase1/03-pq-blockchain-comparison.svg)

### Where Zenon Aligns with Peer L1s — and Where It Goes Further

1. **Accounts First, Consensus Second (Same Sequence as Solana & Sui):**
   * User funds face the immediate *long-exposure key* risk, so upgrading wallets and in-place key rotation (`Phase 1A`) ahead of the consensus overhaul (`Phase 1B`) protects holders first while keeping every upgrade independently testable.
2. **Dual-Family Resilience (Same Core Pattern as Sui):**
   * Pairing a fast **lattice default** (`ML-DSA`) with a **pure-hash vault option** (`SLH-DSA`) prevents a single mathematical breakthrough from compromising long-term savings — while avoiding the `7.9 KB` everyday transaction bloat of a hash-only design like Aptos `AIP-137`.
3. **In-Place Key Rotation Without Moving Funds (Same UX as Sui & Aptos):**
   * Through [`AuthRegistryContract (#14)`](/docs/post-quantum/addresses-and-key-derivation), users, Pillars, and Sentinels attach a quantum-safe key directly to their existing `z1...` address without unstaking, revoking collateral, or migrating balances (unlike UTXO chains like Bitcoin where coins must be moved into new outputs).
4. **End-to-End Quantum Closure (`Spork #14`) & Compressed Dormant Rescue:**
   * Zenon adopts the same **`Ed25519-PoKoS`** seed-rescue insight pioneered by Solana/Anza (`~400 KB` uncompressed prototype), compressing the proof to `~122 KiB` with `WHIR-SHA3-v1` (`~143` classical / `~72` quantum bits proven, `≤ 128 KiB` cap) and binding the full `32 B` `pubKey_A` for exposed accounts via an `O(1)` legacy exposure resolver.
   * Beyond wallets, `Spork #14` explicitly closes **every remaining curve surface**: P2P transport (`X25519MLKEM768` + `ML-DSA-44`), legacy embedded-contract ECDSA paths (`BridgeContract`, `SwapContract`, `PtlcContract`), and post-CRQC genesis history forgery via a Bitcoin-anchored **`SunsetAnchorCheckpoint`** bounded by `MaxPreCRQCBitcoinHeight`.

---

## Dive Deeper into the Technical Specifications

* **Ready to build?** [`go-zenon-v1` Post-Quantum Validator Implementation Spec (`ZNN-IMP-PQ-V1`)](/docs/post-quantum/go-zenon-v1-pq-implementation-spec)
* **How wallets & Pillars rotate in place:** [0x02 PQ Addresses & `AuthRegistryContract (#14)`](/docs/post-quantum/addresses-and-key-derivation)
* **Exact byte sizes, Go 1.27 APIs & STARK math:** [NIST Post-Quantum Signatures & `WHIR-SHA3-v1` STARKs](/docs/research/pq-signatures-and-pure-hash-starks)
* **Threat model & security bounds:** [Quantum Threat Model & Peer L1 Survey](/docs/research/quantum-threat-and-industry-survey)
