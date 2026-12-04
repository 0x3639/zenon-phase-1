---
id: master-five-stage-roadmap
title: "Unified Phase 1 Master Roadmap: Starting with go-zenon → go-zenon-v1 (10x Speed + Dynamic Plasma + libp2p)"
sidebar_label: Phase 1 Master Roadmap
sidebar_position: 1
---

# Unified Phase 1 Master Roadmap & Sovereign Hardware Envelope (`ZNN-SPEC-PHASE1-v2`)

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v2`):** **Zenon Phase 1 begins immediately at `Phase 1.0`** by upgrading mainnet Pillars, Sentinels, and full nodes from legacy [`zenon-network/go-zenon`](https://github.com/zenon-network/go-zenon) (Alphanet Phase 0) to **[`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1)**—unlocking an **immediate `10x+` execution, sync, and `pebble/v2` storage speedup** (`ZP-Q22`) and activating **`DynamicPlasmaSpork`** and **`Libp2pSpork`**, followed by `v1.1` (`Go 1.27+` `X25519MLKEM768` transport, `uint64 SporkMask`, and `25/100 Mbps` node shaper). Five additive, collision-free Spork stages (**`Phase 1A` → `1E`**) then roll out with **zero chain halts**, **zero throwaway consensus engines (`C11`)**, and **bounded Sovereign Raspberry Pi 5 storage (`<= 450 GB` on `1 TB` NVMe `B08`)**.

---

## 1. Visual Phase 1 Upgrade Pipeline (`Phase 1.0` → `Phase 1E`)

```mermaid
flowchart TD
    P10["Phase 1.0 · Start of Implementation: Upgrade go-zenon -> go-zenon-v1<br/>• 10x+ Sync & CockroachDB pebble/v2 Throughput Over Legacy goleveldb (Gate ZP-Q22)<br/>• Activate Existing DynamicPlasmaSpork + Libp2pSpork on Phase 0 Wire Format<br/>• Point Release v1.1 (Go 1.27+): X25519MLKEM768, uint64 SporkMask & 25/100 Mbps Shaper"]
    P1A["Phase 1A · Sporks #9 & #10 (StateRoot + PQ Accounts + Day-1 PoKoS)<br/>• Momentum v3: Frozen SHA3-256 smt-v1 StateRoot (~1.2 KB Stateless Proofs)<br/>• AccountBlock v2: 0x02 PQ Addresses, ML-DSA-44 (Go 1.27), FN-DSA-512, SLH-DSA-128s, Equi-X<br/>• AuthRegistry (#14): H_inc+1 Rotation, zenon-auth-pop:v1 PoP + Day-1 RescueWithPoKoS"]
    P1B["Phase 1B · Spork #11 (Momentum-Mahi Post-Quantum Meta-DAG)<br/>• 2+ Epochs Non-Authoritative Shadow Mesh Over Direct 1-Hop /znn/dag/vertex/v2<br/>• Momentum v4 (1.0s, 0 Reorgs): Mahi-Mahi Profile C-AS Default (Steelhead ZP-Q11 Gated)<br/>• M=4,096 Shares + FN-DSA-512 (666B) + Pipelined GF(2^256) RLC AVSS Coin + Two-Lane Plasma"]
    P1C["Phase 1C · Spork #12 (Proof-First Zeno Mainnet & PQ Batch Compression)<br/>• SettlementContract (#13) in ZK_VALIDITY Mode (L1_NATIVE + DA_BATCHED)<br/>• Pure-SHA3 WHIR-SHA3-v1 STARKs (<= 128 KiB Single Proof, <= 2.5 ms, Zero Poseidon2/BN254)<br/>• Launch d_wasm, d_zvm (EVM), and d_accounts (26.3x PQ Signature Compression)"]
    P1D["Phase 1D · Spork #13 (Trust-Minimized Bitcoin d_btc & d_channels #15)<br/>• d_btc SHA-256d SPV Proven in WHIR-SHA3-v1 STARK + 99B Bitcoin Checkpoints<br/>• ChannelContract (#15) Full 7-Method Dispute State Machine + SHA-256 Lightning HTLCs<br/>• Pre-CRQC BitVM2 Vaults (1-of-N) -> Contingent BIP-360 P2MR + OP_CAT Covenants"]
    P1E["Phase 1E · Spork #14 (Classical & Hybrid Elliptic-Curve Sunset)<br/>• Reject Version 1, Raw Ed25519 (0x00), Hybrid (0x81), secp256k1, and Legacy Locks 0..2<br/>• Keep AuthRegistry.RescueWithPoKoS Open Permanently for All BIP-39 Seed Holders"]

    P10 --> P1A --> P1B --> P1C --> P1D --> P1E
    P1A -.->|"Can Activate Atop 10s v3 w/ Rescaled T_1, T_2!"| P1C
```

---

## 2. Exact `Phase 1.0` Baseline vs. `v1.1` Pre-Spork Additions (`ZP-Q22` Clarity)

To prevent conflating already-shipped `go-zenon-v1` code with new Phase 1 pre-spork extensions:

