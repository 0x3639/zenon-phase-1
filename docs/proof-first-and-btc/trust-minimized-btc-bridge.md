---
id: trust-minimized-btc-bridge
title: "Trust-Minimized Bitcoin L2 (d_btc): Plain-English Guide, SPV STARKs, BitVM2 & BIP-360 Covenants"
sidebar_label: Bitcoin L2 (d_btc) & Covenants
sidebar_position: 3
---

# Trust-Minimized Bitcoin L2 Interoperability (`BTC` ↔ `zBTC`)

:::tip TL;DR — How Zenon Scales Bitcoin (In Plain English)
* **The Core Idea:** Bitcoin is the world's safest digital vault (~10-minute blocks, ~7 transactions/sec, on-chain miner fees), while **Zenon Phase 1** is a **feeless**, post-quantum, asynchronously live express highway (`~350 ms` internal BFT commits, `1.0 s` Momentums, unbounded edge TPS). Together, **`zBTC`** lets you move, trade, and program real Bitcoin instantly with **zero Zenon L1 transaction fees** (powered by regenerating `QSR` Plasma or lightweight `Equi-X` client PoW)—**without handing custody to a centralized company or exchange**. *(Standard Bitcoin L1 miner fees apply only when locking or withdrawing directly on the Bitcoin blockchain.)*
* **Bringing Bitcoin In (`BTC → zBTC`):** You lock BTC in a Bitcoin deposit output. Zenon verifies Bitcoin's `SHA-256d` Proof-of-Work math directly inside `Zeno`'s `d_btc` pure-hash STARK (`SPV`) and mints `1:1 zBTC` to your Zenon wallet. No middleman has to "approve" your deposit.
* **Getting Real Bitcoin Back (`zBTC → BTC`):** Zenon gives users **three exit lanes** matched to transaction size and quantum horizon:
  1. **Express Atomic Swaps (`HTLC` / `PTLC` + Lightning):** Instant wallet-to-wallet trades (`1–10 s`) with **zero bridge vault custody** (`SHA-256` `HTLC`s are already **100% post-quantum secure**!).
  2. **Threshold Validator Vault (Capped Retail Reserve):** Fast direct L1 BTC withdrawals co-signed by `>67%` of staked Zenon Pillars.
  3. **Institutional Fortress Vault (`BitVM2` Today → `BIP-360 P2MR + OP_CAT` STARK Covenants Post-CRQC):** Backed by `d_btc` validity proofs where **even if 100% of Zenon Pillars colluded, just 1 honest watcher blocks a theft on Bitcoin (`C12` closed)**—upgrading to **0-operator keyless post-quantum covenants** as Bitcoin activates `BIP-360` + `OP_CAT` (`PQ-08`)!
* **Bitcoin Protects Zenon (`Checkpoints`):** Every ~15 minutes, Zenon embeds a **full 256-bit cryptographic seal** of its `MomentumHash` and `smt-v1` `StateRoot` into Bitcoin (`H14` closed). Once buried under `6+` Bitcoin blocks, rewriting Zenon's history would require out-mining Bitcoin itself.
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
2. **Bitcoin miners seal it:** Wait `K_conf` confirmations (`6` blocks retail; `12–36` blocks institutional `H13`).
3. **Any courier relays the public receipt:** Any Sentinel or `Syrius` wallet submits the public `80-byte` Bitcoin headers + Merkle branch to Zenon. Bitcoin's `SHA-256d` PoW + Merkle hashes are **already 100% post-quantum secure**!
4. **Proven `1:1 zBTC` Mint:** `Zeno`'s `d_btc` STF verifies PoW chainwork, `K_conf`, and replay non-membership inside a **pure-hash `WHIR`/`Plonky3` STARK**, minting `1:1 zBTC`.

---

### Flow 2: Getting Real Bitcoin Back (`zBTC → BTC`) — Three Exit Lanes

