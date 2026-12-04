---
id: archive-zdc-zp1-hr-001-verbatim
title: "Archive: ZDC-ZP1-HR-001 Consolidated Hostile Review v1.0 (Verbatim)"
sidebar_label: "Archive: ZDC-ZP1-HR-001 (v1.0)"
sidebar_position: 4
---

:::info Archived Verbatim Hostile Review Record (`ZDC-ZP1-HR-001` v1.0)
* **Audited Target:** `ZNN-SPEC-PHASE1-v1` (`4f8e3c7cae01bfe549f89a32b2a4dc82f690b628`, `llms-full.txt` SHA-256 `6723d2f167668e64c2f44791c773abcb8ff90ce490fc09bf2b146f2b200d9eee`)
* **Raw Unmodified Markdown Download (`SHA-256: 8c7401d675148e81...`):** [`ZDC-ZP1-HR-001_Consolidated_Hostile_Review_v1.0.md`](pathname:///reviews/ZDC-ZP1-HR-001_Consolidated_Hostile_Review_v1.0.md)
* **Maintainer `v2` Point-by-Point Disposition (`37 / 37` `SPEC-RESOLVED`):** [Round 2 Maintainer Response (`/docs/reviews/round-2-zp1-hr-001-maintainer-response`)](/docs/reviews/round-2-zp1-hr-001-maintainer-response)
:::

---

# ZDC-ZP1-HR-001
## Consolidated hostile architectural review of Zenon Phase 1

**Review revision:** v1.0 — final consolidated review  
**Disposition:** REVISE — retain architectural direction; block affected activation stages pending closure  
**Date:** 2026-12-04  
**To:** Deez / 0x3639, Zenon Phase 1 maintainers  
**Prepared for:** Zenon Developer Commons; consolidated ChatGPT and Neon review passes, coordinated by TminusZ  
**Target:** `ZNN-SPEC-PHASE1-v1` (24-chapter master specification)  
**Status:** Released for maintainer delivery following Neon’s reported RC1 counter-audit approval and incorporation of its three minor amendments. This is a specification review, not a security certification or maintainer endorsement.

## 1. Frozen source and review charter

| Field | Value |
|---|---|
| Source | `llms-full.txt`, exact uploaded corpus |
| Portal | https://0x3639.com/zenon-phase-1/ |
| Pinned source | https://github.com/0x3639/zenon-phase-1/blob/4f8e3c7cae01bfe549f89a32b2a4dc82f690b628/static/llms-full.txt |
| Git blob | `ecc67709a2ce3942c75aca6f1ee3915043411b8b` |
| SHA-256 | `6723d2f167668e64c2f44791c773abcb8ff90ce490fc09bf2b146f2b200d9eee` |
| Size | 180,174 bytes; 1,757 LF characters / 1,758 split-line positions including terminal empty position |
| Review inputs | Original 31-finding ledger; Neon passes N1 (7), N2 (6), N3 (6); mutual counter-audits; Neon’s reported final RC1 counter-audit; limited primary-source checks |

The uploaded source's SHA-256 and Git blob were recalculated and match the baseline. All source citations use one-based lines in that exact file; the mutable portal is not the review target. Chapter 24 §§1–2 requests concrete falsification, exact references, and minimal corrections (L1698–1724). This review follows that charter. The June browser-native roadmap is a separate historical baseline; only relevant carry-forward risks are retained, and not counted as independent confirmed defects.

**Scope:** Specification-level review. No claim that a deployed system has been exploited, that a complete repository has been built, that any cryptographic implementation is audited, or that formal/physical G1–G10 gates have passed. External checks are limited to §8. The reviewers are AI-assisted and have exchanged findings after their initial passes; their agreement is corroboration, not a substitute for human or independent formal review. No author or maintainer endorsement is implied.

**Evidence classes:** A contradiction is a clash of stated rules or arithmetic. A countermodel refutes a guarantee under explicit preconditions. A proof obligation is an unestablished claim, not an exploit. A qualification gap requires implementation, measurement or formal evidence. Severity expresses consequences for the affected activation, not certainty of exploitability. A blocking gap can prevent safe activation even when a design could ultimately be repaired.

**Invariants:** INV-01 safety (and claimed progress); INV-02 sovereignty; INV-03 recoverability; INV-04 resource boundedness; INV-05 economic accessibility; INV-06 interoperability; INV-07 evolution; INV-08 falsifiability (source Ch. 3 L173–181). The tags below indicate invariants implicated by each finding, not a verdict that every invariant is violated. Remediations must be technology-neutral and pass the same tests as the original proposal. Neither Impulse-Z nor any consensus engine, proof system, or channel contract is preselected as the solution.

## 2. Executive assessment

The proposal preserves Zenon's dual-ledger model and presents a credible direction for modernized nodes, specialized dissemination, engine-neutral ordering, authenticated state, proof-first settlement and algorithm-agile cryptography. These strengths should be retained. The corpus does not yet establish the security or resource guarantees of the integrated system. Several claims are directly inconsistent with normative rules, while others require proof or qualification. Four systemic issues recur:

1. Sovereign verification is not established across egress, AVSS, live state, history, recovery and emergency profiles.
2. Cryptographic composition and public finality are underspecified, notably the common coin, authorization, post-execution certificate and dispute machinery.
3. Throughput extrapolations are detached from admission, ordered-input, proof and persistence bounds.
4. Concrete technologies and activation dependencies are presented ahead of comparative qualification; interfaces and staged deployment need explicit isolation.

**Consolidated disposition:** 37 records (10 blocking, 18 high, 9 medium). The 31 original records are retained by ID; six distinct records are added. N1–N3 observations are merged or explicitly qualified, not counted as 19 additional findings. Original ID prefixes remain stable even when severity changes (H09 is blocking; M01, M04 and M10 are high). Counts are review records, not 37 independently demonstrated vulnerabilities. B02, H09 and other blocking proof/qualification obligations must be distinguished from confirmed arithmetic contradictions. No defect in 1D by itself blocks independently qualified 1.0 improvements.

| Stage | Disposition before closure |
|---|---|
| 1.0 optimized node, Dynamic Plasma, libp2p | Independently qualify compatibility, resource bounds, spork boundary, upgrade/restart and deployment claims; do not hold hostage to experimental later tracks |
| 1A state root, PQ accounts, PoKoS | Block affected activation until authorization, proof verifier, admission/effort, bootstrap and state semantics are qualified |
| 1B asynchronous PQ consensus | Block pending complete common coin, quantization, renewal, QC lifecycle, projection and sovereign envelope |
| 1C proof-first Zeno | Block custody activation pending exact verifier, admission, input and exit/DA economics; independent earlier activation must be qualified at 10 s as well as 1 s cadence |
| 1D Bitcoin and edge | Block custody/channel activation pending adjudication, conditional-payment semantics, deadline assumptions, proof lineage and external dependencies |
| 1E classical sunset | Block irreversible sunset until eligibility, recovery, hybrid retirement and remaining external/classical assumptions are explicit and tested |

## 3. Findings register

Each record gives its source, affected stage, invariant tags, evidence and acceptance gate. A gate defines required evidence, not a mandated implementation. Existing Frontier, adapter and PQ identifiers are source identifiers, not the new finding IDs. Cross-references to source audit `Hxx`/`Cxx` labels must not be confused with this review's own IDs.


### 3.1 Blocking findings (10)


#### B01 — Aggregate-share authentication is unspecified

**Affected activation:** 1B. **Invariant tags:** INV-01, INV-03, INV-08.

**Source:** Ch. 6 §2.3 L357–361; Ch. 12 §2 L823–827 and §3.2 L836–854. **Type:** Proof obligation / inconsistent wire estimates. **Reopens:** PQ-02, C07; impacts C03.

Ordinary Merkle openings against individual dealer commitments do not authenticate the sum `Y = sum_d y_d` without constituent openings or a proof of correct aggregation. A degree check establishes a polynomial relation, not by itself correct aggregation, private delivery, complaint resolution or dealer availability. Also distinguish number of dealers from their total share weight in the qualification argument.

**Neon corroboration (N2.01):** For the illustrative 100 equal-weight Pillars and 67 distinct qualified dealers, 20.48 shares/Pillar times 67 times 16 B = 21,954.56 B raw per average reveal; a 205-share Pillar discloses 219,760 B before salts, Merkle proofs and framing. Compare 327.68 B and 3,280 B for unauthenticated aggregates. The ~35 KiB estimate is not a bound without a proof grammar; a weighted quorum is not necessarily 67 dealers. The 840 B non-coin vertex is not a bound on online coin rounds. A proof of proximity alone must not be treated as exact binding to every delivered share. Also reconcile Ch. 6 §2.3 (L361: 32 B share + ~320 B Merkle path), Ch. 12 §2 (L826: 32 B share + ~256 B Merkle path), and Ch. 12 §3.2 (L844: 16 B per virtual share plus Merkle opening). Freeze the exact encoding and proof grammar before claiming a wire bound.

**Gate:** Specify complete AVSS and aggregate authentication, including qualification and reconstruction. Prove agreement, unpredictability, conditional progress and robustness under the stated corruption model; reject malformed aggregates without losing honest progress. Account for actual proof bytes and verification costs.


#### B02 — AVSS ceremony resource envelope is unqualified

**Affected activation:** 1B. **Invariant tags:** INV-02, INV-04, INV-08.

**Source:** Ch. 12 §3.2 L836–854; Ch. 20 §4 L1465–1473. **Type:** Reproducible resource calculation / qualification gap. **Reopens:** PQ-01, PQ-02, H08, H12.

Each dealer generates `32768 * 2048 = 67,108,864` field elements at 16 B each, exactly 1 GiB raw. At 100 dealers this is 100 GiB (107.374 GB) of network-wide generated share material per ceremony. A full binary tree over 2^26 leaves has about 134 million nodes; actual Keccak permutation count depends on encoding and implementation. Naive Horner evaluation needs about 45.8 billion field multiplications/dealer; efficient evaluation may be much cheaper. The proposed ~18 KiB degree proof lacks a qualified construction and prover resource envelope. Raw per-dealer upload amortized over 24h is only 0.0994 Mbps (343.6 seconds at full 25 Mbps), so size alone does not prove impossibility. A 205-share recipient from 100 dealers receives 10.747 GB raw/day if all dealers qualify.

**Additional operational gate:** Measure peak memory and CPU for the 67M-leaf tree, proof construction and recipient verification, plus peak scheduling against live consensus and deadlines. Freeze collateral/withdrawals only with a disclosed availability model. No claim that 100 GiB network-wide alone exceeds the per-node link.

**Gate:** Run the full ceremony (including reserves, degree proofs, encrypted delivery, verification, recovery and overlapping epochs) with skewed weights under normal consensus, adversarial delay and the 6.5 GB RSS/25 Mbps TX bounds. Distinguish streamed from materialized storage. Report peak as well as average load.


#### B03 — Finite randomness bank does not prove asynchronous termination

**Affected activation:** 1B. **Invariant tags:** INV-01, INV-03, INV-04.

**Source:** Ch. 12 §§1.2, 3.2, 4, L812–818, L836–858. **Type:** Countermodel / proof obligation. **Reopens:** PQ-02, C08.

With no deterministic upper bound on asynchronous waves, a finite precommitted bank cannot establish probability-one termination unless replenishment is guaranteed under the same model. 32,768 beacons at 2/s last 4.55 h, an illustrative rather than normative consumption rate. A joint-epoch freeze preserves committee membership but does not itself supply new randomness; frozen unbonding also creates an availability/lock-duration risk. Reducing the bank worsens exhaustion absent replenishment.

**Gate:** Establish an indefinitely renewable common coin without circular dependency on progress; prove or narrow the liveness claim. Exercise exhaustion, delayed ceremony, committee extension and bounded resource behavior. Do not substitute an unproven VDF or commit-reveal scheme.


#### B04 — Quantized shares do not preserve all economic `<1/3` fault distributions

**Affected activation:** 1B. **Invariant tags:** INV-01, INV-05.

**Source:** Ch. 12 §1.1 L800–810. **Type:** Countermodel to an economic-stake interpretation. **Reopens:** C07.

Largest-remainder allocation of 2,048 shares to weights 33.3300%, 22.2233%, 22.2233%, 22.2234% yields 683,455,455,455. A coalition below one-third economic weight can reach the 683 coin threshold and leave honest weight at 1,365, below the 1,366 quorum. The specification can remain consistent if its assumption is explicitly fewer than 683 **quantized** Byzantine shares, not fewer than one-third of actual stake.

**Confirmed independent arithmetic contradiction (N3.03):** Ch. 12 TL;DR L792 defines `floor((W-1)/3)+2=684`; §1.1 L805–807 defines `F_E+1=683`. For W=2048, F=682 and Q=1366, minimum intersection `2Q-W=684`. At 683 adversarial shares, the 683-share coin threshold and honest-quorum liveness assumption fail; at 684, the guaranteed honest intersection also fails. This is not by itself a full safety attack. A 400-Pillar profile can assign zero shares to positive but tiny weights; a minimum-one rule would itself change the economic distribution. Specify tie-breaking and eligibility, not an assumed floor.

**Gate:** Define the exact economic-to-quantized fault relation, rounding/tie rules, zero-share authority treatment and acceptable stake margin. Verify boundary distributions and both quorum and coin assumptions.


#### B05 — H+1 authentication context is ambiguous

**Affected activation:** 1A, 1B, 1E. **Invariant tags:** INV-01, INV-07.

**Source:** Ch. 8 §3.3 L497–533; Ch. 9 §3 L612–622; Ch. 15 §3 L1065–1095. **Type:** Specification ambiguity / authorization proof obligation. **Reopens:** PQ-05.

The H+1 rule references acknowledged height or commitment height. A delayed old-key block acknowledging H=100 but included after new-key activation at H=101 can be treated differently if these are alternative validation contexts. Ch. 15 suggests inclusion height; admission versus final verification still needs an explicit reconciliation. A single mutable record may also fail to preserve the active key when multiple rotations are pending.

**Additional ABI mismatch (N2.04):** `RotateKey(..., revokeLegacy: bool)` and the persisted `legacyRevoked` field (L502–520) expose a policy option not resolved by Path A (L615–619), which always selects the active replacement key. Specify whether false is invalid, advisory, or enables bounded dual authorization, including sunset and cache behavior. Include active/pending rotation records and key-of-record consistency across Stage 2 and final serial validation.

**Additional proof-of-possession gap (final counter-audit; see H06):** Ch. 8 §3.3 (L501–512) requires `newKeyPopSignature` for both methods but does not define its signed message, canonical encoding or domain separation. The separate PoKoS proof already binds chain, target, new key and submitting address (Ch. 11 §3 L755–770); that binding does not specify the new-key signature itself. Define an unambiguous operation-specific transcript binding chain identifier, target address, submitting address, algorithm and new public key, plus any necessary replay context. Cross-chain, cross-address and cross-operation replay resistance is unestablished, not a demonstrated unauthorized rotation.

**Gate:** Define authoritative state view at each validation stage, active/pending record semantics, canonical ordering and revocation. Replay delayed blocks, same-Momentum rotations, first-use cache and pre-finality forks across implementations. Publish exact proof-of-possession signing vectors and test rejection under wrong chain, target, sender, algorithm, key, operation or replay context.


#### B06 — Asynchronous progress cannot guarantee deadline-bound disputes

**Affected activation:** 1D. **Invariant tags:** INV-01, INV-03, INV-06.

**Source:** Ch. 7 §3 L421–436; Ch. 18 L1326–1335; Ch. 19 L1350–1372. **Type:** Countermodel. **Reopens:** C12, PQ-07, PQ-08.

Probability-one eventual termination does not imply inclusion before any finite deadline. An honest participant can be delayed while other participants or Bitcoin advance a dispute window. Feelessness and direct bypass do not supply bounded inclusion. Block-count rather than wall-clock timeouts still require a bound on targeted exclusion relative to chain progress.

**Cross-reference:** B09 covers missing adjudication machinery separately. Even a complete contract cannot derive a finite challenge guarantee from eventual asynchronous termination. The source equates seconds to Momentum counts; a chain continuing without a targeted honest party can expire either type of deadline.

**Gate:** Specify synchrony/monitoring/inclusion assumptions, timeout semantics and recovery. Establish safety during targeted partitions and independently advancing chains, or explicitly narrow claims. Do not market guaranteed timely challenges under unbounded delay.


#### B07 — PQ signature locks do not establish PTLC adaptor semantics

**Affected activation:** 1D. **Invariant tags:** INV-01, INV-06.

**Source:** Ch. 19 §2 L1373–1387. **Type:** Proof obligation / terminology defect. **Reopens:** PQ-07.

A hash of a public key plus a valid ordinary ML-DSA/FN-DSA signature authorizes an escrow redemption. It does not by itself provide a transferable/extractable adaptor secret enabling atomic multi-hop PTLC routing. Optional ZK-HTLCs need their own redemption and privacy proof; proving related commitments alone does not establish routing privacy or atomicity.

**Neon corroboration (N2.05):** The exact message signed by the ordinary PQ signature must also be specified and bound to the contract, recipient, amount, chain and timeout. Neither signature verification nor a shared-secret relation proof alone establishes atomicity. No claim that PQ adaptor signatures are impossible in principle.

**Gate:** Classify point types 3/4 as signature locks unless full adaptor semantics are specified. For multi-hop use, establish atomic release, extractability (if required), cancellation, replay and privacy properties. Qualify standard HTLCs separately.


#### B08 — Permanent ledger storage exceeds the sovereign hardware floor

**Affected activation:** 1A–1D (especially 1B). **Invariant tags:** INV-02, INV-03, INV-04.

**Source:** Ch. 7 §2 L408–419; Ch. 9 §§3–4 L612–630; Ch. 15 §4 L1099–1136; Ch. 20 §4 L1465–1473. **Type:** Numerical contradiction under sustained retention. **Reopens:** H08, H10, PQ-04.

At 300 B per permanently retained block, continuous 200/1,200 blocks/s adds 1.892/11.353 TB/year, excluding indexes and live state. One raw 67-signature FN-DSA QC per second adds 1.407 TB/year (`67*666*31536000`), exceeding 1 TB in ~259 days even without transactions. Fourteen nominal days at 1,200 blocks/s * 970 B requires 1.408 TB before overhead. The 150 TB/year endurance allowance is not capacity. Cached public keys add persistent state (expanded below). Actual retention duration depends on cadence and epoch progression.

**Permanent state (N1.07):** Ch. 9 L612–630 persists `PublicKeyWire` at `AccountStore[0x09]`: 1,313 B for ML-DSA and 898 B for FN-DSA per cached account. One million ML-DSA keys alone occupy 1.313 GB raw live state; 100 million occupy 131.3 GB, excluding tree/database overhead and rotations. Pruning historical witnesses does not remove the active key. Cache mirroring does not prove permanent RAM pinning; qualify bounded eviction, account creation costs/quotas, and state growth under adversarial churn. LRU helps RAM, not disk. The 300 B model is deliberately optimistic relative to the retained 306 B header plus Data.

**Gate:** Bound multi-year retained history, QC material, full witnesses, state and indexes within the hardware envelope or qualify an alternative role/capacity model. Establish authenticated compaction, independent bootstrap and historical recovery without trusted snapshots; measure actual write amplification separately.


#### B09 — Regime 4 has no complete collateral and dispute state machine

**Affected activation:** 1D. **Invariant tags:** INV-01, INV-03, INV-06.

**Source:** Ch. 19 §3 L1389–1409; Ch. 15 §3 L1087–1089; Ch. 20 §3 L1449–1461; Ch. 21 §1 L1498–1506. **Type:** Missing normative protocol. **Crosswalk:** N3.01; related B06/B07. **Reopens:** PQ-07.

The signed `ZenonCommitStateProto` defines balances, nonce and HTLC root, but the contract registry and blueprint do not define a channel-specific adjudication mechanism. No `ChannelContract` was found in the frozen corpus; absence of that name alone does not preclude another implementation. Existing one-shot escrow primitives do not establish a complete channel state machine. Opening/funding, participant key binding, unilateral close, highest-nonce dispute, conditional transfer resolution, replay prevention, and terminal collateral release are unspecified. The formula `balance_a+balance_b=locked_total` needs explicit semantics for reserved HTLC amounts (if excluded, add pending value; if included, enforce reservations). The signed state hash must have canonical serialization and domain separation.

**Gate:** Specify and test a complete collateral/authorization/conservation/dispute/recovery state machine, including concurrent HTLCs, stale states and absent peers. Declare whether L1 or a domain enforces settlement, including the inherited latency, availability and trust assumptions. Do not mandate embedded contract #15. B06 remains independently necessary even after adjudication is defined.


#### H09 — Persistence and final certification lifecycle are underdefined

**Affected activation:** 1B. **Invariant tags:** INV-01, INV-03, INV-06.

**Source:** Ch. 15 §§1,3–4 L1038–1053, L1065–1136. **Type:** Proof obligation.

The adapter distinguishes ordered, staged and durable execution, and persists before ack, but the QC assembly/signing/locking/publication lifecycle needs explicit integration. Persistence of executed state is not synonymous with certified public finality.

**Elevated to blocking for 1B (N2.02):** Ch. 13 L884–890 enumerates vertex/map/batch/archive streams but does not specify QC-signature collection. L1091–1094 persists execution before acknowledgement, L1102–1114 specifies a QC over the resulting Momentum hash. A certificate schema is not a certificate protocol: specify signature collection, canonical signed subject, equivocation/locking, collector failure, dissemination, validation and recovery. A piggybacked mechanism may suffice if specified and qualified. Account for additional communication after execution, not just DAG ordering latency. Do not treat ~350 ms order commitment as public certified finality.

**Gate:** Define certification horizon, signing/locking rules, restart reconstruction, external visibility and consumer semantics. Inject crashes between execution, persistence, signatures and final certificate publication.


### 3.2 High-severity findings (18)


#### H01 — Plasma cap and advertised L1 throughput conflict

**Affected activation:** 1A, 1B, 1C. **Invariant tags:** INV-04, INV-05, INV-08.

**Source:** Ch. 7 §1 L395–405; Ch. 10 §§2–3 L660–708; Ch. 20 §4 L1465–1473. **Type:** Contradiction. **Reopens:** PQ-09, H10.

Using the listed costs, `floor(4,200,000/31,757)=132` cached FN-DSA blocks/Momentum; `floor(4,200,000/62,625)=67` cached ML-DSA blocks/Momentum. At nominal 1 Hz, neither permits 200–1,200 homogeneous PQ blocks/s nor 400 homogeneous PQ-block bursts. Enterprise hardware cannot override a common consensus cap. These are maxima, not 1.0x equilibrium targets. The separate 1,050,000 fused and PoW targets require explicit workload/price semantics; each alone admits ~33 FN-DSA or ~16 ML-DSA at the listed costs. Count send/receive blocks separately from user transfers.

**Neon corroboration (N1.03):** One listed proof exceeds an individual 1.05M class target by 63%; two occupy 81.5% of cap. Whether the price changes and by how much depends on the fused/PoW classification, price formula and congestion state. Do not assume an immediate exponential shock. A 100k-rescue scenario at two listed proofs per second requires at least 50,000 nominal seconds (~13.89 h) if the lane runs continuously; actual PoKoS proof size and cadence matter. Reserve migration resources without giving an unconditional bypass to unpriced work.

**Gate:** Publish reconciled admissible throughput and workload mix by stage, target, burst and hardware profile. Separate local processing capacity from canonical network capacity.


#### H02 — Maximum ProofWitness cannot be admitted under the Phase 1B cap

**Affected activation:** 1A, 1C. **Invariant tags:** INV-04, INV-05.

**Source:** Ch. 10 §2–3 L660–708; Ch. 16 §3 L1199–1209; Ch. 21 §2 L1511–1561. **Type:** Contradiction in admissible envelope. **Reopens:** PQ-03, PQ-09.

A 256 KiB proof alone costs `(262144-96)*17+52500=4,507,316` Plasma before signature or legacy base cost, above the entire 4.2M cap. A standard 90 KiB proof at 1,711,245 consumes 40.7% of cap and 163% of one 1.05M target if assigned to that class; two consume 81.5% of cap. Price response and impact depend on actual fused/PoW accounting. A size limit need not imply admissibility, but the promised proof envelope must be usable and explicitly bounded.

**Remediation neutrality:** Independently meter execution, signature work, proof verification, witness traffic, permanent state and emergency migration. Such dimensions need not introduce a monetary fee market, but must retain a complete combined node resource bound and anti-spam economics. No fixed 4–8 proof/s target is accepted without measurement.

**Gate:** Align size, verification, byte, per-Momentum and per-class budgets. Test invalid maximum proofs, proof surges and ordinary traffic; preserve emergency migration. Separate resource dimensions without assuming a fee market is necessary.


#### H03 — L1-ordered domain inputs constrain advertised rollup throughput

**Affected activation:** 1C. **Invariant tags:** INV-04, INV-06, INV-08.

**Source:** Ch. 7 §§1–2 L395–419; Ch. 16 §1 L1154–1174. **Type:** Contradiction for one-L1-block-per-input regime.

L1 assigns ordinals to ordinary account-block `CallL2`/`Deposit` inputs. Off-chain proof batching removes execution replication, not mandatory L1 input ingress. Million-TPS domain capacity is not established if each counted operation requires an individual L1 block. A single input may represent many internal operations; those must be distinguished from independent user transactions.

**Compatibility:** Preserve the existing Zeno L1-ordered input contract as a supported profile where appropriate. A different off-chain sequencer or batched-ingress design needs separate censorship, ordering, DA and exit qualification; do not silently substitute it for the existing semantics.

**Gate:** Specify and qualify batch ingress or distinct off-chain-ordered domains with authenticated inputs, DA, censorship resistance and custody invariants. Preserve existing L1-ordered Zeno interface where appropriate.


#### H04 — Recursive proof TPS claims omit binding resource ceilings

**Affected activation:** 1C. **Invariant tags:** INV-02, INV-04, INV-08.

**Source:** Ch. 7 §1 L395–405; Ch. 16 §3 L1194–1209; Ch. 10 §3 L700–708. **Type:** Numerical contradiction for the stated profile / qualification gap.

At 100k transactions/proof, 2 ms/proof, four fully dedicated cores, the ideal CPU ceiling is 200M represented TPS, not 800M–8B. At 90 KiB/proof and 100 Mbps ingress, the ideal proof-bandwidth ceiling is ~13.56M represented TPS; two standard proofs per Momentum yield 200k represented TPS with that hypothetical batch size. All estimates exclude other workload, DA, proving and overhead. Constant proof size and latency across batch sizes are unqualified assumptions.

**Gate:** Provide measured proof generation/verification, batch sizes, bandwidth, Plasma, DA and state growth in a combined envelope. Clearly label represented operations versus user transactions and actual finality.


#### H05 — Uniform 128-bit PQ security is not established

**Affected activation:** 1A–1E. **Invariant tags:** INV-01, INV-08.

**Source:** Ch. 4 §§1–2 L207–241; Ch. 5 L262–314; Ch. 8 §2 L465–485; Ch. 12 §3 L831–854. **Type:** Security-claim inconsistency / proof obligation.

The corpus acknowledges a 152-bit address preimage (ideal Grover exponent 76) while claiming uniform >=128-bit PQ security. A 256-bit collision-resistant hash has different quantum collision-search complexity (~85-bit generic query exponent in an idealized model), and a 128-bit coin secret has ~64-bit generic exhaustive-search exponent given a suitable oracle. These are not concrete physical attack costs or automatic security breaks. NIST security categories, depth-limited quantum estimates and end-to-end security must not be conflated.

**Security composition (N1.06):** Distinguish SHA3-256 commitments from inner algebraic hashes (e.g., Poseidon2 if used), proximity assumptions, Fiat–Shamir security in the quantum model, and recursive soundness. The claim that a hash-based wrapper alone provides 128-bit PQ security is not established. Do not assume a universal 1.5–2x query multiplier.

**Gate:** Specify per-relation security targets, adversary cost model, proof soundness, collision/preimage distinctions, entropy and transcript composition. Qualify the actual proof parameters.


#### H06 — PoKoS does not guarantee universal rescue before sunset

**Affected activation:** 1A, 1E. **Invariant tags:** INV-01, INV-03, INV-05.

**Source:** Ch. 11 §§1–4 L720–783. **Type:** Countermodel to universal claim.

PoKoS proves knowledge of a leaf seed satisfying the address relation, not exclusive ownership of the original mnemonic. A previously exposed classical key can be used for classical authorization until sunset by an adversary who has broken its signing assumption; an existing AuthRegistry record then disqualifies rescue. Untouched legacy addresses benefit from zero-exposure migration, but 152-bit address-derived preimage security remains a distinct assumption.

**Neon corroboration (N1.05):** Knowledge of the original Ed25519 seed and ability to produce a valid classical signature are distinct. The proof of seed knowledge does not disable the old authorization path prior to sunset. Exposed accounts must migrate before the relevant classical break or have a proven post-sunset recovery policy; do not imply PoKoS retroactively prevents prior classical theft.

**Gate:** Define eligible, exposed, migrated, compromised and nonstandard legacy accounts, migration deadlines, rescue eligibility and explicit residual risks. Qualify proof creation and mass migration. Remove universal zero-confiscation guarantees. Apply B05’s proof-of-possession transcript and replay tests to `RescueWithPoKoS`, independently of the existing STARK public-input binding.


#### H07 — Frozen SMT proof grammar and structural separation need proof

**Affected activation:** 1A, 1C. **Invariant tags:** INV-01, INV-06, INV-07.

**Source:** Ch. 16 §2 L1176–1192. **Type:** Proof obligation, not a demonstrated forgery.

`H(path||value)` and `H(left||right)` can both hash 64-byte preimages when value is 32 bytes. A fixed-depth, strict path-aware grammar may prevent reinterpretation; lack of tags alone is not an exploit. L1 deletion versus L2 present-empty semantics also require exact adapter boundaries.

**Neon corroboration (N3.04):** CompactTree and ~1.2 KB compressed proofs do not imply a vulnerability if omitted levels are reconstructed and enforced. Require membership/non-membership and malformed compressed-proof tests. Include namespace and present-empty/deletion tests, and migration compatibility if the grammar changes.

**Gate:** Establish commitment/proof binding for the frozen grammar and compressed proofs, including zero/empty, key namespaces and lengths. If a new tagged format is needed, version it with explicit migration and Zeno compatibility rather than silently changing smt-v1.


#### H08 — Custody certification does not establish continuing recoverability

**Affected activation:** 1B–1D. **Invariant tags:** INV-02, INV-03, INV-04.

**Source:** Ch. 13 §§1,3 L871–879, L923–931. **Type:** Proof obligation.

67 certified slots with reconstruction threshold 34 leave exactly 33 slots of fault/unavailability margin, assuming independent assignments and consistent codewords. Certification at one instant does not ensure retention, repair or availability through churn. Slot independence and stake independence are different assumptions.

**Gate:** Specify placement, fault/concentration limits, codeword consistency, retention, retrieval, churn/repair and archival recovery; test correlated outages and withholding under bounded resource pressure.


#### H10 — Modified engines cannot automatically inherit source-native proofs

**Affected activation:** 1B. **Invariant tags:** INV-01, INV-07, INV-08.

**Source:** Ch. 12–15 L785–1136. **Type:** Proof obligation.

Weighted virtual voting, PQ signatures/common coin, compact ordered parents, custody conditions, epoch transitions and projection alter or extend the source-native engines. Some changes may be semantics-preserving, but the refinement and composition arguments are not supplied by naming upstream protocols.

**Gate:** Establish pinned upstream baselines and refinement mappings, weighted safety/liveness, adapter serial equivalence and adversarial progress. Compare alternatives without preselecting an engine.


#### H11 — Bitcoin conservation is necessary but not sufficient for custody safety

**Affected activation:** 1D. **Invariant tags:** INV-01, INV-03, INV-06.

**Source:** Ch. 17 §3 L1248–1261; Ch. 18 L1306–1335. **Type:** Proof obligation / overstated guarantee. **Reopens:** C12, PQ-08.

`authorizedForeignRelease <= burnedSupply <= provenForeignLocks` is not by itself a proof of per-owner authorization, vault binding, canonical history or one-time withdrawals. With 100% corrupt Pillars, a QC is not an independent authority for history. Referenced Clementine/BitVM2, Bitcoin and Lightning dependencies require distinct transitional security models. Do not generalize a BN254 dependency of a particular implementation to every theoretical BitVM construction.

**Neon corroboration (N1.04):** The referenced BitVM implementation explicitly describes BN254 Groth16 verification [E3]; Clementine declares both dependencies [E4]. This establishes a relevant classical dependency, not that all possible BitVM designs require pairings or that the exact proposed Zenon bridge is implemented. Lane B is explicitly transitional; Lane C needs the same pre-CRQC classification where applicable. SHA-256 HTLCs do not make Bitcoin/Lightning funding, commitment or justice authorization quantum-resistant. Future P2MR/OP_CAT covenants are contingent on Bitcoin changes and a proven script/statement; do not equate those proposals with a deployable zero-operator bridge. Cap exposure only as risk mitigation, not a security proof.

**Gate:** Freeze withdrawal statements and independent canonical proof lineage, outpoint/burn uniqueness, recipient/amount binding, reorg and replay rules. Establish setup, operator, challenger and time assumptions per exit lane. Separate pre-CRQC bridge and contingent future covenant research.


#### H12 — Permissionless proving does not establish usable unilateral exit

**Affected activation:** 1C, 1D. **Invariant tags:** INV-03, INV-05, INV-06.

**Source:** Ch. 17 §§2–4 L1239–1266. **Type:** Proof obligation / economic qualification gap.

A permissionless submission path requires available state/inputs, a usable prover and affordable computation. A 7-epoch runtime upgrade delay is not necessarily a guaranteed exit window under delay or proving scarcity. A 70/30 reward allocation does not establish profitability or continued service during low utilization.

**Carry-forward from the June roadmap review:** Earlier single-executor attestation/fraud-proof risks are not automatically applicable to the current direct-validity baseline. The currently specified permissionless fallback still needs independently retrievable inputs, deterministic execution (including WASM host calls, gas and cross-architecture replay), bounded costs and tested recovery. Treat fraud-proof-specific obligations as conditional if such a mode is retained.

**Gate:** Demonstrate recovery, inclusion, withdrawal and runtime-upgrade exit under executor failure; model proving cost, funding, fallback and low-utilization economics. Document residual trust and time assumptions.


#### H13 — Light-client canonicality and historical bootstrap are incomplete

**Affected activation:** 1A–1D. **Invariant tags:** INV-02, INV-03, INV-06.

**Source:** Ch. 9 §4 L625–630; Ch. 16 §2 L1176–1192; Ch. 20 §4 L1465–1473. **Type:** Proof obligation.

A Merkle proof proves a relation to a supplied root, not canonicality, freshness or genesis-to-current-state validity. Pruned nodes, continuously participating validators and fresh clients require distinct bootstrap models. Multi-peer RPC agreement is not a cryptographic substitute for authenticated finality.

**Carry-forward from the June roadmap review:** Browser/local verification must authenticate canonical roots, committee changes and freshness. Independent peer selection mitigates eclipse but peer agreement is not finality. If public RPC runs adjacent to Syrius signing keys, require process/host separation, least privilege, query bounds and key custody tests; that deployment choice is not established by the current corpus. Browser key storage and mobile PoW are UX/security qualification issues, not proof that the specified client is compromised.

**Gate:** Define authenticated committee transitions, certificate verification, bootstrap/checkpoint trust, freshness/eclipsing defenses, historical proof availability and independent recovery. Test forged and stale views and missing archives.


#### H14 — Equi-X nonce encoding and variable-work admission are inconsistent

**Affected activation:** 1A (or earlier Equi-X activation). **Invariant tags:** INV-01, INV-04, INV-05.

**Source:** Ch. 9 §1 L577–587, §3 L620–622; Ch. 10 §§2–3 L660–708. **Type:** Confirmed encoding contradiction / missing difficulty construction. **Crosswalk:** N2.03.

The 306 B preimage table defines `Nonce[8]` as a truncated hash of `EquiXProof24`, while the adjacent TIP defines it as an 8 B salt with `EquiXSolution[16]` outside the hash. Implementations following different rules derive different block IDs. If the proof challenge includes the final block hash containing its proof digest, a circular dependency arises; this is conditional on the challenge definition, not inherent to Equi-X. Witness replacement is not inherently unsafe: replacing valid witnesses may intentionally preserve semantic identity, provided invalid or cheaper work cannot authorize the same claim. The specification also does not freeze how the fixed Equi-X puzzle satisfies adjustable `Difficulty`/`NextWorkPrice`. Tor's separate effort test provides a precedent [E5], not a mandate.

**Additional witness accounting gap (final counter-audit):** Ch. 9 §1 L585–586 introduces `EquiXSolution[16]` (tag 25), but Ch. 10 §2 L667 omits it from `TotalWitnessBytes`. Explicitly include it or define and justify its exemption; at the stated 17 Plasma/byte rate the marginal charge is 272 Plasma where all 16 bytes are chargeable. Do not silently change the tariff or assume the exemption is necessarily a bug.

**Gate:** Freeze noncircular challenge construction, canonical nonce encoding, difficulty/effort target, transaction binding, replay and witness validation. Specify Equi-X witness pricing or exemption and test identical accounting across Go/Rust. Test alternate valid witnesses, invalid substitutes, low-effort claims, byte-exact Go/Rust vectors and CPU/DoS cost.


#### H15 — Timestamp projection lacks a compositional progress guarantee

**Affected activation:** 1B. **Invariant tags:** INV-01, INV-06.

**Source:** Ch. 14 §2 L1010–1013; Ch. 15 §2 L1054–1062. **Type:** Liveness proof obligation. **Crosswalk:** N2.02 (timestamp); related M05/H09.

Public Momentum emission is gated by `floor(StakeWeightedLowerMedian(Cut_Anchors.timestamp_unix_ms)/1000) >= parent.TimestampUnix+1`. This ensures a monotonic timestamp if emission occurs; it does not prove emission occurs. The weighted lower median must be defined over an authenticated, uniquely counted population with sufficient honest weight and advancing honest timestamps. An ordinary weighted median is the 50th percentile; less than one-third Byzantine stake cannot automatically pin it to zero if a correctly formed set contains honest majority weight. The proposed indefinite timestamp-freeze attack is therefore unproven. A delayed or non-representative anchor set may still impede projection. Future-time quarantine alone does not prove progress.

**Gate:** Define anchor population, duplicate-author handling, weights, honest timestamp rules, deterministic selection, skew and monotonic progression. Prove ordered cuts imply eventual certified public Momentum emission under the stated model; test stale/future timestamps, uneven anchors and skew while preserving ZVM integer timestamps and serial equivalence.


#### H16 — Compact-parent equivocation can amplify recovery traffic

**Affected activation:** 1B. **Invariant tags:** INV-03, INV-04.

**Source:** Ch. 14 §2 L985–1013; Ch. 13 §2 L884–890. **Type:** Adversarial resource countermodel / qualification gap. **Crosswalk:** N3.05; related M01/M08.

A one-bit authority bitmap cannot identify which of two equivocating vertex digests was referenced. The ordered-parent root binds the exact list, but differing local views may need MAP_REPLY. Illustrative full-map response: 100 entries at 2 B index + 32 B digest = 3,400 B; at 1,000 vertices/s with 50% requiring independent full-map responses, additional ingress is 13.6 Mbps before framing. At a single 34 B mapping per affected vertex, it is 0.136 Mbps. Actual recovery fraction, cache/deduplication, proof bytes, response topology and egress are unspecified; not a demonstrated sustained attack. This applies equally to any Frontier-derived compact-dense design.

**Gate:** Specify bounded authenticated targeted recovery, equivocation cache, request deduplication, admission and fairness. Test continuous equivocation alongside legitimate missing-parent recovery, and demonstrate progress within Class 0 and node-wide bounds.


#### M01 — Joint consensus control-plane egress and ingress are unqualified

**Affected activation:** 1B. **Invariant tags:** INV-02, INV-04.

**Source:** Ch. 6 §1 L338–343; Ch. 13 §§2,4 L884–890, L933–942; Ch. 14 §2 L1004–1015. **Type:** Resource-model gap / countermodel. **Reopens:** PQ-01, H08.

At 100 Pillars, 10 Hz, 840 B vertices and 99 destinations, one Pillar sending only its own vertices needs `99*840*10*8=6.6528 Mbps` raw, or 7.65072 Mbps at 1.15x framing. A full-message relay countermodel forwarding 990 received vertices/s to six peers needs 39.9168 Mbps raw, excluding own traffic. Actual GossipSub may use fewer forwards, deduplication or targeted dissemination; this is not a measured lower bound. Executive 6.50 Mbps and detailed 7.73 Mbps estimates have different assumptions. QC collection, coin reveals, recovery, D0 bypass, AVSS and fallback share one physical uplink. Sentinel assistance is not intrinsically a liveness dependency if a sufficient independent bypass is demonstrated.

**Gate:** Freeze topology, per-class RX/TX accounting and fanout assumptions. Measure normal and adversarial traffic with skewed stakes, equivocation and recovery; demonstrate 15 Mbps control budget and 25/100 Mbps physical floor without trusted relay dependency. A 5 Hz profile is only a candidate, not an established bound.


#### M04 — Emergency XMSS profile and stateful signature exhaustion

**Affected activation:** 1B fallback. **Invariant tags:** INV-01, INV-03, INV-04.

**Source:** Ch. 5 §1 L270–291; Ch. 12 §2 L820–829; Ch. 14 §2 L1004–1015. **Type:** Resource inconsistency / proof obligation. **Reopens:** PQ-01.

At N=100, 10 Hz, replacing 667 B FN-DSA wire signatures in the 840 B vertex with 2,821 B XMSS yields 2,994 B/vertex, 23.952 Mbps raw ingress and 27.5448 Mbps framed. This exceeds the 15 Mbps control budget, not the 100 Mbps physical RX cap; TX depends on topology. A 67-signature QC contains 188,940 B raw (184.5 KiB, 1.51152 Mbps at one QC/s), excluding metadata. At 10 rounds/s for 86,400 nominal seconds, 864,000 of 2^20 leaves are used; if the same key signs one QC/s, 950,400 leaves are used, leaving 98,176. Extended epochs threaten exhaustion absent renewal. Distinct role keys would change this budget. Stateful signing demands crash-safe index allocation and no reuse across vertex/QC roles.

**Gate:** Qualify degraded emergency cadence/committee profiles, activation under lattice compromise, safe rollover, index reservation and crash/rollback recovery, and continued liveness with extended epochs. Test actual signed encodings and control-plane budget.


#### M10 — Proof verifier configuration and implementation are not consensus-complete

**Affected activation:** 1A, 1C. **Invariant tags:** INV-01, INV-04, INV-07.

**Source:** Ch. 5 §2 L295–319; Ch. 16 §3 L1194–1209; Ch. 21 §2 L1551–1561. **Type:** Proof obligation / qualification gap. **Reopens:** PQ-03, PQ-04.

Freeze field and extension, transcript, hash choices at every recursion layer, proof grammar, canonical decoding, recursion, query/grinding parameters, verifying-key registry, domain separation, malformed-input limits and public-input binding. A proposed small custom Go verifier is not an audited implementation. The asserted 65–120 KiB and ~2 ms at the desired security level are unqualified; no particular query multiplier or code length establishes impossibility or correctness. The source mentions algebraic hashes in its scaling discussion, so reconcile the exact inner/outer trust assumptions.

**Gate:** Pin exact reference and implementation commits, independent security review, cross-language known-answer and malformed-proof vectors, soundness argument, and real Pi 5 CPU/RSS/latency tests under adversarial traffic. Preserve versioned proof backends rather than assuming a single toolkit is a normative protocol.


### 3.3 Medium-severity findings (9)


#### M02 — Decimal and binary units require normalization

**Affected activation:** 1C. **Invariant tags:** INV-08.

**Source:** Ch. 5 L316–319; Ch. 7 L408–419.

**Unit precision:** 90 KiB = 92,160 B, or 0.73728 Mbps at one proof/s. Distinguish approximation from exact accounting; normalize decimal/binary units and include envelope overhead.


#### M03 — QC verification timing does not match stated single-signature work

**Affected activation:** 1B. **Invariant tags:** INV-04, INV-08.

**Source:** Ch. 5 L272–289; Ch. 15 §4 L1120–1136.

**Benchmark inconsistency:** 67*35 us / 4 = 0.58625 ms ideal four-core work bound, not 0.35 ms at the stated individual rate. Batching or optimized verification could change the result; benchmark the same configuration.


#### M05 — Height scaling does not preserve exact wall-clock durations

**Affected activation:** 1B–1E. **Invariant tags:** INV-06, INV-07.

**Source:** Ch. 12 §1 L800–818; Ch. 15 §2 L1055–1063.

**Contradiction to exact wall-clock guarantee:** Scaling height constants tenfold preserves nominal duration only, not actual time during stalls or delayed projection. Define each height/time policy.


#### M06 — Sequential channel throughput does not follow from local CPU speed

**Affected activation:** 1D. **Invariant tags:** INV-04, INV-08.

**Source:** Ch. 7 §3 L421–436; Ch. 19 §3 L1389–1409.

**Countermodel:** One sequential 10–50 ms RTT permits 20–100 completed bilateral updates/s, not 5,000. Pipelining/batching can raise throughput; specify ordering, flow control and settlement semantics, and measure sustained completed updates.


#### M07 — Channel envelope byte-count inconsistency

**Affected activation:** 1D. **Invariant tags:** INV-06, INV-08.

**Source:** Ch. 19 §3 L1389–1409.

**Wire inconsistency:** Heading 1,420 B versus body ~1,480 B; serialized fields, varints and framing need byte-exact vectors.


#### M08 — Byte-credit inequality is not a complete memory bound

**Affected activation:** 1.0, 1B–1D. **Invariant tags:** INV-04.

**Source:** Ch. 13 §4 L933–942.

**Resource-model gap:** `B_reserved+B_certified<=W_avail` alone does not bound all WAL, recovery, quarantined messages, decoding, caches or execution memory. Prove complete accounting under adversarial load.


#### M09 — Hybrid signature sunset semantics are unspecified

**Affected activation:** 1E. **Invariant tags:** INV-01, INV-07.

**Source:** Ch. 9 §2 L591–608; Ch. 11 §4 L777–783; Ch. 21 §2 L1511–1540.

**Sunset ambiguity:** Hybrid `0x81` still enumerated while sunset explicitly rejects `0x00`/v1; define retirement of hybrid and remaining classical authorization, transport and external dependencies.


#### M11 — Bitcoin checkpoint serialization and publication are underspecified

**Affected activation:** 1D. **Invariant tags:** INV-06, INV-08.

**Source:** Ch. 18 Flow 3 L1319–1322; Ch. 15 §4 L1115–1136. **Type:** Encoding inconsistency under stated widths / protocol omission. **Crosswalk:** N3.06; reopens H14 (source audit ID).

With 11 B ASCII tag `ZNN_CKPT_P1`, 8 B each for ChainId/Epoch/Height, and two 32 B roots, the total is 99 B, not 95 B. A 4 B ChainId would yield 95 B but is not defined for this tuple. Specify widths, endianness, publication encoding, recognition, QC binding, replay and Bitcoin reorg handling. Bitcoin Core 30.0 raised default `datacarriersize` to 100,000 B [E2]; the historical 80 B relay policy is not a universal consensus restriction. Individual relay/miner policies still matter. An OP_RETURN, witness publication or hash commitment with independently available preimage are different designs.

**Gate:** Canonical test vectors, independent parser equivalence, relay/confirmation/reorg qualification and complete preimage recovery if a compact commitment is chosen.


#### M12 — Go 1.26 blueprint imports unavailable public ML-DSA API

**Affected activation:** 1A (and build baseline). **Invariant tags:** INV-07, INV-08.

**Source:** Ch. 1 L35; Ch. 5 L263–285; Ch. 21 §2 L1511–1549; Ch. 24 L1749–1750. **Type:** Externally verified dependency contradiction. **Crosswalk:** N2.06; preliminary review dependency finding.

The proposed stock Go 1.26 build imports `crypto/mldsa`. Official Go 1.27 release notes and API additions identify the public package as introduced in Go 1.27 [E1]. This is a concrete incompatibility in the blueprint, not a claim that the existing `go-zenon-v1` repository fails to compile. Pin a supported toolchain or audited dependency and check the actual API. Also reconcile the corpus's own description of FIPS 206 as draft (L1749) with its normative conformance claims; freeze the exact standard/draft and encoding instead of treating a draft as a final standard.

**Gate:** Build/test pinned Go/Rust implementations against declared dependencies; reproducible module graph, exact standard revisions, conformance vectors and architecture matrix.


## 4. Reconciliation and provenance matrix

All supplied Neon observations are accounted for below. N1, N2 and N3 identify the three successive frozen-source passes in order; they are not the older June roadmap review. A single observation may cover multiple records. “Confirmed” refers to the stated text or arithmetic, not deployed exploitation.

| Input | Topic | Consolidated records | Treatment |
|---|---|---|---|
| N1.01 | Egress fanout | M01, H16, H09 | Accept countermodel; no claim of measured GossipSub fanout or mandatory 5 Hz cap |
| N1.02 | 107 GB AVSS | B01–B03 | Accept math; qualify peaks and ceremony rather than treating aggregate volume as impossibility; reject smaller finite bank as a liveness fix |
| N1.03 | Plasma and proof congestion | H01–H04, B08 | Accept target/cap arithmetic; actual price response conditional; evaluate multidimensional resource accounting |
| N1.04 | BitVM2 classical dependencies | H11, H05, M09 | Scope to referenced implementation and transitional Bitcoin/Lightning assumptions; not all theoretical BitVM constructions |
| N1.05 | Exposed Ed25519 | H06, B05 | Accept; distinguish seed proof from classical authorization and eligibility |
| N1.06 | WHIR verifier | M10, H05, H04 | Accept proof/configuration gap; reject universal query multiplier or assumptions about all recursion implementations |
| N1.07 | Permanent public-key state | B08, M08 | Accept disk growth; RAM pinning conditional; LRU insufficient for disk |
| N2.01 | Non-homomorphic reveals | B01, M01 | Accept and quantify illustrative raw share costs |
| N2.02 | Missing QC and timestamp stall | H09, H15, M05 | QC lifecycle blocking; timestamp attack not demonstrated without anchor/weight assumptions |
| N2.03 | Equi-X nonce/effort | H14 | Accept encoding contradiction and missing work semantics; witness malleability alone not a defect |
| N2.04 | H+1 and dead flag | B05 | Accept, including exclusive vs dual authorization choice |
| N2.05 | PQ PTLC semantics | B07 | Accept; ordinary signature lock is not an adaptor contract |
| N2.06 | Go toolchain | M12 | Confirmed against official Go 1.27 notes/API; no repository build claim |
| N3.01 | Missing channel settlement | B09, B06, B07 | Accept incomplete state machine; no required contract number |
| N3.02 | XMSS fallback | M04, M01, B03 | Accept budget and exhaustion gaps; RX vs TX distinguished |
| N3.03 | Threshold/quantization | B04 | Confirm 683/684 conflict; separate honest-quorum and secrecy implications from full safety exploit |
| N3.04 | SMT domain separation | H07 | Accept proof obligation; not a proven forgery |
| N3.05 | MAP_REPLY amplification | H16, M01, M08 | Accept conditional resource countermodel; actual cache/repair topology matters |
| N3.06 | BTC checkpoint bytes | M11 | Confirm 99 B given u64 widths; encoding remains undefined; historical relay limit not universal |

**Historical June-review carry-forward:** Sentinel/RPC and wallet separation, proof-based client verification and eclipse resistance (H13); deterministic state encoding and state-tree resource growth (H07/B08); spork boundaries and versioning (§6); deterministic guest execution, availability, and usable exits (H12/H08); proof size and compute DoS (H02/M10). The older roadmap's bonded-attestation and interactive-fraud-proof criticisms apply only if those modes are actually activated. Its claim that Bitcoin is deferred is superseded. These are conditional deployment/compatibility issues, not extra findings added to the 37.

## 5. Source audit disposition and closure policy

The source uses a 41-item audit label while also referring to 31 Frontier findings, 12 adapter invariants and 10 PQ identifiers (53 labels before overlap). Do not infer 53 distinct vulnerabilities or assume that 41 is wrong without reconciling the categories. Require a unique ID crosswalk and explicit overlap rules. Original source ledgers must not be marked closed simply because a replacement design is described.

| Source PQ ID | Consolidated disposition | Main evidence |
|---|---|---|
| PQ-01 | Reopened — full resource profile unqualified | B02, B08, M01, M04, H16 |
| PQ-02 | Reopened — cryptographic/liveness proof missing | B01–B04 |
| PQ-03 | Design proposed; not qualified | H02, H05, M10 |
| PQ-04 | Partly resolved conceptually; throughput/state qualification open | B08, H03–H04, M10 |
| PQ-05 | Reopened — activation/recovery ambiguity | B05, H06 |
| PQ-06 | Identifier collision resolution documented; migration not qualified | §6, M09, M12 |
| PQ-07 | Reopened — conditional payments and adjudication | B06, B07, B09 |
| PQ-08 | Reopened — transitional and future bridge models | B06, H11, M11 |
| PQ-09 | Reopened — cap/target/effort contradictions | H01, H02, H14 |
| PQ-10 | Design proposed; availability/recovery qualification open | H08, M01, H16 |

Use a disposition vector, not a single optimistic boolean: **OPEN / SPEC-RESOLVED / IMPLEMENTED / PROVEN (where relevant) / PHYSICALLY QUALIFIED / CLOSED**. A finding may be narrowed or rejected with a reproducible counterexample to the review itself. Evidence requirements are conjunctive when applicable. Every closure entry should record the revised source hash, affected sections, implementation commit, proof or test artifact, reproducible command, results, limitations, independent reviewer and residual risks.

## 6. Stage-specific qualification programme

Retain the existing G1–G10 framework (Ch. 22) and use the following supplemental gates as proposed identifiers for this review, not as already adopted network requirements. Map these to existing gates rather than creating duplicated tests. Review gate IDs here do not supersede any prior project gate with the same label.

| Gate | Required evidence | Principal records | Stage |
|---|---|---|---|
| ZP-Q11 | Complete PQ coin agreement, unpredictability, authenticated delivery/reconstruction and weighted fault model | B01, B04 | 1B |
| ZP-Q12 | Renewable randomness under stated asynchrony, exhaustion, ceremony under live load and collateral freeze semantics | B02, B03 | 1B |
| ZP-Q13 | Canonical QC signing/collection/restart, certified projection and clock progress; adapter serial equivalence | H09, H10, H15, M03, M05 | 1B |
| ZP-Q14 | Full RX/TX/recovery/fallback/availability resource envelope incl. adversarial equivocation | M01, M04, H08, H16, M08 | 1B |
| ZP-Q15 | Live state, witness, history and QC storage plus independent bootstrap across roles | B08, H13, H07 | 1A–1D |
| ZP-Q16 | Canonical authorization, pending/active keys, migration eligibility and sunset | B05, H06, M09 | 1A, 1E |
| ZP-Q17 | Plasma cap/target/effort, proof admission and persistent-state accounting | H01, H02, H14, B08 | 1A–1C |
| ZP-Q18 | Pinned proof-system configuration, security analysis, deterministic verifier and measured Pi 5 limits | H05, M10, H04, M12 | 1A, 1C |
| ZP-Q19 | Domain ingress, replay determinism, data recovery and economically usable exits | H03, H08, H12 | 1C |
| ZP-Q20 | Bitcoin per-lane custody, proof lineage, withdrawals, checkpoints and external assumptions | B06, H11, M11 | 1D |
| ZP-Q21 | Complete channel state machine and conditional payment/dispute safety | B06, B07, B09, M06, M07 | 1D |
| ZP-Q22 | Exact build/toolchain, spork/version registry, deterministic cross-language migration and rollback/restart | M12, B05, H07, H09, M09 | each applicable stage |

**Activation policy:** Publish a compatibility matrix for legacy and upgraded Go/Rust nodes, wallet clients, ZVM and Zeno; freeze the initial state and activation height; test mixed versions, deterministic roots, in-flight transactions, partial upgrade, failure and recovery before live custody. Specify which rollback is safe before value is locked and which would violate finality/custody afterward. This is a qualification requirement, not a demonstrated spork failure. Do not market the asserted 10x node improvement as measured by this review; qualify it independently. Preserve stage-independent fixes and existing protocol seams. If 1C activates before 1B, qualify the earlier cadence and all resource/security dependencies rather than assume identical service guarantees.

**Non-prescriptive remediation principles:** Do not shrink finite randomness as a purported liveness fix; do not assume VDFs or commit-reveal can replace an asynchronous coin; do not infer a topology cap without measurement; do not import a monetary fee market as a prerequisite to separate Plasma resources; do not equate a TVL cap with bridge security; do not change smt-v1 silently; do not assume any alternative engine or proof backend wins. The target is compositional correctness, not replacement of the roadmap by the reviewers' preferred research.

## 7. Reproducible numerical checks

The following dependency-free Python 3 code reproduces the key countermodels. It checks arithmetic and input assumptions, not cryptographic security or implementation behavior. Copy the fenced block into `zp1_checks.py` and run `python3 zp1_checks.py`. Decimal Mbps and GB/TB are used unless explicitly labelled KiB/GiB. The 365-day year and nominal 1 Hz public cadence are assumptions for the storage/throughput screens.

```python
from fractions import Fraction as F
from math import floor
N, hz, W = 100, 10, 2048
fault = (W-1)//3
Q, T = W-fault, fault+1
assert (fault,Q,T,2*Q-W)==(682,1366,683,684)
assert (W-1)//3+2==684
weights=[F(333300,1000000),F(222233,1000000),F(222233,1000000),F(222234,1000000)]
assert sum(weights)==1
quotas=[w*W for w in weights]
shares=[floor(q) for q in quotas]
for i in sorted(range(len(weights)),key=lambda i:(-(quotas[i]-shares[i]),i))[:W-sum(shares)]: shares[i]+=1
assert shares==[683,455,455,455]
assert weights[0]<F(1,3) and W-shares[0]<Q
waves=32768; share_bytes=16; dealer=waves*W*share_bytes
assert dealer==2**30
print('AVSS raw bytes/dealer, committee:',dealer,N*dealer)
print('AVSS average dealer Mbps over 24h:',dealer*8/86400/1e6)
print('AVSS full-link upload seconds:',dealer*8/25e6)
print('AVSS raw receive bytes for 205 shares:',waves*205*N*16)
print('AVSS raw average reveal, 67 dealers:',W/N*67*16)
print('AVSS raw whale reveal, 67 dealers:',205*67*16)
print('Finite bank at 2 coins/s, hours:',waves/2/3600)
vertex=840
print('Own-vertex raw/framed TX Mbps:',99*vertex*hz*8/1e6,99*vertex*hz*8*1.15/1e6)
print('Six-full-forward relay countermodel Mbps:',990*vertex*6*8/1e6)
print('XMSS framed RX Mbps:',(vertex-667+2821)*N*hz*8*1.15/1e6)
print('XMSS QC raw bytes:',67*2820)
print('XMSS remaining leaves with shared QC key:',2**20-11*86400)
print('Full-map / targeted 50% recovery Mbps:',500*3400*8/1e6,500*34*8/1e6)
cap,target,proof=4200000,1050000,1711245
assert (cap//31757,cap//62625,cap//proof)==(132,67,2)
assert (target//31757,target//62625)==(33,16)
assert (256*1024-96)*17+52500>cap
print('Proof cap and target fractions:',proof/cap,2*proof/cap,proof/target)
print('100k rescues at 2/s, hours:',100000/2/3600)
print('Proof CPU/BW ceilings at 100k represented operations:',4/.002*100000,100e6/8/(90*1024)*100000)
sec=365*86400
for tps in [67,132,200,1200]: print('History TB/year at',tps,':',tps*300*sec/1e12)
print('QC TB/year:',67*666*sec/1e12)
print('QC 1 TB fill days:',1e12/(67*666*86400))
print('14 day witness window TB:',14*86400*1200*970/1e12)
print('1 million ML-DSA key records GB:',1e6*1313/1e9)
print('67 sigs ideal four-core work ms:',67*35/4/1000)
assert len('ZNN_CKPT_P1'.encode())+3*8+2*32==99
print('All arithmetic assertions passed.')
```

This is a deliberately conservative source-derived screen. It excludes indexes, framing where not explicitly stated, compression gains, competing traffic, proving overhead and actual implementation optimization. Alternative assumptions may change the figures; they must be stated and measured. In particular, the illustrative AVSS 67-dealer case uses equal weights, and neither a 90 KiB proof nor a 100k-operation batch is assumed to be qualified.

## 8. Limited external verification register

Primary sources consulted on 2026-12-04, supplementing—not replacing—the frozen source. These checks do not establish a pinned production integration or an audited implementation. Repository links below are mutable; a later maintainer response should supply exact relevant commit IDs and dependency graphs.

- **E1 — Go 1.27 release notes and API additions:** https://go.dev/doc/go1.27 and https://go.dev/api/go1.27.txt ; public `crypto/mldsa` added in Go 1.27. Supports M12.
- **E2 — Bitcoin Core 30.0 release notes:** https://bitcoincore.org/en/releases/30.0/ ; default data-carrier size increased to 100,000 bytes. Supports qualification of M11; relay policy is not a consensus commitment format.
- **E3 — BitVM implementation:** https://github.com/BitVM/BitVM ; repository describes a BN254 Groth16 verifier executed via the optimistic BitVM approach. Supports H11, scoped to referenced implementation.
- **E4 — Clementine dependency manifest:** https://github.com/chainwayxyz/clementine/blob/main/Cargo.toml ; declares Groth16 and BN254 dependencies. Supports H11; exact deployed/proposed bridge trust chain remains to be established.
- **E5 — Tor Equi-X and Blake2b effort specification:** https://spec.torproject.org/hspow-spec/v1-equix.html ; demonstrates an adjustable effort mechanism combining Equi-X and a separate effort check. Supports H14 as precedent only.

Other cited literature (Steelhead, Mahi-Mahi, HashRand, WHIR, FIPS/SP publications, BIPs, Zeno and Frontier code) is identified in the target bibliography. This consolidation does not independently validate every bibliographic entry, claim of conformity, source-code mapping or benchmark. Those remain source-pinning and qualification tasks. No unconditional claims about future Bitcoin soft-fork activation are accepted.

## 9. Maintainer response and release counter-audit

**Requested response from Deez:** A revision need not adopt any proposed alternative. For each record, return ACCEPT / PARTIAL / DISPUTE / SUPERSEDED, with a precise counterargument or revised normative rule, immutable source reference, affected stage, and closure evidence. Preserve the ID even when resolving or merging a record. If a claim is intentionally aspirational, relabel it and state the exact assumptions and measurable target. A valid refutation of a review finding should be accepted, not treated as a failed review.

Suggested row format:

| Finding | Maintainer disposition | Revised rule / refutation | Source commit / line | Proof or test / result | Residual assumptions | Reviewer closure |
|---|---|---|---|---|---|---|
| B01 | OPEN pending response | — | — | — | — | — |

### Final counter-audit disposition and release record

Neon’s final RC1 counter-audit, supplied by TminusZ on 2026-12-04, returned **APPROVE FOR v1.0 RELEASE**, subject to minor amendments within existing records. It reported that all 37 records were correctly deduplicated, the severity counts and §7 arithmetic checked out, and the Go toolchain and Bitcoin relay-policy claims were confirmed. This is a report of the supplied reviewer verdict, not an assertion that a separate human or formal audit was conducted.

| Amendment | Record | Release disposition |
|---|---|---|
| Define the new-key proof-of-possession transcript and replay context | B05; H06 cross-reference | Incorporated; gate expanded |
| Explicitly price or exempt the 16-byte Equi-X witness | H14 | Incorporated; gate expanded |
| Reconcile the 320 B / 256 B Merkle path and 32 B / 16 B share estimates | B01 | Incorporated; exact source references added |

The frozen source fingerprints and all 37 finding IDs remain unchanged (10 blocking, 18 high, 9 medium). The arithmetic harness was rerun successfully for v1.0. The reviewer-release approval concerns the consolidated review itself; the target specification remains **REVISE**. No implementation, formal proof, physical qualification or mainnet activation is approved by this release.

## 10. Final disposition

**REVISE.** The architectural direction remains compelling. The current text does not support the claimed integrated safety, sovereign resource envelope, deadline guarantees or upper throughput figures. The correct response is to isolate and qualify each subsystem, prove their interfaces and reconcile the normative rules before activation. This is not a rejection of Zenon, Deez's effort, or any particular research family. It is a request for a specification whose promises can be independently reproduced and falsified.

No source-level correction is equivalent to implementation, formal proof, physical qualification or mainnet authorization.
