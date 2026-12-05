---
id: trust-minimized-btc-bridge
title: "Trust-Minimized Bitcoin L2 (d_btc): Plain-English Guide, SPV STARKs, BitVM2 & Contingent BIP-360"
sidebar_label: Bitcoin L2 (d_btc) & Covenants
sidebar_position: 3
---

# Trust-Minimized Bitcoin L2 Interoperability (`BTC` ↔ `zBTC`)

:::tip TL;DR — How Zenon Scales Bitcoin (In Plain English, `ZNN-SPEC-PHASE1-v4`)
* **The Core Idea:** Bitcoin is the world's safest digital vault (~10-minute blocks, ~7 transactions/sec, on-chain miner fees), while **Zenon Phase 1** is a **feeless**, post-quantum, asynchronously live express highway (`1.0 s` `Momentum v4` blocks, unbounded edge TPS). Together, **`zBTC`** lets you move, trade, and program real Bitcoin instantly with **zero Zenon L1 transaction fees** (powered by regenerating `QSR` Plasma or lightweight `Equi-X` client PoW)—**without handing custody to a centralized company or exchange**. *(Standard Bitcoin L1 miner fees apply only when locking or withdrawing directly on the Bitcoin blockchain.)*
* **Bringing Bitcoin In (`BTC → zBTC`):** You lock BTC in a Bitcoin deposit output. Zenon verifies Bitcoin's `SHA-256d` Proof-of-Work math directly inside `Zeno`'s `d_btc` pure-`SHA3` `WHIR-SHA3-v1` STARK (`SPV`) and mints `1:1 zBTC` to your Zenon wallet (**100% post-quantum on Zenon today**).
* **Getting Real Bitcoin Back (`zBTC → BTC`) — Honest Cryptographic Horizon (`H11` Fix):**
  1. **Lane A · Express Atomic Swaps (`SHA-256 HTLC` + Lightning):** Instant wallet-to-wallet trades (`1–10 s`) with **zero bridge vault custody**—**100% post-quantum unconditionally today** (`SHA-256` 32B preimage = `128-bit` Grover security)!
  2. **Lane B · Threshold Pillar Vault (Capped Pre-CRQC Retail Reserve):** Fast direct L1 BTC withdrawals co-signed by `> 2/3` staked Pillars (`FROST` Taproot—explicitly **pre-CRQC transitional**, wound down ahead of CRQC/`BIP-361`).
  3. **Lane C · Fortress Vault (`BitVM2` Pre-CRQC Today → Contingent `BIP-360 P2MR + OP_CAT` Post-CRQC):** Today's `BitVM2` (`[E3]`) enforces **`1-of-N` honest watcher security** (even `100%` corrupt Pillars cannot steal BTC!), explicitly classified as **pre-CRQC transitional** because Bitcoin L1 currently requires Taproot (`secp256k1`) + `BN254` Groth16 (`H11`). Full post-quantum vault custody upgrades to keyless **`BIP-360` (`P2MR` `[E4]`) + `OP_CAT`** STARK covenants **contingent on upstream Bitcoin consensus soft-fork activation**!
* **Bitcoin Protects Zenon (`99-Byte` Checkpoints + `MaxPreCRQCBitcoinHeight`, `M11` + `R4-09` Fix):** Every `900` `Momentum v4` blocks (`15 minutes`), Zenon anchors its exact **`99-byte` canonical checkpoint preimage** (`MomentumHash` + `smt-v1` `StateRoot`) onto Bitcoin, with `SunsetAnchorCheckpoint` strictly bounded by `BitcoinAnchorHeight <= MaxPreCRQCBitcoinHeight`.
:::

---

## Plain-English Visual Guide: How the Architecture Works

Most crypto bridges in the past failed because **they worked like an unregulated bank**: users sent real BTC to 5-of-8 human keyholders. Zenon Phase 1 replaces middlemen with **verifiable cryptography** across **Deposits**, **Withdrawals**, and **Bitcoin Checkpoints**.

### The Big Picture: The Armored Vault & The Express Highway

![The Big Picture: Bitcoin's Security Vault + Zenon's High-Speed Highway](/img/btc-bridge/01-big-picture-overview.svg)

---

### Flow 1: Bringing Bitcoin In (`BTC → zBTC`) — Certified Math, Not Custodians

![Step 1: Bringing Bitcoin In (BTC to zBTC Deposit Flow)](/img/btc-bridge/02-deposit-peg-in.svg)

1. **You lock BTC on Bitcoin:** Send BTC to a deposit script tagged with your Zenon address (`z1...`).
2. **Bitcoin miners seal it:** Wait `K_conf` confirmations (`6` blocks retail; `12–36` blocks institutional).
3. **Any courier relays the public receipt:** Any Sentinel or `Syrius` wallet submits the public `80-byte` Bitcoin headers + Merkle branch to Zenon. Bitcoin's `SHA-256d` PoW + Merkle hashes are **already 100% post-quantum secure**!
4. **Proven `1:1 zBTC` Mint:** `Zeno`'s `d_btc` STF verifies PoW chainwork, `K_conf`, and replay non-membership inside a **pure-`SHA3` `WHIR-SHA3-v1` STARK**, minting `1:1 zBTC`.

---

### Flow 2: Getting Real Bitcoin Back (`zBTC → BTC`) — Three Exit Lanes (`H11` Reconciled)

![Step 2: Getting Real Bitcoin Back (Three Exit Lanes)](/img/btc-bridge/03-withdraw-three-lanes.svg)

