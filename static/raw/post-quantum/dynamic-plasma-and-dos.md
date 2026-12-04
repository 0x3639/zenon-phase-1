---
id: dynamic-plasma-and-dos
title: Two-Lane Dynamic Plasma, Witness & Equi-X Pricing, and uint64 SporkMask
sidebar_label: Two-Lane Plasma & SporkMask
sidebar_position: 3
---

# Two-Lane Dynamic Plasma, Witness & `Equi-X` Pricing, and `uint64` `SporkMask`

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v2`):** `GetBasePlasmaForAccountBlock` (`internal/pow/plasma.go:269`) currently charges `0` plasma for witnesses and packs spork flags into an 8-bit `uint8` `SporkMask`. **Zenon Phase 1 `v2`** (1) widens `SporkMask` to **`uint64`**, (2) adds a **100% stateless `WitnessPlasma` surcharge** covering `PublicKey`, `Signature`, `ProofWitness`, **and `EquiXSolution[16]` (`H14` fix)**, and (3) introduces a **Two-Lane `Momentum v4` (`1.0 s`) Admission Schedule (`H01, H02` fix)** with `MaxBasePlasmaInMomentum = 8,400,000` and a dedicated `256 KiB/s` `ProofWitness` byte budget (`<= 128 KiB` per proof) so STARK proofs never starve user transactions or `PoKoS` rescues!

---

## 1. Widening `SporkMask` from `uint8` to `uint64` (`PQ-06` Fix)

`go-zenon-v1` already defines 8 Phase 0 Alphanet sporks (`params.go:256-265`). Adding `StateRootSpork` (`#9`), `PQAccountsSpork` (`#10`), `MomentumMahiPQSpork` (`#11`), `ProofFirstZenoSpork` (`#12`), `BitcoinAndEdgeSpork` (`#13`), and `LegacyCryptoSunsetSpork` (`#14`) overflows an 8-bit `SporkMask`.

In Phase 1.0 (`go-zenon-v1`), `type SporkMask uint8` (`internal/pow/plasma.go:45`) is widened to **`type SporkMask uint64`** with monotonic implication closure:

```text
Bit 0..7  : Existing 8 Phase 0 Alphanet Sporks (Accelerator .. EpochRewardTerms)
Bit 8     : SporkBitStateRoot          (#9  — Momentum v3 smt-v1 StateRoot)
Bit 9     : SporkBitPQAccounts         (#10 — AccountBlock v2, 0x02 Addr, AuthRegistry #14, WitnessPlasma, PoKoS)
Bit 10    : SporkBitMomentumMahiPQ     (#11 — 1.0s Momentum v4, Steelhead/Mahi-Mahi, FN-DSA-512 QC, Pipelined AVSS Coin)
Bit 11    : SporkBitProofFirstZeno     (#12 — SettlementContract #13 ZK_VALIDITY, Pure-Hash WHIR-SHA3-v1 STARKs)
Bit 12    : SporkBitBitcoinAndEdge     (#13 — d_btc SPV STARK, PQ SigLocks 3..4, d_channels #15)
Bit 13    : SporkBitLegacyCryptoSunset (#14 — Disable 0x00 Ed25519, 0x81 Hybrid & secp256k1; keep PoKoS open forever)
```

---

## 2. Stateless Post-Quantum, `Equi-X` & STARK `WitnessPlasma` Formula (`H14, M02` Fix)

When `SporkBitPQAccounts` is active and `block.Version >= 2` (for non-embedded senders `!types.IsEmbeddedAddress(block.Address)`):

```text
CanonicalBasePlasma(block) = LegacyBasePlasma(block) + WitnessPlasma(block)

TotalWitnessBytes = len(block.PublicKey)
                  + len(block.Signature)
                  + len(block.ProofWitness)
                  + len(block.EquiXSolution)   // +16 B when Difficulty > 0 (H14 fix!)

ExcessWitnessBytes  = max(0, TotalWitnessBytes - 96)
ABWitnessBytePlasma = 17      // Exact 1:4 SegWit witness discount vs. ABByteDataPlasma (68)!

VerifyComputePlasma(algID, hasProofWitness):
  SigVerifyPlasma:
    0x00 (Ed25519, pre-sunset)    ->      0
    0x01 (ML-DSA-44)              ->  2,100   (+1.0 QSR fusion unit; ~45 µs)
    0x02 (FN-DSA-512)             ->  1,050   (+0.5 QSR fusion unit; ~36 µs)
    0x03 (SLH-DSA-SHAKE-128s)     -> 42,000   (+20.0 QSR fusion units; ~1.8 ms Keccak tree)
    0x81 (Hybrid Ed+MLDSA44)      ->  3,150   (+1.5 QSR fusion units; ~80 µs, pre-sunset)
  StarkVerifyPlasma (iff len(block.ProofWitness) > 0):
    0x10 (WHIR-SHA3-v1 STARK)     -> 52,500   (+25.0 QSR fusion units; ~2.0 ms pure-Go FRI check)

WitnessPlasma(block) = ExcessWitnessBytes * 17 + SigVerifyPlasma(algID) + StarkVerifyPlasma
```

*(Note: When `Difficulty > 0`, `len(EquiXSolution) == 16` adds exact `16 * 17 = 272` plasma (`~0.13 QSR`) to the rows below.)*

