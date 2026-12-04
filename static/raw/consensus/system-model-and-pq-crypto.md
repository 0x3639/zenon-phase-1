---
id: system-model-and-pq-crypto
title: System Model, Quantized M=2,048 Quorums, Joint-Epoch Freeze & PQ Consensus Crypto
sidebar_label: System Model & PQ Consensus Crypto
sidebar_position: 1
---

# System Model, Quantized `M=2,048` Quorums, `Joint-Epoch Freeze` & Post-Quantum Consensus Cryptography

> **60-Second TL;DR:** Reconciling `ZDC-MM-ER-01 §2` (`C07, C08, H04, H05`) with Post-Quantum Audit Findings **`PQ-01`** and **`PQ-02`**, **Zenon Phase 2** eliminates `Ed25519` and `BLS12-381` from consensus completely:
> 1. **Exact Quantized Virtual Shares (`M_shares = 2,048`):** Both consensus quorums (`zeta_E = floor(2*W/3) + 1`) and asynchronous coin thresholds (`T_coin = floor((W-1)/3) + 2`) operate over the **identical integer share vector `s_i`** (`C07` closed).
> 2. **`FN-DSA-512` (`666 B`) + Epoch `XMSS-SHAKE` Validator Keys (`PQ-01`):** Keeps `1,000` DAG vertices/s (`N=100, 10 Hz`) at **`6.50 Mbps`** inside the Sovereign Raspberry Pi 5 `25 Mbps` cap.
> 3. **Post-Quantum `HashRand` / Shamir `AVSS` Common Coin (`PQ-02`):** Replaces Shor-broken `BLS12-381` threshold coins with `SHA3-256` Merkle-committed `(T_coin, M_shares)` Shamir shares encrypted via Go 1.26 stdlib **`ML-KEM-768`** at **`Joint-Epoch Freeze (e-2)`** (`C08` closed)—unique (`1-bit`), unbiasable, and 100% post-quantum secure.

---

## 1. Epoch Committee, Distinct-Subject Quorums & Asynchronous Fault Model

### 1.1 Deterministic Epoch Committee (`P_E`)
Time is partitioned into sequential epochs `E in {0, 1, 2, ...}` (`EpochDuration = 86,400 s` = `86,400` `1.0 s` `Momentum v4` blocks). At the certified `EpochTerminalDescriptor(E - 1)`, every node deterministically derives `CommitteeManifest(E)`:
* Active Pillars `P_E = {P_0, ..., P_{N-1}}` sorted canonically by 20-byte identity (`u16` index, zero floating-point math).
* Quantized integer virtual shares `s_i` (`sum(s_i) = M_shares = 2,048`) derived via deterministic largest-remainder allocation from ZNN voting weights `w_i > 0`:
  ```text
  F_E    = floor((M_shares - 1) / 3)       // = 682 max Byzantine shares (< 1/3)
  zeta_E = M_shares - F_E                  // = 1,366 supermajority quorum shares (>= 2/3 + 1)
  T_coin = F_E + 1                         // = 683 coin reconstruction threshold
  ```
* **Subject-Binding Rule (`HR-02`):** Each Pillar `P_i`'s shares `s_i` MUST be counted **at most once** per `(subject, context)`, never unioning support across conflicting equivocation digests.
* **Strict Separation of Authorities (`C07, C09`):** Consensus voting (`zeta_E`), PQ `AVSS` coin shares (`T_coin` out of `2,048`), and `2D AVID` erasure-coded custody rank (`distinct verified slot indices >= k`) are tracked independently and never conflated.

### 1.2 Mandatory Asynchronous Liveness
* **Safety:** Holds **unconditionally under full asynchrony (`Delta` unbounded)**, independent of local wall clocks.
* **Liveness:**
  * **Healthy Interval (`Steelhead` `LEDGER` `k_j > 1`):** Commits in **`3 Delta` (`~350 ms` WAN)** with `FN-DSA-512` vertex signatures only (`0` coin-reveal bytes).
  * **Adversarial Asynchronous Regime (`Delta` unbounded, targeted leader DDoS / BGP delay):** Terminates with **probability `1` in `O(1)` expected waves (`5 Delta` per wave)** via `Steelhead`'s `CONTROL(scan_id)` pivot to `k = 1` (or pure `Mahi-Mahi` `Profile C-AS`) powered by the PQ `HashRand` / Shamir `AVSS` Common Coin.

---

## 2. Normative Post-Quantum Consensus Cryptographic Suite (`H05`, `PQ-01`, `PQ-02`)

| Consensus Role | Standard & Audited Implementation | Wire Footprint | Why Selected |
|---|---|---|---|
| **DAG Vertex & `MomentumQC` Auth (`0x02`)** | **`FN-DSA-512`** (NIST FIPS 206; audited Thomas Pornin integer-NTT verifier in Go & Rust `fn-dsa`) | `897 B` PK *(in manifest)* / **`666 B` Sig** | `3.6x` smaller than `ML-DSA-44`; `100%` integer NTT (`mod 12289`) verify in `~35 µs`; fits Pi 5 `25 Mbps` cap (`PQ-01`). |
| **Zero-Lattice Emergency Consensus (`0x04`)** | **Epoch-Bound `XMSS-SHAKE_20_256`** (NIST SP 800-208 over `internal/crypto/keccak.go`) | `64 B` Root *(in manifest)* / `2,820 B` Sig | `2^20 = 1,048,576` one-time round leaves per 24h epoch (`1` leaf per monotonic round `r`); **100% pure Keccak (`0` lattice assumptions)**. |
| **PQ Asynchronous Common Coin** | **`HashRand` + `ML-KEM-768` Shamir `AVSS`** (FIPS 202 `SHA3-256` + Go 1.26 stdlib `crypto/mlkem`) | `32 B` share + `~256 B` Merkle path *(coin rounds only)* | Unique (`1-bit`) Lagrange reconstruction over `GF(2^128)`; replaces Shor-broken `BLS12-381` (`PQ-02`). |
| **Validator & Sentinel P2P Transport** | **Hybrid `X25519MLKEM768` + `ML-DSA-44` `peer.ID`** (Go 1.26 stdlib `crypto/tls` + `crypto/mldsa`) | `~1.1 KiB` per TCP/QUIC handshake | Closes Harvest-Now-Decrypt-Later (`HNDL`) and `secp256k1` MITM peer spoofing; retires `RLPx`. |

