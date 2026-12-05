---
id: master-five-stage-roadmap
title: "Unified Phase 1 Master Roadmap: Stake-Signaled Sporks, 0x1f→uint64 Mask & Pi 5 Envelope"
sidebar_label: Phase 1 Master Roadmap
sidebar_position: 1
---

# Unified Phase 1 Master Roadmap & Stake-Signaled Spork Governance (`ZNN-SPEC-PHASE1-v4`)

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v4`):** **Zenon Phase 1 begins immediately at `Phase 1.0`** by upgrading mainnet nodes from legacy [`zenon-network/go-zenon`](https://github.com/zenon-network/go-zenon) (Phase 0) to **[`0x3639/go-zenon-v1`](https://github.com/0x3639/go-zenon-v1)** (`pebble/v2`, 4-stage parallel sync, `ZP-Q22`) and activating **`DynamicPlasmaSpork` (`pow.SporkMask` Bit 3)** + **`Libp2pSpork`**, followed by `v1.1` (`Go 1.27+` `X25519MLKEM768`, `0x1f → uint64 SporkMask` `M07`, and `25/100 Mbps` shaper). Reconciling `ZDC-QS-DEEZ-HR-001` (`M09, B02, B11, B12`) and Round-4 (`R4-01–R4-09`), every consensus-upgrading Spork (`Phase 1A → 1E`) is explicitly classified as a **stake-coordinated hard fork** requiring **`>= 85%` active-stake `ProtocolVersion` readiness signaling** across `2` consecutive epochs before activation (`0` chain halts for upgraded nodes; un-upgraded legacy binaries fail closed cleanly).

---

## 1. Visual Phase 1 Upgrade Pipeline (`Phase 1.0` → `Phase 1E`)

```mermaid
flowchart TD
    P10["Phase 1.0 · Start of Implementation: Upgrade go-zenon -> go-zenon-v1<br/>• CockroachDB pebble/v2 & 4-Stage Parallel Sync (Benchmarked Under Gate ZP-Q22)<br/>• Activate DynamicPlasmaSpork (pow Bit 3) + Libp2pSpork on Phase 0 Wire Format<br/>• Point Release v1.1 (Go 1.27+): X25519MLKEM768, 0x1f->uint64 SporkMask & >=85% Stake Readiness Gate"]
    P1A["Phase 1A · Sporks #9 & #10 (smt-v1 StateRoot + BoundSigningDigest PQ Accounts + PoKoS)<br/>• Momentum v3: Domain-Separated [0x00]/[0x01] SHA3-256 smt-v1 StateRoot (~1.2 KB Proofs)<br/>• AccountBlock v2: BoundSigningDigest (R4-01), 0x02 Addr, ML-DSA-44, FN-DSA-512, SLH-DSA-128s, [0x11] Sidecar<br/>• AuthRegistry (#14): H_inc+1 Promotion, 179B PoP, PrecommitKey & O(1)-Exposure Day-1 PoKoS (R4-02, R4-03)"]
    P1B["Phase 1B · Spork #11 (Momentum-Mahi Post-Quantum Meta-DAG)<br/>• 2+ Epochs Non-Authoritative Shadow Mesh Over Direct 1-Hop /znn/dag/vertex/v2<br/>• Momentum v4 (1.0s, 0 Reorgs): Non-Overlapping stride=5 Mahi-Mahi Default (Steelhead ZP-Q11 Gated)<br/>• M=4,096 Voting Shares + FN-DSA-512 (666B) + Pure-SHA3 HashRand-PQ Coin (M_coin=256, 0 Lattices R4-05)"]
    P1C["Phase 1C · Spork #12 (Proof-First Zeno Mainnet & PQ Batch Compression)<br/>• SettlementContract (#13) in ZK_VALIDITY Mode (L1_NATIVE + DA_BATCHED)<br/>• 2^-128 QROM WHIR-SHA3-v1 STARKs (57-86 KiB Target, <= 8,000 Keccak Perms <= 3.5 ms Cortex-A76 R4-04)<br/>• Launch d_wasm, d_zvm (EVM), and d_accounts (26.3x+ PQ Signature Compression)"]
    P1D["Phase 1D · Spork #13 (Trust-Minimized Bitcoin d_btc & ChannelContract #15)<br/>• d_btc SHA-256d SPV Proven in WHIR-SHA3-v1 + 99B Bitcoin Checkpoints<br/>• ChannelContract (#15, z1qxemdeddedxchannelxxxxxxxxxxxxxxr7xsx2): In-CLOSING ClaimHTLC + FinalizeBasePayouts (R4-08)<br/>• Cap Classical PTLC {0..2} Expiries Ahead of Sunset; Pre-CRQC BitVM2 -> Contingent BIP-360"]
    P1E["Phase 1E · Spork #14 (H_inc Complete Classical Sunset & SunsetAnchorCheckpoint)<br/>• Enforced at InclusionMomentumHeight (H_inc): Disable v1, 0x00, 0x81, Bridge ECDSA, Swap & PTLC {0..2}<br/>• Seal SunsetAnchorCheckpoint (<= MaxPreCRQCBitcoinHeight R4-09) on BTC + params.go; Keep PoKoS & Reclaim Open"]

    P10 --> P1A --> P1B --> P1C --> P1D --> P1E
    P1A -.->|"Can Activate Atop 10s v3 w/ Rescaled T_1, T_2!"| P1C