### Resulting Feeless `QSR` Fusion & Client PoW Schedule (`1.0x` Base Price, `FusedPlasma` Mode)

| Transaction Workload (`AccountBlock v2`, `EquiXSolution = 0 B`) | `TotalWitnessBytes` | Total `CanonicalBase` Plasma | Equivalent Fused `QSR` (`2,100` plasma / QSR) | Client `Equi-X` PoW Time (`+272` plasma) |
|---|---:|---:|---:|---:|
| **`FN-DSA-512` Repeat Tx (PK Cached)** | **`667 B`** | **`31,757`** | **`~15.2 QSR`** | `~50 ms` |
| `FN-DSA-512` First Tx (`H = 1` w/ PK) | `1,565 B` | `47,023` | `~22.4 QSR` | `~75 ms` |
| **`ML-DSA-44` Repeat Tx (PK Cached)** | **`2,421 B`** | **`62,625`** | **`~29.9 QSR`** | `~100 ms` |
| `ML-DSA-44` First Tx (`H = 1` w/ PK) | `3,734 B` | `84,946` | `~40.5 QSR` | `~135 ms` |
| **`SLH-DSA-SHAKE-128s` Cold Vault Tx** | **`7,857 B`** | **`194,937`** | **`~92.9 QSR`** | `~310 ms` |
| **`SubmitBatch` / `PoKoS` (`90 KiB = 92,160 B` STARK + `ML-DSA-44`)** | **`94,581 B`** | **`1,711,245`** | **`~814.9 QSR`** *(`< 0.82 QSR/tx` @ 1k txs)* | `~2.4 s` |
| **`SubmitBatch` / `PoKoS` Max (`128 KiB = 131,072 B` STARK + `ML-DSA-44`)** | **`133,493 B`** | **`2,372,749`** | **`~1,129.9 QSR`** *(`< 8,400,000` cap `H02`!)* | `~3.3 s` |

:::info 100% Stateless Verification Invariant Preserved
`GetBasePlasmaForAccountBlock(blk, sporkMask)` inspects **only** `len(blk.PublicKey)`, `len(blk.Signature)`, `len(blk.ProofWitness)`, `len(blk.EquiXSolution)`, and `blk.Signature[0]`—requiring **zero database reads** during mempool admission or parallel Stage-2 pre-verification!
:::

---

## 3. Two-Lane `Momentum v4` (`1.0 s`) Admission Schedule (`H01, H02` Fix)

`ZDC-ZP1-HR-001` (`H01`, `H02`) identified that a `4.2M` per-second plasma cap with a `256 KiB` single-proof limit would render a `256 KiB` STARK un-includable (`> 4.2M` plasma) or allow `2` proofs to consume `81.5%` of all user block capacity. **`ZNN-SPEC-PHASE1-v2` resolves both cleanly:**

1. **Phase 1A (`10.0 s` `Momentum v3`):**
   * `DefaultMaxBasePlasmaInMomentum = 16,800,000`, `MaxProofWitnessBytesPerMomentum = 524,288` (`512 KiB / 10s`), `MaxSingleProofWitnessBytes = 131,072` (`128 KiB`).
2. **Phase 1B+ (`1.0 s` `Momentum v4` Two-Lane Schedule):**
   * **Lane 1 — Aggregate Base Plasma Budget:**
     * `MaxBasePlasmaInMomentum = 8,400,000`
     * `FusedPlasmaTarget = 2,100,000` (`66` `FN-DSA-512` or `33` `ML-DSA-44` blocks/s at `1.0x` fused equilibrium)
     * `PowPlasmaTarget = 2,100,000` (`66` `FN-DSA-512` or `33` `ML-DSA-44` blocks/s at `1.0x` PoW equilibrium)
     * **Combined `1.0x` Equilibrium:** **`132` `FN-DSA-512` / `67` `ML-DSA-44` L1 blocks/s**; **Max Burst (`8.4M`):** **`264` `FN-DSA-512` / `134` `ML-DSA-44` L1 blocks/s** (`<= 5.8 Mbps` wire on Sovereign Pi 5!).
   * **Lane 2 — Prunable `ProofWitness` Byte Budget & `PoKoS` Anti-Starvation Reservation:**
     * `MaxProofWitnessBytesPerMomentum = 262,144` (`256 KiB/s = 2.10 Mbps` wire)
     * `MaxSingleProofWitnessBytes = 131,072` (`128 KiB` max per `AccountBlock` -> `2,372,749` plasma **`< 8,400,000`**, always includable!).
     * Admits **`2` standard `90 KiB` (`92,160 B`) STARK proofs/s** (`3.42M` plasma, leaving **`4.98M` plasma** in the same Momentum for `79` `ML-DSA-44` or `156` `FN-DSA-512` user blocks!).
     * **Anti-Starvation Priority (`H02`):** Whenever the `AuthRegistry.RescueWithPoKoS` mempool queue is non-empty, Momentum proposers MUST reserve at least `1` of the `2` STARK proof slots (`<= 128 KiB`) per Momentum for `RescueWithPoKoS`, guaranteeing `Zeno` `SubmitBatch` traffic can never starve wallet migrations.
3. **Damping Step Scaling:** Scale `PriceChangeDenominator` `10x` (`20 -> 200`) so Dynamic Plasma's exponential price response time constant remains `~200` wall-clock seconds.
