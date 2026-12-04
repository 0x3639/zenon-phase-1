---
id: unbounded-edge-channels
title: "Regime 4 Unbounded Edge Channels: FN-DSA-512 Commit Channels, PQ PTLCs & Lightning Mesh"
sidebar_label: Unbounded P2P Edge Channels
sidebar_position: 4
---

# Regime 4 Unbounded Edge Channels: `FN-DSA-512` Commit Channels, PQ `PTLC`s & Lightning `HTLC` Mesh

> **60-Second TL;DR:** In **Regime 4**, peer-to-peer channels between accounts achieve **strictly unbounded global throughput (`O(Active Channel Pairs)`)** with **`1-RTT` (`10–50 ms`) latency**, **`$0` fees**, and **`100%` post-quantum security (`PQ-07` fix)**:
> - During off-chain operation, **zero bytes** touch Zenon Pillars or Sentinels—so 10,000,000 independent account/agent pairs can stream thousands of micro-payments per second concurrently with **0% consensus load**.
> - Sunsetting Shor-broken `[k]G` discrete-log `PTLC`s (`pointType 0..2`) does **not** sacrifice multi-hop routing or Lightning interoperability: **`SHA-256` / `SHA3-256` `HTLC`s** connect natively to **Bitcoin Lightning (`BOLT-11`)** at `128-bit` quantum security, while **`PtlcContract` PQ types `3` (`ML-DSA-44`) & `4` (`FN-DSA-512`)** power compact `32-byte`-locked Zenon Commit Channels!

---

## 1. Plain-English Walkthrough: Why Edge Channels Have No Global Ceiling

```mermaid
sequenceDiagram
    participant A as Account A (User / AI Agent)
    participant B as Account B (Merchant / Router / GPU Node)
    participant L1 as Zenon Phase 1 L1 (Momentum-Mahi v4)

    A->>L1: 1. Open Channel (Feeless QSR Plasma, <= 1.0s Finality)
    Note over A,B: Off-Chain P2P Stream Over Encrypted X25519MLKEM768 Link (0 L1 Bytes!)
    A->>B: Update #1 (seq=1, A=99.99, B=0.01, FN-DSA-512 sig_A)
    B-->>A: Countersign #1 (FN-DSA-512 sig_B) — Final in 1 RTT (~15 ms)!
    Note over A,B: ... 1,000,000+ micro-payments / state ticks stream at wire speed ...
    A->>B: Update #1,000,000 (seq=1000000, A=42.00, B=58.00)
    B->>L1: 2. Cooperative Settle (1 Feeless AccountBlock -> Net Balances Applied!)
```

### Why Edge Channels Work `100x` Better on Zenon Than on Bitcoin or Ethereum
1. **Zero Open/Close Gas Friction:** On Bitcoin or Ethereum L1, opening or force-closing a channel costs `$2–$50+`, pricing out micro-channels and enabling **"congestion pinning / fee-spike attacks"** where an attacker floods L1 mempools so honest channel partners cannot confirm dispute transactions before timelocks expire.
2. **Feeless + Mandatory Asynchronous Liveness = Unbreakable Dispute Safety:** On Zenon Phase 1, channel open/close/dispute blocks are **feeless (`QSR` Plasma)**, reserve a **`10%` `D0` direct Pillar bypass**, and run atop **mandatory asynchronous liveness (`Steelhead` / `Mahi-Mahi`)**—guaranteeing an honest counterparty can *always* land the latest `seqNonce` proof within seconds even under active network DDoS!

---

## 2. Normative Post-Quantum Channel & Escrow Primitives (`PQ-07` Fix)

### 2.1 `PtlcContract` Post-Quantum Signature Locks (`PointType` `3` & `4`)
In `go-zenon-v1/internal/vm/contracts/ptlc/ptlc.go`, classical `pointType`s `0` (`Ed25519`), `1` (`BIP-340`), and `2` (`secp256k1 [k]G`) are broken by Shor's algorithm. `SporkBitBitcoinAndEdge` (`Spork #13`) adds two post-quantum `pointType`s while keeping `ptlcInfo` storage records at a fixed **`32-byte` lock commitment**:

| `pointType` | Constant | On-Chain `pointLock` (`32 B`) | Redeem Witness (`block.Data`) | Quantum Security |
|:---:|---|---|---|---|
| `3` | `PointTypeMLDSA44` | `SHA3-256("zenon-ptlc-pk:v2" \|\| [0x01] \|\| pk[1312])` | `pk[1312] \|\| sig[2420]` (`ctx = "zenon-ptlc:v2"`) | `128-bit` (FIPS 204) |
| **`4`** | **`PointTypeFNDSA512`** | **`SHA3-256("zenon-ptlc-pk:v2" \|\| [0x02] \|\| pk[897])`** | **`pk[897] \|\| sig[666]` (`1,563 B` — fits 10x inside `16 KiB`!)** | **`128-bit` (FIPS 206)** |

### 2.2 Multi-Hop Routing & Bitcoin Lightning Compatibility via `HtlcContract`
* **`SHA-256` / `SHA3-256` `HtlcContract` (`internal/vm/contracts/htlc/htlc.go`):** Uses 32-byte preimages `H = SHA-256(r)`, which retain **full `128-bit` post-quantum security** against Grover's algorithm and interoperate **1:1 with every live Bitcoin Lightning Network node (`BOLT-11`) today**!
* **Unlinkable PQ Multi-Hop Upgrade (Optional ZK-HTLC in `Zeno`):** For users desiring correlation-free multi-hop privacy without `[k]G` elliptic adaptors, hop routers lock to `H_i = SHA3-256(r || hopSalt_i)` certified by a tiny `WHIR` STARK proving `H_1` and `H_2` share secret `r`—restoring full PTLC privacy with pure `SHA3-256`!

---

## 3. Off-Chain `ZenonCommitStateProto` Wire Envelope (`1,420 Bytes` Round-Trip)

```protobuf
syntax = "proto3";
package znn.edge.v2;

message ZenonCommitStateProto {
  bytes channel_id = 1;           // 32B: SHA3-256("zenon-chan:v2" || chain_id || party_a || party_b || open_tx_hash)
  uint64 sequence_nonce = 2;      // Strictly monotonic u64; highest sequence_nonce wins disputes!
  bytes token_standard = 3;       // 10B ZTS (ZNN, QSR, zBTC, or any ZTS)
  bytes balance_a = 4;            // 32B Uint256 (conservation: balance_a + balance_b == locked_total)
  bytes balance_b = 5;            // 32B Uint256
  bytes htlc_merkle_root = 6;     // 32B SHA3-256 root over active in-flight routed HTLCs
  uint64 dispute_window_sec = 7;  // Default 3,600s (3,600 Momentum v4 blocks)
  bytes sig_party_a_fndsa = 8;    // 666B FN-DSA-512 signature over ("zenon-chan-state:v2" || state_hash)
  bytes sig_party_b_fndsa = 9;    // 666B FN-DSA-512 signature over ("zenon-chan-state:v2" || state_hash)
}
```

* **Per-Update Size & CPU:** `~1,480 bytes` total (`666 B × 2` signatures + `148 B` state); verifies in **`~70 µs`** on a mobile phone or Raspberry Pi (`> 14,000` signed channel updates/sec **per CPU core per pair**!).
