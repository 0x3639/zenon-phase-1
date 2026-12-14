---
id: plain-english-overview
title: "Post-Quantum Zenon Explained in Plain English"
sidebar_label: "Start Here: Plain-English Guide"
sidebar_position: 0
---

# Post-Quantum Zenon Explained in Plain English

:::tip The 60-Second Summary — No Cryptography Background Needed
* **The problem:** Almost every blockchain today — including Bitcoin, Ethereum, Solana, and Zenon Phase 0 — protects wallets using digital locks that a powerful future **quantum computer** will be able to crack.
* **Our proposal:** Upgrade Zenon's wallets, internet traffic, and validator voting to U.S. government-vetted (**NIST**) quantum-safe locks — **without** halting the network, forcing you to move coins, or making you write down a new 24-word recovery phrase.
* **Why we designed it this way:** No single quantum-safe lock is fast, tiny, *and* built on decades-old math all at once. Instead of making one awkward compromise everywhere, Zenon uses a **4-tool toolkit** (compact locks for daily use and phones, plus ultra-conservative pure-hash locks as a safety net), **caches public keys on-chain** to cut repeat signature/key witness overhead by **35%–57%** (shrinking full transactions by **32.5%–48%**), and keeps a **forever-open rescue door** for forgotten wallets.
* **Tip:** Click any chart or diagram below to expand and zoom in.
:::

**Getting ready for Alphanet?** The [Post-Quantum Rollout Guide](./rollout-guide.md) shows when to rotate your wallet, how to prepare a Pillar and which checks to run at each spork.

---

## 1. First: What Does a Quantum Computer Actually Break?

Every time you send coins on a blockchain, your wallet proves you own the account using a matched pair of numbers:

* A **private key** (kept secret inside your 24-word recovery phrase).
* A **public key** (shared on the network so everyone can verify your signature).

Today's blockchains connect those two keys with **elliptic-curve math**. For every regular computer on Earth — even the world's largest supercomputers — working backward from a public key to find the private key would take longer than the age of the universe.

