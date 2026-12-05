---
id: dag-bft-comparison
title: "DAG-BFT Evaluation: Steelhead, Mahi-Mahi, Mysticeti, Starfish & Bluestreak (v4)"
sidebar_label: DAG-BFT & HashRand-PQ (v4)
sidebar_position: 5
---

# Comparative Evaluation: Narwhal/Tusk, Mysticeti, Starfish, Bluestreak, Mahi-Mahi & Steelhead (`v4`)

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v4`):** Zenon Phase 1 enforces three simultaneous consensus requirements: **(1) Mandatory Asynchronous Liveness (`Whitepaper §IV-B`)**, **(2) Sovereign Raspberry Pi 5 Validation (`<= 25 Mbps` physical TX, `<= 15 Mbps` total control wire)**, and **(3) 100% Post-Quantum Security (`0` `BLS12-381` signatures or coins)**. Reconciling `ZDC-ZP1-HR-001` (`M01, B01–B04`) and Round-4 Finding **`R4-05`** (which caught the characteristic `2` vs `mod 8,380,417` mismatch and `361.8–1,981 Mbps` `RBC` blowup in `v2/v3`'s Module-SIS `RLC` coin), `v4` pairs **`Mahi-Mahi` (`Profile C-AS` non-overlapping `stride = 5` waves = `1.0 Hz` coin)** + **`ZP-Q11`-gated `Steelhead` (`Profile B`)** over a **direct 1-hop validator mesh (`3.83–7.65 Mbps` base TX)** with **100% Pure-`SHA3-256` `HashRand-PQ` (`M_coin = 256`, `GF(2^256)` salt-free `32B` shares, `0.69–1.34 Mbps` `AVID-FP` dealing, `1.49–2.54 Mbps` `1.0 Hz` reveal — `0` lattice assumptions even in `XMSS` emergency mode!)**.

---

## 1. Exact Control-Plane RX & TX Accounting on a Direct 1-Hop Validator Mesh (`M01` Closed)

![DAG Ancestry Topologies: Raw Dense vs. Compact-Dense vs. Bluestreak Sparse](/img/dag/dense-vs-compact-vs-sparse.svg)

Addressing `ZDC-ZP1-HR-001 (M01)`: in a naive 6-peer GossipSub mesh where every Pillar re-forwards all `990` received vertices/s (`990 * 840 B * 6 * 8`), egress hits **`39.92 Mbps`**, overflowing a Pi 5's `25 Mbps` uplink!

**Normative `v4` Topology (`N <= 100` Pillars) — Direct 1-Hop Point-to-Point Validator Mesh:**
* Just like `Mysticeti` and `Starfish` validator meshes, each active Pillar sends **only its own authored vertex** directly (`1-hop` over persistent `/znn/tls-pq/1.0.0` `X25519MLKEM768` streams) to the `N - 1` active Pillars (**zero multi-hop GossipSub vertex re-forwarding!**).
* Using exact `840-byte` non-coin vertices (`96B` header + `13B` bitmap + `64B` roots + `667B` `FN-DSA-512` sig) and `1.15x` transport framing (`1` Mbps = `10^6` bits/s):

| Topology & Round Pace (`FN-DSA-512` + `13B` Bitmap) | Vertex Size | Raw RX (`N-1` peers) | Framed RX (`1.15x`) | Framed 1-Hop Base TX | With `1 Hz` (`stride = 5`) `HashRand-PQ` Coin (`R4-05`) | Fits Pi 5 (`100 RX / 25 TX / 15 Control`)? |
|---|---:|---:|---:|---:|---:|:---:|
| `N = 30`, `10 Hz` (`1-hop` direct mesh) | `831 B` | `1.928 Mbps` | `2.217 Mbps` | `2.217 Mbps` | **`3.71 Mbps`** (`2 Hz` coin) | **PASSES (`11.3 Mbps` headroom)** |
| **`N = 100`, `5 Hz` Default WAN (`stride = 5`, `1 Hz` coin)** | **`840 B`** | `3.326 Mbps` | `3.825 Mbps` | **`3.825 Mbps`** | **`5.32 – 6.37 Mbps`** (`+1.49..2.54` coin) | **PASSES (`8.6+ Mbps` headroom)** |
| **`N = 100`, `10 Hz` High-Tempo (`stride = 5`, `2 Hz` coin)** | **`840 B`** | `6.653 Mbps` | `7.651 Mbps` | **`7.651 Mbps`** | **`10.63 – 12.72 Mbps`** (`+2.98..5.07` coin) | **PASSES (`<= 15 Mbps` control cap)** |
| *Rejected:* `N = 100, 10 Hz` 6-Peer GossipSub Relay | `840 B` | `39.92 Mbps` | `45.90 Mbps` | `47.55 Mbps` | `> 50 Mbps` | **FAILS (`M01` countermodel — forbidden!)** |
| **Emergency `XMSS-SHAKE_22` (`0x04`) at `2 Hz` (`0.4 Hz` coin)** | **`3,058 B`** | `4.844 Mbps` | `5.570 Mbps` | **`5.570 Mbps`** | **`6.17 – 6.59 Mbps`** (`100%` zero-lattice!) | **PASSES (`2 Hz` zero-lattice mode)** |

*(For `N = 200–400+` future committees, validators either use `Q1` Sentinel fanout trees or **`Bluestreak` Sparse DAG (`Profile P3`)** once qualified with a weighted PQ async coin under `ZP-Q14`.)*

---

## 2. Protocol Evaluation & Pure-`SHA3-256` `HashRand-PQ` Common Coin (`B01–B04`, `H10`, `R4-05`)

1. **Certified DAGs (`Narwhal + Tusk` `[R2]`):** Rejected for per-vertex `MomentumPQQC` overhead (`44.6 KiB` on every vertex = `357 Mbps`); retained only at the `1 Hz` public `Momentum v4` certification boundary (`0.65 Mbps` framed `H09`).
2. **Partial-Synchrony Uncertified DAGs (`Mysticeti-C`, `Starfish-Speed`, `Bluestreak`):** Retained as testbed controls and `N > 400` research tracks (`ZDC-MM-ER-01 §9.1`), ineligible standalone without an asynchronous coin.
3. **Source-Native `Mahi-Mahi` (`Profile C-AS` `stride = 5`) + `Steelhead` (`Profile B` `[R31]`) with Pure-`SHA3` `HashRand-PQ` (`R4-05` Fixed):**
     * **Why `v2/v3`'s Module-SIS `RLC` Coin Was Replaced (`R4-05`):** Mixing `GF(2^256)` (`char 2` XOR) with the FIPS 204 ring `R_q` (`mod 8,380,417`) violated additive homomorphism, `1,280 B` (`< 2` `R_q` elements) could not hold positional Module-SIS openings, and full-matrix `RBC` of `100 × 32 MiB` consumed `361.8 Mbps` (`1x`) to `1,981 Mbps` (`3x` `RBC` echo).
   * **`v4` Pure-`SHA3-256` `HashRand-PQ` (`Das, Xiang, Kokoris-Kogias, Ren CCS '24` `[R54]` + `AVID-FP` `[E7]`):**
     * Voting uses **`M_shares = 4,096`** (`Q_vote = 2,731`, `F_Q = 1,365`), while the coin quantizes stake (with `5%` single-seat cap `c_i <= 13`) into congruence-exact **`M_coin = 256 = 3 * 85 + 1`** (`F_coin = 85`, `Q_coin = 171`, `T_coin = 86`, `2 * 171 - 256 == 86 == T_coin`).
     * Dealers send each Pillar **only its own encrypted `GF(2^256)` (`32 B`) shares** (`1-hop` PtP) and disperse a compact column-major `260 × 100 × 32 B` (`812.5 KiB`) `LeafHashManifest` + `4` degree-`<= 85` blinding polynomials (`2^-512` QROM degree soundness!) via coin-free `SHA3-256` `AVID-FP` over `256 s` (**`0.69–1.34 Mbps` total background TX / `0.73–1.23 Mbps` RX**, **`2.03 MiB` raw dealer RAM**!).
     * Because a single `GF(2^256)` Shamir evaluation already carries **`256` bits of conditional min-entropy** given `<= 85` Byzantine shares, `SHA3-256(domain || d || w || j || shares)` achieves **`128-bit` Grover hiding with `0` salt bytes**, and pre-staged `LeafHashManifest`s require **`0` Merkle branch bytes** at online reveal (`1,638–2,785 B` avg = `1.49–2.54 Mbps` TX at `1.0 Hz`; `8,320–14,144 B` max `5%`-seat = `7.58–12.89 Mbps` TX!).
   * **Explicit Refinement Proof Obligation (`H10`):** Mainnet activation of `Profile B` (`Steelhead`) remains gated on mechanized TLA+/Lean refinement (`G3–G5`, `ZP-Q11–Q13`, `ZP-Q28`).
