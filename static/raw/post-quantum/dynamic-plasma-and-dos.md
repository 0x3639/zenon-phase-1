---
id: dynamic-plasma-and-dos
title: Dynamic Plasma Witness Pricing, uint64 SporkMask & 1.0s Cadence Calibration
sidebar_label: Dynamic Plasma & uint64 SporkMask
sidebar_position: 3
---

# Dynamic Plasma Witness Pricing, `uint64` `SporkMask` & `1.0s` Cadence Calibration

> **60-Second TL;DR:** `GetBasePlasmaForAccountBlock` (`internal/pow/plasma.go:269`) currently charges `0` plasma for `PublicKey` and `Signature` and packs spork flags into an 8-bit `uint8` `SporkMask`. **Zenon Phase 2** (1) widens `SporkMask` to **`uint64`** (`PQ-06`), (2) adds a **100% stateless `WitnessPlasma` surcharge** (`17` plasma/excess witness byte + compute weight) covering `PublicKey`, `Signature`, and `ProofWitness`, and (3) calibrates `DynamicPlasma` targets for **`1.0 s` `Momentum v4` cadence (`PQ-09`)**.

---

## 1. Widening `SporkMask` from `uint8` to `uint64` (`PQ-06` Fix)

`go-zenon-v1` already defines 8 Phase 1 Alphanet sporks (`params.go:256-265`). Adding `StateRootSpork` (`#9`), `PQAccountsSpork` (`#10`), `MomentumMahiPQSpork` (`#11`), `ProofFirstZenoSpork` (`#12`), `BitcoinAndEdgeSpork` (`#13`), and `LegacyCryptoSunsetSpork` (`#14`) overflows an 8-bit `SporkMask`.

In Pre-Fork `v1.1`, `type SporkMask uint8` (`internal/pow/plasma.go:45`) is widened to **`type SporkMask uint64`** with monotonic implication closure:

```text
Bit 0..7  : Existing 8 Alphanet Sporks (Accelerator .. EpochRewardTerms)
Bit 8     : SporkBitStateRoot          (#9  — Momentum v3 smt-v1 StateRoot)
Bit 9     : SporkBitPQAccounts         (#10 — AccountBlock v2, 0x02 Addr, AuthRegistry #14, WitnessPlasma, PoKoS)
Bit 10    : SporkBitMomentumMahiPQ     (#11 — 1.0s Momentum v4, Steelhead/Mahi-Mahi, FN-DSA-512 QC, PQ Coin)
Bit 11    : SporkBitProofFirstZeno     (#12 — SettlementContract #13 ZK_VALIDITY, Pure-Hash WHIR STARKs)
Bit 12    : SporkBitBitcoinAndEdge     (#13 — d_btc SPV STARK, PQ PTLC types 3..4, Edge Commit Channels)
Bit 13    : SporkBitLegacyCryptoSunset (#14 — Disable raw Ed25519 & secp256k1; keep PoKoS open forever)
```

---

## 2. Stateless Post-Quantum & STARK `WitnessPlasma` Formula

When `SporkBitPQAccounts` is active and `block.Version >= 2` (for non-embedded senders `!types.IsEmbeddedAddress(block.Address)`):

```text
CanonicalBasePlasma(block) = LegacyBasePlasma(block) + WitnessPlasma(block)

TotalWitnessBytes   = len(block.PublicKey) + len(block.Signature) + len(block.ProofWitness)
ExcessWitnessBytes  = max(0, TotalWitnessBytes - 96)
ABWitnessBytePlasma = 17      // Exact 1:4 SegWit witness discount vs. ABByteDataPlasma (68)!

VerifyComputePlasma(algID, hasProofWitness):
  SigVerifyPlasma:
    0x00 (Ed25519)            ->      0
    0x01 (ML-DSA-44)          ->  2,100   (+1.0 QSR fusion unit; ~45 µs)
    0x02 (FN-DSA-512)         ->  1,050   (+0.5 QSR fusion unit; ~35 µs)
    0x03 (SLH-DSA-SHAKE-128s) -> 42,000   (+20.0 QSR fusion units; ~1.8 ms Keccak tree)
    0x81 (Hybrid Ed+MLDSA44)  ->  3,150   (+1.5 QSR fusion units; ~80 µs)
  StarkVerifyPlasma (iff len(block.ProofWitness) > 0):
    0x10 (WHIR/Plonky3 STARK) -> 52,500   (+25.0 QSR fusion units; ~2.0 ms pure-Go FRI check)

WitnessPlasma(block) = ExcessWitnessBytes * 17 + SigVerifyPlasma(algID) + StarkVerifyPlasma
```