| Exit Lane | Latency | Best For | Trust Model & Explicit Quantum Horizon (`H11` Fix) |
|---|---|---|---|
| **Lane A · Atomic Swaps (`SHA-256 HTLC` / Lightning)** | `1–10 s` | Everyday exits & Lightning payments | **Zero vault custody & 100% Post-Quantum Unconditionally Today** (`SHA-256` 32B preimage; requires bounded partition `Delta < T_htlc / 2` `B06`). |
| **Lane B · Capped Pillar Vault** | `~10 min` | Medium direct BTC withdrawals | Honest `> 2/3` staked Pillars (`FROST` Taproot — **Pre-CRQC Transitional Only**; scheduled wind-down prior to CRQC). |
| **Lane C · Fortress Vault (`BitVM2` `[E3]` → `BIP-360` `[E4]`)** | Instant front / PoW settle | Large institutional & treasury reserves | **Today (Pre-CRQC):** `1-of-N` honest watcher (`BitVM2` over `BN254` + Taproot, `Delta_watcher < T_challenge / 2` `B06`). **Post-CRQC:** Keyless `P2MR` + `OP_CAT` STARK covenant (**Contingent on Bitcoin L1 activating `BIP-360` + `OP_CAT` `H11`**). |

---

### Flow 3: Carving Zenon's History into Bitcoin Stone (`99-Byte` Checkpoints + `MaxPreCRQCBitcoinHeight`, `M11` + `R4-09` Fix)

![Step 3: Locking Zenon's History into Bitcoin Stone (Checkpoints)](/img/btc-bridge/04-bitcoin-checkpoints.svg)

Every `900` `Momentum v4` blocks (`15 minutes`), Zenon constructs the exact **`99-byte` canonical checkpoint preimage (`M11` fix)**:

```text
Bytes  0..11 : "ZNN_CKPT_P1"            // 11 ASCII bytes
Bytes 11..19 : be_u64(ChainIdentifier)  //  8 bytes (1 on Alphanet)
Bytes 19..27 : be_u64(Epoch)            //  8 bytes
Bytes 27..35 : be_u64(Height)           //  8 bytes
Bytes 35..67 : MomentumHash[32]         // 32 bytes
Bytes 67..99 : StateRoot[32]            // 32 bytes (exact total = 99 bytes!)
```

* **Post-Sunset Checkpoint Validity (`M11`):** Requires **both** `>= 6` Bitcoin `SHA-256d` PoW blocks **and** a valid post-quantum `MomentumPQQC` (`FN-DSA-512` `>= 2,731 / 4,096` shares) so fake third-party Bitcoin transactions are deterministically ignored.
* **Pre-CRQC History Freeze (`MaxPreCRQCBitcoinHeight`, `R4-09` Fix):** For the one-time `Spork #14` `SunsetAnchorCheckpoint` sealing Zenon's classical `2021–Phase 1A` `Ed25519` history, light clients additionally enforce **`BitcoinAnchorHeight <= MaxPreCRQCBitcoinHeight`** (pinned in `common/params.go`). Once CRQC arrives, an attacker who steals exposed Bitcoin `secp256k1` keys can broadcast new `OP_RETURN` transactions at heights `> MaxPreCRQCBitcoinHeight`, **but cannot forge `SHA-256d` PoW history at `<= MaxPreCRQCBitcoinHeight`** (`128-bit` Grover security)!

---

## Technical Specification: Bounded-Partition Assumption (`B06`) & Contingent Bitcoin Soft-Fork Contingency (`H11`)

1. **Explicit Bounded-Partition Assumption for Time-Locked Disputes (`B06` Fix):**
   * Zenon L1 consensus (`Mahi-Mahi`) preserves safety under unbounded asynchrony (`Delta = infinity`) and resumes committing the instant messages arrive.
   * However, **any finite block/time-locked challenge protocol** (`BitVM2` operator challenges on Bitcoin `T_btc >= 1,008` BTC blocks = `~7 days`, `HTLC` timeouts, and `d_channels`) inherently requires **bounded partition `Delta_watcher < T_challenge / 2`** so at least 1 honest watcher/counterparty can land its dispute transaction before the timelock expires!
2. **Tiered Confirmation & Reorg Quarantine (`H13`):** `K_conf = 6 / 12 / 36` BTC blocks by amount; `ProveBitcoinReorg` triggers `Settlement` `PAUSE_RELAY` automatically if a heavier BTC branch ever orphans a credited UTXO.
3. **Closing the `100%` Corrupt Pillar Attack (`C12`):** Lane C (`BitVM2` Clementine vault `[E3]`) verifies **both** Zenon's `MomentumPQQC` **and** `d_btc`'s execution validity proof showing `authorizedForeignRelease <= burnedSupply <= provenForeignLocks` against real `SHA-256d` Bitcoin PoW headers.
4. **Contingency If CRQC Arrives Before Bitcoin Activates `BIP-360` + `OP_CAT` (`H11` Fix):**
   * Because Zenon does not control Bitcoin Core consensus, `ZNN-SPEC-PHASE1-v4` never assumes `BIP-360` (`[E4]`) or `OP_CAT` (`BIP-347`) is already active on Bitcoin mainnet.
   * If a credible CRQC milestone triggers `LegacyCryptoSunsetSpork` (`Spork #14`) **before** Bitcoin activates `BIP-360` + `OP_CAT`, `SettlementContract (#13)` executes **`OrderedVaultRedemptionMode`**, returning custodied BTC from Taproot/`BitVM2` vaults to `zBTC` holders (and similarly disallowing new unshielded `secp256k1` deposits if Bitcoin L1 has not yet activated PQ output scripts) while **Lane A (`SHA-256` `HTLC` atomic swaps)** continues operating with 100% unconditional post-quantum safety!
