---
id: master-five-stage-roadmap
title: "Unified Phase 1 Master Roadmap: Starting with go-zenon → go-zenon-v1 (10x Speed + Dynamic Plasma + libp2p)"
sidebar_label: Phase 1 Master Roadmap
sidebar_position: 1
---

# Unified Phase 1 Master Roadmap & Sovereign Hardware Envelope

> **60-Second TL;DR:** **Zenon Phase 1 begins immediately at `Phase 1.0`** by upgrading mainnet Pillars, Sentinels, and full nodes from legacy [`zenon-network/go-zenon`](https://github.com/zenon-network/go-zenon) (Alphanet Phase 0) to **[`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1)**—unlocking an **immediate `10x+` execution, sync, and `pebble/v2` storage speedup** and deploying **`DynamicPlasmaSpork`** and **`Libp2pSpork`** (hardened with Go 1.26 post-quantum `X25519MLKEM768` stream encryption and a `25/100 Mbps` node shaper). Atop `go-zenon-v1`'s `ConsensusSwitcher` and `uint64 SporkMask`, five additive, collision-free Spork stages (**`Phase 1A` → `1E`**) roll out with **zero chain halts**, **zero throwaway consensus engines (`C11` closed)**, **zero rollout blocking between L1 consensus and `Zeno` provers**, and **full Sovereign Raspberry Pi 5 validation (`H08` & `PQ-01` closed)**.

---

## 1. Visual Phase 1 Upgrade Pipeline (`Phase 1.0` → `Phase 1E`)

```mermaid
flowchart TD
    P10["Phase 1.0 · Start of Implementation: Upgrade go-zenon -> go-zenon-v1<br/>• 10x+ Execution, Sync & CockroachDB pebble/v2 Throughput Over Legacy goleveldb<br/>• Activate DynamicPlasmaSpork + Libp2pSpork (+ Go 1.26 X25519MLKEM768 & RLPx Sunset)<br/>• Widen SporkMask uint8 -> uint64 (PQ-06) + 25/100 Mbps Root Shaper + Q1 Sentinel Sidecar"]
    P1A["Phase 1A · Sporks #9 & #10 (StateRoot + PQ Accounts + Day-1 PoKoS)<br/>• Momentum v3: Frozen SHA3-256 smt-v1 StateRoot (~1.2 KB Stateless Proofs)<br/>• AccountBlock v2: 0x02 PQ Addresses, ML-DSA-44, FN-DSA-512, SLH-DSA-128s, PK Cache<br/>• AuthRegistry (#14): H+1 Lock-Free Rotation + Day-1 RescueWithPoKoS (Pure-Hash STARK)"]
    P1B["Phase 1B · Spork #11 (Momentum-Mahi Post-Quantum Meta-DAG)<br/>• 2+ Epochs Non-Authoritative Shadow Mesh Over /znn/dag/vertex/v2<br/>• Momentum v4 (1.0s, 0 Reorgs): Source-Native Steelhead (3Δ) + Mahi-Mahi (5Δ Async)<br/>• FN-DSA-512 (666B) Vertices & MomentumPQQC + 50B Bitmap + PQ HashRand/AVSS Coin"]
    P1C["Phase 1C · Spork #12 (Proof-First Zeno Mainnet & PQ Batch Compression)<br/>• SettlementContract (#13) in ZK_VALIDITY Mode (Skip Mainnet Attestation DT-1)<br/>• Pure-Hash WHIR/Plonky3 STARKs (<= 256 KiB Prunable ProofWitness, ~2 ms, Zero BN254)<br/>• Launch d_wasm, d_zvm (EVM), and d_accounts (27x PQ Signature Batch Compression)"]
    P1D["Phase 1D · Spork #13 (Trust-Minimized Bitcoin d_btc & Unbounded Edge)<br/>• d_btc SHA-256d SPV Proven in PQ-STARK -> Feeless zBTC<br/>• PtlcContract PQ Types 3 & 4 + SHA-256 Lightning HTLCs + FN-DSA-512 Commit Channels<br/>• BitVM2 Institutional Vaults (1-of-N) -> BIP-360 P2MR + OP_CAT STARK Covenants"]
    P1E["Phase 1E · Spork #14 (Classical Elliptic-Curve Sunset)<br/>• Reject Raw Ed25519 (0x00), secp256k1, PTLC Types 0..2, and Pillar.RegisterLegacy<br/>• Keep AuthRegistry.RescueWithPoKoS Open Permanently for Dormant BIP-39 Holders"]

    P10 --> P1A --> P1B --> P1C --> P1D --> P1E
    P1A -.->|"Can Activate Independently of 1B!"| P1C
```

---

## 2. Why `Phase 1.0` (`go-zenon` → `go-zenon-v1`) Is the Launchpad of Phase 1

Alphanet **Phase 0** currently runs legacy `zenon-network/go-zenon` (`goleveldb`, coarse mutexes, legacy DevP2P `RLPx`, and unactivated `DynamicPlasma` / `Libp2p` sporks). Rather than bolting post-quantum signatures, `smt-v1`, and a Meta-DAG onto a legacy 2021 codebase, **Phase 1 starts by deploying `0x3639/go-zenon-v1` (already implemented, fuzz-tested, and backed by 300 Bend + Lean formal laws)**:

1. **`10x+` Sync, Storage & Verification Speedup Day One:** Replaces single-threaded `goleveldb` with multi-threaded **CockroachDB `pebble/v2`**, a 4-stage lock-free parallel verification/sync pipeline, zero-allocation `FlatOverlay` staging arenas, and a 256-shard `HotStateCache`.
2. **Deploys `DynamicPlasmaSpork` (`Bit 5`):** Activates dynamic congestion pricing (`NextFusionPrice`, `NextWorkPrice`) and raises per-account Plasma/PoW ceilings (`PostDPMaxPoWPlasmaForAccountBlock = 210B`), which is a mandatory prerequisite for pricing post-quantum and STARK witnesses (`WitnessPlasma`) in Phase 1A!
3. **Deploys `Libp2pSpork` (`Bit 4`) + Go 1.26 `X25519MLKEM768`:** Transitions mainnet P2P transport off legacy `secp256k1` `RLPx` onto modern `go-libp2p`, immediately enabling Go 1.26's post-quantum **`X25519MLKEM768`** stream security (closing Harvest-Now-Decrypt-Later *today*) plus the `25 Mbps` TX / `100 Mbps` RX node-wide shaper.
4. **Installs `uint64 SporkMask` & `ConsensusSwitcher`:** Widens `SporkMask` (`uint8 → uint64`, closing `PQ-06`) and exposes the clean `ConsensusSwitcher` seam for zero-halt activation of `Phase 1A–1E`.

---

## 3. Collision-Free Master Spork & Version Registry (`PQ-06` Closed)

| Stage | `SporkMask` Bit (`uint64`) | Spork / Upgrade Milestone | `Momentum` Ver. | `AccountBlock` Ver. | Contracts & Capabilities |
|---|:---:|---|:---:|:---:|---|
| **Phase 0 *(Live Alphanet)*** | `Bits 0..3` *(active)* | Legacy `go-zenon` (`Accelerator` .. `BridgeAndLiquidity`) | `v1` (`10s`) | `v1` | `#1 .. #12` (`goleveldb`, `RLPx`) |
| **Phase 1.0 *(Start)*** | **`Bits 4..7`** | **Upgrade `go-zenon → go-zenon-v1` (`10x` Speed) + `Libp2pSpork` + `DynamicPlasmaSpork`** + `X25519MLKEM768` + Shaper | **`v2` (`10s`)** | `v1` | `pebble/v2`, Dynamic Plasma, `go-libp2p`, `uint64 SporkMask` |
| **Phase 1A** | `Bits 8, 9` | `#9 StateRootSpork` + `#10 PQAccountsSpork` | **`v3` (`10s`)** | **`v1, v2`** | **`#14 AuthRegistryContract`** + Day-1 `PoKoS` |
| **Phase 1B** | `Bit 10` | `#11 MomentumMahiPQSpork` | **`v4` (`1.0s`)** | `v1, v2` | PQ `Steelhead` / `Mahi-Mahi` + `HashRand`/`AVSS` |
| **Phase 1C** | `Bit 11` | `#12 ProofFirstZenoSpork` | `v4` (`1.0s`) | `v1, v2` | **`#13 SettlementContract`** + Pure-Hash `WHIR` STARKs |
| **Phase 1D** | `Bit 12` | `#13 BitcoinAndEdgeSpork` | `v4` (`1.0s`) | `v1, v2` | `d_btc` SPV STARK + PQ `PTLC` `3..4` + Edge Channels |
| **Phase 1E** | `Bit 13` | `#14 LegacyCryptoSunsetSpork` | `v4` (`1.0s`) | **`v2` only** | Raw curves disabled; `PoKoS` open permanently |

*(Note on Independent Sequencing: Because `SettlementContract (#13)` depends only on `Momentum v3` `smt-v1` `StateRoot` + `ProofWitness`, Phase 1C can activate either after Phase 1B atop `1.0 s` `Momentum v4` or earlier atop `10 s` `Momentum v3` without changing a single byte of contract code.)*

---

## 4. Sovereign vs. Provisioned Hardware Envelopes (`H08` & `PQ-01` Closed)

| Node Role | Reference Hardware Target | Network Envelope | Disk & Endurance | Role & Trust |
|---|---|---|---|---|
| **Sentry / Light `Syrius`** *(Mobile, Desktop, Agent)* | `1–2 vCPU` · `512 MB – 2 GB RAM` | `< 1 Mbps` | `< 500 MB` (own chain + `1.2 KB` `smt-v1` proofs + channel state) | End-user wallet; runs **Regime 4 Unbounded P2P Edge Channels**. |
| **Sovereign Pillar Validator** *(`RFC-00` Mandatory Floor)* | **Raspberry Pi 5** (`4× Cortex-A76`, `8 GB RAM`, `<= 6.5 GB` RSS, `<= 12 W` DC) | **`100 Mbps` RX / `25 Mbps` TX** (`1.95–6.50 Mbps` PQ DAG control wire) | **`1 TB` NVMe** (`<= 150 TB/yr` writes; historical witnesses pruned post-finality) | **Full Consensus & Proof-First Validator** (`200–1,200` PQ L1 txs/s + `~2 ms` STARK batch verify). |
| **Provisioned Sentinel Node** *(`Q1` Sidecar + `2D AVID`)* | `8–16 Cores` · `16–32 GB RAM` | **`200 Mbps – 1 Gbps`** VPS / bare-metal | `2–4 TB NVMe` (retains full `ManifestV1` PQ/STARK witness archives & DA shards) | **Untrusted Public-IP Relay & Archival Service** (`0` voting power). |
| **`Zeno` Executor / Prover** *(`d_wasm`, `d_zvm`, `d_btc`)* | `16–32 Cores` · `64 GB RAM` + optional consumer RTX GPU | `500 Mbps – 1 Gbps` | `2–4 TB NVMe` (domain `CompactTree` + `zeno-stf` witness staging) | **Opt-In Off-Chain Prover** (`70%` domain fee share; open `S3` fallback). |
