# `zenon-phase-1` (`ZNN-SPEC-PHASE1-v1`)

**Unified Master Specification, Cryptographic Audit & Go 1.26 Implementation Blueprint for Zenon Phase 1.**

Built with **Docusaurus 3.10** in the **Syrius (`syrius.zenon.foo`)** design language for both **human protocol engineers and AI coding agents (`llms.txt` / `llms-full.txt`)**.

- **Live Master Portal:** [https://0x3639.com/zenon-phase-1/](https://0x3639.com/zenon-phase-1/)
- **Single-File Full LLM Corpus (`24` chapters):** [`https://0x3639.com/zenon-phase-1/llms-full.txt`](https://0x3639.com/zenon-phase-1/llms-full.txt)
- **Structured Agent Index:** [`https://0x3639.com/zenon-phase-1/llms.txt`](https://0x3639.com/zenon-phase-1/llms.txt)

---

## The Four Unified Pillars of Zenon Phase 1

`zenon-phase-1` reconciles [`zenon-consensus-upgrade`](https://github.com/0x3639/zenon-consensus-upgrade) (`Momentum-Mahi v5`), [`zenon-post-quantum`](https://github.com/0x3639/zenon-post-quantum), [`Zeno-L2`](https://github.com/Zeno-L2), and [`TminusZ/zenon-developer-commons`](https://github.com/TminusZ/zenon-developer-commons) to upgrade Zenon from **Alphanet Phase 0** into **one collision-free, zero-elliptic-curve Phase 1 architecture**:

- **Phase 1.0 Launchpad — Upgrade `go-zenon` → [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1):**
  - **Start of Implementation:** Migrates mainnet off legacy 2021 `go-zenon` (`goleveldb`, `RLPx`) onto `go-zenon-v1` (`Go 1.26`, `pebble/v2`, 4-stage lock-free parallel sync)—delivering an **immediate `10x+` speedup** and deploying **`DynamicPlasmaSpork`**, **`Libp2pSpork`** (with post-quantum `X25519MLKEM768`), a `25/100 Mbps` node shaper, and the `ConsensusSwitcher` seam (`uint64 SporkMask`).

1. **Proof-First State & Execution (`smt-v1` + `Zeno` + Pure-Hash `WHIR`/`Plonky3` STARKs):**
   - `Momentum v3` commits a canonical `SHA3-256` Sparse Merkle Tree (`smt-v1`) `StateRoot` for `1.2 KB` stateless client verification.
   - `SettlementContract` (`Embedded #13`) verifies **pure-hash `WHIR` / `Plonky3` FRI-STARK proofs (`SHA3-256` / `Keccak-f[1600]`, `<= 256 KiB` prunable `ProofWitness`, `~2 ms` in pure Go, zero `BN254` pairings, zero trusted setup)**—closing the `BN254` quantum forgery blindspot while compressing **1,000+ PQ signatures (`2.42 MB`) into one `~90 KiB` batch proof (`27x`)**.
2. **Asynchronous Post-Quantum Meta-DAG Consensus (`Momentum-Mahi` PQ Edition):**
   - Source-Native **`Steelhead` (`Profile B`, `~350 ms` `3Δ`)** on the healthy path backed by Source-Native **`Mahi-Mahi` (`Profile C-AS`, `5Δ`)** for **mandatory asynchronous liveness**, projected into `1.0 s` `Momentum v4` headers (`0` reorgs) behind `ZDC-MM-ER-01`'s 3-horizon adapter.
   - **`FN-DSA-512` (`666 B`)** (and epoch-bound `XMSS-SHAKE`) validator signatures + **`50 B` ordered parent bitmaps** + **PQ `HashRand`/`AVSS` Common Coin (`SHA3-256` + `ML-KEM-768`)** keep DAG control wire at **`1.95–6.50 Mbps` (`N=30..100`)**, preserving the **Sovereign Raspberry Pi 5 (`<= 25 Mbps`)** envelope.
3. **Post-Quantum Accounts, Identity & Dynamic Plasma (`AccountBlock v2` + Day-1 `PoKoS`):**
   - Algorithm-agile NIST stack: **`0x01` `ML-DSA-44`** (Go 1.26 stdlib `crypto/mldsa`), **`0x02` `FN-DSA-512`** (integer NTT), and **`0x03` `SLH-DSA-SHAKE-128s`** (pure Keccak), plus `X25519MLKEM768` (`crypto/mlkem`) P2P transport.
   - Preserves 20-byte `types.Address` (`0x02` PQ class byte), caches public keys in `AccountStore[0x09]`, prices witnesses statlessly (`17` plasma/excess byte), and deploys **`AuthRegistryContract` (`Embedded #14`)** with `H+1` lock-free parallel rotation and **Day-1 `Ed25519-PoKoS` STARK rescue**.
4. **Trust-Minimized Bitcoin L2 (`d_btc`) & Unbounded Edge Channels (`Regime 4`):**
   - Feeless `zBTC` backed by `SHA-256d` SPV proven inside `Zeno` `d_btc` PQ-STARKs, instant `SHA-256` `HTLC` / Lightning exits, and `BitVM2` vaults upgrading to keyless **Bitcoin `BIP-360 P2MR` + `OP_CAT` STARK covenants**.
   - **Unbounded P2P Edge TPS (`O(Active Channel Pairs)`)** via off-chain `FN-DSA-512` / `ML-DSA-44` Commit Channels, PQ `PTLC` types `3–4`, and Lightning `HTLC` routing with `0` L1/DA bytes per hop.

---

## Local Development & Verification

```bash
npm ci
npm run typecheck
npm run build
```

## License

MIT
