---
id: dag-bft-comparison
title: "DAG-BFT Evaluation: Steelhead, Mahi-Mahi, Mysticeti, Starfish & Bluestreak"
sidebar_label: DAG-BFT & Bluestreak Evaluation
sidebar_position: 5
---

# Comparative Evaluation: Narwhal/Tusk, Mysticeti, Starfish, Bluestreak, Mahi-Mahi & Steelhead (Post-Quantum Edition)

> **60-Second TL;DR:** Zenon Phase 1 enforces three simultaneous consensus requirements: **(1) Mandatory Asynchronous Liveness (`Whitepaper §IV-B`)**, **(2) Sovereign Raspberry Pi 5 Validation (`<= 25 Mbps` up, `<= 15 Mbps` control wire)**, and **(3) 100% Post-Quantum Security (`0` `BLS12-381` signatures or threshold coins)**. Evaluating all modern DAG-BFT families selects **Source-Native `Steelhead` (`Profile B`, `3Δ` `~350 ms` fast path)** backed by **Source-Native `Mahi-Mahi` (`Profile C-AS`, `5Δ` asynchronous progress)** using **`FN-DSA-512` (`666 B`)** vertex signatures, **`50 B` ordered parent bitmaps**, and a **Post-Quantum `HashRand` / Shamir `AVSS` Common Coin**.

---

## 1. Dense vs. Compact-Dense vs. Sparse DAG Topologies Under Post-Quantum Signatures

![DAG Ancestry Topologies: Raw Dense vs. Compact-Dense vs. Bluestreak Sparse](/img/dag/dense-vs-compact-vs-sparse.svg)

Separating **logical causal ancestry** from **wire serialization** (`Frontier` Paper 02 `[R27]` + IOTA **Bluestreak** `ePrint 2026/898` `[R32]`) becomes even more decisive once post-quantum validator signatures replace `64 B` `Ed25519` (`PQ-01`):

| DAG Serialization & PQ Signature Pairing (`10 Hz` rounds) | Vertex Wire Size | Ingress at `N = 30` Pillars | Ingress at `N = 100` Pillars | Ingress at `N = 400` (`4 Hz`) | Fits Pi 5 (`100 RX / 25 TX Mbps`)? |
|---|---:|---:|---:|---:|:---:|
| Raw Explicit Parents + `ML-DSA-44` (`2,420 B`) | `4.6 – 11.4 KiB` | `11.0 Mbps` | `37.1 Mbps` | `146+ Mbps` | **FAILS (`PQ-01`)** |
| Compact `50B` Bitmap + `ML-DSA-44` (`2,420 B`) | `2,566 B` | `6.16 Mbps` | `20.53 Mbps` | `32.8 Mbps` | **Marginal / Fails TX Fanout** |
| **Compact `50B` Bitmap + `FN-DSA-512` (`666 B`)** *(Adopted)* | **`812 B`** | **`1.95 Mbps`** | **`6.50 Mbps`** | **`10.4 Mbps`** | **PASSES (`N = 30..400`)** |
| **Sparse `Bluestreak` (`<= 2` refs) + `FN-DSA-512` (`666 B`)** | **`~800 B` ord.** | `1.92 Mbps` | `6.40 Mbps` | **`~10.2 Mbps`** *(constant `O(1)` ord.)* | **PASSES (`N = 500–1,000+`)** |

---

## 2. Protocol-by-Protocol Evaluation

### 2.1 Certified Asynchronous DAGs (`Narwhal + Tusk` `[R2]`, `Bullshark` `[R3]`)
* Requires `2f + 1` Quorum Certificate signatures on *every* vertex in *every* round (`6–9Δ ≈ 3,000 ms` commit latency). Under `FN-DSA-512`, attaching a `67-of-100` QC (`44.6 KiB`) to every vertex at `1,000` vertices/s would consume **`357 Mbps`**!
* **Verdict:** Retain the **Sentinel/Worker payload dispersal split**, reject per-vertex certification (`MomentumQC` is attached **only once per second** on the projected `Momentum v4` header = `0.36 Mbps`!).

