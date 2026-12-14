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
    title: 'Zenon Phase 1: Master Executive Overview (ZNN-SPEC-PHASE1-v4)',
    summary:
      'Unified v4 executive architecture across Proof-First State & Zeno Execution (2^-128 QROM WHIR-SHA3-v1 + [0x00]/[0x01] smt-v1), Asynchronous PQ Meta-DAG Consensus (stride=5 Mahi-Mahi + M=4,096 + Pure-SHA3 HashRand-PQ M_coin=256), Post-Quantum Accounts (BoundSigningDigest + Go 1.27+ + H_inc Sunset + O(1)-exposure PoKoS), Bitcoin L2 (d_btc + MaxPreCRQCBitcoinHeight), and Unbounded Edge d_channels (#15).',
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
    title: 'Quantum Threat Model (Grover/BHT/MAXDEPTH/QROM Bounds) and Peer L1 Survey',
    summary:
      'Shor vs. per-relation Grover/BHT/Zalka-MAXDEPTH/CMS19-QROM audit across Ed25519, secp256k1, BLS12-381, BN254, GF(2^256) HashRand-PQ coins, O(1) exposed keys, and MaxPreCRQCBitcoinHeight.',
  },
  {
    relPath: 'research/pq-signatures-and-pure-hash-starks.md',
    slug: 'docs/research/pq-signatures-and-pure-hash-starks',
    title: 'NIST Post-Quantum Signatures (Go 1.27+) & Pure-SHA3 WHIR-SHA3-v1 STARKs',
    summary:
      'Byte-exact evaluation of BoundSigningDigest ML-DSA-44 (Go 1.27 crypto/mldsa), pure-Go fn-dsa v0.3 FN-DSA-512, SLH-DSA-SHAKE-128s, dual-tree XMSS-SHAKE_22, and 2^-128 QROM WHIR-SHA3-v1 STARKs (57–86 KiB, <= 8,000 Keccak perms).',
  },
  {
    relPath: 'research/dag-bft-comparison.md',
    slug: 'docs/research/dag-bft-comparison',
    title: 'DAG-BFT Evaluation: Direct 1-Hop Mesh, Mahi-Mahi (stride=5 Default) & Steelhead (ZP-Q11)',
    summary:
      'Direct 1-hop validator mesh math (5.32–6.37 Mbps w/ 1.0 Hz HashRand-PQ coin at 5 Hz), non-overlapping stride=5 waves, 2 Hz zero-lattice XMSS emergency mode, and ZP-Q11 formal refinement gate.',
  },
  {
    relPath: 'research/throughput-and-scaling-math.md',
    slug: 'docs/research/throughput-and-scaling-math',
    title: 'First-Principles Capacity & The 5 Concentric Scaling Regimes (v4 Reconciled)',
    summary:
      'Reconciled capacity bounds from Sovereign Pi 5 L1 (67–264 PQ blocks/s + 2 STARKs/s <= 3.5 ms, <= 450 GB NVMe) through DA_BATCHED Zeno rollups, 2D AVID, and Unbounded Edge d_channels.',
  },
  {
    relPath: 'post-quantum/plain-english-overview.md',
    slug: 'docs/post-quantum/plain-english-overview',
    title: 'Post-Quantum Zenon Explained in Plain English',
    summary:
      'Jargon-free introduction to Zenon Phase 1 post-quantum cryptography with 4 visual charts covering the quantum threat, signature size vs. key-caching Plasma trade-offs, 4-tool NIST design justification, stress-free wallet migration paths, and peer L1 comparison.',
  },
  {
    relPath: 'post-quantum/rollout-guide.md',
    slug: 'docs/post-quantum/rollout-guide',
    title: 'Post-Quantum Rollout Guide',
    summary:
      'Alphanet checklists for ZNN and QSR holders, node and Pillar operators, spork coordinators and integrators. Covers #9, #10, #14, wallet rotation and seed rescue, JSON-RPC checks and the SunsetAnchor checkpoint.',
  },
  {
    relPath: 'post-quantum/quantum-algorithms-and-industry-comparison.md',
    slug: 'docs/post-quantum/quantum-algorithms-and-industry-comparison',
    title: 'How Zenon Picked Its Quantum Algorithms & How It Compares to Other Blockchains',
    summary:
      'Plain-English visual guide explaining Zenon Phase 1 NIST post-quantum algorithm selection (ML-DSA-44, FN-DSA-512, SLH-DSA-128s, XMSS, ML-KEM-768), iPhone proof verification, and peer L1 comparison.',
  },
  {
    relPath: 'post-quantum/addresses-and-key-derivation.md',
    slug: 'docs/post-quantum/addresses-and-key-derivation',
    title: '0x02 PQ Addresses, AuthRegistryContract (#14), H_inc+1 Activation & Wallet KDF',
    summary:
      '20-byte types.Address preservation, 0x02 z1q{2,f,g,t} derivation, Zalka MAXDEPTH math, AuthRegistry (#14) with 179B BoundSigningDigest PoP, PrecommitKey, and 32B FN-DSA-512 seed KDF.',
  },
  {
    relPath: 'post-quantum/account-blocks-and-pk-caching.md',
    slug: 'docs/post-quantum/account-blocks-and-pk-caching',
    title: 'AccountBlock v2, BoundSigningDigest, Equi-X, [0x11] Sidecar & Rolling Pruning',
    summary:
      '306-byte hash preimage, BoundSigningDigest (0x81 anti-stripping & Path-C rule), LP-framed WitnessCommitment, [0x11] ProofWitness sidecar, 32B pubKeyHash RAM pinning, and <= 450 GB Pi 5 retention.',
  },
  {
    relPath: 'post-quantum/dynamic-plasma-and-dos.md',
    slug: 'docs/post-quantum/dynamic-plasma-and-dos',
    title: 'Two-Lane Dynamic Plasma, Witness & Equi-X Pricing, and uint64 SporkMask',
    summary:
      'Stateless WitnessPlasma (including +16B EquiXSolution), Two-Lane Momentum v4 admission (8.4M BasePlasma + 256 KiB/s ProofWitness w/ PoKoS anti-starvation), and 0x1f->uint64 SporkMask.',
  },
  {
    relPath: 'post-quantum/ed25519-pokos-seed-rescue.md',
    slug: 'docs/post-quantum/ed25519-pokos-seed-rescue',
    title: 'Day-1 Ed25519-PoKoS Zero-Knowledge Seed Rescue, O(1) Exposure Resolver & Classical Sunset',
    summary:
      'Pure-SHA3 WHIR-SHA3-v1 PoKoS seed rescue, O(1) ResolveLegacyEd25519Exposure (ByHeight(1..2) + post-content AuthRegistry[0x03]), and complete Phase 1E sunset.',
  },
  {
    relPath: 'post-quantum/go-zenon-v1-pq-implementation-spec.md',
    slug: 'docs/post-quantum/go-zenon-v1-pq-implementation-spec',
    title: 'go-zenon-v1 Post-Quantum Validator Implementation Spec (ZNN-IMP-PQ-V1 · v4)',
    summary:
      'LLM-executable, file-anchored Go 1.27+ implementation spec (PR-PQ-01..PR-PQ-08) covering all 10 verified go-zenon-v1 supervisor landmines, BoundSigningDigest, O(1) exposure, smt-v1, and sunset.',
  },
  {
    relPath: 'consensus/system-model-and-pq-crypto.md',
    slug: 'docs/consensus/system-model-and-pq-crypto',
    title: 'System Model, Quantized M=4,096 Quorums, Pure-SHA3 HashRand-PQ Coin & PQ Consensus Crypto',
    summary:
      'Congruence-exact M=4,096 voting shares + Pure-SHA3-256 HashRand-PQ coin (M_coin=256, T_coin=86, 2.03 MiB matrix, 2^-512 QROM degree check, AVID-FP 0.69–1.34 Mbps, 0 lattices) + dual-tree XMSS.',
  },
  {
    relPath: 'consensus/sentinel-workers-and-routing.md',
    slug: 'docs/consensus/sentinel-workers-and-routing',
    title: 'Direct Validator Mesh, Sentinel D1 Sidecar, 2D AVID Economics & 25 Mbps Shaper',
    summary:
      'Direct 1-hop validator mesh (6.88–9.27 Mbps total TX), NATIVE_FULL L1 batch possession vs coded Zeno/ManifestV1 custody, Sentinel slashing economics, and 25/100 Mbps shaper.',
  },
  {
    relPath: 'consensus/uncertified-meta-dag.md',
    slug: 'docs/consensus/uncertified-meta-dag',
    title: 'Mahi-Mahi (Profile C-AS Default, Stride=5) & Steelhead (Profile B Gated) PQ Meta-DAG',
    summary:
      'Non-overlapping stride=5 Mahi-Mahi shipping default (1.0 Hz coin = 5.32–6.37 Mbps TX), ZP-Q11-gated Profile B, and 34B/entry equivocation-only MAP_REPLY.',
  },
  {
    relPath: 'consensus/virtual-momentum-projection.md',
    slug: 'docs/consensus/virtual-momentum-projection',
    title: '3-Horizon Adapter, Disjoint-Commuting F1==F0, MomentumPQQC Lifecycle & H_fork Scaling',
    summary:
      'Disjoint-stripe F1==F0 determinism with postPromoStore (#8), InclusionContext (#9), v2 contract blocks (#10), qc_wal MomentumPQQC formation, and H_fork height migration.',
  },
  {
    relPath: 'proof-first-and-btc/proof-first-architecture.md',
    slug: 'docs/proof-first-and-btc/proof-first-architecture',
    title: 'Proof-First Architecture: smt-v1 StateRoot, Settlement (#13) & Pure-SHA3 WHIR STARKs',
    summary:
      'Domain-separated [0x00]/[0x01] smt-v1, MaxPreCRQCBitcoinHeight SunsetAnchorCheckpoint, and 2^-128 QROM WHIR-SHA3-v1 zero-alloc 256 KiB arena verifier (<= 8,000 Keccak perms <= 3.5 ms Cortex-A76).',
  },
  {
    relPath: 'proof-first-and-btc/zeno-domains-wasm-and-zvm.md',
    slug: 'docs/proof-first-and-btc/zeno-domains-wasm-and-zvm',
    title: 'Zeno Multi-Domain Execution (L1_NATIVE vs DA_BATCHED), Prover Hardware & Economics',
    summary:
      'L1_NATIVE forced inbox vs DA_BATCHED Sentinel rollup ingestion, Tier 1–3 WHIR-SHA3-v1 prover benchmarks (incl. 32b grinding), and T_2 = 300s S3 bounty escape hatch.',
  },
  {
    relPath: 'proof-first-and-btc/trust-minimized-btc-bridge.md',
    slug: 'docs/proof-first-and-btc/trust-minimized-btc-bridge',
    title: 'Trust-Minimized Bitcoin L2 (d_btc): Plain-English Guide, SPV STARKs, BitVM2 & Contingent BIP-360',
    summary:
      'Visual guide + 4 SVGs, SHA-256d SPV STARKs, bounded-partition dispute law, pre-CRQC BitVM2 vs contingent BIP-360/OP_CAT, and 99-byte checkpoints + MaxPreCRQCBitcoinHeight.',
  },
  {
    relPath: 'proof-first-and-btc/unbounded-edge-channels.md',
    slug: 'docs/proof-first-and-btc/unbounded-edge-channels',
    title: 'Regime 4 Unbounded Edge Channels (d_channels #15): Adjudication State Machine, PQ SigLocks & HTLC Mesh',
    summary:
      'Verified BIP-173 z1qxemdeddedxchannelxxxxxxxxxxxxxxr7xsx2 ChannelContract (#15) with immediate in-CLOSING ClaimHTLC, hostage-free FinalizeBasePayouts, and 1,538B ZenonCommitStateProto.',
  },
  {
    relPath: 'roadmap/master-five-stage-roadmap.md',
    slug: 'docs/roadmap/master-five-stage-roadmap',
    title: 'Unified Phase 1 Master Roadmap: Stake-Signaled Sporks, 0x1f→uint64 Mask & Pi 5 Envelope',
    summary:
      'Phase 1.0 go-zenon -> go-zenon-v1 baseline vs v1.1 matrix, >= 85% stake-signaled Sporks #9..#14 rollout, and reconciled Raspberry Pi 5 network & <= 450 GB storage envelope.',
  },
  {
    relPath: 'roadmap/go-zenon-v1-master-blueprint.md',
    slug: 'docs/roadmap/go-zenon-v1-master-blueprint',
    title: '0x3639/go-zenon-v1 Master Implementation Blueprint (Verified Go 1.27+ API, zenon-rs, syrius, zeno-stf)',
    summary:
      'L0–L9 package map, Go 1.27+ BoundSigningDigest KAT (b7444ca3...), pure-Go fn-dsa v0.3, HashRand-PQ, WHIR-SHA3-v1, Settlement (#13), AuthRegistry (#14), and ChannelContract (#15).',
  },
  {
    relPath: 'roadmap/formal-verification-and-fuzzing.md',
    slug: 'docs/roadmap/formal-verification-and-fuzzing',
    title: '6-State Closure Taxonomy, Bend + Lean Proofs & Gates G1–G10 + ZP-Q11–Q30',
    summary:
      '6-state lifecycle taxonomy (OPEN -> CLOSED), core gates G1–G10, and all 20 supplemental adversarial gates ZP-Q11–Q30 across Rounds 2, 3 & 4.',
  },
  {
    relPath: 'roadmap/audit-disposition-ledgers.md',
    slug: 'docs/roadmap/audit-disposition-ledgers',
    title: 'Master Audit Index: 118 Tracked Findings Across Rounds 1, 2, 3 & 4 (v0 → v4)',
    summary:
      'Executive audit index linking all 118 tracked findings across Rounds 1, 2, 3, and 4 (118/118 SPEC-RESOLVED in ZNN-SPEC-PHASE1-v4).',
  },
  {
    relPath: 'roadmap/llm-hostile-review-and-references.md',
    slug: 'docs/roadmap/llm-hostile-review-and-references',
    title: 'LLM Hostile Review Protocol & Master Sourced Bibliography ([R1]–[R59], [E1]–[E7])',
    summary:
      'Round-5 multi-agent hostile audit prompt for ZNN-SPEC-PHASE1-v4 and complete academic & primary source bibliography.',
  },
  {
    relPath: 'reviews/iteration-changelog.md',
    slug: 'docs/reviews/iteration-changelog',
    title: 'Iterative Hostile Reviews & Specification Changelog (v0 → v4)',
    summary:
      'Iteration-by-iteration architectural diff tracking Momentum-Mahi v4 -> v5 -> Zenon Phase 1 v1 -> v2 -> v3 -> v4 (118 findings).',
  },
  {
    relPath: 'reviews/round-1-mm4-hr-001.md',
    slug: 'docs/reviews/round-1-mm4-hr-001',
    title: 'Round 1 Hostile Review Record: MM4-HR-001 (31 IDs), ZDC-MM-ER-01 & Cross-Stack PQ-01–10',
    summary:
      'Complete Round 1 audit ledger (41 IDs) updated with 6-state closure vectors.',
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
      'Independent source-code and cryptographic verification of all 26 findings in ZDC-QS-DEEZ-HR-001 plus v3 Python checks.',
  },
  {
    relPath: 'reviews/round-4-rc3-and-crypto-audit.md',
    slug: 'docs/reviews/round-4-rc3-and-crypto-audit',
    title: 'Round 4 Independent Cryptographic & Source Audit: v4-Candidate-RC3 Evaluation + R4-01–R4-09 (14/14 Findings)',
    summary:
      'Critical cryptographic and go-zenon-v1 source-code audit evaluating v4-Candidate-RC3 (C01–C05) and resolving nine newly discovered protocol defects (R4-01–R4-09) with reproducible zp1_v4_checks.py.',
  },
];