| Capability | Status in `0x3639/go-zenon-v1` Today | Wire Impact |
|---|---|---|
| **CockroachDB `pebble/v2`, 4-stage parallel sync, `FlatOverlay`, `300` Bend + Lean laws** | **Already Implemented** | `100%` drop-in compatible with Phase 0 Alphanet (`ZP-Q22` benchmark gate). |
| **`DynamicPlasmaSpork` (`Bit 5`) & `Libp2pSpork` (`Bit 4`)** | **Already Implemented** | Activated on-chain via standard Phase 0 governance sporks. |
| **`Go 1.27+` `X25519MLKEM768` transport, `uint64 SporkMask`, `25/100 Mbps` Shaper** | **Added in `go-zenon-v1.1` Point Release** | Backward-compatible P2P upgrade preparing nodes for `Sporks #9..#14`. |

---

## 3. Collision-Free Master Spork & Version Registry (`v2`)

| Stage | `SporkMask` Bit (`uint64`) | Spork / Upgrade Milestone | `Momentum` Ver. | `AccountBlock` Ver. | Contracts & Capabilities |
|---|:---:|---|:---:|:---:|---|
| **Phase 0 *(Live Alphanet)*** | `Bits 0..3` *(active)* | Legacy `go-zenon` (`Accelerator` .. `BridgeAndLiquidity`) | `v1` (`10s`) | `v1` | `#1 .. #12` (`goleveldb`, `RLPx`) |
| **Phase 1.0 *(Start)*** | **`Bits 4..7`** | **`go-zenon → go-zenon-v1` + `Libp2pSpork` + `DynamicPlasmaSpork`** + `v1.1` (`Go 1.27+`, `uint64 SporkMask`) | **`v2` (`10s`)** | `v1` | `pebble/v2`, Dynamic Plasma, `go-libp2p`, Shaper |
| **Phase 1A** | `Bits 8, 9` | `#9 StateRootSpork` + `#10 PQAccountsSpork` | **`v3` (`10s`)** | **`v1, v2`** | **`#14 AuthRegistryContract`** (`H_inc+1` + Day-1 `PoKoS`) |
| **Phase 1B** | `Bit 10` | `#11 MomentumMahiPQSpork` | **`v4` (`1.0s`)** | `v1, v2` | `M=4,096` `Mahi-Mahi` (`C-AS`) + Pipelined `GF(2^256)` `AVSS` |
| **Phase 1C** | `Bit 11` | `#12 ProofFirstZenoSpork` | `v4` (`1.0s`)* | `v1, v2` | **`#13 SettlementContract`** + `WHIR-SHA3-v1` (`<= 128 KiB`) |
| **Phase 1D** | `Bit 12` | `#13 BitcoinAndEdgeSpork` | `v4` (`1.0s`) | `v1, v2` | `d_btc` SPV + **`#15 ChannelContract`** + `SigLock` `3..4` |
| **Phase 1E** | `Bit 13` | `#14 LegacyCryptoSunsetSpork` | `v4` (`1.0s`) | **`v2` only** | Disables `0x00`, `0x81`, `secp256k1`; `PoKoS` permanent |

*(\*Independent Sequencing Note: If `Phase 1C` activates prior to `Phase 1B` atop `10 s` `Momentum v3`, `SettlementContract` reads `MomentumsPerSecond` from chain params so `T_1 = 5` `v3` blocks = `50 s` and `T_2 = 30` `v3` blocks = `300 s`, keeping identical wall-clock prover windows!)*

---

## 4. Sovereign vs. Provisioned Hardware Envelopes (`B08, H01, M01` Reconciled)

| Node Role | Reference Hardware Target | Network Envelope | Disk & Retention (`B08` Reconciled) | Qualified Capacity & Trust |
|---|---|---|---|---|
| **Sentry / Light `Syrius`** *(Mobile, Desktop, Agent)* | `1–2 vCPU` · `512 MB – 2 GB RAM` | `< 1 Mbps` | `< 500 MB` (`16.4 MB/yr` `EpochTerminalQC`s + `1.2 KB` `smt-v1` proofs `H13`) | End-user wallet; runs **Regime 4 Unbounded Edge `d_channels`**. |
| **Sovereign Pillar Validator** *(`RFC-00` Mandatory Floor)* | **Raspberry Pi 5** (`4× Cortex-A76`, `8 GB RAM`, `<= 6.5 GB` RSS, `<= 12 W` DC) | **`100 Mbps` RX / `25 Mbps` TX** (`7.75–8.95 Mbps` total `5 Hz` direct mesh TX `M01`) | **`1 TB` NVMe** (`<= 450 GB` steady-state: full `smt-v1` state + `30d` rolling blocks + `14d` intermediate QCs `B08`) | **Full Consensus & Proof-First Validator** (`67–132` PQ L1 txs/s `1.0x`, `134–264` burst + `2` STARK batches/s `H01, H02`). |
| **Provisioned Sentinel Node** *(`Q1` Sidecar + `2D AVID`)* | `8–16 Cores` · `16–32 GB RAM` | **`200 Mbps – 1 Gbps`** VPS / bare-metal | `2–4 TB NVMe` (full `ManifestV1` cold block/witness archives & `Zeno` DA shards `H08`) | **Bonded Public-IP Relay & Coded DA Service** (`5,000 ZNN + 50,000 QSR` bond `M08`; `0` consensus votes). |
| **`Zeno` Executor / Prover** *(`d_wasm`, `d_zvm`, `d_btc`)* | `32 Cores` · `64–128 GB RAM` + `1×` RTX 4090/5090 GPU (`H12`) | `500 Mbps – 1 Gbps` | `2–4 TB NVMe` (domain `CompactTree` + `zeno-stf` witness staging) | **Opt-In Off-Chain Prover** (`6–18 s` batch prove `H12`; `70%` domain fee share; open `S3` bounty escape). |
