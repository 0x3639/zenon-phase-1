import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const docsDir = path.join(rootDir, 'docs');
const staticDir = path.join(rootDir, 'static');
const rawDocsOutDir = path.join(staticDir, 'raw');

const SITE_URL = process.env.DOCUSAURUS_URL ?? 'https://0x3639.com';
const BASE_URL = (process.env.DOCUSAURUS_BASE_URL ?? '/zenon-phase-1/').replace(/\/?$/, '/');
const FULL_BASE = `${SITE_URL}${BASE_URL}`;
const PAGES_NO_SLASH = FULL_BASE.replace(/\/$/, '');

const ORDERED_DOCS = [
  {
    relPath: 'intro.md',
    slug: 'docs/intro',
    title: 'Zenon Phase 1: Master Executive Overview (ZNN-SPEC-PHASE1-v3)',
    summary:
      'Unified v3 executive architecture across Proof-First State & Zeno Execution (WHIR-SHA3-v1), Asynchronous PQ Meta-DAG Consensus (M=4,096 + Pipelined GF(2^256) AVSS), Post-Quantum Accounts (Go 1.27+ + H_inc Sunset + pubKey_A-bound PoKoS), Bitcoin L2 (d_btc), and Unbounded Edge d_channels (#15).',
  },
  {
    relPath: 'research/whitepaper-vs-mainnet.md',
    slug: 'docs/research/whitepaper-vs-mainnet',
    title: '2020 Whitepaper vs. Alphanet Phase 0 Forensics',
    summary:
      'Forensic audit of the 2020 Network of Momentum whitepaper against live Alphanet Phase 0 (go-zenon) and clean-room go-zenon-v1 / zenon-rs.',
  },
  {
    relPath: 'research/community-and-commons-synthesis.md',
    slug: 'docs/research/community-and-commons-synthesis',
    title: 'Community Roadmap, Frontier Vol. I–III, ZDC-MM-ER-01 & Zeno Synthesis',
    summary:
      'Synthesis of roadmap.zenon.foo, TminusZ Frontier corpus (RFC-00–05, Vol. I–III, ZDC-MM-ER-01), Zeno-L2, and NIST Post-Quantum Cryptography.',
  },
  {
    relPath: 'research/quantum-threat-and-industry-survey.md',
    slug: 'docs/research/quantum-threat-and-industry-survey',
    title: 'Quantum Threat Model (Grover/BHT/QROM Bounds) and Peer L1 Survey',
    summary:
      'Shor vs. per-relation Grover/BHT/MAXDEPTH/QROM audit across Ed25519, secp256k1, BLS12-381, BN254, GF(2^256) coins, pre-sunset exposed keys, and contingent Bitcoin BIP-360.',
  },
  {
    relPath: 'research/pq-signatures-and-pure-hash-starks.md',
    slug: 'docs/research/pq-signatures-and-pure-hash-starks',
    title: 'NIST Post-Quantum Signatures (Go 1.27+) & Pure-SHA3 WHIR-SHA3-v1 STARKs',
    summary:
      'Byte-exact evaluation of ML-DSA-44 (Go 1.27 crypto/mldsa), pinned draft-FIPS-206 FN-DSA-512, SLH-DSA-SHAKE-128s, dual-tree XMSS-SHAKE_22, and pure-SHA3 WHIR-SHA3-v1 STARKs (<= 128 KiB).',
  },
  {
    relPath: 'research/dag-bft-comparison.md',
    slug: 'docs/research/dag-bft-comparison',
    title: 'DAG-BFT Evaluation: Direct 1-Hop Mesh, Mahi-Mahi (C-AS Default) & Steelhead (ZP-Q11)',
    summary:
      'Direct 1-hop validator mesh math (3.83–7.65 Mbps vs 47.55 Mbps GossipSub), pipelined GF(2^256) RLC AVSS coin, 2 Hz XMSS emergency mode, and ZP-Q11 formal refinement gate.',
  },
  {
    relPath: 'research/throughput-and-scaling-math.md',
    slug: 'docs/research/throughput-and-scaling-math',
    title: 'First-Principles Capacity & The 5 Concentric Scaling Regimes (v2 Reconciled)',
    summary:
      'Reconciled capacity bounds from Sovereign Pi 5 L1 (67–264 PQ blocks/s + 2 STARKs/s, <= 450 GB NVMe) through DA_BATCHED Zeno rollups, 2D AVID, and Unbounded Edge d_channels.',
  },
  {
    relPath: 'post-quantum/quantum-algorithms-and-industry-comparison.md',
    slug: 'docs/post-quantum/quantum-algorithms-and-industry-comparison',
    title: 'How Zenon Picked Its Quantum Algorithms & How It Compares to Other Blockchains',
    summary:
      'Plain-English visual guide explaining Zenon Phase 1 NIST post-quantum algorithm selection (ML-DSA-44, FN-DSA-512, SLH-DSA-128s, XMSS, ML-KEM-768), iPhone proof verification, and side-by-side comparison with Algorand, QRL/Zond, Sui, Aptos, Solana, Ethereum, and Bitcoin.',
  },
  {
    relPath: 'post-quantum/addresses-and-key-derivation.md',
    slug: 'docs/post-quantum/addresses-and-key-derivation',
    title: '0x02 PQ Addresses, AuthRegistryContract (#14), H_inc+1 Activation & Wallet KDF',
    summary:
      '20-byte types.Address preservation, 0x02 derivation, two-slot AuthRegistry (#14) with 115B zenon-auth-pop:v1 PoP and strict InclusionMomentumHeight+1 activation, and Go 1.27+ KDF.',
  },
  {
    relPath: 'post-quantum/account-blocks-and-pk-caching.md',
    slug: 'docs/post-quantum/account-blocks-and-pk-caching',
    title: 'AccountBlock v2, Equi-X Predicate, pubKeyHash Caching & Rolling Pruning',
    summary:
      '306-byte hash preimage, two-stage Equi-X [E5] difficulty predicate, <= 128 KiB ProofWitness, 32B pubKeyHash RAM pinning, and <= 450 GB rolling Pi 5 retention.',
  },
  {
    relPath: 'post-quantum/dynamic-plasma-and-dos.md',
    slug: 'docs/post-quantum/dynamic-plasma-and-dos',
    title: 'Two-Lane Dynamic Plasma, Witness & Equi-X Pricing, and uint64 SporkMask',
    summary:
      'Stateless WitnessPlasma (including +16B EquiXSolution), Two-Lane Momentum v4 admission (8.4M BasePlasma + 256 KiB/s ProofWitness w/ PoKoS anti-starvation), and uint64 SporkMask.',
  },
  {
    relPath: 'post-quantum/ed25519-pokos-seed-rescue.md',
    slug: 'docs/post-quantum/ed25519-pokos-seed-rescue',
    title: 'Day-1 Ed25519-PoKoS Zero-Knowledge Seed Rescue & Classical/Hybrid Sunset',
    summary:
      'Pure-SHA3 WHIR-SHA3-v1 PoKoS seed rescue from Phase 1A Day 1, explicit Height==0 vs Height>=1 security boundary, and Phase 1E sunset of both 0x00 and 0x81.',
  },
  {
    relPath: 'post-quantum/go-zenon-v1-pq-implementation-spec.md',
    slug: 'docs/post-quantum/go-zenon-v1-pq-implementation-spec',
    title: 'go-zenon-v1 Post-Quantum Validator Implementation Spec (ZNN-IMP-PQ-V1 · Review Draft)',
    summary:
      'LLM-executable, file-anchored Go 1.27+ implementation spec (PR-PQ-01..PR-PQ-08) for upgrading 0x3639/go-zenon-v1@1c6e3d8 to NIST PQ accounts, AuthRegistry (#14), smt-v1 StateRoot, WitnessPlasma, PQ DPoS seals, /znn/tls-pq/1.0.0, and Phase 1E sunset.',
  },
  {
    relPath: 'consensus/system-model-and-pq-crypto.md',
    slug: 'docs/consensus/system-model-and-pq-crypto',
    title: 'System Model, Quantized M=4,096 Quorums, Pipelined AVSS Coin & PQ Consensus Crypto',
    summary:
      'Congruence-exact M=4,096 shares (2*2,731 - 4,096 == 1,366 == T_coin), 256-wave (32 MiB) coin-free RBC AVSS over GF(2^256) with 1,280B RLC opening, and dual-tree XMSS-SHAKE_22.',
  },
  {
    relPath: 'consensus/sentinel-workers-and-routing.md',
    slug: 'docs/consensus/sentinel-workers-and-routing',
    title: 'Direct Validator Mesh, Sentinel D1 Sidecar, 2D AVID Economics & 25 Mbps Shaper',
    summary:
      'Direct 1-hop validator mesh, NATIVE_FULL L1 batch possession vs coded Zeno/ManifestV1 custody, Sentinel bond/fee/slashing economics, and 25/100 Mbps shaper.',
  },
  {
    relPath: 'consensus/uncertified-meta-dag.md',
    slug: 'docs/consensus/uncertified-meta-dag',
    title: 'Mahi-Mahi (Profile C-AS Default) & Steelhead (Profile B Gated) PQ Meta-DAG',
    summary:
      'Refinement-gated Profile B (ZP-Q11) with Mahi-Mahi C-AS shipping default, 34B/entry equivocation-only MAP_REPLY, and 5.42 Mbps framed direct-mesh TX at 5 Hz.',
  },
  {
    relPath: 'consensus/virtual-momentum-projection.md',
    slug: 'docs/consensus/virtual-momentum-projection',
    title: '3-Horizon Adapter, Disjoint-Commuting F1==F0, MomentumPQQC Lifecycle & H_fork Scaling',
    summary:
      'Disjoint-stripe F1==F0 determinism contract, qc_wal single-vote MomentumPQQC formation on /znn/dag/qc/v2, post-partition timestamp coalescing, and H_fork height migration law.',
  },
  {
    relPath: 'proof-first-and-btc/proof-first-architecture.md',
    slug: 'docs/proof-first-and-btc/proof-first-architecture',
    title: 'Proof-First Architecture: smt-v1 StateRoot, Settlement (#13) & Pure-SHA3 WHIR STARKs',
    summary:
      'End-to-end Genesis->EpochTerminalQC->MomentumPQQC->smt-v1 light-client chain and WHIR-SHA3-v1 zero-alloc 256 KiB arena verifier (<= 128 KiB, <= 2.5 ms, zero Poseidon2).',
  },
  {
    relPath: 'proof-first-and-btc/zeno-domains-wasm-and-zvm.md',
    slug: 'docs/proof-first-and-btc/zeno-domains-wasm-and-zvm',
    title: 'Zeno Multi-Domain Execution (L1_NATIVE vs DA_BATCHED), Prover Hardware & Economics',
    summary:
      'L1_NATIVE forced inbox vs DA_BATCHED Sentinel rollup ingestion, concrete Tier 1–3 WHIR-SHA3-v1 prover benchmarks, and T_2 = 300s S3 bounty escape hatch.',
  },
  {
    relPath: 'proof-first-and-btc/trust-minimized-btc-bridge.md',
    slug: 'docs/proof-first-and-btc/trust-minimized-btc-bridge',
    title: 'Trust-Minimized Bitcoin L2 (d_btc): Plain-English Guide, SPV STARKs, BitVM2 & Contingent BIP-360',
    summary:
      'Visual guide + 4 SVGs, SHA-256d SPV STARKs, bounded-partition dispute law, pre-CRQC BitVM2 vs contingent BIP-360/OP_CAT classification, and exact 99-byte Bitcoin checkpoints.',
  },
  {
    relPath: 'proof-first-and-btc/unbounded-edge-channels.md',
    slug: 'docs/proof-first-and-btc/unbounded-edge-channels',
    title: 'Regime 4 Unbounded Edge Channels (d_channels #15): Adjudication State Machine, PQ SigLocks & HTLC Mesh',
    summary:
      'Complete 7-method ChannelContract (#15) state machine, 1,538B constant-size ZenonCommitStateProto, sequential vs pipelined (W=64) RTT math, PQ SigLocks, and SHA-256 HTLCs.',
  },
  {
    relPath: 'roadmap/master-five-stage-roadmap.md',
    slug: 'docs/roadmap/master-five-stage-roadmap',
    title: 'Unified Phase 1 Master Roadmap & Sovereign Hardware Envelope (v2)',
    summary:
      'Phase 1.0 go-zenon -> go-zenon-v1 baseline vs v1.1 matrix, Sporks #9..#14 rollout, and reconciled Raspberry Pi 5 network & <= 450 GB storage envelope.',
  },
  {
    relPath: 'roadmap/go-zenon-v1-master-blueprint.md',
    slug: 'docs/roadmap/go-zenon-v1-master-blueprint',
    title: '0x3639/go-zenon-v1 Master Implementation Blueprint (Go 1.27+, zenon-rs, syrius, zeno-stf)',
    summary:
      'L0–L9 package map, Go 1.27+ crypto/mldsa, pinned fn-dsa v0.3, WHIR-SHA3-v1 256 KiB arena verifier, Settlement (#13), AuthRegistry (#14), and ChannelContract (#15).',
  },
  {
    relPath: 'roadmap/formal-verification-and-fuzzing.md',
    slug: 'docs/roadmap/formal-verification-and-fuzzing',
    title: '6-State Closure Taxonomy, Bend + Lean Proofs & Gates G1–G10 + ZP-Q11–Q22',
    summary:
      '6-state lifecycle taxonomy (OPEN -> CLOSED), core gates G1–G10, and all 12 supplemental adversarial gates ZP-Q11–Q22 from ZDC-ZP1-HR-001.',
  },
  {
    relPath: 'roadmap/audit-disposition-ledgers.md',
    slug: 'docs/roadmap/audit-disposition-ledgers',
    title: 'Master Audit Index: 78 Tracked Findings Across Round 1 & Round 2',
    summary:
      'Executive audit index linking all 78 tracked findings across Round 1 (MM4-HR-001, ZDC-MM-ER-01, PQ-01–10) and Round 2 (ZDC-ZP1-HR-001).',
  },
  {
    relPath: 'roadmap/llm-hostile-review-and-references.md',
    slug: 'docs/roadmap/llm-hostile-review-and-references',
    title: 'LLM Hostile Review Protocol & Master Sourced Bibliography ([R1]–[R56], [E1]–[E5])',
    summary:
      'Round-3 multi-agent hostile audit prompt for ZNN-SPEC-PHASE1-v2 and complete academic & primary source bibliography.',
  },
  {
    relPath: 'reviews/iteration-changelog.md',
    slug: 'docs/reviews/iteration-changelog',
    title: 'Iterative Hostile Reviews & Specification Changelog (v0 → v3)',
    summary:
      'Iteration-by-iteration architectural diff tracking Momentum-Mahi v4 -> v5 -> Zenon Phase 1 v1 (4f8e3c7) -> v2 (cee69c0) -> v3.',
  },
  {
    relPath: 'reviews/round-1-mm4-hr-001.md',
    slug: 'docs/reviews/round-1-mm4-hr-001',
    title: 'Round 1 Hostile Review Record: MM4-HR-001 (31 IDs), ZDC-MM-ER-01 & Cross-Stack PQ-01–10',
    summary:
      'Complete Round 1 audit ledger (41 IDs) updated with 6-state closure vectors and v3 cross-references.',
  },
  {
    relPath: 'reviews/round-2-zp1-hr-001-maintainer-response.md',
    slug: 'docs/reviews/round-2-zp1-hr-001-maintainer-response',
    title: 'Round 2 Maintainer Response: ZDC-ZP1-HR-001 Complete 37/37 Disposition Ledger (v1 → v2)',
    summary:
      'Point-by-point 7-column maintainer disposition for all 37 findings in ZDC-ZP1-HR-001 plus reproducible Python v2 verification suite.',
  },
  {
    relPath: 'reviews/round-3-deez-pq-hr-001-maintainer-response.md',
    slug: 'docs/reviews/round-3-deez-pq-hr-001-maintainer-response',
    title: 'Round 3 Independent Verification & Response: ZDC-QS-DEEZ-HR-001 (26/26 Findings + Source Audit)',
    summary:
      'Independent source-code and cryptographic verification of all 26 findings in ZDC-QS-DEEZ-HR-001 (12 accepted + 3 self-caught fixes, 4 technical corrections, 10 stale-target mappings) plus v3 Python checks.',
  },
];