```

---

## 2. Hard-Fork Honesty & `>= 85%` Stake-Signaled Spork Activation (`M09` Fix)

`ZDC-QS-DEEZ-HR-001` (`M09`) observed that `go-zenon-v1/internal/common/params.go:274` sets `SporkEnforcementDelay = 6` Momentums (`60 s` on Phase 0), which cannot protect mainnet if `ActivateSpork` fires before `> 2/3` of validator stake has upgraded binaries—and that new block/Momentum versions (`v2`, `v3`, `v4`) are **consensus hard forks** (not soft forks) for legacy 2021 clients.

**Normative `v4` Activation Protocol (`M09` Closed):**
1. **Explicit Hard-Fork Fail-Closed Semantics:** Nodes running older `ProtocolVersion` binaries reject unknown `Momentum.Version` / `AccountBlock.Version` fail-closed at the activation boundary rather than silently accepting unvalidated witnesses. *"Zero chain halts"* applies strictly to networks meeting the pre-activation stake threshold below.
2. **On-Chain `>= 85%` Active-Stake Readiness Gate:**
   * Pillars advertise supported `MaxProtocolVersion` (`u16`) and pre-registered PQ producer/consensus keys inside `Momentum.Data` / `PillarContract`.
   * For consensus hard-fork sporks (`Sporks #9..#14`), `SporkContract.ActivateSpork` reverts on-chain unless **`>= 85%` of active `P_E` stake weight** has signaled `MaxProtocolVersion >= RequiredVersion(spork)` across the **entire preceding `2` epochs (`48 hours`)**, and enforces **`HardForkEnforcementDelay = 1` full epoch (`24 hours`)** instead of `6` Momentums!

---

## 3. Collision-Free `0x1f → uint64` Master Spork Registry (`M07` + `R4-03` Aligned)

