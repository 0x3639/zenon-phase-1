# `zenon-phase-1` (`ZNN-SPEC-PHASE1-v3`)

**Unified Master Specification, Iterative Hostile Review Portal & `Go 1.27+` Implementation Blueprint for Zenon Phase 1.**

Built with **Docusaurus 3.10** in the **Syrius (`syrius.zenon.foo`)** design language for **human readers, protocol engineers, and AI coding/auditing agents (`llms.txt` / `llms-full.txt`)**.

- **Live Master Portal:** [https://0x3639.com/zenon-phase-1/](https://0x3639.com/zenon-phase-1/)
- **Iterative Hostile Reviews & Changelog (`v0 → v3`):** [https://0x3639.com/zenon-phase-1/docs/reviews/iteration-changelog](https://0x3639.com/zenon-phase-1/docs/reviews/iteration-changelog)
- **Single-File Full LLM Corpus (`28` normative `v3` chapters):** [`https://0x3639.com/zenon-phase-1/llms-full.txt`](https://0x3639.com/zenon-phase-1/llms-full.txt)
- **Structured Agent Index:** [`https://0x3639.com/zenon-phase-1/llms.txt`](https://0x3639.com/zenon-phase-1/llms.txt)

---

## Iterative Hostile Review Tracking (`104` Findings Tracked Across `v0 → v3`)

| Iteration | Spec Version | Hostile Review Round | Summary of Changes |
|:---:|---|---|---|
| **0 → 1** | `Momentum-Mahi v4 → v5` | `ZDC-FRONTIER-MM4-HR-001` (`31` IDs) + `ZDC-MM-ER-01` (`HR-01–12`) | Replaced custom hybrid DAG with `Mahi-Mahi` / `Steelhead`, 3-horizon crash-safe adapter, `2D AVID` custody, and Pi 5 `25 Mbps` shaper. |
| **1 → 2** | `ZNN-SPEC-PHASE1-v1` (`4f8e3c7`) | Cross-Stack `PQ-01 – PQ-10` (`10` IDs) | Unified `Momentum-Mahi`, NIST Post-Quantum Cryptography (`FIPS 203/204/205/206` + `PoKoS`), `Zeno` pure-hash STARKs, `d_btc`, and Unbounded Edge Channels. |
| **2 → 3** | `ZNN-SPEC-PHASE1-v2` (`cee69c0`) | `ZDC-ZP1-HR-001` (`37` IDs: `10B, 18H, 9M`) | `M=4,096` shares (`B04`), pipelined `256`-wave `GF(2^256)` `RLC` `AVSS` (`B01–B03, H05`), `1-hop` validator mesh (`M01`), `qc_wal` `MomentumPQQC` (`H09`), Two-Lane Plasma + `<= 128 KiB` pure-`SHA3` `WHIR-SHA3-v1` (`H01, H02, M10`), `<= 450 GB` rolling Pi 5 NVMe (`B08`), `ChannelContract (#15)` (`B09`), and gates `ZP-Q11–Q22`. |
| **3 → 4** | **`ZNN-SPEC-PHASE1-v3` *(Current)*** | **`ZDC-QS-DEEZ-HR-001` (`26` IDs: `12B, 12M, 2N` + Source Audit)** | Exact `0x02` `z1q{2,f,g,t}` Bech32 prefixes + golden `Go 1.27.4` `ML-DSA-44` KAT (`N02, B01`), `H_inc` sunset enforcement (`B02`), `179B` `GenesisHash`-bound PoP + `PrecommitKey` (`B03, B05, M06`), `32B` `pubKey_A`-bound `R_PoKoS` (`~2^126` Grover on `H>=1`, `B06`), `SunsetAnchorCheckpoint` genesis protection (`B11`), complete `Bridge`/`Swap`/`PTLC` classical sunset (`B12`), `0x1f -> uint64` `SporkMask` parity (`M07`), `>= 85%` stake-signaled hard-fork gate (`M09`), and gates `ZP-Q23–Q26`. |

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