### 2.2 Partially Synchronous Uncertified DAGs (`Mysticeti-C` `[R4]`, `Starfish-Speed` `[R33]`, `Bluestreak` `[R32]`)
* **`Mysticeti-C`** (`3Δ`), **`Starfish-Speed`** (push pacemaker + inline Reed-Solomon shards cutting missing-parent pulls by `86%` on IOTA), and **`Bluestreak`** (`O(1)` ordinary parent refs for `N = 500–1,000+`) achieve ultra-low latency when the network is synchronous.
* **Why Insufficient Standalone (`ZDC-MM-ER-01 §9.1`):** All three rely on pre-known deterministic round leaders with **no asynchronous common coin**—an adaptive BGP/DDoS adversary delaying each round's leader stalls commits indefinitely until GST. `Bluestreak` remains our designated `N > 400` research horizon once paired with a weighted PQ async coin proof.

### 2.3 Pure Asynchronous Uncertified DAG: `Mahi-Mahi` (`Profile C-AS` `[R6]`) + PQ `HashRand` Coin (`PQ-02`)
* **Mahi-Mahi** (`IEEE ICDCS 2025`, `arXiv:2410.08670v2` `[R6]`) advances rounds clocklessly as soon as `>= zeta_E` stake arrives (`1Δ/round`) and overlaps 5-round waves (`Propose → Vote → Boost → Ack → Coin Reveal`).
* **Post-Quantum Upgrade (`PQ-02`):** Classical Mahi-Mahi uses a `BLS12-381` threshold signature coin, which Shor's algorithm breaks. Phase 1 replaces `BLS12-381` with a **Post-Quantum `HashRand` / Shamir `AVSS` Common Coin (`SHA3-256` Merkle commitments + `ML-KEM-768` encrypted `(f+1, N)` Shamir shares over `GF(2^128)` locked at `Joint-Epoch Freeze e-2`)**:
  * Nobody knows wave `w`'s coin value during rounds `Propose..Ack`.
  * In the reveal round, `f + 1` honest Pillars reveal their pre-committed Shamir shares (`32 B` share + `~320 B` `SHA3-256` Merkle path), uniquely reconstructing `Coin_w = SHA3-256(Reconstruct(shares))` with **zero grinding/bias** and **100% post-quantum security**!

### 2.4 Adaptive Shared-DAG Asynchronous Hybrid: `Steelhead` (`Profile B` `[R31]`)
* Published by the Mysticeti & Mahi-Mahi authors (`arXiv:2609.30163v2` `[R31]` with Lean 4 mechanized proofs), **Steelhead** runs two disjoint reading domains over one uncertified DAG:
  1. **`LEDGER` Domain:** Commits optimistically in **`3Δ` (`~350 ms`)** via `Mysticeti-C` rules during healthy intervals (`k_j > 1`), emitting **zero coin-reveal shares** on optimistic slots!
  2. **`CONTROL(scan_id)` Domain:** Runs an asynchronous `Mahi-Mahi` control scan observing whether agreed `LEDGER` output advanced; if an attacker stalls optimistic leaders, `Steelhead` deterministically steps **`k_{j+1} = 1` (`100%` PQ `Mahi-Mahi` coin mode)** at the next interval boundary without wall-clock timeouts or view-change storms.

---

## 3. Summary Decision Matrix (`Zenon Phase 1`)

| Candidate Profile | Healthy Commit | Under Async / BGP Attack | PQ Control Wire (`N=30..100`, `FN-DSA-512` + `50B` Bitmap) | Phase 1 Disposition |
|---|---|---|---|---|
| **`Profile B`: PQ `Steelhead`** | **`3Δ` (`~350 ms`)** | **`5Δ` PQ `HashRand` Coin** (`k → 1`) | **`1.95 – 6.50 Mbps`** | **#1 Primary Phase 1B Engine** |
| **`Profile C-AS`: PQ `Mahi-Mahi`** | `4–5Δ` (`~550–650 ms`) | **`5Δ` PQ `HashRand` Coin** | **`2.10 – 7.10 Mbps`** | **#2 Guaranteed Pure-Async Fallback** |
| **`Profile C-PS`: `Mysticeti-C` / `Starfish`** | `3–4Δ` | Stalls until GST | `1.95 – 6.50 Mbps` | **Testbed Controls Only** *(ineligible standalone)* |
| **`Profile P3`: PQ `Bluestreak` Sparse** | `4.5Δ` | Stalls until GST | `~1.9 – 6.4 Mbps` (`O(1)` ord.) | **`N > 400` Horizon** *(awaits weighted PQ async coin)* |