function cleanMarkdownForFullCorpus(raw) {
  let text = raw.replace(/^---\n[\s\S]*?\n---\n+/, '');
  text = text.replace(
    /^:::(info|tip|warning|danger|note)(?:[ \t]+([^\n]+))?\n([\s\S]*?)^:::\s*$/gm,
    (_m, kind, title, body) => {
      const label = title ? `${kind.toUpperCase()}: ${title}` : kind.toUpperCase();
      const quoted = body
        .trim()
        .split('\n')
        .map((l) => `> ${l}`)
        .join('\n');
      return `> **[${label}]**\n${quoted}\n`;
    },
  );
  text = text.replace(/\]\(\/(img|docs|reviews)\//g, `](${PAGES_NO_SLASH}/$1/`);
  return text.trim();
}

fs.mkdirSync(rawDocsOutDir, {recursive: true});

const llmsLines = [
  '# Zenon Phase 1 (ZNN-SPEC-PHASE1-v3): Proof-First Architecture, Asynchronous PQ Meta-DAG Consensus, Post-Quantum Cryptography & Bitcoin L2',
  '',
  '> Unified v3 master specification, iterative hostile-review ledger (`104` findings tracked across Rounds 1, 2 & 3), and AI coding agent blueprint (`0x3639/go-zenon-v1` on `Go 1.27+`, `zenon-rs`, `syrius`, `zeno-stf`) uniting `Mahi-Mahi` (`M=4,096` shares + pipelined `GF(2^256)` `RLC` `AVSS` Common Coin), `Zeno` Proof-First execution (`smt-v1` + pure-`SHA3` `WHIR-SHA3-v1` STARKs `<= 128 KiB`), NIST Post-Quantum Cryptography (`ML-DSA-44`, `FN-DSA-512`, `SLH-DSA-SHAKE-128s`, `0x02` `z1q{2,f,g,t}`, `AuthRegistry #14` `H_inc+1` + `179B` PoP, `pubKey_A`-bound `Ed25519-PoKoS`, `SunsetAnchorCheckpoint`), Trust-Minimized Bitcoin L2 (`d_btc`), and Unbounded Edge `d_channels` (`ChannelContract #15`).',
  '',
  '## Single-File Complete Corpus & Hostile Review Archives',
  '',
  `- [Complete v3 Specification & Audit Ledgers (llms-full.txt)](${FULL_BASE}llms-full.txt): Single concatenated plain-Markdown bundle containing all ${ORDERED_DOCS.length} normative v3 chapters & review ledgers.`,
  `- [Archived Verbatim Round-2 Hostile Review (ZDC-ZP1-HR-001 v1.0)](${FULL_BASE}reviews/ZDC-ZP1-HR-001_Consolidated_Hostile_Review_v1.0.md): Unmodified ChatGPT + Neon review against v1 commit 4f8e3c7.`,
  `- [Archived Verbatim Round-3 Hostile Review (ZDC-QS-DEEZ-HR-001 v0.1)](${FULL_BASE}reviews/ZDC-QS-DEEZ-HR-001_Post_Quantum_Hostile_Review_v0.1.md): Unmodified TminusZ DeeZ PQ review.`,
  '- Master Repository: https://github.com/0x3639/zenon-phase-1',
  '- Target Go 1.27+ Node: https://github.com/0x3639/go-zenon-v1',
  '',
  '## Chapters (Ordered for Sequential Reading, Auditing & Implementation)',
  '',
];

const fullSections = [
  '# ZENON PHASE 1 (ZNN-SPEC-PHASE1-v3) — COMPLETE MASTER SPECIFICATION, CHANGELOG & GO 1.27+ BLUEPRINT',
  '',
  'Repository: https://github.com/0x3639/zenon-phase-1',
  `Live Documentation Portal: ${FULL_BASE}`,
  'Target Node Codebase: https://github.com/0x3639/go-zenon-v1 (Go 1.27+)',
  'Supersedes: ZNN-SPEC-PHASE1-v2 (cee69c0) and ZNN-SPEC-PHASE1-v1 (4f8e3c7)',
  '',
  `This single-file Markdown corpus contains all ${ORDERED_DOCS.length} normative v3 chapters and iterative hostile-review`,
  'ledgers of Zenon Phase 1, tracking 104 findings across Round 1 (MM4-HR-001 + ER-01 + PQ-01..10),',
  'Round 2 (ZDC-ZP1-HR-001 37/37), and Round 3 (ZDC-QS-DEEZ-HR-001 26/26 + independent source verification).',
  '',
];

for (let i = 0; i < ORDERED_DOCS.length; i++) {
  const doc = ORDERED_DOCS[i];
  const srcPath = path.join(docsDir, doc.relPath);
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing expected doc file for llms.txt generation: ${srcPath}`);
  }
  const rawMd = fs.readFileSync(srcPath, 'utf8');
  const cleanMd = cleanMarkdownForFullCorpus(rawMd);

  const rawDest = path.join(rawDocsOutDir, doc.relPath);
  fs.mkdirSync(path.dirname(rawDest), {recursive: true});
  fs.writeFileSync(rawDest, rawMd, 'utf8');

  llmsLines.push(
    `- [${doc.title}](${FULL_BASE}raw/${doc.relPath}): ${doc.summary} (HTML: ${FULL_BASE}${doc.slug})`,
  );

  fullSections.push(
    '================================================================================',
    `CHAPTER ${String(i + 1).padStart(2, '0')} / ${ORDERED_DOCS.length}: ${doc.title}`,
    `FILE: docs/${doc.relPath} | URL: ${FULL_BASE}${doc.slug}`,
    '================================================================================',
    '',
    cleanMd,
    '',
  );
}

// Also copy verbatim archive docs to raw/reviews/ for direct download parity
for (const archiveRel of [
  'reviews/archive-zdc-zp1-hr-001-verbatim.md',
  'reviews/archive-zdc-qs-deez-hr-001-verbatim.md',
]) {
  const archiveSrc = path.join(docsDir, archiveRel);
  if (fs.existsSync(archiveSrc)) {
    const archiveDest = path.join(rawDocsOutDir, archiveRel);
    fs.mkdirSync(path.dirname(archiveDest), {recursive: true});
    fs.writeFileSync(archiveDest, fs.readFileSync(archiveSrc, 'utf8'), 'utf8');
  }
}

llmsLines.push(
  '',
  '## Ecosystem & Component Repositories',
  '',
  '- [0x3639/zenon-phase-1](https://github.com/0x3639/zenon-phase-1): Unified Master Specification & Iterative Audit Portal (v2).',
  '- [0x3639/go-zenon-v1](https://github.com/0x3639/go-zenon-v1): Clean-room Go full node & Pillar validator (`pebble/v2`, Bend 2.0.40 + Lean 4.34.0).',
  '- [0x3639/zenon-rs](https://github.com/0x3639/zenon-rs): Rust Network of Momentum node implementation.',
  '- [Zeno-L2](https://github.com/Zeno-L2): Off-chain verifiable domain execution & Settlement framework.',
  '- [TminusZ/zenon-developer-commons](https://github.com/TminusZ/zenon-developer-commons): Frontier consensus & hostile review research corpus.',
  '',
);

const llmsTxt = llmsLines.join('\n') + '\n';
const llmsFullTxt = fullSections.join('\n') + '\n';

fs.writeFileSync(path.join(staticDir, 'llms.txt'), llmsTxt, 'utf8');
fs.writeFileSync(path.join(staticDir, 'llms-full.txt'), llmsFullTxt, 'utf8');
console.log(
  `Generated static/llms.txt (${llmsTxt.length} B), static/llms-full.txt (${llmsFullTxt.length} B), and ${ORDERED_DOCS.length} raw Markdown files.`,
);