### Resulting Feeless `QSR` Fusion & Client PoW Schedule (`1.0x` Base Price)

| Transaction Workload (`AccountBlock v2`) | `TotalWitnessBytes` | Total `CanonicalBase` Plasma | Equivalent Fused `QSR` (`2,100` plasma / QSR) | Client `Equi-X` PoW Time (0-QSR Fallback) |
|---|---:|---:|---:|---:|
| **`FN-DSA-512` Repeat Tx (PK Cached)** | **`667 B`** | **`31,757`** | **`~15.2 QSR`** | `~50 ms` |
| `FN-DSA-512` First Tx (`H = 1` w/ PK) | `1,565 B` | `47,023` | `~22.4 QSR` | `~75 ms` |
| **`ML-DSA-44` Repeat Tx (PK Cached)** | **`2,421 B`** | **`62,625`** | **`~29.9 QSR`** | `~100 ms` |
| `ML-DSA-44` First Tx (`H = 1` w/ PK) | `3,734 B` | `84,946` | `~40.5 QSR` | `~135 ms` |
| **`SLH-DSA-SHAKE-128s` Cold Vault Tx** | **`7,857 B`** | **`194,937`** | **`~92.9 QSR`** | `~310 ms` |
| **`Zeno` `SubmitBatch` / `PoKoS` (`90 KiB` STARK)** | **`94,581 B`** | **`1,711,245`** | **`~814.9 QSR`** *(amortized `< 0.82 QSR/tx` over 1,000 L2 txs!)* | `~2.4 s` |

:::info 100% Stateless Verification Invariant Preserved
`GetBasePlasmaForAccountBlock(blk, sporkMask)` inspects **only** `len(blk.PublicKey)`, `len(blk.Signature)`, `len(blk.ProofWitness)`, and `blk.Signature[0]`—requiring **zero database reads** during mempool admission or parallel Stage-2 pre-verification!
:::

---

## 3. Calibrating `DynamicPlasma` for `1.0 s` `Momentum v4` Cadence (`PQ-09` Fix)

When `SporkBitMomentumMahiPQ` (`Spork #11`) shifts public Momentum cadence `10x` faster from `10.0 s` (`Momentum v3`) to **`1.0 s` (`Momentum v4`)**:
1. **Per-Momentum Plasma Ceiling & Targets:**
   * In Phase 2A (`10 s` `Momentum v3`), raise `DefaultMaxBasePlasmaInMomentum` from `4,200,000` → `12,600,000` (`~200` cached `ML-DSA-44` or `~396` cached `FN-DSA-512` blocks per `10 s` = `20–40 TPS`).
   * At Phase 2B activation (`1.0 s` `Momentum v4`), set per-1s-Momentum `MaxBasePlasmaInMomentum = 4,200,000` (`FusedPlasmaTarget = 1,050,000`, `PowPlasmaTarget = 1,050,000`) and `MaxMomentumContentBytes = 1,048,576` (`1.0 MiB/s = 8.38 Mbps` max burst).
   * **Result on Sovereign Raspberry Pi 5:** Sustained `1.0x`-price target admits `~67` `ML-DSA-44` or `~132` `FN-DSA-512` L1 blocks **every second** (`67–132 L1 TPS` steady, `400 TPS` burst, `1.0–4.3 Mbps` wire)—fitting effortlessly inside the Pi 5 `25 Mbps` budget while `Zeno` STARK batches and Edge Channels scale throughput without bound!
2. **Damping Step Scaling:** Scale `PriceChangeDenominator` `10x` (`20 → 200`) so Dynamic Plasma's exponential price response time constant remains identical in wall-clock seconds (`~200 s`) rather than oscillating `10x` faster.
