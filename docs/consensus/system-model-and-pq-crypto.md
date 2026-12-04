---
id: system-model-and-pq-crypto
title: System Model, Quantized M=4,096 Quorums, Pipelined AVSS Coin & PQ Consensus Crypto
sidebar_label: System Model & Pipelined AVSS
sidebar_position: 1
---

# System Model, Quantized `M=4,096` Quorums, Pipelined `GF(2^256)` `AVSS` Coin & PQ Consensus Crypto

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v2`):** Reconciling `ZDC-ZP1-HR-001` (`B01, B02, B03, B04, H05, M04`), **Zenon Phase 1 `v2`** locks a mathematically airtight post-quantum asynchronous system model:
> 1. **Congruence-Exact Quantized Shares (`M_shares = 4,096 = 3 * 1,365 + 1`, `B04` fix):** `F_Q = 1,365`, `Q_vote = 2,731`, `T_coin = 1,366`, restoring **`2 * Q_vote - M_shares = 1,366 == T_coin`** with `0` zero-share active seats!
> 2. **Pipelined `GF(2^256)` `HashRand` + Module-SIS `AVSS` Common Coin (`B01, B02, B03, H05` fix):** Replaces `32,768`-wave monolithic epoch banks (`2.15 GB` RAM) with continuous **`B_batch = 256`-wave (`32 MiB`)** banks replenished over **coin-free `SHA3-256` Reliable Broadcast (`RBC`)** (`0` circular coin dependency!) and opened online via a **constant-overhead `1,280 B` Fiat-Shamir `RLC` Module-SIS opening** (`2.53 KiB` avg / `14.06 KiB` 10% whale) at **`128-bit` Grover security (`GF(2^256)`)**.
> 3. **Dual-Tree `XMSS-SHAKE_22_256` (`0x04`) Emergency Fallback (`M04` fix):** Disjoint `2^22`-leaf DAG and QC keys (`24+ days` capacity each), `fdatasync` WAL index lock, and `2 Hz` (`5.57 Mbps` base / `6.51 Mbps` w/ coin) degraded pace.

---

## 1. Epoch Committee, `M_shares = 4,096` Quorums & Quantization Theorem (`B04` Fix)

### 1.1 Deterministic Epoch Committee (`P_E`) & Minimum Share Guard
Time is partitioned into sequential epochs `E in {0, 1, 2, ...}` (`EpochDuration = 86,400` `1.0 s` `Momentum v4` blocks). At the certified `EpochTerminalDescriptor(E - 1)`, every node deterministically derives `CommitteeManifest(E)`:
* **Minimum Active Eligibility (`0` Zero-Share Seats):** Only registered Pillars with weight `w_i >= ceil(W_total / 4,096)` (`~0.0244%` of active stake, capped at `N <= 100` active seats by stake rank) enter `P_E = {P_0, ..., P_{N-1}}`, guaranteeing **`s_i >= 1`** for every member of `P_E`.
* **Congruence-Exact Quantized Share Vector (`M_shares = 4,096`):** Because `4,096 = 2^12` AND `4,096 = 3 * 1,365 + 1` (`4,096 mod 3 == 1`), deterministic largest-remainder allocation produces integer shares `s_i >= 1` (`sum_{i=0}^{N-1} s_i = 4,096`) satisfying the exact classical BFT quorum intersection identity:
  ```text
  M_shares = 4,096
  F_Q      = (M_shares - 1) / 3      = 1,365   // Max quantized Byzantine shares (< 1/3)
  Q_vote   = M_shares - F_Q          = 2,731   // Supermajority consensus quorum (>= 2*F_Q + 1)
  T_coin   = F_Q + 1                 = 1,366   // Asynchronous common-coin threshold

  Quorum Intersection Identity:
    2 * Q_vote - M_shares = 2 * 2,731 - 4,096 = 1,366 == F_Q + 1 == T_coin!
  ```
* **Raw-Stake Rounding Margin (`B04`):** Largest-remainder rounding across `k` Byzantine Pillars can increase their quantized sum above raw stake by strictly less than `k` shares (`sum_{i in Byz} s_i < (W_byz / W_E) * 4,096 + k`). Consensus safety and asynchronous liveness hold **unconditionally** whenever `sum_{i in Byz} s_i <= 1,365`, which is guaranteed for all raw Byzantine stake fractions **`W_byz / W_E <= (1,365 - k + 1) / 4,096`** (e.g., `<= 32.54%` raw stake at `k = 33` Pillars).
* **Subject-Binding Rule (`HR-02`):** Each Pillar `P_i`'s shares `s_i` MUST be counted **at most once** per `(subject, context)`, never unioning support across conflicting equivocations.

### 1.2 Mandatory Asynchronous Liveness
* **Safety:** Holds **unconditionally under full asynchrony (`Delta` unbounded)**, independent of local wall clocks.
* **Liveness:**
  * **Healthy Interval:** Commits in **`3 Delta`** (`~600 ms` at `5 Hz` default pace, `~350 ms` at `10 Hz`) with `FN-DSA-512` vertex signatures only (`0` coin-reveal bytes).
  * **Adversarial Asynchronous Regime (`Delta` unbounded, targeted DDoS / BGP delay):** Terminates with **probability `1` in `O(1)` expected 5-round waves** (`Mahi-Mahi` `Profile C-AS` shipping default until `ZP-Q11` formal refinement closes `Profile B` `H10`).

---

## 2. Normative Post-Quantum Consensus Cryptographic Suite (`B01, H05, M04, M12`)

| Consensus Role | Standard & Pinned Implementation | Wire Footprint | Why Selected & `v2` Hardening |
|---|---|---|---|
| **DAG Vertex & `MomentumQC` Auth (`0x02`)** | **`FN-DSA-512`** (`draft-FIPS-206`, pinned `fn-dsa v0.3` KAT vectors `M12`) | `897 B` PK / **`666 B` Sig** | `3.6x` smaller than `ML-DSA-44`; integer NTT (`mod 12289`) verify in `~35 µs`; `3.83 Mbps` direct mesh at `5 Hz` (`M01`). |
| **Zero-Lattice Emergency Consensus (`0x04`)** | **Dual-Key `XMSS-SHAKE_22_256`** (NIST SP 800-208, `h = 22` -> `4,194,304` leaves) | `64 B` Root × 2 / **`2,884 B` Sig** | Separate `xmss_dag_root` & `xmss_qc_root` (`24.2 days` each at `2 Hz` = `5.57 Mbps` base), `fdatasync` WAL index lock (`M04`); `0` lattice assumptions. |
| **PQ Asynchronous Common Coin** | **Pipelined `GF(2^256)` `HashRand` + FIPS-204 Module-SIS `AVSS`** | `32 B × s_i` + **`1,280 B` `RLC` opening** | `128-bit` Grover secret (`H05`), `32 MiB` streamed batch (`B02`), coin-free `RBC` replenishment (`B03`), `14.06 KiB` 10%-whale cap (`B01`). |
| **Validator & Sentinel P2P Transport** | **Hybrid `X25519MLKEM768` + `ML-DSA-44` `peer.ID`** (`Go 1.27+` stdlib `crypto/tls` + `crypto/mldsa` `[E1]`) | `~1.1 KiB` per handshake | Closes `HNDL` and `secp256k1` MITM peer spoofing; retires legacy `RLPx`. |

---

## 3. Continuous Pipelined `GF(2^256)` `HashRand` + Module-SIS `AVSS` Coin (`B01–B03, H05` Fix)

`ZDC-ZP1-HR-001` (`B01–B03, H05`) demonstrated that a single `32,768`-wave `GF(2^128)` epoch table requires `2.15 GB` raw dealer state (`B02`), `~280 KiB` whale Merkle openings (`B01`), `64-bit` Grover secret strength (`H05`), and risks circular deadlock if coin exhaustion blocks epoch close (`B03`). **`ZNN-SPEC-PHASE1-v2` eliminates all four failure modes:**

### 3.1 Secret Field & Bounded Streamed Batch Size (`B02, H05` Fix)
* **Field:** `GF(2^256)` (`X^256 + X^10 + X^5 + X^2 + 1`, `32 bytes` per evaluation -> **`128-bit` sequential Grover security `H05`**).
* **Sub-Epoch Bank Size:** `B_batch = 256` waves per bank (`1,280` DAG rounds = `~4.2 minutes` of continuous `100%` async attack per bank).
* **Peak Dealer Memory:** `256 waves × 4,096 shares × 32 B = 33,554,432 B` (**`32.0 MiB`** raw evaluation matrix per dealer, computed and encrypted row-by-row in **`< 64 MB` peak RSS** on an `8 GB` Raspberry Pi 5 `B02`!).

### 3.2 Coin-Free `SHA3-256` `RBC` Pipeline & Verifiable Encryption (`B03` Fix)
Validators maintain a rolling 2-bank ring buffer (`Active Bank b`, `Pre-Staged Bank b+1`) at all times:
1. **Watermark Trigger:** The instant wave `64` (`25%`) of `Active Bank b` is consumed, every Pillar initiates background `AVSS(Bank b + 2)` on dedicated low-rate stream `/znn/dag/avss/v2` (`<= 1.2 Mbps` background).
2. **Coin-Free Reliable Broadcast (`0` Circularity):** Each dealer `P_d` disseminates its `Bank b + 2` commitment and `ML-KEM-768` (`crypto/mlkem`) encrypted share bundles via **deterministic coin-free Bracha / Cachin-Tessaro `SHA3-256` erasure-coded Reliable Broadcast (`RBC`)**—termination of each dealer's `RBC` depends **solely on `Q_vote = 2,731` echoes/readies, NEVER on any common coin**!
3. **Deterministic Complaint Resolution:** Share bundle `Enc(pk_j, r_{d,j}; shares_{d,j})` derives `ML-KEM-768` randomness deterministically from an ephemeral seed committed in `RBC`. If `P_j`'s decrypted shares fail the dealer's homomorphic Module-SIS commitment check, `P_j` broadcasts the `32 B` seed proof; all honest nodes deterministically verify the mismatch and exclude `P_d` without revealing honest shares.
4. **Agreement on `D_agreed(b + 2)`:** Once a DAG anchor commits `>= Q_vote = 2,731` share-weight of valid `RBC` dealer certificates (guaranteed within the remaining `192` waves = `960` rounds of `Bank b` + `256` waves of `Bank b + 1`!), `D_agreed(b + 2)` is locked. If an extreme partition ever drains `Bank b + 1` down to its final `16` waves before `b + 2` locks, those `16` waves are reserved exclusively to order the already-terminated `RBC` certificates on the DAG (`0` deadlock `B03`!).

### 3.3 Additively Homomorphic Module-SIS Commitment & `1,280 B` `RLC` Opening (`B01` Fix)
Instead of `|D_agreed|` separate `SHA3-256` Merkle trees:
1. Each dealer commits row `w` (`f_{d,w}(X)` of degree `<= T_coin - 1 = 1,365` over `GF(2^256)`) via an **additively homomorphic Module-SIS vector commitment `C_{d,w}` over the FIPS 204 ring `R_q = Z_q[X]/(X^256 + 1)`** (`q = 8,380,417`) accompanied by a deterministic Reed-Solomon degree-`<= 1,365` check.
2. Once `D_agreed(b)` is fixed, every validator locally sums **`C_sum(w) = sum_{d in D_agreed(b)} C_{d, w}`** once per wave (`0` wire bytes!).
3. **Online Reveal (`r_reveal` of wave `w`):** Pillar `P_j` owning `s_j` virtual shares publishes:
   * Its summed `GF(2^256)` evaluations `{Y_{w, m} = sum_{d in D_agreed} y_{d, w, m}}_{m in Owned(P_j)}` (**`32 B × s_j`**), AND
   * **One constant-size `1,280-byte` Fiat-Shamir Random Linear Combination (`RLC`) Module-SIS opening** proving all `s_j` evaluations satisfy `C_sum(w)` simultaneously!
   * **Exact Wire Footprint (`B01` Closed):**
     * Average Pillar (`s_j = 41`): `41 × 32 B + 1,280 B = 2,592 B` (**`2.53 KiB`**).
     * `10%` Stake Whale (`s_j = 410`): `410 × 32 B + 1,280 B = 14,400 B` (**`14.06 KiB`** — `20x` smaller than `280 KiB`!).
4. **Unique `1-Bit` Reconstruction:** Any node observing `>= T_coin = 1,366` verified virtual shares interpolates the **unique** `S_w in GF(2^256)` (`0` subset grinding!) and derives:
   ```text
   Coin_w    = FIPS202_SHA3_256("ZNN/pq-coin/v2" || be_u64(ChainId) || be_u64(E) || be_u64(w) || S_w[32])
   Leader(w) = ShareOwner(be_u128(Coin_w[0:16]) mod 4096) // 2^-116 modulo bias (< 2^-100)
   ```

---

## 4. `Joint-Epoch Freeze` & Dual-Key `XMSS-SHAKE_22_256` (`0x04`) Emergency Mode (`M04` Fix)

1. **`Joint-Epoch Freeze` (`C08`):** If epoch boundary transition is delayed during an extended partition, `P_E`, `s_i` (`4,096` shares), **and all `Pillar`/`Stake` unbonding exits remain frozen** until `EpochTerminalDescriptor(E)` commits (`AVSS` banks continue replenishing seamlessly across the extension via §3.2!).
2. **Emergency `XMSS-SHAKE_22_256` (`0x04`, `M04` Fix):**
   * Each validator registers **two independent `h = 22` (`4,194,304`-leaf) `XMSS-SHAKE_256` roots** in `CommitteeManifest`: `xmss_dag_root` (indexed strictly by `round mod 2^22`) and `xmss_qc_root` (indexed strictly by `height mod 2^22`).
   * Before emitting any `0x04` signature (`2,884 B` = `4B idx + 32B r + 2,144B WOTS+ + 704B auth22`), `xmss_wal.go` persists `high_water_idx` via **`fdatasync()`** so power loss can never reuse a one-time WOTS+ leaf.
   * Activating `0x04` automatically steps DAG round cadence to **`2 Hz`** (`99 × 2 × 3,058 B × 8 × 1.15 = 5.57 Mbps` base / `6.51 Mbps` w/ coin framed TX on Sovereign Pi 5, `24.2 days` uninterrupted runtime per `2^22` tree!).