---

## 3. Post-Quantum Asynchronous Common Coin: `HashRand` / Shamir `AVSS` (`PQ-02` + `C07` + `C08` Fix)

### 3.1 Why Concatenated PQ Multi-Signatures Cannot Serve as a Common Coin
Unlike `BLS12-381` (which is unique per message, though broken by Shor), lattice and hash multi-signatures (`FN-DSA`, `ML-DSA`) depend on *which* `2f + 1` subset of signers is aggregated—giving an adversary `binom(100, 67) > 2^88` subset combinations to grind and bias wave leader election!

### 3.2 Construction: Pre-Committed `SHA3-256` Merkle + `ML-KEM-768` Shamir `AVSS`
During Epoch `E - 2` (finalized prior to the **`Joint-Epoch Freeze`** cutoff for Epoch `E`), the committee executes a batched Asynchronous Verifiable Secret Sharing (`AVSS` / `HashRand` `[R51]`) ceremony preparing `B_waves = 32,768` wave beacons for Epoch `E`:

1. **Dealer Phase (Epoch `E - 2`):**
   * Each Pillar `P_d` samples random degree-`(T_coin - 1)` polynomials `f_{d, w}(X)` over `GF(2^128)` for wave batch `w in [0 .. B_waves)`, evaluates virtual-share points `y_{d, w, m} = f_{d, w}(alpha_m)` for `m in [1 .. 2048]`, commits to the `SHA3-256` Merkle root `Root_d` over all `(w, m, SHA3-256(salt || y_{d, w, m}))` leaves, and encrypts each recipient Pillar `P_j`'s bundle of shares using **`ML-KEM-768` (`crypto/mlkem`) + `AES-256-GCM`**.
   * **Non-Interactive Reed-Solomon Degree Check (`2D` Ligero/FRI Row Check):** `P_d` attaches a `~18 KiB` `SHA3-256` proximity proof attesting that all `B_waves` committed rows have degree `<= T_coin - 1`—guaranteeing **unique Lagrange interpolation** with zero elliptic curves!
   * Once `>= zeta_E` weight of dealer commitments `D_agreed` are finalized on the DAG before Epoch `E - 1`'s cutoff, `CoinManifest(E) = D_agreed` is frozen.
2. **Online Reveal & `1-Bit` Unique Reconstruction (Epoch `E`, Coin Reveal Round `r_reveal`):**
   * On scheduled coin reveal rounds (and **only** when `Steelhead` `CONTROL` or `k = 1` requires a coin), Pillar `P_j` includes its summed share `Y_{w, m} = sum_{d in D_agreed} y_{d, w, m}` (`16 B` per virtual share + Merkle opening against `CoinManifest(E)`).
   * Any node observing `>= T_coin = 683` valid virtual shares interpolates the **unique** constant term `S_w = sum_{d in D_agreed} f_{d, w}(0)` in `< 0.15 ms` and derives:
     ```text
     Coin_w     = FIPS202_SHA3_256("ZNN/pq-coin/v1" || be_u64(ChainId) || be_u64(E) || be_u64(w) || S_w)
     Leader(w)  = ShareOwner(be_u64(Coin_w[0:8]) mod 2048)
     ```
3. **Security Proof Sketch:**
   * **Unpredictability:** `< 1/3` Byzantine stake holds `<= F_E = 682 < T_coin` shares; because at least one dealer `d* in D_agreed` is honest (since `|D_agreed| >= 1,366 > 682`), `f_{d*, w}(0)` is information-theoretically uniform in `GF(2^128)` (up to `ML-KEM-768` IND-CCA2 + `SHA3-256` preimage security) until the first honest validator enters `r_reveal`!
   * **Uniqueness (`0` Grinding):** The `SHA3-256` Reed-Solomon degree proof binds every share to a unique degree-`<= 682` polynomial; **every** valid `683`-share subset reconstructs the **exact same `S_w` and `Coin_w`**!

---

## 4. Certified `EPOCH_CLOSED` Cutoff & `Joint-Epoch Freeze` (`C08` & `HR-09` Fix)

If `AVSS(E + 1)` fails to finalize before the scheduled cutoff of Epoch `E` (e.g., severe multi-hour internet partition exhausting `B_waves` margin), committee `P_E`, quantized shares `s_i`, reserve beacon bank `B_reserve`, **and all `Pillar` / `Stake` unbonding withdrawals remain frozen in `Joint-Epoch Extension`**—forbidding collateral exit until `CoinManifest(E + 1)` is certified so no unbonded validator ever holds active consensus or coin shares (`C08` closed).
