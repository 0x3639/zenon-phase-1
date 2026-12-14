---
id: rollout-guide
title: Post-Quantum Rollout Guide
sidebar_label: Post-Quantum Rollout Guide
sidebar_position: 1
description: "When to rotate a Zenon wallet, how to prepare a Pillar, and what to verify at Alphanet sporks #9, #10 and #14."
---

# Post-Quantum Rollout Guide

> **TL;DR — What This Means For You**
>
> * **[ZNN and QSR holders](#wallet-holders)** — Your balance stays at your address. Back up your wallet now. Once `#10` is live, change the key that controls it **before `#14` takes effect**. Missed it? Seed recovery has no deadline for eligible wallets.
> * **[Full nodes and Pillars](#full-nodes-and-pillars)** — Upgrade `znnd` before `#9`. Pillars signal version `3` after `#9` and prepare their keys after `#10`. Leave the prepared node running at each fork.
> * **[Spork coordinators](#spork-coordinators)** — Schedule `#9` first. Check stake over two full epochs before `#10` and again before `#14`. Publish each enforcement height.
> * **[Exchanges, bridges and SDKs](#exchanges-bridges-and-sdks)** — Support `0x02` deposits, test both directions, and check the rules for the next send **and** the contract receive before signing.

This is a rollout plan for **Zenon Alphanet (`ChainIdentifier = 1`)**. Check a synced node for the [live stage](#check-the-live-stage). The version installed on your computer alone cannot tell you when to switch.

## Rollout at a glance

A **spork** schedules a change in network rules. A **momentum** is a block on Zenon's main chain. Its height is the clock for this rollout. **PQ** means post-quantum.

```mermaid
flowchart LR
    A["Upgrade<br/>znnd"] --> B["#9<br/>State roots"]
    B --> C["#10 PQ accounts<br/>Migration window"]
    C --> D["#14 Classical sunset<br/>tls-pq"]
    D --> E["SunsetAnchor<br/>Checkpoint"]
```

```text
+----------------------------------------------------------+
| BEFORE #10    Back up keys. Wait for PQ accounts.        |
| #10 TO #14    Rotate early. Verify the new key works.    |
| FROM #14      Use PQ keys. Seed rescue stays open.       |
+----------------------------------------------------------+
```

**Activation starts the countdown. Enforcement changes the rules.** Each spork has its own `8,640`-momentum delay, about 24 hours at 10 seconds per momentum. The migration window runs from `#10` enforcement until `#14` enforcement. Its length depends on governance and readiness.

## Check the live stage

Use a trusted, synced `znnd` with the PQ APIs. Run this read-only helper once in **Bash**. Keep the same shell for the later `zenon_rpc` examples.

```bash
zenon_rpc() {
  curl -fsS -H 'Content-Type: application/json' \
    --data "{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"$1\",\"params\":$2}" \
    http://127.0.0.1:35997
  printf '\n'
}
zenon_rpc stats.syncInfo '[]'
zenon_rpc embedded.auth.getSecurityInfo '[]'
zenon_rpc embedded.spork.getAll '[0,64]'
```

1. Check `result.state = 2` (synced), `chainIdentifier = 1` and the Alphanet `genesisHash` below. Stop on an RPC error, a stale node or a different network.
2. In `getSecurityInfo`, read the flags at `frontierHeight` (the latest committed momentum). If `pqAccountsSporkActive` is false, wait. If true, check `legacyCryptoSunsetSporkActive` before choosing a wallet path.
3. In `getAll`, find the spork by ID. When `activated` is true, its `enforcementHeight` is the deadline. Check the [next-block flags](#exchanges-bridges-and-sdks) too. A transaction submitted now can land later.

```text
Alphanet genesisHash
9e204601d1b7b1427fe12bc82622e610d8a6ad43c40abf020eb66e538bb8eeb0
```

The examples use the [`go-zenon-v1` CLI](https://github.com/0x3639/go-zenon-v1/blob/e2042e2bd2a3827852d1c5b6139def1c372edef5/cmd/znn-cli/main.go) and the newer look-ahead flags from development revision `de1ce14`. **A missing flag means unknown.** Pause affected submissions until your node and client support the checks below.

## Wallet holders

**If you use an exchange**, follow its deposit and withdrawal notices. The exchange manages the keys. **If you hold your own keys**, use your wallet's verified update. If it offers in-place migration, confirm the original address and select `ML-DSA-44`. Never enter a seed on a migration website or share a keyfile with support.

### Which path do I take?

After `#10` goes live, enter the public address you want to check. Both old and new addresses start with `z1`.

```bash
read -r -p 'Your z1 address: ' ADDRESS
znn-cli auth info --address "${ADDRESS:?}"
```

```mermaid
flowchart TD
    A{"Which key controls<br/>this account?"}
    A -->|Ed25519| B{"Before sunset?"}
    A -->|Hybrid 0x81| C["znn-cli auth<br/>upgrade-hybrid"]
    A -->|Pure PQ| D["Keep your key<br/>and backup"]
    B -->|Yes| E["znn-cli auth rotate<br/>Keep your address"]
    B -->|Missed sunset| F["znn-cli auth rescue-pokos<br/>STARK seed proof, no expiry"]
```

* Check `authInfo.activeAlgId` first. IDs `1`, `2` and `3` mean pure PQ. ID `129` means hybrid (`0x81`). A legacy `0x00` address with no active or pending record still uses Ed25519. If `pendingEffectiveHeight` is nonzero, wait and check again.
* `exposure.status` reports whether a legacy public key has appeared on-chain. For `exposed`, rotate early. For `unexposed`, you can use seed rescue even **before** sunset to keep that public key private. If `unknown`, check a fully synced node before proceeding.
* `pq_native` means a native `0x02` address. A fresh one can have no registry record. Check the algorithm in your wallet. Use the hybrid path only for `0x81`.

### Create and back up a PQ key

For rotation or rescue, choose an unused file. The example uses index `0`. If your old account uses another index, use that index wherever you select the old signer. Skip creation if you have already prepared your destination key.

> **Protect both backups.** `--pq-seed` creates an independent 256-bit seed in an Argon2id-protected `KeyFile v2`. Your old recovery words cannot recreate it. Save the encrypted file and password separately and verify you can reopen a backup before changing any account.

Use a private machine. These CLI password flags default to an empty string and can be visible to local process monitors. The hidden Bash prompts keep the values out of shell history. Close the shell when finished.

```bash
umask 077
PQ_KEY="$HOME/zenon-pq.json"
read -r -s -p 'New PQ keyfile password: ' PQ_PASS
printf '\n'
test ! -e "$PQ_KEY" && znn-cli wallet create --keyfile "$PQ_KEY" \
  --alg mldsa44 --pq-seed --password "${PQ_PASS:?}"
znn-cli wallet address --keyfile "$PQ_KEY" --password "${PQ_PASS:?}"
```

Compare the printed address with `baseAddress` from creation. This is a **new** `0x02` address. Creating it changes nothing on-chain. An in-place rotation uses its key to control your **original** address.

### Rotate before sunset

For **either rotation or rescue**, first check that your legacy keyfile derives the original address you entered in `ADDRESS`.

```bash
read -r -p 'Legacy keyfile path: ' OLD_KEY
read -r -s -p 'Legacy password: ' OLD_PASS
printf '\n'
znn-cli wallet address --keyfile "${OLD_KEY:?}" --password "${OLD_PASS:?}" \
  --alg ed25519 --index 0
```

If the address matches and sunset is still safely ahead, submit `AuthRegistry.RotateKey` once.

```bash
znn-cli auth rotate --keyfile "${OLD_KEY:?}" --password "${OLD_PASS:?}" \
  --alg ed25519 --index 0 --new-keyfile "${PQ_KEY:?}" \
  --new-password "${PQ_PASS:?}" --new-alg mldsa44
```

### Recover with the original seed

**Missed sunset?** Funds in an unrotated `0x00` wallet remain recoverable at any time with the original Ed25519 seed. Use the [PQ key](#create-and-back-up-a-pq-key) and [legacy keyfile](#rotate-before-sunset) checked above. This example uses the new PQ key as both sender and new signer. Keep that sender idle while the proof is built.

```bash
znn-cli auth rescue-pokos \
  --sender-keyfile "${PQ_KEY:?}" --sender-password "${PQ_PASS:?}" \
  --legacy-keyfile "${OLD_KEY:?}" --legacy-password "${OLD_PASS:?}" \
  --legacy-index 0 --new-alg mldsa44
```

`AuthRegistry.RescueWithPoKoS` accepts a zero-knowledge `R_PoKoS` STARK proof (`WHIR-SHA3-v1`). It proves you know the seed without publishing it or revealing a previously hidden Ed25519 public key. An already exposed key stays in history.

Rescue cannot replace a lost seed or override an active or pending PQ key. If your signing system lacks the original 32-byte Ed25519 seed, **rotate before sunset**. See [which wallets qualify](./ed25519-pokos-seed-rescue.md).

### Upgrade a hybrid key

Use your existing hybrid keyfile and the account it controls. `UpgradeHybridToPureMLDSA44` changes `0x81` to `0x01`. After sunset the CLI automatically drops the Ed25519 signature half for this upgrade (`autoSunsetHybridStrip`). Ordinary hybrid payments cannot continue unchanged.

```bash
read -r -p 'Hybrid keyfile path: ' HYBRID_KEY
read -r -s -p 'Hybrid password: ' HYBRID_PASS
printf '\n'
znn-cli auth upgrade-hybrid --keyfile "${HYBRID_KEY:?}" \
  --password "${HYBRID_PASS:?}" --address "${ADDRESS:?}"
```

### Verify the change

Save the returned transaction hash. Check the send's `confirmationDetail`, then wait for the contract to receive the request. The new key takes effect **one momentum after that receive**. Check the original address again.

```bash
read -r -p 'Submitted transaction hash: ' TX_HASH
zenon_rpc ledger.getAccountBlockByHash "[\"${TX_HASH:?}\"]"
znn-cli auth info --address "${ADDRESS:?}"
```

For the examples above, look for `hasRecord = true`, `activeAlgId = 1` and `pendingEffectiveHeight = 0`. Compare the active key with the one you prepared. Keep the original address selected for future payments. A send hash alone proves only submission.

---

## Full nodes and Pillars

### Zero-downtime cutover

```mermaid
sequenceDiagram
    participant C as Alphanet
    participant N as Running znnd
    participant P as Pillar operator
    P->>N: Upgrade and test before the forks
    C->>N: Spork 9 enforces state roots
    P->>C: Signal version 3
    C->>N: Spork 10 opens PQ accounts
    P->>C: Rotate producer and register keys
    N->>N: Hot-swap at effective key height
    P->>C: Verify PQ production and stake
    C->>N: Spork 14 requires PQ seals and tls-pq
    Note over N,P: No manual restart at any fork
```

**Full nodes** follow the network checks at each stage. Skip producer, stake and signaling commands unless you operate a Pillar. **Pillars** should repeat the read-only checks after each contract receive. If a result is still pending, wait before submitting another change.

> **Check your build before signaling.** This rollout uses SHA3-256 for `smt-v1` and ML-DSA-44 for peer authentication. If your release specifies Poseidon2 state roots or ML-DSA-65 with `/zenon/pq/1`, resolve the difference with maintainers before proceeding.

### 1. Upgrade before the first fork

- [ ] Back up `config.json`, wallet files and node identity keys. Install a verified Alphanet build of `znnd` and its matching `znn-cli`. Schedule binary replacement and any configuration restart **before** enforcement. Upgrade redundant RPC nodes one at a time. Keep only one live signer per producer.
- [ ] Verify the build supports `CurrentProtocolVersion = 3` (`ProtocolVersionPhase1ESunset`) with Phase 1A enabled. Before `#9` the Phase 0 baseline is `ProtocolVersion = 1`, Ed25519 `0x00` accounts, `AccountBlock v1`, `Momentum v1/v2`, SHA3-256 PoW and classical DevP2P / libp2p.
- [ ] Obtain authenticated PQ seeder multiaddresses. Test connectivity from a spare node before enabling `Net.UsePQIdentity` on a production node. Keep the node's `DataPath/network-pq-private-key` backed up and private.
- [ ] Run the [live stage checks](#check-the-live-stage) and the following calls twice, several momentums apart. Check connected peers, a rising `height` and agreement with a second synced node at the same height.

```bash
zenon_rpc stats.networkInfo '[]'
zenon_rpc ledger.getFrontierMomentum '[]'
```

**Configuration reference.** Merge the relevant fields into `config.json`. Replace the example seeder with a published address. The [default PQ list](https://github.com/0x3639/go-zenon-v1/blob/e2042e2bd2a3827852d1c5b6139def1c372edef5/internal/p2p/seeders.go) is empty. Keep existing producer address and unlock settings private.

```json
{
  "Net": {
    "UsePQIdentity": true,
    "PQSeeders": ["/ip4/<seeder-ip>/tcp/35995/p2p/<PQ-peer-ID>"]
  },
  "Producer": {
    "KeyFilePath": "producer.json",
    "Index": 0,
    "AlgId": 1
  }
}
```

The `Producer` example shows the **PQ end state**. For a classical producer, keep `Producer.Address` set to its registered address and omit `AlgId` for automatic selection during rotation. Use a keyfile that can derive both the current Ed25519 key and the intended PQ key at the configured index. A relative `KeyFilePath` resolves under `WalletPath`. Full nodes omit `Producer`.

### 2. After #9 — verify state roots and signal

- [ ] Wait for `stateRootSporkActive = true`. Check `ledger.getFrontierMomentum` for `version = 3` and `stateRoot`. Compare the hash and root at a common height. The [`smt-v1` sparse Merkle tree](https://github.com/0x3639/go-zenon-v1/blob/e2042e2bd2a3827852d1c5b6139def1c372edef5/internal/storage/smt/smt_v1.go) uses SHA3-256.
- [ ] Allow for `Phase1AMaxBasePlasmaInMomentum = 16,800,000` and `Phase1AMaxProofWitnessBytes = 512 KiB` per momentum.
- [ ] **Pillars only** — Look up your registered `producerAddress` and compare it with the address printed by the keyfile. These examples use index `0`, a classical producer and separate stake custody.

```bash
read -r -p 'Pillar name: ' PILLAR
read -r -p 'Producer keyfile path: ' PROD_KEY
read -r -s -p 'Producer password: ' PROD_PASS
printf '\n'
zenon_rpc embedded.pillar.getByName "[\"${PILLAR:?}\"]"
PRODUCER=$(znn-cli wallet address --keyfile "${PROD_KEY:?}" \
  --password "${PROD_PASS:?}" --alg ed25519 --index 0)
printf '%s\n' "$PRODUCER"
```

Once the addresses match and the node supports version `3`, sign `Pillar.SetMaxProtocolVersion` with the **producer** key. Check for `maxVersion = 3` and record `updatedEpoch`. Close the shell when done. At the next stage, repeat the read-only setup above to load your variables again.

```bash
znn-cli pillar set-max-version --keyfile "${PROD_KEY:?}" \
  --password "${PROD_PASS:?}" --alg ed25519 --index 0 --version 3
zenon_rpc embedded.pillar.getProtocolVersion "[\"${PILLAR:?}\"]"
```

### 3. After #10 — move the Pillar to PQ

Wait for `pqAccountsSporkActive = true`. `AccountBlock v2` supports Equi-X proof of work and witness sidecars, with a `128 KiB` limit per witness. `AuthRegistry` now supports rotation, precommit, hybrid upgrade and seed rescue.

**A. Rotate the producer in place.** This example derives the new ML-DSA-44 signer from the same compatible producer keyfile. First check that the node can derive the intended PQ key.

```bash
znn-cli wallet address --keyfile "${PROD_KEY:?}" --password "${PROD_PASS:?}" \
  --alg mldsa44 --index 0
```

Keep the original `producerAddress` registered. Submit the rotation once.

```bash
znn-cli auth rotate --keyfile "${PROD_KEY:?}" --password "${PROD_PASS:?}" \
  --alg ed25519 --index 0 --new-alg mldsa44 --new-index 0
znn-cli auth info --address "${PRODUCER:?}"
```

Wait for the active PQ record and verify a successful PQ momentum in your next elected slot. `SyncProducerSignerFromChain` checks authorization for the next momentum and switches the signer automatically when that key takes effect. This can happen **before `#14`**.

**B. Register the same producing key**, the node's transport key and an ML-KEM-768 key with `Pillar.SetConsensusKeys`. Set `DATA` to the running node's `DataPath`. Use its existing network key and a fresh, protected output path for the new ML-KEM seed.

```bash
read -r -p 'znnd DataPath: ' DATA
TRANSPORT="${DATA:?}/network-pq-private-key"
test -s "$TRANSPORT" && znn-cli pillar set-consensus-keys \
  --keyfile "${PROD_KEY:?}" --password "${PROD_PASS:?}" \
  --address "${PRODUCER:?}" --alg mldsa44 --index 0 \
  --consensus-keyfile "$PROD_KEY" --consensus-alg mldsa44 --consensus-index 0 \
  --transport-pq-key "$TRANSPORT" --mlkem-seed-out "$DATA/mlkem768.seed"
zenon_rpc embedded.pillar.getConsensusKeys "[\"${PILLAR:?}\"]"
```

- [ ] Verify `consensusAlgId = 1` and compare `consensusPubKey`, `mlkem768PubKey` and `transportMldsa44PubKey` with the intended public keys. Back up the seed securely. For an existing ML-KEM key use `--mlkem-pub-hex` with its public key instead of generating another seed.
- [ ] If records are missing or you see `failed to sync producer signer from chain`, check the keyfile, address, index and effective height. Resolve this before reporting readiness.

**C. Secure the stake and rewards.** Either [rotate the stake key in place](#rotate-before-sunset) or transfer ownership to a dedicated, verified `0x02` account. For a fresh destination, [precommit its key](#precommit-a-new-address) first. Check that it belongs to you and does not own another active Pillar.

Only use this transfer example if the current `ownerAddress` still uses Ed25519. Verify the stake key matches that owner and review the destination before signing `Pillar.TransferStakeAddress`.

```bash
read -r -p 'Current stake keyfile path: ' STAKE_KEY
read -r -s -p 'Stake password: ' STAKE_PASS
printf '\n'
znn-cli wallet address --keyfile "${STAKE_KEY:?}" --password "${STAKE_PASS:?}" \
  --alg ed25519 --index 0
```

If the printed address matches `ownerAddress`, proceed with the transfer.

```bash
read -r -p 'Verified new PQ stake address: ' NEW_OWNER
znn-cli pillar transfer-stake --name "${PILLAR:?}" \
  --keyfile "${STAKE_KEY:?}" --password "${STAKE_PASS:?}" --alg ed25519 \
  --new-stake-address "${NEW_OWNER:?}"
zenon_rpc embedded.pillar.getByName "[\"$PILLAR\"]"
```

Check the new `ownerAddress` and unchanged `producerAddress`. **Check `withdrawAddress` separately.** A stake transfer leaves the reward destination in place. Rotate that account too or use `Pillar.UpdatePillar` to change the payout address while preserving the producer and reward percentages.

### 4. At #14 — keep the node running

- [ ] Before enforcement, verify PQ peers, successful PQ production, active PQ authorization for both producer and owner, and matching registered keys. Escalate any shortfall to coordinators while there is time to delay activation.
- [ ] At `enforcementHeight`, `legacyCryptoSunsetSporkActive` becomes true. Ed25519 signatures stop working. The node enforces PQ block signatures and switches to `tls-pq` automatically. Leave the daemon running.
- [ ] Repeat `stats.networkInfo`, `stats.syncInfo` and `ledger.getFrontierMomentum`. Expect `numPeers` above zero, synced state, advancing height and matching hashes across nodes. Pillars should check their next elected slot. If isolated, verify PQ seeders and the persisted network identity before rejoining.

**Wire compatibility.** The [transport implementation](https://github.com/0x3639/go-zenon-v1/blob/e2042e2bd2a3827852d1c5b6139def1c372edef5/internal/p2p/libp2p/tlspq/transport.go) uses `/znn/tls-pq/1.0.0` with `X25519MLKEM768` key exchange and mutual `ML-DSA-44` authentication. Peer multiaddresses end in `/p2p/<PQ-peer-ID>`.

### 5. After finality — install the pinned checkpoint

Once `#14` is finalized, the follow-up `znnd` minor release pins `SunsetAnchorCheckpoint`. Install that release during normal maintenance. New nodes can replay historical blocks under the rules that applied then and anchor trust in PQ finality at the checkpoint.

Compare the published `Height`, `MomentumHash`, `StateRoot` and `CommitteeHash` with the release. Verify `BitcoinAnchorHeight`, `BitcoinBlockHash` and the pre-quantum cutoff `MaxPreCRQCBitcoinHeight`. The Bitcoin anchor height must be at or below that cutoff.

```bash
read -r -p 'Published SunsetAnchor height: ' ANCHOR_HEIGHT
zenon_rpc ledger.getMomentumsByHeight "[${ANCHOR_HEIGHT:?},1]"
```

Match `height`, `hash` and `stateRoot` to the pinned momentum. Check the committee and Bitcoin fields against the release separately. Stop on a mismatch.

---

## Spork coordinators

### How a hard-fork spork activates

```mermaid
flowchart TD
    A{"Which spork?"} -->|"#10 or #14"| B["At least 85% of active<br/>Pillar stake ready"]
    B --> C["Two consecutive completed epochs<br/>Recheck live stake"]
    C --> D["ActivateSpork"]
    A -->|"#9 bootstrap"| D
    D --> E["8,640 momentums<br/>About 24 hours"]
    E --> F["Live enforcement<br/>Automatic hot-swap"]
```

The [protocol parameters](https://github.com/0x3639/go-zenon-v1/blob/e2042e2bd2a3827852d1c5b6139def1c372edef5/internal/common/params.go) define these gates. IDs below use abbreviated hex. Each is 32 bytes with 31 leading zero bytes.

| Spork | ID | When to schedule it |
|---|---|---|
| `#9 StateRootSpork` | `0x0000...0009` | Bootstrap after operators upgrade. This spork enables signaling, so there is no prior `SetMaxProtocolVersion` requirement. The full delay still applies. |
| `#10 PQAccountsSpork` | `0x0000...000a` | `#9` enforced. At least 85.00% of active stake signals `MaxProtocolVersion >= 2` for two completed epochs. |
| `#14 LegacyCryptoSunsetSpork` | `0x0000...000e` | `#9` and `#10` enforced. For two completed epochs, at least 85.00% of active stake **both** signals `MaxProtocolVersion >= 3` and has active PQ keys registered via `Pillar.SetConsensusKeys`. Check authorization separately below. |

**Why skip `#11–#13`?** The deferred Phase 1B, 1C and 1D sporks require versions `4`, `5` and `6` respectively. A version `3` node refuses premature activation.

### Verify the vote and schedule enforcement

1. **Collect the evidence.** Use the [RPC helper](#check-the-live-stage). For each active Pillar, record the version, update epoch and keys. The Pillar history shows the latest recorded epoch first. Check that both completed epochs are available. Page through the full lists until you have `count` entries.

```bash
zenon_rpc embedded.pillar.getAll '[0,100]'
read -r -p 'Pillar name: ' PILLAR
zenon_rpc embedded.pillar.getProtocolVersion "[\"${PILLAR:?}\"]"
zenon_rpc embedded.pillar.getConsensusKeys "[\"$PILLAR\"]"
zenon_rpc embedded.pillar.getPillarEpochHistory "[\"$PILLAR\",0,2]"
read -r -p 'Last completed epoch number: ' EPOCH
zenon_rpc embedded.pillar.getPillarsHistoryByEpoch "[${EPOCH:?},0,100]"
zenon_rpc embedded.pillar.getPillarsHistoryByEpoch "[$((EPOCH - 1)),0,100]"
```

2. **Weight each Pillar by active stake.** Check continuous signaling across both completed epochs (`HardForkReadinessEpochs = 2`) and recheck current stake. Exclude the epoch in which a Pillar first signaled. Use each period's weights separately. Never average a failed epoch into a passing one.

```text
+----------------------------------------------------------+
| PASS EACH PERIOD     ready stake x 10,000                |
|                        >= active stake x 8,500           |
|                      8,500 / 10,000 bps = 85.00%         |
| HOLD                 Missing data or either epoch short  |
+----------------------------------------------------------+
```

3. **Before `#14`**, keep evidence that the same stake met both rollout conditions for two full epochs. The [spork contract](https://github.com/0x3639/go-zenon-v1/blob/e2042e2bd2a3827852d1c5b6139def1c372edef5/internal/vm/contracts/spork/spork.go) checks version history and separately checks **live pure-PQ authorization** for the spork authority, the configured bridge administrator when applicable, and both producer and owner for at least 85% of active stake. Check key registrations independently. A version signal alone cannot confirm them.
4. **Schedule one spork at a time.** Confirm the full ID in `embedded.spork.getAll`. The authorized account submits `Spork.ActivateSpork(hash)` through governance tooling. If the ID is missing or readiness fails, hold activation and resolve the discrepancy.
5. **Read `enforcementHeight` from `embedded.spork.getAll`** after the contract receive. Publish it and recheck it on another node. `HardForkEnforcementDelay = 8,640` momentums. Announce enforcement only when the corresponding security flag is true and synced nodes agree.

---

## Exchanges, bridges and SDKs

### Check the send and the receive

Use `embedded.auth.getSecurityInfo` from the [RPC helper](#check-the-live-stage) before building a transaction and again before broadcasting. Let `H` be `frontierHeight`.

| Height | Flags | What they tell you |
|---|---|---|
| `H` | `stateRootSporkActive`, `pqAccountsSporkActive`, `legacyCryptoSunsetSporkActive` | Rules in the latest committed momentum. |
| `H + 1` | `nextInclusionStateRootSporkActive`, `nextInclusionPQAccountsSporkActive`, `nextInclusionLegacyCryptoSunsetSporkActive` | Earliest inclusion rules for a new send. Stop Ed25519 signing when the sunset flag here is true. |
| `H + 2` | `nextContractReceiveLegacyCryptoSunsetSporkActive` | Earliest contract receive. Stop requests that need classical authorization at that step, including new hybrid bindings. |

**Example.** Two momentums before sunset, a send can still get in while its contract receive already falls under sunset rules. Leave extra time for queues. Recheck after a delay or reorganization and rebuild affected unsigned requests.

```bash
read -r -p 'Customer or custody z1 address: ' ADDRESS
zenon_rpc embedded.auth.getAuthInfo "[\"${ADDRESS:?}\"]"
zenon_rpc embedded.auth.getExposureStatus "[\"$ADDRESS\"]"
```

- [ ] **Before `#10`**, decode and validate the full Bech32 address. Keep `0x00` history and address mappings. Resolve the signing key separately from the address type.
- [ ] **After `#10`**, support `AccountBlock v2`, Equi-X and sidecars. Create new `0x02` deposit addresses and test a small deposit, receive, credit and withdrawal before opening customer traffic.
- [ ] **Before `#14`**, migrate hot, cold and bridge signing accounts. Drain classical queues, verify active PQ authorizations and check that bridge administrators can sign with pure PQ keys. Pause affected flows if checks disagree.
- [ ] **After `#14`**, reconcile queued requests against confirmed transactions before retrying. Check balances and resume only verified PQ flows.

| Algorithm ID | Signer | CLI `--alg` |
|---|---|---|
| `0x01` | ML-DSA-44 (default) | `mldsa44` |
| `0x02` | FN-DSA-512 | `fndsa512` |
| `0x03` | SLH-DSA-SHAKE-128s | `slhdsa128s` |
| `0x81` | Hybrid Ed25519 + ML-DSA-44 | `hybrid` |

The `0x02` **address type** can use several algorithms. The `0x02` **algorithm ID** specifically selects FN-DSA-512.

### Precommit a new address

`AuthRegistry.PrecommitKey` binds the intended key to an unrevealed `0x02` account before its first account block. Use a separate PQ sender you control. Set `PQ_KEY` and `PQ_PASS` for the [fresh destination](#create-and-back-up-a-pq-key). Check the derived address before submitting.

```bash
read -r -p 'Existing PQ sender keyfile path: ' SENDER_KEY
read -r -s -p 'Sender password: ' SENDER_PASS
printf '\n'
znn-cli auth precommit --keyfile "${SENDER_KEY:?}" --password "${SENDER_PASS:?}" \
  --new-keyfile "${PQ_KEY:?}" --new-password "${PQ_PASS:?}" --new-alg mldsa44
```

The CLI derives the target from `--new-keyfile`. [Verify the change](#verify-the-change) at the **destination** before using it for deposits or stake.

---

## FAQ

**What happens if I do nothing before sunset?**

Your ZNN and QSR stay at the same address. Ed25519 can no longer authorize spending after `#14`. If you still have the original seed for an unrotated account, [recover with PoKoS](#recover-with-the-original-seed) at any time. If you use a hybrid key, [upgrade it](#upgrade-a-hybrid-key).

**Do Pillars need to restart at the exact sunset block?**

No. Prepare and verify the signer and peers early. A running, correctly configured `znnd` follows the effective on-chain signer and enforces PQ transport automatically at sunset.

**Why 2 epochs + 24 hours?**

An Alphanet epoch lasts 24 hours. Two completed epochs show that stake support lasted beyond a single snapshot. The separate countdown gives operators and services time to check their setup against a known height. The bootstrap spork `#9` only needs the countdown.
