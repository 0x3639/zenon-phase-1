# `zenon-phase-1` (`ZNN-SPEC-PHASE1-v4`)

**Unified Master Specification, Iterative Hostile Review Portal & `Go 1.27+` Implementation Blueprint for Zenon Phase 1.**

Built with **Docusaurus 3.10** in the **Syrius (`syrius.zenon.foo`)** design language for **human readers, protocol engineers, and AI coding/auditing agents (`llms.txt` / `llms-full.txt`)**.

- **Live Master Portal:** [https://0x3639.com/zenon-phase-1/](https://0x3639.com/zenon-phase-1/)
- **[Post-Quantum Rollout Guide](docs/post-quantum/rollout-guide.md)** — Alphanet wallet migration, Pillar and full-node checklists, spork readiness and integration checks.
- **Iterative Hostile Reviews & Changelog (`v0 → v4`):** [https://0x3639.com/zenon-phase-1/docs/reviews/iteration-changelog](https://0x3639.com/zenon-phase-1/docs/reviews/iteration-changelog)
- **Single-File Full LLM Corpus (`v4`):** [`https://0x3639.com/zenon-phase-1/llms-full.txt`](https://0x3639.com/zenon-phase-1/llms-full.txt)
- **Structured Agent Index:** [`https://0x3639.com/zenon-phase-1/llms.txt`](https://0x3639.com/zenon-phase-1/llms.txt)

---

## Iterative Hostile Review Tracking (`118` Findings Tracked Across `v0 → v4`)

| Iteration | Spec Version | Hostile Review Round | Summary of Changes |
|:---:|---|---|---|
| **0 → 1** | `Momentum-Mahi v4 → v5` | `ZDC-FRONTIER-MM4-HR-001` (`31` IDs) + `ZDC-MM-ER-01` (`HR-01–12`) | Replaced custom hybrid DAG with `Mahi-Mahi` / `Steelhead`, 3-horizon crash-safe adapter, `2D AVID` custody, and Pi 5 `25 Mbps` shaper. |
| **1 → 2** | `ZNN-SPEC-PHASE1-v1` (`4f8e3c7`) | Cross-Stack `PQ-01 – PQ-10` (`10` IDs) | Unified `Momentum-Mahi`, NIST Post-Quantum Cryptography (`FIPS 203/204/205/206` + `PoKoS`), `Zeno` pure-hash STARKs, `d_btc`, and Unbounded Edge Channels. |
| **2 → 3** | `ZNN-SPEC-PHASE1-v2` (`cee69c0`) | `ZDC-ZP1-HR-001` (`37` IDs: `10B, 18H, 9M`) | `M=4,096` shares (`B04`), `1-hop` validator mesh (`M01`), `qc_wal` `MomentumPQQC` (`H09`), Two-Lane Plasma + `<= 128 KiB` pure-`SHA3` `WHIR-SHA3-v1` (`H01, H02, M10`), `<= 450 GB` rolling Pi 5 NVMe (`B08`), `ChannelContract (#15)` (`B09`), and gates `ZP-Q11–Q22`. |
| **3 → 4** | `ZNN-SPEC-PHASE1-v3` | `ZDC-QS-DEEZ-HR-001` (`26` IDs: `12B, 12M, 2N` + Source Audit) | Exact `0x02` `z1q{2,f,g,t}` Bech32 prefixes + golden `Go 1.27` `ML-DSA-44` KAT (`N02, B01`), `H_inc` sunset enforcement (`B02`), `179B` `GenesisHash`-bound PoP + `PrecommitKey` (`B03, B05, M06`), `32B` `pubKey_A`-bound `R_PoKoS` (`B06`), `SunsetAnchorCheckpoint` (`B11`), complete `Bridge`/`Swap`/`PTLC` classical sunset (`B12`), `0x1f -> uint64` `SporkMask` (`M07`), `>= 85%` stake-signaled hard-fork gate (`M09`), and gates `ZP-Q23–Q26`. |
| **4 → 5** | **`ZNN-SPEC-PHASE1-v4` *(Current)*** | **Round 4 `v4-Candidate-RC3` Evaluation + Independent Crypto/Source Audit (`14` IDs: `5` RC3 + `9` `R4-01–R4-09`)** | `BoundSigningDigest` (`0x81` anti-stripping & Path-C ransomware fix `R4-01`), `O(1)` legacy exposure resolver (`ByHeight(1..2)` + post-content `AuthRegistry[0x03]` `R4-02`), `3` `go-zenon-v1` `MomentumVM` supervisor landmines (`postPromoStore` `#8`, `InclusionContext` `#9`, `v2` contract blocks `#10` `R4-03`), `2^-128` `CMS19` QROM `WHIR-SHA3-v1` (`57–86 KiB`, `<= 8,000` Keccak perms `<= 3.5 ms` Cortex-A76 `R4-04`), Pure-`SHA3-256` `HashRand-PQ` (`M_coin = 256`, `stride = 5` `1.0 Hz` coin, `0` lattices `R4-05`), Zalka `MAXDEPTH` math (`R4-06`), `[0x00]/[0x01]` `smt-v1` + `[0x11]` witness sidecar (`R4-07`), `ChannelContract (#15)` `...r7xsx2` + in-`CLOSING` `ClaimHTLC` + `FinalizeBasePayouts` (`R4-08`), `32B` `fn-dsa v0.3` seed + `MaxPreCRQCBitcoinHeight` (`R4-09`), and gates `ZP-Q27–Q30`. |

---

## Local Development & Verification

```bash
npm ci
npm run llms
npm run typecheck
npm run build
```

## License

MIT