| Stage | `SporkMask` Bit (`uint64`) | Spork / Upgrade Milestone | `Momentum` Ver. | `AccountBlock` Ver. | Contracts & Sunset Rules |
|---|:---:|---|:---:|:---:|---|
| **Phase 0 *(Live)*** | `pow` Bits `0..2` + `EmbeddedRefund` (`Bit 6`) | Legacy `go-zenon` (`Accelerator`, `BridgeAndLiquidity`, `Htlc`, `Refund`) | `v1` (`10s`) | `v1` | `#1 .. #12` (`goleveldb`, `RLPx`) |
| **Phase 1.0 *(Start)*** | **`pow` Bits `3, 4` (`0x1f`) + `Bit 5` (`Libp2p`)** | **`go-zenon → go-zenon-v1` + `DynamicPlasmaSpork` (`1<<3`) + `Libp2pSpork`** + `v1.1` (`Go 1.27+`, `uint64` mask) | **`v2` (`10s`)** | `v1` | `pebble/v2`, Dynamic Plasma, `X25519MLKEM768`, `>=85%` Stake Gate |
| **Phase 1A** | `Bits 8, 9` | `#9 StateRootSpork` + `#10 PQAccountsSpork` | **`v3` (`10s`)** | **`v1, v2`** *(Contract blocks emit `v2`! `R4-03`)* | **`#14 AuthRegistry`** (`BoundSigningDigest`, `H_inc+1`, `179B` PoP, `O(1)` `PoKoS`) |
| **Phase 1B** | `Bit 10` | `#11 MomentumMahiPQSpork` | **`v4` (`1.0s`)** | `v1, v2` | `M=4,096` `Mahi-Mahi` (`stride=5`) + Pure-`SHA3` `HashRand-PQ` (`M_coin=256`) |
| **Phase 1C** | `Bit 11` | `#12 ProofFirstZenoSpork` | `v4` (`1.0s`)* | `v1, v2` | **`#13 SettlementContract`** + `2^-128` QROM `WHIR-SHA3-v1` (`<= 8,000` perms) |
| **Phase 1D** | `Bit 12` | `#13 BitcoinAndEdgeSpork` | `v4` (`1.0s`) | `v1, v2` | `d_btc` SPV + **`#15 ChannelContract`** (`...r7xsx2`) + `SigLock 3..4` + PTLC `{0..2}` cap |
| **Phase 1E** | `Bit 13` | `#14 LegacyCryptoSunsetSpork` *(at `H_inc`!)* | `v4` (`1.0s`) | **`v2` only** | Disables `0x00, 0x81, Bridge, Swap, PTLC {0..2}` + `SunsetAnchorCheckpoint` (`<= MaxPreCRQCBitcoinHeight`) |

---

## 4. Sovereign vs. Provisioned Hardware Envelopes (`B08, H01, M01, R4-05`)

| Node Role | Reference Hardware Target | Network Envelope | Disk & Retention (`B08` + `R4-02/07`) | Qualified Capacity & Trust |
|---|---|---|---|---|
| **Sentry / Light `Syrius`** | `1–2 vCPU` · `512 MB – 2 GB RAM` | `< 1 Mbps` | `< 500 MB` (`SunsetAnchorCheckpoint` + `16.4 MB/yr` `EpochTerminalQC`s + `1.2 KB` `smt-v1` proofs) | End-user wallet; runs **Regime 4 Unbounded Edge `d_channels`**. |
| **Sovereign Pillar Validator** *(`RFC-00` Floor)* | **Raspberry Pi 5** (`4× Cortex-A76`, `8 GB RAM`, `<= 6.5 GB` RSS, `<= 12 W` DC) | **`100 Mbps` RX / `25 Mbps` TX** (`6.88–9.27 Mbps` total `5 Hz` direct mesh + QC + batch + `AVID-FP` TX `R4-05`) | **`1 TB` NVMe** (`<= 450 GB` steady-state: full `smt-v1` + `30d` rolling blocks + `14d` `[0x11]` witnesses & QCs + `H in {1,2}` legacy pin) | **Full Consensus & Proof-First Validator** (`67–132` PQ L1 txs/s `1.0x`, `134–264` burst + `2` STARK batches/s). |
| **Provisioned Sentinel Node** | `8–16 Cores` · `16–32 GB RAM` | **`200 Mbps – 1 Gbps`** | `2–4 TB NVMe` (`ManifestV1` full block/witness archives & `Zeno` DA shards) | **Bonded Relay & Coded DA Service** (`5,000 ZNN + 50,000 QSR` bond; `0` consensus votes). |
| **`Zeno` Executor / Prover** | `32 Cores` · `64–128 GB RAM` + `1×` RTX 4090/5090 GPU | `500 Mbps – 1 Gbps` | `2–4 TB NVMe` (domain `CompactTree` + `zeno-stf` witness staging) | **Opt-In Off-Chain Prover** (`6–18 s` batch prove target incl. `32b` grinding; `70%` domain fee share; `S3` bounty escape). |