![Step 2: Getting Real Bitcoin Back (Three Exit Lanes)](/img/btc-bridge/03-withdraw-three-lanes.svg)

| Exit Lane | Latency | Best For | Trust & Quantum Model |
|---|---|---|---|
| **Lane A · Atomic Swaps (`SHA-256 HTLC` / Lightning)** | `1–10 s` | Everyday exits & Lightning payments | **Zero vault custody & 100% Post-Quantum today** (`SHA-256` 32B preimage = `128-bit` Grover security). |
| **Lane B · Capped Pillar Vault** | `~10 min` | Medium direct BTC withdrawals | Honest `> 2/3` staked Pillars (`FROST` Taproot pre-CRQC; sunset/migrated before `BIP-361`). |
| **Lane C · Fortress Vault (`BitVM2` → `BIP-360 P2MR` Covenant)** | Instant front / PoW settle | Large institutional & treasury reserves | **`1-of-N` honest watcher (`BitVM2`)** today (`C12` closed) → **0-operator post-quantum STARK covenant (`PQ-08`)**. |

---

### Flow 3: Carving Zenon's History into Bitcoin Stone (Checkpoints)

![Step 3: Locking Zenon's History into Bitcoin Stone (Checkpoints)](/img/btc-bridge/04-bitcoin-checkpoints.svg)

Every `900` `Momentum v4` blocks (`15 minutes`), Zenon anchors the full untruncated `95-byte` tuple `("ZNN_CKPT_P1" || ChainId || Epoch || Height || MomentumHash[32] || StateRoot[32])` (`H14` closed) onto Bitcoin—requiring both `>= 6` Bitcoin PoW blocks and a valid post-quantum `MomentumPQQC` (`FN-DSA-512`) so fake third-party tweaks are deterministically ignored.

---

## Technical Specification: `C11`, `C12`, `H13`, `H14` & Post-Quantum Covenant Endgame (`PQ-08`)

1. **No Throwaway `Phase A` (`C11` Closed):** Bridge vaults activate strictly atop Phase 1B's proven asynchronous `Momentum v4` (`MaxReorgDepth = 0`), ensuring time-locked challenges can never be censored past deadlines.
2. **Tiered Confirmation & Reorg Quarantine (`H13` Closed):** `K_conf = 6 / 12 / 36` BTC blocks by amount; `ProveBitcoinReorg` triggers `Settlement` `PAUSE_RELAY` automatically if a heavier BTC branch ever orphans a credited UTXO.
3. **Closing the `100%` Corrupt Pillar Attack (`C12` Closed):** Lane C (`BitVM2` Clementine vault `[R10]`) verifies **both** Zenon's `MomentumPQQC` **and** `d_btc`'s recursive execution validity proof showing `authorizedForeignRelease <= burnedSupply <= provenForeignLocks` against real `SHA-256d` Bitcoin PoW headers—so even `100%` colluding Pillars cannot mint unbacked `zBTC` to drain BTC!
4. **Post-Quantum Bitcoin Vault Migration (`PQ-08` — `BIP-360 P2MR` + `OP_CAT` STARK Covenants):**
   * Taproot (`P2TR`) exposes a `secp256k1` Schnorr key on-chain (`BIP-360` long-exposure risk).
   * As Bitcoin activates **`BIP-360` (`Pay-to-Merkle-Root`, SegWit v2)** + **`OP_CAT` (`BIP-347`)**:
     * `d_btc` vaults migrate from `P2TR` to **keyless `P2MR` (`OP_2 <32B-MAST-root>`)** outputs—eliminating all elliptic curves on Bitcoin!
     * Tapscript verifies Zenon's **`WHIR`/`FRI` pure-hash STARK + `FN-DSA-512`/`XMSS` `MomentumPQQC` Merkle queries directly via `OP_CAT`** (`Wildlife / Circle STARK-in-Tapscript`), deleting bonded `BitVM2` operators completely for **0-trust, 100% post-quantum Bitcoin L2 finality**!
