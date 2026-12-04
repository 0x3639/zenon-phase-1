---
id: master-five-stage-roadmap
title: Unified 5-Stage Master Spork Roadmap & Sovereign Raspberry Pi 5 Hardware Envelope
sidebar_label: 5-Stage Master Roadmap
sidebar_position: 1
---

# Unified 5-Stage Master Spork Roadmap & Sovereign Hardware Envelope

> **60-Second TL;DR:** **Zenon Phase 2** upgrades [`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1) (and [`0x3639/zenon-rs`](https://github.com/0x3639/zenon-rs)) from Alphanet Phase 1 across **1 rolling pre-fork binary release (`v1.1`) + 5 additive, collision-free Spork stages (`Phase 2A` → `2E`)**—with **zero chain halts**, **zero throwaway consensus engines (`C11` closed)**, **zero rollout blocking between L1 consensus and `Zeno` provers**, and **full Sovereign Raspberry Pi 5 validation (`H08` & `PQ-01` closed)**.

---

## 1. Visual 5-Stage Upgrade Pipeline (`Pre-Fork v1.1` → `Phase 2E`)

```mermaid
flowchart TD
    P0["Stage 0 · Pre-Fork v1.1 (Rolling Binary Release — Zero Consensus Fork)<br/>• Widen SporkMask uint8 -> uint64 (PQ-06)<br/>• Activate go-libp2p X25519MLKEM768 + Retire RLPx (Closes HNDL Today)<br/>• Deploy 25/100 Mbps Root Shaper + Q1 Sentinel Sidecar + Offline smt-v1 Prebuilder"]
    P2A["Phase 2A · Sporks #9 & #10 (StateRoot + PQ Accounts + Day-1 PoKoS)<br/>• Momentum v3: Frozen SHA3-256 smt-v1 StateRoot (~1.2 KB Stateless Proofs)<br/>• AccountBlock v2: 0x02 PQ Addresses, ML-DSA-44, FN-DSA-512, SLH-DSA-128s, PK Cache<br/>• AuthRegistry (#14): H+1 Lock-Free Rotation + Day-1 RescueWithPoKoS (Pure-Hash STARK)"]
    P2B["Phase 2B · Spork #11 (Momentum-Mahi Post-Quantum Meta-DAG)<br/>• 2+ Epochs Non-Authoritative Shadow Mesh Over /znn/dag/vertex/v2<br/>• Momentum v4 (1.0s, 0 Reorgs): Source-Native Steelhead (3Δ) + Mahi-Mahi (5Δ Async)<br/>• FN-DSA-512 (666B) Vertices & MomentumPQQC + 50B Bitmap + PQ HashRand/AVSS Coin"]
    P2C["Phase 2C · Spork #12 (Proof-First Zeno Mainnet & PQ Batch Compression)<br/>• SettlementContract (#13) in ZK_VALIDITY Mode (Skip Mainnet Attestation DT-1)<br/>• Pure-Hash WHIR/Plonky3 STARKs (<= 256 KiB Prunable ProofWitness, ~2 ms, Zero BN254)<br/>• Launch d_wasm, d_zvm (EVM), and d_accounts (27x PQ Signature Batch Compression)"]
    P2D["Phase 2D · Spork #13 (Trust-Minimized Bitcoin d_btc & Unbounded Edge)<br/>• d_btc SHA-256d SPV Proven in PQ-STARK -> Feeless zBTC<br/>• PtlcContract PQ Types 3 & 4 + SHA-256 Lightning HTLCs + FN-DSA-512 Commit Channels<br/>• BitVM2 Institutional Vaults (1-of-N) -> BIP-360 P2MR + OP_CAT STARK Covenants"]
    P2E["Phase 2E · Spork #14 (Classical Elliptic-Curve Sunset)<br/>• Reject Raw Ed25519 (0x00), secp256k1, PTLC Types 0..2, and Pillar.RegisterLegacy<br/>• Keep AuthRegistry.RescueWithPoKoS Open Permanently for Dormant BIP-39 Holders"]

    P0 --> P2A --> P2B --> P2C --> P2D --> P2E
    P2A -.->|"Can Activate Independently of 2B!"| P2C
```

---

## 2. Collision-Free Master Spork & Version Registry (`PQ-06` Closed)

| Stage | `SporkMask` Bit (`uint64`) | Spork Name | `Momentum` Ver. | `AccountBlock` Ver. | Embedded Contracts Added |
|---|:---:|---|:---:|:---:|---|
| **Phase 1 *(Live)*** | `Bits 0..7` | `Accelerator` .. `EpochRewardTerms` | `v1 / v2` (`10s`) | `v1` | `#1 .. #12` |
| **Stage 0 `v1.1`** | *(None)* | Binary Hardening + `X25519MLKEM768` + Shaper | `v2` (`10s`) | `v1` | *(None)* |
| **Phase 2A** | `Bits 8, 9` | `#9 StateRootSpork` + `#10 PQAccountsSpork` | **`v3` (`10s`)** | **`v1, v2`** | **`#14 AuthRegistryContract`** |
| **Phase 2B** | `Bit 10` | `#11 MomentumMahiPQSpork` | **`v4` (`1.0s`)** | `v1, v2` | *(Consensus `AVSS` Manifest)* |
| **Phase 2C** | `Bit 11` | `#12 ProofFirstZenoSpork` | `v4` (`1.0s`) | `v1, v2` | **`#13 SettlementContract`** |
| **Phase 2D** | `Bit 12` | `#13 BitcoinAndEdgeSpork` | `v4` (`1.0s`) | `v1, v2` | *(`d_btc` + `PTLC` types `3..4`)* |
| **Phase 2E** | `Bit 13` | `#14 LegacyCryptoSunsetSpork` | `v4` (`1.0s`) | **`v2` only** | *(Raw curves disabled; `PoKoS` forever)* |

*(Note on Independent Sequencing: Because `SettlementContract (#13)` depends only on `Momentum v3` `smt-v1` `StateRoot` + `ProofWitness`, Phase 2C can activate either after Phase 2B atop `1.0 s` `Momentum v4` or earlier atop `10 s` `Momentum v3` without changing a single byte of contract code.)*

---

## 3. Sovereign vs. Provisioned Hardware Envelopes (`H08` & `PQ-01` Closed)

| Node Role | Reference Hardware Target | Network Envelope | Disk & Endurance | Role & Trust |
|---|---|---|---|---|
| **Sentry / Light `Syrius`** *(Mobile, Desktop, Agent)* | `1–2 vCPU` · `512 MB – 2 GB RAM` | `< 1 Mbps` | `< 500 MB` (own chain + `1.2 KB` `smt-v1` proofs + channel state) | End-user wallet; runs **Regime 4 Unbounded P2P Edge Channels**. |
| **Sovereign Pillar Validator** *(`RFC-00` Mandatory Floor)* | **Raspberry Pi 5** (`4× Cortex-A76`, `8 GB RAM`, `<= 6.5 GB` RSS, `<= 12 W` DC) | **`100 Mbps` RX / `25 Mbps` TX** (`1.95–6.50 Mbps` PQ DAG control wire) | **`1 TB` NVMe** (`<= 150 TB/yr` writes; historical witnesses pruned post-finality) | **Full Consensus & Proof-First Validator** (`200–1,200` PQ L1 txs/s + `~2 ms` STARK batch verify). |
| **Provisioned Sentinel Node** *(`Q1` Sidecar + `2D AVID`)* | `8–16 Cores` · `16–32 GB RAM` | **`200 Mbps – 1 Gbps`** VPS / bare-metal | `2–4 TB NVMe` (retains full `ManifestV1` PQ/STARK witness archives & DA shards) | **Untrusted Public-IP Relay & Archival Service** (`0` voting power). |
| **`Zeno` Executor / Prover** *(`d_wasm`, `d_zvm`, `d_btc`)* | `16–32 Cores` · `64 GB RAM` + optional consumer RTX GPU | `500 Mbps – 1 Gbps` | `2–4 TB NVMe` (domain `CompactTree` + `zeno-stf` witness staging) | **Opt-In Off-Chain Prover** (`70%` domain fee share; open `S3` fallback). |