A sufficiently large **quantum computer** changes the rules. Using a quantum shortcut discovered in 1994 (*Shor's algorithm*), it exploits the hidden mathematical symmetry inside elliptic curves to reverse-engineer a private key directly from a visible public key.

The good news? **Quantum computers do not break all cryptography.** Two major families of math stay safe — and Zenon uses *both*:

![What a Future Quantum Computer Actually Breaks (And What Stays Safe)](/img/post-quantum/01-quantum-threat-plain-english.svg)

### Two Threats — One Today, One Tomorrow

1. **Today's quiet threat ("Record Now, Crack Later"):**
   Even though no quantum computer can crack a wallet today, eavesdroppers can record encrypted internet traffic between network nodes right now and unlock it years from now. That is why Zenon turns on quantum-safe network encryption right at the start of Phase 1 (`go-zenon-v1`).
2. **Tomorrow's headline threat (Forged Signatures):**
   Once a large quantum computer arrives, any account, validator, or bridge whose old elliptic-curve public key is already visible on the blockchain becomes a target. Waiting until a breakthrough makes the evening news is far too late — upgrading wallets, exchanges, hardware signers, and long-term stakers across a global network safely takes years.

---

## 2. Why Post-Quantum Upgrades Are Hard (And How Zenon Keeps Things Fast & Feeless)

If quantum-safe locks already exist, why hasn't every blockchain simply swapped them in overnight?

Because **quantum-safe security is physically much heavier.** Today's classic signature (`Ed25519`) is just **64 bytes** — shorter than a single text message. Quantum-safe public keys and signatures are **10× to 120× larger** — ranging from roughly half a kilobyte to nearly **8 kilobytes** per transaction.

That weight creates a real chain reaction:
* **Heavier transactions** consume more bandwidth and disk space on every node.
* **Slower verification** makes it harder for home validators (like a Raspberry Pi 5) and everyday smartphones (like an iPhone) to verify the network directly without trusting a centralized server.

The chart below shows every major post-quantum signature option drawn **true to scale** — alongside what Zenon's caching trick and feeless Plasma system turn those numbers into in practice:

![Why Post-Quantum Is Hard: Lock Size vs. Everyday Feeless Cost](/img/post-quantum/02-signature-size-and-plasma-chart.svg)

### Two Design Decisions That Keep Zenon Slim and Feeless

1. **Automatic On-Chain Key Caching (`-35%` to `-57%` Less Security Overhead):**
   Normally, a blockchain transaction attaches *both* your public key and your signature every single time you send money. In Zenon Phase 1, the network remembers your public key on-chain after your very first transaction. Every future send carries **only the signature** in its witness:
   * **Everyday default wallet (`ML-DSA-44`):** witness overhead drops from `3,734 bytes` on send #1 to **`2,421 bytes`** on repeat sends (**35.2% smaller witness**, shrinking a full transaction from `4,040 B` to `2,727 B` — **32.5% smaller overall**).
   * **Compact / express tier (`FN-DSA-512`):** witness overhead drops from `1,565 bytes` on send #1 to **`667 bytes`** on repeat sends (**57.4% smaller witness**, shrinking a full transaction from `1,871 B` to `973 B` — **48.0% smaller overall**).
2. **Still 100% Feeless:**
   Zenon stays feeless via regenerating `QSR` Plasma (or a tiny fraction of a second of automatic device Proof-of-Work if you hold zero `QSR`). Because Zenon's default and compact locks stay slim, everyday quantum-safe sends take just **`~15–30 QSR`** of fused Plasma (or **`~50–100 milliseconds`** of PoW) — compared to **`~93 QSR`** if the network had forced everyone onto pure-hash signatures for daily payments.

---

## 3. What We Propose: A 4-Tool Toolkit Instead of One Compromised Lock

Think about how security works in the real world. **A good locksmith does not put a 400-pound bank-vault door on your front porch, and does not put a lightweight latch on a gold reserve.**

Post-quantum cryptography faces the exact same trade-off between **size/speed** and **how simple and battle-tested the underlying math is**:

* **Pure one-way hashes ("blenders")** rely on the oldest, simplest math in computer science — if hashes break, almost all of modern computing breaks anyway. The downside: stateless hash signatures are bulky (**~7.9 KB** each).
* **Lattice puzzles ("high-dimensional mazes")** are dramatically smaller and faster, making them practical for everyday wallets, 1-second consensus, and mobile verification. The downside: lattice math is newer than simple hashing, so relying *exclusively* on lattices means putting all your eggs in one mathematical basket.

Instead of gambling the whole network on one corner of the trade-off map, **Zenon Phase 1 tags every key with a simple version ID and matches each job to the tool built for it:**

![The Post-Quantum Design Map: Why Zenon Uses 4 Tools Instead of 1](/img/post-quantum/03-tradeoff-map-and-peer-comparison.svg)

### Meet Zenon's 4 Tools (In Plain English)

| Role on Zenon | Plain-English Nickname | Official NIST Standard | Why We Picked It |
|---|---|---|---|
| **1. Everyday Wallets** | *The Reliable Front Door* | **`ML-DSA-44`** *(Final NIST FIPS 204)* | NIST's #1 general-purpose standard. Uses simple whole-number math (easy to audit) and ships **built directly into Go 1.27** — zero risky third-party crypto libraries. |
| **2. 1-Second Consensus & Compact Wallets** | *The Express Lock* | **`FN-DSA-512`** *(NIST Draft FIPS 206)* | **3.6× smaller** (`666 B`) and verifies in **35 millionths of a second** — keeping 100 Pillars fast on home internet and letting an **iPhone verify network checkpoints in under 1 millisecond**. *(Safeguard: tagged with a provisional ID so if NIST tweaks the final draft bytes, Zenon cleanly adds a new ID without breaking existing wallets.)* |
| **3. Cold Vaults & Governance** | *The Bank-Vault Safe* | **`SLH-DSA-128s`** *(Final NIST FIPS 205)* | **100% pure one-way hashing** — zero lattice math. Larger (`7,856 B`), which barely matters for rare treasury spends, and completely immune even if lattice cryptography were ever weakened. |
| **4. Emergency Backup, Traffic Shield & Proofs** | *Belt + Suspenders* | **`XMSS`** *(NIST SP 800-208)* + **`ML-KEM-768`** *(Final FIPS 203)* + **Pure `SHA-3` Proofs** | If lattices ever suffered a surprise math break, validators can switch to a **pure-hash emergency mode (`XMSS` + pure-hash `HashRand-PQ` randomness)**. Meanwhile, **`ML-KEM-768`** shields node traffic from wiretapping immediately, and every zero-knowledge proof runs purely on **`SHA-3`** hashing. |

---

## 4. What Happens to Your Wallet? (And How It Rolls Out Safely)

The most common fear about a post-quantum blockchain upgrade is user friction: *"Will I have to unstake my coins? Move everything to a new address? Write down a new 24-word seed phrase before a scary deadline?"*

With Zenon Phase 1, the answer is **no**.

![What Happens to Your Wallet? Three Stress-Free Paths](/img/post-quantum/04-user-journey-and-rollout.svg)

### Three Paths Designed Around Real People

1. **Existing Holders, Stakers, Pillars & Sentinels — Upgrade In Place:**
   Zenon introduces an on-chain Keybook (`AuthRegistry`). Instead of making you abandon your `z1...` address or break active stakes and Pillar collateral, you send **one feeless upgrade notice** linking a new quantum-safe lock to your existing address. Once `AuthRegistry` receives and confirms that notice in a Momentum, your new quantum-safe lock activates on the **next Momentum** — permanently turning off the weak old lock for your address. *(In Phase 1A, confirmation typically takes `~10–20 seconds` across Momenta; in Phase 1B it takes `~1 second`. Always wait for on-chain confirmation before treating the old lock as disabled.)* Your wallet can derive your new lock straight from your existing 24 words (or let you rotate to a brand-new 24-word phrase if you prefer a fresh start).
2. **Brand-New Users — Quantum-Safe Out of the Box:**
   Fresh quantum-safe addresses keep the **exact same 20-byte / 40-character `z1q...` format** (beginning with `z1q2`, `z1qf`, `z1qg`, or `z1qt`). That means centralized exchanges, block explorers, and existing wallet checks accept them immediately without breaking. Giant cold vaults can even pre-register their full 256-bit key before ever spending a single coin.
3. **Dormant or Forgotten Wallets — The "Time-Capsule" Rescue:**
   What if someone locked their 24-word seed phrase in a physical safe and doesn't touch it for five years — long after the network shuts off old locks?
   Here is the clever trick behind Zenon's seed rescue (*Ed25519-PoKoS*): your wallet never turned your secret seed directly into a public key — it pushed your seed through a **one-way hash ("blender")** first. Even a future quantum computer that breaks your visible public lock **cannot un-blend the secret seed hidden underneath**. Once old locks are retired, your wallet generates a compact pure-hash math proof — **targeted at `~57–86 KB`** (`≤ 128 KB` hard cap), **projected to build in `~0.9–1.5 seconds`** on a laptop and verify in under a millisecond on an iPhone *(engineering targets pending physical `ZP-Q20` qualification)* — proving *"I know the original secret seed for this address"* without ever touching the broken old signature, and moves control safely into a brand-new quantum-safe key.

### Zero Sudden Cutoffs: The 85% Readiness Gate

The [Post-Quantum Rollout Guide](./rollout-guide.md) explains how to check each step on Alphanet.

1. **Stage 1 — Prepare.** Operators upgrade their nodes. Spork `#9` adds state roots and lets Pillars signal which protocol versions they support.
2. **Stage 2 — Migrate.** Spork `#10` opens PQ accounts and in-place upgrades. You can change your key while keeping your address.
3. **Stage 3 — Retire Ed25519.** Coordinators check that at least **85% of active Pillar stake** is ready for two completed epochs before scheduling `#14`. Enforcement follows about 24 hours later. Seed rescue stays open, and a follow-up node release pins the finalized checkpoint.

---

## 5. How Zenon Compares to Other Blockchains — And Why We Chose Our Solution

Major Layer-1 blockchains are actively wrestling with the same quantum transition, and each ecosystem has made very different engineering bets. Here is an honest, plain-English look at how Zenon Phase 1 stacks up — clearly separating features that are **live on mainnet today** from active testnets and roadmaps:

| Blockchain | Honest Status (Late 2026) | Main Wallet Lock | Pure-Hash Backup? | Keep Existing Address & Stakes? | Rescue Forgotten Wallets Later? | Built for Home Nodes & Phones? |
|---|---|---|---|---|---|---|
| **Zenon Phase 1** | **Audited Spec (`v4`) — Ready to Build** | **`ML-DSA-44` + `FN-DSA-512`** *(cached witness: 0.7–2.4 KB)* | **Yes** (`SLH-DSA` vaults + `XMSS` consensus + pure-hash coin) | **Yes** (in-place via Keybook) | **Yes** *(target `~57–86 KB` pure-hash proof, `< 1 ms` iPhone verify; pending `ZP-Q20`)* | **Yes** (Pi 5 validator floor + `< 1 ms` iPhone proofs) |
| **Sui** | Testnet *(Mainnet ~2027)* | `ML-DSA-65` *(3.3 KB sig)* | **Yes** (`SLH-DSA` option) | **Yes** (in-place aliases) | Researching | Datacenter validators |
| **Aptos (`AIP-137`)** | Devnet *(opt-in PQ scheme)* | `SLH-DSA-SHA2-128s` *(7.9 KB opt-in PQ tx, alongside existing classical keys)* | **Yes** *(proposed PQ option is hash-only)* | **Yes** (auth key) | No *(pre-quantum only)* | Heavy opt-in PQ tx size |
| **Algorand** | **Live on Mainnet** *(State Proofs & Pera)* | `Falcon-1024` *(~1.3 KB sig)* | **No** *(lattice-only)* | Partial *(rekey / new)* | No *(pre-quantum only)* | Compact, fast verify |
| **QRL / Zond 2.0** | **v1 Live** / v2 Testnet | `XMSS` (v1) → `ML-DSA-87` *(4.6 KB sig)* | **Yes** *(native `XMSS`)* | Move v1 → v2 | N/A *(quantum-safe from launch)* | Heavier ~4.6 KB daily sigs |
| **Solana** | Test cluster *(2027 target)* | `ML-DSA` / pre-registered keys | Partial *(R&D)* | **Yes** (pre-register) | Early prototype (`~400 KB` proof) | High-end datacenter servers |
| **Ethereum** | Research *(L1 ~2029)* | Account Abstraction (`ML-DSA` / `Falcon`) | Exploring (`leanXMSS` + STARKs) | Smart accounts only | Conceptual ZK ideas | Focused on proof aggregation |
| **Bitcoin (`BIP-360`)** | Draft Proposal *(No PQ sig yet)* | Step 1 hides Taproot keys; sig debated | Debated | **No** *(must move coins)* | Debated | Mining (`SHA-256`) already safe |

### Five Reasons We Selected Zenon's Design

1. **Why not make pure-hash `SLH-DSA` our primary everyday PQ wallet option like Aptos's `AIP-137` proposal?**
   Aptos's `AIP-137` proposes adding `SLH-DSA-SHA2-128s` as an opt-in post-quantum account scheme alongside its existing classical key types (`Ed25519`, `MultiEd25519`, etc.). Hash-only signatures are wonderfully simple mathematically, which is why Zenon includes `SLH-DSA` too. Relying on `SLH-DSA` as the primary post-quantum wallet option, however, puts **7,857 bytes** of witness overhead onto every single PQ payment — **3.2× heavier** than Zenon's cached `ML-DSA-44` witness and **11.8× heavier** than `FN-DSA-512`. By pairing fast cached lattices for daily life with pure-hash `SLH-DSA` vaults, `XMSS` consensus backup, pure-hash randomness, and pure-`SHA-3` proofs, Zenon gets hash-level safety where long-term risk lives *without* choking everyday bandwidth or Plasma budgets.
2. **Why choose `ML-DSA-44` instead of Sui's `ML-DSA-65` or QRL v2's `ML-DSA-87`?**
   `ML-DSA-44` is NIST's finalized Category 2 standard — already far beyond any physically realistic classical or quantum attack — and it is **built directly into Go 1.27's standard library** with zero external crypto dependencies. Choosing `ML-DSA-44` cuts everyday signature size by **27% compared to Sui (`ML-DSA-65`)** and **48% compared to QRL v2 (`ML-DSA-87`)**. For datacenter-only blockchains, extra kilobytes per transaction are easy to ignore; for Zenon's mission of keeping **home Raspberry Pi 5 validators and iPhone light wallets** first-class citizens, every kilobyte counts.
3. **Why not rely solely on Falcon like Algorand?**
   Algorand deserves real credit for proving Falcon works smoothly on live mainnet. Zenon adopts that exact lesson for 1-second consensus (`FN-DSA-512` at `666 bytes`). However, betting an entire ecosystem on a single still-finalizing lattice draft leaves zero fallback if lattice math is ever weakened, and gives dormant users no recovery path. Zenon treats `FN-DSA-512` as a guarded speed layer backed by finalized `ML-DSA-44`, pure-hash `SLH-DSA` / `XMSS` fallbacks, and permanent seed rescue.
4. **Why keep existing `z1q...` addresses instead of forcing coin moves like Bitcoin?**
   Bitcoin's UTXO coin design forces users to move funds into new quantum-safe addresses. Zenon's account-chain architecture lets us decouple your *address* from your *lock* using an on-chain Keybook (`AuthRegistry`) — just like Sui and Aptos — so users never have to break locked Stakes, dismantle Pillars/Sentinels, or wait for exchanges to rewrite their address validation rules.
5. **Why compress dormant wallet rescue instead of stopping at an uncompressed proof like Solana's early prototype?**
   Solana/Anza pioneered the brilliant insight that `Ed25519` wallets can prove knowledge of their hidden seed via a zero-knowledge proof, demonstrating a `~400 KB` prototype. Zenon targets compressing that same rescue mechanism down to **`~57–86 KB`** (`≤ 128 KB` hard cap, pending physical `ZP-Q20` qualification) using pure-`SHA-3` recursive proofs (`WHIR`) designed to verify in under a millisecond on an iPhone — while closing a subtle security edge case by locking onto the full 32-byte public key for any wallet that previously spent on-chain.

---

## 6. Quick Plain-English FAQ

* **Do I need to do anything with my ZNN or QSR today?**
  No. Phase 1 rolls out smoothly in stages, starting with upgrading network nodes to `go-zenon-v1`. Once Stage 2 (Quantum Wallets) activates, Syrius and CLI wallets will offer a simple one-click feeless upgrade with plenty of advance notice.
* **Wait — if forgotten-wallet rescue exists, can active users just ignore the upgrade?**
  **No — active users should still click "upgrade" once Stage 2 opens.** If your address has already sent coins (or produced Pillar blocks), its old public key is already visible on the blockchain. Upgrading *before* real quantum computers arrive swaps out that old lock early so nobody can touch your funds. Dormant rescue is a safety net for untouched wallets and for anyone who returns after old locks are permanently shut off.
* **What if an unexpected math discovery breaks lattice cryptography someday?**
  That is the exact reason Zenon is **not** lattice-only. Cold vaults and governance already use pure-hash `SLH-DSA`, validators have a built-in pure-hash `XMSS` + `HashRand-PQ` fallback, and all state proofs and wallet-rescue proofs rely strictly on `SHA-3` hashing.
* **Is Zenon's post-quantum upgrade live on mainnet right now?**
  Not yet — honesty matters. Today's live Alphanet runs Phase 0 (`Ed25519`). What you are reading is the **four-times hostile-audited `ZNN-SPEC-PHASE1-v4` design** prepared for step-by-step deployment on `go-zenon-v1`.

---

## 7. Ready to Go Deeper?

Now that you have the big picture, the rest of the Post-Quantum section walks smoothly from visual summaries down to byte-exact engineering specs:

1. **[Quantum Algos & L1 Comparison (Visual)](/docs/post-quantum/quantum-algorithms-and-industry-comparison)** — Closer look at each NIST standard, algorithm IDs, mobile iPhone verification, and the full 8-chain visual scorecard.
2. **[0x02 Addresses & AuthRegistry (#14)](/docs/post-quantum/addresses-and-key-derivation)** — How 20-byte addresses, in-place key rotation, and wallet key derivation work under the hood.
3. **[AccountBlock v2 & H_inc Rules](/docs/post-quantum/account-blocks-and-pk-caching)** — Exact transaction structure, on-chain key caching, and anti-tampering rules.
4. **[Two-Lane Plasma & SporkMask](/docs/post-quantum/dynamic-plasma-and-dos)** — Exact feeless `QSR` Plasma math and spam protection.
5. **[Day-1 PoKoS & Complete Sunset](/docs/post-quantum/ed25519-pokos-seed-rescue)** — Zero-knowledge seed rescue math and how every old lock is retired cleanly.
6. **[go-zenon-v1 PQ Implementation Spec](/docs/post-quantum/go-zenon-v1-pq-implementation-spec)** — Complete Go 1.27+ engineering blueprint for node developers and AI coding agents.
