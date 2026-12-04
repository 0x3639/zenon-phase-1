---
id: zeno-domains-wasm-and-zvm
title: Zeno Multi-Domain Execution (d_wasm, d_zvm, d_accounts), zeno-stf & Economics
sidebar_label: Zeno Domains (WASM, ZVM, Batch PQ)
sidebar_position: 2
---

# `Zeno` Multi-Domain Execution (`d_wasm`, `d_zvm`, `d_accounts`), `zeno-stf` & Prover Economics

> **60-Second TL;DR:** `SettlementContract` (`Embedded Contract #13`) splits into a **domain-agnostic custody/verifier core** and thin per-domain input handlers (`[R36]`). Adding a new execution environment requires **zero VM changes in `go-zenon-v1`**—only a deterministic Rust `zeno-stf` module + registered `WHIR`/`Plonky3` verifying key! Phase 1C launches three flagship `ZK_VALIDITY` domains: **`d_wasm`** (deterministic WASM smart contracts), **`d_zvm`** (EVM compatibility rollup), and **`d_accounts`** (Proof-First post-quantum signature batching & account abstraction).

---

## 1. Multi-Domain `zeno-stf` Architecture (`DT-2`–`DT-6`)

```text
zeno-stf/ (Rust — compiled twice: native Pillar worker + RV64IM zkVM guest)
  core/             codec, smt-v1 CompactTree, driver, commitments, Runtime trait
  runtime-wasm/     wasmi integer WASM Core 1.0 MVP, gas table, host imports
  runtime-zvm/      revm EVM execution (1.0s Momentum v4 integer-second safe!)
  runtime-accounts/ PQ batch account-abstraction & signature compression (27x)
  runtime-btc/      Bitcoin SHA-256d SPV ChainVerifier + BridgeLedger (d_btc)
  worker/           native binary supervised by zeno-executor (Go)
  guest/            zkVM guest entry point -> emits recursive WHIR/Plonky3 STARK
```

* **Strict Determinism Rules (`zeno-stf/core`):** Zero floating-point ops, zero wall-clock or OS randomness reads, zero non-deterministic map iteration, and `100%` byte-equality across Go/Rust conformance vectors (`serialization-conformance-v1.json`, `smt-v1-test-vectors.json`, `execution-conformance-v1.json`).
* **Domain Isolation:** Every state root, input chain, outbox counter, and asset vault is keyed by `(domainId, asset)`—a bug in one domain's guest can **never** touch another domain's custody (`§3`).

---

## 2. Proposer Rotation (`S2`) & Permissionless Prover Fallback (`S3`)

Following `Zeno-L2` `ZK_VALIDITY` (`IMP-03` `[R36]`):
1. **Round-Robin Pillar Primary (`S2`):** Each epoch and domain assigns a deterministic round-robin primary Pillar executor. Proofs cryptographically bind `submitterAddress[20]` inside `batchOutputDigest` so mempool front-runners cannot steal a prover's reward.
2. **Active-Member Fallback (`T` Momentums):** If the oldest unbatched input waits `> T` (`e.g., 15` `1s` Momentums), any active registered Pillar executor may submit the valid proof; timed-out primaries leave the rotation until they submit again.
3. **Permissionless Escape Hatch (`S3` after `T_2 > T` Momentums):** After `T_2` (`e.g., 120` `1s` Momentums), **any user or third-party prover anywhere on the internet** holding a valid `WHIR`/`Plonky3` STARK proof may call `SubmitBatch` directly over `D0`—eliminating complex forced-withdrawal games (`16+` core CPU / single consumer RTX GPU proves a standard batch locally with zero Ethereum `PROVE`/`ZKC` token dependency!).

---

## 3. Defense-in-Depth Bug Containment (`Settlement` Core Invariants)

A validity proof guarantees the guest program ran faithfully, **not** that a complex guest VM is bug-free. `SettlementContract (#13)` retains five hard L1 circuit breakers on every `SubmitBatch` and `ReleaseWithdrawals`:

1. **Per-`(domainId, asset)` Solvency Conservation:**
   ```text
   ESCROW (ZNN, QSR, ZTS):  totalReleased + pendingWithdrawalReserve <= totalDeposited
   MINTED (zBTC):           authorizedForeignRelease <= burnedSupply <= provenForeignLocks
   ```
2. **Per-Batch Withdrawal & Mint Caps:** `MaxBatchWithdrawal` bounds `ZNN`/`QSR` outflows per batch (`IMP-01` leaves user-issued tokens bounded solely by asset conservation); `MaxBatchMint` bounds newly minted `zBTC` per batch.
3. **Mandatory Runtime-Upgrade Exit Window:** Any verifying-key rotation (`RegisterVerifyingKey`) waits `MinRuntimeUpgradeDelay` (`>= 7` epochs), giving dissenting users guaranteed time to exit to L1 under the old key before new code takes effect.
4. **Post-Quantum Governance (`SLH-DSA-SHAKE-128s` Multisig):** Administrator actions require a time-locked PQ governance multisig; emergency `PAUSE_RELAY` freezes unverified outflows without touching user roots.

---

## 4. Sustainable Proving Economics (`DT-8` & `Q-2` Resolution)

* **Feeless L1 Submission + Micro-Proving Credit:** Submitting inputs on L1 uses Zenon's feeless `QSR` Plasma; contract developers prepay `ZNN` for bytecode deployment (`znnPerByteOfBytecode`) and persistent state quota (`BuyStorage`), plus a bounded per-cycle proving fee settled inside the domain (`30%` of protocol `ZNN` fees **burned permanently**, `70%` credited directly to the `submitterAddress` prover!).
