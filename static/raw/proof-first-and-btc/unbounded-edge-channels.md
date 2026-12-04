---
id: unbounded-edge-channels
title: "Regime 4 Unbounded Edge Channels (d_channels #15): Adjudication State Machine, PQ SigLocks & HTLC Mesh"
sidebar_label: Unbounded Edge d_channels (#15)
sidebar_position: 4
---

# Regime 4 Unbounded Edge Channels (`ChannelContract #15`): Adjudication State Machine, PQ `SigLock`s & `HTLC` Mesh

> **60-Second TL;DR (`ZNN-SPEC-PHASE1-v2`):** Reconciling `ZDC-ZP1-HR-001` (`B06, B07, B09, M06, M07`), **Regime 4 (`d_channels` / `ChannelContract #15`)** delivers **strictly unbounded global edge throughput (`O(Active Channel Pairs)`)** with a complete L1 dispute adjudication contract:
> - **Throughput Decomposition (`M06` fix):** `20–100` sequential RTT updates/s per pair (`10–50 ms` WAN), **`1,280–6,400` pipelined (`W = 64`) micro-payments/s per pair**, and **`0` Pillar/Sentinel bytes per off-chain hop** (`O(Active Pairs)` unbounded global ceiling).
> - **Complete `ChannelContract (#15)` State Machine (`B09` fix) & Bounded-Partition Law (`B06` fix):** Defines all 7 L1 lifecycle methods (`Open`, `FundCounterparty`, `CooperativeClose`, `StartUnilateralClose`, `ChallengeHigherNonce`, `ClaimHTLC`, `TimeoutHTLC`, `FinalizeClose`), strict conservation `balance_a + balance_b + pending_htlc_sum == locked_total`, `GraceExtension = 3,600` Momentums anti-sniping, and explicit `Delta_party < T_dispute / 2` (`T_dispute >= 86,400 s`).
> - **Accurate Primitive Naming (`B07` fix) & Exact `1,538 B` Wire Vector (`M07` fix):** Renames `PtlcContract` types `3` & `4` to **PQ Signature Locks (`SigLockMLDSA44`, `SigLockFNDSA512`)** with recipient-bound redeem digests, designates **`SHA-256`/`SHA3-256` `HTLC`s** as the normative multi-hop atomic lock, and fixes `ZenonCommitStateProto` at a constant **`1,538 bytes`** (`fixed64` fields, including `sequence_nonce == 0` refund initialization).

---

## 1. Plain-English Walkthrough & Latency vs. Pipelining Math (`M06` Fix)

```mermaid
sequenceDiagram
    participant A as Account A (User / AI Agent)
    participant B as Account B (Merchant / Router / GPU Node)
    participant L1 as Zenon Phase 1 L1: ChannelContract (#15)

    Note over A,B: 0. Pre-Sign sequence_nonce = 0 Refund State Before Dual Funding (M07)
    A->>L1: 1. OpenChannel + FundCounterparty (Feeless QSR Plasma, <= 1.0s Finality)
    Note over A,B: Off-Chain P2P Stream Over Encrypted X25519MLKEM768 Link (0 L1 Bytes!)
    A->>B: Update #1..W (Pipelined Window W=64, FN-DSA-512 sig_A, 1,538B/msg)
    B-->>A: Countersign #1..W (FN-DSA-512 sig_B, ~72 us dual verify!)
    Note over A,B: 20-100/s sequential RTT OR 1,280-6,400/s pipelined per pair; O(Pairs) globally!
    B->>L1: 2. CooperativeClose (1 Feeless AccountBlock -> Instant Net Payout!)
```

### Exact Per-Pair vs. Network-Wide Edge Capacity (`M06` Reconciled)
* **Sequential Stop-and-Wait Mode (`W = 1`):** Over a `10–50 ms` WAN RTT, waiting for each countersignature before sending the next yields **`20 – 100` sequential state transitions/s per pair** (`1,000+ /s` on `< 1 ms` LAN/colocated links).
* **Pipelined Streaming Mode (`W = 64` in-flight monotonic states, e.g., per-token AI billing):** Achieves **`1,280 – 6,400` micro-payments/s per pair** over WAN, bounded locally only by dual `FN-DSA-512` verification (`~72 µs` = `~13,800` states/s/core).
* **Global Edge Capacity:** Across `K` independent pairs, global consensus load is **`0` bytes/hop**, so network-wide throughput scales as **`O(K)` without any global ceiling**.

---

## 2. Explicit Dispute Safety Model (`B06` Fix) & PQ Lock Primitives (`B07` Fix)

### 2.1 Bounded-Partition Dispute Assumption (`B06` Fix)
While Zenon L1 consensus (`Mahi-Mahi`) is safe under arbitrary asynchrony (`Delta = infinity`), **unilateral channel closure uses a finite L1 dispute window `T_dispute`** (`MinDisputeWindow = 86,400` `Momentum v4` blocks = **`24 hours`**). Therefore, unilateral dispute safety holds under the explicit assumption:
```text
Delta_party_or_watchtower < T_dispute / 2   (i.e., < 12 hours max eclipse/offline window)
```
On Zenon Phase 1, feeless `QSR` Plasma + mandatory `10%` `D0` Pillar bypass + asynchronous DAG liveness eliminate **mempool fee-spike / congestion pinning attacks**, while optional **Watchtower Delegation** (`ChallengeHigherNonce` is callable by *any* third party without spending authority!) protects offline mobile users.

### 2.2 PQ Signature Locks (`SigLock`) vs. Multi-Hop Atomic `HTLC`s (`B07` Fix)
`ZDC-ZP1-HR-001` (`B07`) correctly noted that hashing a PQ public key (`SHA3-256(pk)`) does **not** yield homomorphic scalar adaptor tweaks (`[k]G + [t]G`) for correlation-free multi-hop PTLCs. **`ZNN-SPEC-PHASE1-v2` enforces crystal-clear separation:**

1. **Normative Multi-Hop Atomic Routing (`SHA-256` / `SHA3-256` `HTLC`s, `M10` Entropy Rule):**
   * Both on-chain `HtlcContract` and in-channel `ChannelHTLCLeaf`s use `32-byte` hashlocks `H = SHA-256(r)` where `r` **MUST be sampled from a `256-bit` CSPRNG** (`crypto/rand`, never user-chosen passphrases `M10`), preserving `128-bit` Grover security and `1:1` Bitcoin Lightning `BOLT-11` compatibility.
   * *(Optional Unlinkable PQ Multi-Hop Privacy:* Routers wanting correlation-free hops without elliptic adaptors use `H_i = SHA-256(r || hopSalt_i)` paired with an off-chain `WHIR-SHA3-v1` `ZK-HTLC` proof.)
2. **Conditional Single-Hop Escrow (`PtlcContract` Types `3` & `4` Renamed to `SigLock`, `B07` + `B12` Drain):**
   * Types `3` (`SigLockMLDSA44`) and `4` (`SigLockFNDSA512`) are **recipient-bound PQ Signature Locks** (single-hop escrow, not scalar adaptors). Classical `{0, 1, 2}` types undergo a zero-stranded-funds two-step drain before `Spork #14` (`B12` — see [PoKoS & Sunset §4](/docs/post-quantum/ed25519-pokos-seed-rescue)).
   * **Anti-Griefing Redeem Transcript (`B07`):** Redeeming `lockId` requires `sig` under `pk` over **`SHA3-256("zenon-siglock-redeem:v2" || be_u64(ChainId) || GenesisHash[32] || lockId[32] || recipientAddress[20])`** (`92 B`).

---

## 3. Normative `ChannelContract` (`Embedded Contract #15`) Adjudication State Machine (`B09` Fix)

`SporkBitBitcoinAndEdge` (`Spork #13`) activates **`ChannelContract` (`Embedded Contract #15`, `z1qxemdeddedxchannelxxxxxxxxxxxxxx9n4k2p`)** with five states (`FUNDING -> OPEN -> CLOSING -> CLOSED | ABORTED`) and strict conservation:

```text
Invariant (Every State):  balance_a + balance_b + pending_htlc_sum == locked_total
```

| Method (`ChannelContract #15`) | Guard Conditions & State Transition (`B09` Closed) |
|---|---|
| **`1. OpenChannel`** `(partyB, zts, amountA, disputeWindow, pkA_fndsa, pkB_fndsa)` | Requires `disputeWindow >= 86,400` (`24h`), `len(pkA) == 897`, `len(pkB) == 897`. Escrows `amountA` (`locked_total = amountA`). If single-funded (`expectedAmountB == 0`), enters `OPEN` immediately; if dual-funded, enters `FUNDING` (`fundingExpiry = H_inc + 3,600`) after parties exchange pre-signed `sequence_nonce == 0` refund state (`M07`). |
| **`2. FundCounterparty`** `(channelId, amountB)` | Callable in `FUNDING` before `fundingExpiry` (`AbortFunding` refunds `amountA` if `partyB` stalls). Escrows `amountB`, sets `locked_total = amountA + amountB`, transitions to `OPEN`. |
| **`3. CooperativeClose`** `(channelId, balA, balB, sigA, sigB)` | Callable in `OPEN` or `CLOSING`. Verifies `balA + balB == locked_total` (`pending_htlc_sum == 0`) and dual `FN-DSA-512` signatures over `"zenon-chan-coop:v2" \|\| channelId \|\| balA \|\| balB`. Credits `balA`, `balB` immediately; sets `CLOSED`. |
| **`4. StartUnilateralClose`** `(stateBytes[1538])` | Callable in `OPEN` by `partyA` or `partyB`. Decodes `ZenonCommitStateProto`, verifies `sig_party_a` & `sig_party_b` over `stateHash`, verifies `balA + balB + pending_htlc_sum == locked_total`, sets `closingState = state`, `finalizeAtHeight = H_inc + disputeWindow`, transitions to `CLOSING`. |
| **`5. ChallengeHigherNonce`** `(stateBytes[1538])` | Callable in `CLOSING` by **anyone** (party or **watchtower**!) while `H_inc < finalizeAtHeight`. Requires valid dual `FN-DSA-512` sigs AND **`new.sequence_nonce > closingState.sequence_nonce`**. Replaces `closingState = new` and sets **`finalizeAtHeight = max(finalizeAtHeight, H_inc + 3,600)`** (`1h` anti-last-second-snipe extension!). |
| **`6. ClaimHTLC` / `TimeoutHTLC`** `(channelId, leaf, merkleBranch, preimage32)` | Callable in `CLOSING` after `H_inc >= finalizeAtHeight` (once final `closingState` is frozen against higher-nonce replacement!): verifies `leaf` not yet settled in `settledHtlcBitmap` and `MerkleVerify(closingState.htlc_merkle_root, leaf, merkleBranch)`. `ClaimHTLC` verifies `SHA-256(preimage32) == leaf.hashLock` before `leaf.expiryTs` and adds `leaf.amount` to `leaf.recipient` payout; `TimeoutHTLC` requires `Momentum.Timestamp >= leaf.expiryTs` and refunds `leaf.amount` to `leaf.sender` payout, decrementing `remaining_htlc_sum`. |
| **`7. FinalizeClose`** `(channelId)` | Callable in `CLOSING` once `H_inc >= finalizeAtHeight` **AND** `remaining_htlc_sum == 0`. Emits deterministic Embedded `ContractSend` payouts `(finalPayoutA, finalPayoutB)` summing to `locked_total` and sets `CLOSED`. |

---

## 4. Exact `1,538-Byte` Constant-Size `ZenonCommitStateProto` Wire Vector (`M07` Fix)

Using `fixed64` integer tags eliminates variable-length varint drift across `sequence_nonce in [0 .. 2^64 - 1]`, locking every signed channel state at **exact `1,538 bytes`**:

```protobuf
syntax = "proto3";
package znn.edge.v2;

message ZenonCommitStateProto {
  bytes   channel_id               = 1;  // 1B tag + 1B len + 32B =  34 B
  fixed64 sequence_nonce           = 2;  // 1B tag + 8B le_u64    =   9 B (0 = initial refund state!)
  bytes   token_standard           = 3;  // 1B tag + 1B len + 10B =  12 B
  bytes   balance_a                = 4;  // 1B tag + 1B len + 32B =  34 B
  bytes   balance_b                = 5;  // 1B tag + 1B len + 32B =  34 B
  bytes   pending_htlc_sum         = 6;  // 1B tag + 1B len + 32B =  34 B
  bytes   htlc_merkle_root         = 7;  // 1B tag + 1B len + 32B =  34 B ([32]byte{0} when sum == 0)
  fixed64 dispute_window_momentums = 8;  // 1B tag + 8B le_u64    =   9 B (>= 86,400)
                                         // ---- State Body Subtotal: 200 B ----
  bytes   sig_party_a_fndsa        = 9;  // 1B tag + 2B len + 666B = 669 B
  bytes   sig_party_b_fndsa        = 10; // 1B tag + 2B len + 666B = 669 B
                                         // ==== Exact Wire Total:  1,538 B ====
}
```

* **`stateHash` Signed by Both Parties:** `SHA3-256("zenon-chan-state:v2" || be_u64(ChainId) || ProtobufBytes(fields 1..8)[200])` (`32 B`), fitting **`10` full channel dispute proofs inside a single `16 KiB` L1 `AccountBlock.Data` payload**!
