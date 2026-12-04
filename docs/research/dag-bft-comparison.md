---
id: dag-bft-comparison
title: "DAG-BFT Evaluation: Steelhead, Mahi-Mahi, Mysticeti, Starfish & Bluestreak (v2)"
sidebar_label: DAG-BFT & Bluestreak (v2)
sidebar_position: 5
---

# Comparative Evaluation: Narwhal/Tusk, Mysticeti, Starfish, Bluestreak, Mahi-Mahi & Steelhead (`v2`)

> **60-Second TL;DR:** Zenon Phase 1 (`v2`) enforces three simultaneous consensus requirements: **(1) Mandatory Asynchronous Liveness (`Whitepaper §IV-B`)**, **(2) Sovereign Raspberry Pi 5 Validation (`<= 25 Mbps` physical TX, `<= 15 Mbps` total control wire)**, and **(3) 100% Post-Quantum Security (`0` `BLS12-381` signatures or coins)**. Closing `ZDC-ZP1-HR-001` Findings **`M01`** and **`B01–B04`**, Phase 1 pairs **Source-Native `Steelhead` (`Profile B`, `3Δ` healthy commits)** + **Source-Native `Mahi-Mahi` (`Profile C-AS`, `5Δ` async progress)** over a **direct 1-hop validator mesh (`3.83–7.65 Mbps` framed TX)** with **Continuous Pipelined `HashRand` + RLC Module-SIS `AVSS` over `GF(2^256)`**.

---

## 1. Exact Control-Plane RX & TX Accounting on a Direct 1-Hop Validator Mesh (`M01` Closed)

![DAG Ancestry Topologies: Raw Dense vs. Compact-Dense vs. Bluestreak Sparse](/img/dag/dense-vs-compact-vs-sparse.svg)

Addressing `ZDC-ZP1-HR-001 (M01)`: in a naive 6-peer GossipSub mesh where every Pillar re-forwards all `990` received vertices/s (`990 * 840 B * 6 * 8`), egress hits **`39.92 Mbps`**, overflowing a Pi 5's `25 Mbps` uplink!

**Normative `v2` Topology (`N <= 100` Pillars) — Direct 1-Hop Point-to-Point Validator Mesh:**
* Just like `Mysticeti` and `Starfish` validator meshes, each active Pillar sends **only its own authored vertex** directly (`1-hop` over persistent `X25519MLKEM768` streams) to the `N - 1` active Pillars (**zero multi-hop GossipSub vertex re-forwarding!**).
* Using exact `840-byte` non-coin vertices (`96B` header + `13B` bitmap + `64B` roots + `667B` `FN-DSA-512` sig) and `1.15x` transport framing (`1` Mbps = `10^6` bits/s):

| Topology & Round Pace (`FN-DSA-512` + `50B` Bitmap) | Vertex Size | Raw RX (`N-1` peers) | Framed RX (`1.15x`) | Framed 1-Hop TX (`N-1` peers) | Fits Pi 5 (`100 RX / 25 TX / 15 Control Mbps`)? |
|---|---:|---:|---:|---:|:---:|
| `N = 30`, `10 Hz` (`1-hop` direct mesh) | `831 B` | `1.928 Mbps` | `2.217 Mbps` | **`2.217 Mbps`** | **PASSES (`12.8 Mbps` control headroom)** |
| **`N = 100`, `5 Hz` Default WAN Pace (`1-hop` mesh)** | **`840 B`** | `3.326 Mbps` | `3.825 Mbps` | **`3.825 Mbps`** | **PASSES (`11.1 Mbps` control headroom)** |
| **`N = 100`, `10 Hz` Max Pace (`1-hop` mesh)** | **`840 B`** | `6.653 Mbps` | `7.651 Mbps` | **`7.651 Mbps`** | **PASSES (`7.3 Mbps` headroom for QC/AVSS/recovery)** |
| *Rejected:* `N = 100, 10 Hz` 6-Peer GossipSub Relay | `840 B` | `39.92 Mbps` | `45.90 Mbps` | **`47.55 Mbps`** | **FAILS (`M01` countermodel — forbidden!)** |
| **Emergency `XMSS-SHAKE_22` (`0x04`) at `2 Hz` (`M04`)** | **`3,058 B`** | `4.844 Mbps` | `5.570 Mbps` | **`5.570 Mbps`** | **PASSES (`2 Hz` degraded emergency pace)** |

*(For `N = 200–400+` future committees, validators either use `Q1` Sentinel fanout trees or **`Bluestreak` Sparse DAG (`Profile P3`)** once qualified with a weighted PQ async coin under `ZP-Q14`.)*

---

## 2. Protocol Evaluation & Renewable Post-Quantum Common Coin (`B01–B04`, `H10` Addressed)

1. **Certified DAGs (`Narwhal + Tusk` `[R2]`):** Rejected for per-vertex `MomentumPQQC` overhead (`44.6 KiB` on every vertex = `357 Mbps`); retained only at the `1 Hz` public `Momentum v4` certification boundary (`0.65 Mbps` framed `H09`).
2. **Partial-Synchrony Uncertified DAGs (`Mysticeti-C`, `Starfish-Speed`, `Bluestreak`):** Retained as testbed controls and `N > 400` research tracks (`ZDC-MM-ER-01 §9.1`), ineligible standalone without an asynchronous coin.
3. **Source-Native `Steelhead` (`Profile B` `[R31]`) + `Mahi-Mahi` (`Profile C-AS` `[R6]`) with Renewable PQ `AVSS` (`B01–B03` Fixed):**
   * **Continuous In-Band Coin-Free `RBC` Replenishment (`B03`):** Instead of a finite `32,768`-wave bank, `AVSS` deals small **`B_batch = 256`-wave banks (`32 MiB`/dealer `B02`)** over `SHA3-256` Reliable Broadcast (`RBC`, requiring **zero coins**), automatically dealing bank `b + 2` as soon as bank `b` consumes its `64th` coin.
   * **`O(1)` RLC Module-SIS Aggregate Authentication (`B01`):** Shares live in **`GF(2^256)` (`32 B`, `H05`)** committed under additively homomorphic FIPS-204-ring Module-SIS commitments; a Pillar reveals its `s_j` summed shares plus **one `1,280 B` Fiat-Shamir Random Linear Combination (`RLC`) opening** (`~2.53 KiB` average reveal, `~14.06 KiB` for a 10% whale).
   * **Explicit Refinement Proof Obligation (`H10`):** Because quantized `M = 4,096` voting, compact `50B` bitmaps, and `GF(2^256)` `AVSS` extend upstream equal-weight `Steelhead`/`Mahi-Mahi`, mainnet activation is gated on formal refinement mapping and differential trace equivalence (`G3–G5`, `ZP-Q11–Q13`).