function cleanMarkdownForFullCorpus(raw, slug) {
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
  // Sibling Markdown links work on GitHub, but the combined file lives at the site root.
  text = text.replace(/\]\((\.\/[\w-]+)\.md\)/g, (_, name) => `](${new URL(name, FULL_BASE + slug)})`);
  return text.trim();
}

fs.mkdirSync(rawDocsOutDir, {recursive: true});

const llmsLines = [
  '# Zenon Phase 1 (ZNN-SPEC-PHASE1-v4): Proof-First Architecture, Asynchronous PQ Meta-DAG Consensus, Post-Quantum Cryptography & Bitcoin L2',
  '',
  '> Unified v4 master specification, iterative hostile-review ledger (`118` findings tracked across Rounds 1–4), and AI coding agent blueprint (`0x3639/go-zenon-v1` on `Go 1.27+`, `zenon-rs`, `syrius`, `zeno-stf`) uniting `Mahi-Mahi` (`stride=5` waves, `M=4,096` voting shares + Pure-`SHA3-256` `HashRand-PQ` `M_coin=256` Common Coin), `Zeno` Proof-First execution (`[0x00]/[0x01]` `smt-v1` + `2^-128` QROM `WHIR-SHA3-v1` STARKs `57–86 KiB`, `<= 8,000` Keccak perms), NIST Post-Quantum Cryptography (`BoundSigningDigest`, `ML-DSA-44`, `FN-DSA-512`, `SLH-DSA-SHAKE-128s`, `0x02` `z1q{2,f,g,t}`, `AuthRegistry #14` `H_inc+1` + `179B` PoP, `O(1)`-resolved `Ed25519-PoKoS`, `SunsetAnchorCheckpoint <= MaxPreCRQCBitcoinHeight`), Trust-Minimized Bitcoin L2 (`d_btc`), and Unbounded Edge `d_channels` (`ChannelContract #15`).',
  '',
  '## Single-File Complete Corpus & Hostile Review Archives',
  '',
  `- [Complete v4 Specification & Audit Ledgers (llms-full.txt)](${FULL_BASE}llms-full.txt): Single concatenated plain-Markdown bundle containing all ${ORDERED_DOCS.length} normative v4 chapters & review ledgers.`,
  `- [Archived Verbatim Round-2 Hostile Review (ZDC-ZP1-HR-001 v1.0)](${FULL_BASE}reviews/ZDC-ZP1-HR-001_Consolidated_Hostile_Review_v1.0.md): Unmodified ChatGPT + Neon review against v1 commit 4f8e3c7.`,
  `- [Archived Verbatim Round-3 Hostile Review (ZDC-QS-DEEZ-HR-001 v0.1)](${FULL_BASE}reviews/ZDC-QS-DEEZ-HR-001_Post_Quantum_Hostile_Review_v0.1.md): Unmodified TminusZ DeeZ PQ review.`,
  '- Master Repository: https://github.com/0x3639/zenon-phase-1',
  '- Target Go 1.27+ Node: https://github.com/0x3639/go-zenon-v1',
  '',
  '## Chapters (Ordered for Sequential Reading, Auditing & Implementation)',
  '',
];

const fullSections = [
  '# ZENON PHASE 1 (ZNN-SPEC-PHASE1-v4) — COMPLETE MASTER SPECIFICATION, CHANGELOG & GO 1.27+ BLUEPRINT',
  '',
  'Repository: https://github.com/0x3639/zenon-phase-1',
  `Live Documentation Portal: ${FULL_BASE}`,
  'Target Node Codebase: https://github.com/0x3639/go-zenon-v1 (Go 1.27+)',
  'Supersedes: ZNN-SPEC-PHASE1-v3, ZNN-SPEC-PHASE1-v4-Candidate-RC3, ZNN-SPEC-PHASE1-v2 (cee69c0), and ZNN-SPEC-PHASE1-v1 (4f8e3c7)',
  '',
  `This single-file Markdown corpus contains all ${ORDERED_DOCS.length} normative v4 chapters and iterative hostile-review`,
  'ledgers of Zenon Phase 1, tracking 118 findings across Round 1 (MM4-HR-001 + ER-01 + PQ-01..10),',
  'Round 2 (ZDC-ZP1-HR-001 37/37), Round 3 (ZDC-QS-DEEZ-HR-001 26/26), and Round 4 (v4-RC3 + R4-01..09 14/14).',
  '',
];

for (let i = 0; i < ORDERED_DOCS.length; i++) {
  const doc = ORDERED_DOCS[i];
  const srcPath = path.join(docsDir, doc.relPath);
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing expected doc file for llms.txt generation: ${srcPath}`);
  }
  const rawMd = fs.readFileSync(srcPath, 'utf8');
  const cleanMd = cleanMarkdownForFullCorpus(rawMd, doc.slug);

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
  '- [0x3639/zenon-phase-1](https://github.com/0x3639/zenon-phase-1): Unified Master Specification & Iterative Audit Portal (v4).',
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
