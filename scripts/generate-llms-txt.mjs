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
    title: 'Zenon Phase 1: Master Executive Overview (ZNN-SPEC-PHASE1-v1)',
    summary:
      'Unified executive architecture across Proof-First State & Zeno Execution, Asynchronous PQ Meta-DAG Consensus (Momentum-Mahi), Post-Quantum Accounts & PoKoS, Bitcoin L2 (d_btc), and Unbounded Edge Channels.',
  },
  {
    relPath: 'research/whitepaper-vs-mainnet.md',
    slug: 'docs/research/whitepaper-vs-mainnet',
    title: '2020 Whitepaper vs. Alphanet Phase 0 Forensics',
    summary:
      'Forensic audit of the 2020 Network of Momentum whitepaper against live Alphanet (go-zenon, go-zenon-v1, zenon-rs) identifying every unrealized Phase 1 subsystem.',
  },
  {
    relPath: 'research/community-and-commons-synthesis.md',
    slug: 'docs/research/community-and-commons-synthesis',
    title: 'Community Roadmap, Frontier Vol. I–III, ZDC-MM-ER-01 & Zeno Synthesis',
    summary:
      'Synthesis of roadmap.zenon.foo, TminusZ Frontier corpus (RFC-00–05, Vol. I–III, ZDC-MM-ER-01), Zeno-L2 ATTESTATION/ZK_VALIDITY, and zenon-post-quantum.',
  },
  {
    relPath: 'research/quantum-threat-and-industry-survey.md',
    slug: 'docs/research/quantum-threat-and-industry-survey',
    title: 'Quantum Threat Model (go-zenon-v1, Consensus & ZK) and Peer L1 Survey',
    summary:
      'Shor vs. Grover audit across Ed25519, secp256k1, BLS12-381 async coins, BN254 Groth16/PLONK pairings, libp2p, and survey of Bitcoin BIP-360/361, Solana Quantumglow/PoKoS, Sui, and Aptos.',
  },
  {
    relPath: 'research/pq-signatures-and-pure-hash-starks.md',
    slug: 'docs/research/pq-signatures-and-pure-hash-starks',
    title: 'NIST Post-Quantum Signatures & Pure-Hash WHIR / Plonky3 STARKs',
    summary:
      'Byte-exact evaluation of ML-DSA-44 (FIPS 204), FN-DSA-512 (FIPS 206), SLH-DSA-SHAKE-128s (FIPS 205), XMSS-SHAKE validator keys, and zero-setup pure-hash WHIR/Plonky3 STARKs replacing BN254 pairings.',
  },
  {
    relPath: 'research/dag-bft-comparison.md',
    slug: 'docs/research/dag-bft-comparison',
    title: 'DAG-BFT Evaluation: Steelhead, Mahi-Mahi, Mysticeti, Starfish & Bluestreak',
    summary:
      'Evaluation of certified vs. uncertified DAG-BFT under mandatory asynchronous liveness and PQ signature budgets (FN-DSA-512 + 50B parent bitmaps + HashRand/AVSS coin).',
  },
  {
    relPath: 'research/throughput-and-scaling-math.md',
    slug: 'docs/research/throughput-and-scaling-math',
    title: 'First-Principles Capacity & The 5 Concentric Scaling Regimes',
    summary:
      'Hardware-grounded derivations from the 25 Mbps Sovereign Raspberry Pi 5 core through Zeno PQ-STARK rollups, Sentinel 2D AVID + DAS, and Unbounded P2P Edge Channels.',
  },
  {
    relPath: 'post-quantum/addresses-and-key-derivation.md',
    slug: 'docs/post-quantum/addresses-and-key-derivation',
    title: '0x02 PQ Addresses, AuthRegistryContract (#14), H+1 Activation & Wallet KDF',
    summary:
      '20-byte types.Address ABI preservation, 0x02 PQ address derivation, AuthRegistryContract (#14) with H+1 lock-free rotation, and domain-separated BIP-39 SLIP-0010 KDF.',
  },
  {
    relPath: 'post-quantum/account-blocks-and-pk-caching.md',
    slug: 'docs/post-quantum/account-blocks-and-pk-caching',
    title: 'AccountBlock v2, algID Witness Envelope, PK Caching & Witness Pruning',
    summary:
      '306-byte hash preimage preservation, canonical algID wire tags, AccountStore[0x09] public-key caching (35–57% witness reduction), HotStateCache Stage-2 parallel verify, and post-finality pruning.',
  },
  {
    relPath: 'post-quantum/dynamic-plasma-and-dos.md',
    slug: 'docs/post-quantum/dynamic-plasma-and-dos',
    title: 'Dynamic Plasma Witness Pricing, uint64 SporkMask & 1.0s Cadence Calibration',
    summary:
      'Stateless WitnessPlasma (17 plasma/excess byte + compute weights), widening SporkMask to uint64, and calibrating Dynamic Plasma for 1.0s Momentum v4 projection.',
  },
  {
    relPath: 'post-quantum/ed25519-pokos-seed-rescue.md',
    slug: 'docs/post-quantum/ed25519-pokos-seed-rescue',
    title: 'Day-1 Ed25519-PoKoS Zero-Knowledge Seed Rescue & Classical Sunset',
    summary:
      'Enabling pure-hash STARK Ed25519-PoKoS rescue from Phase 1A Day 1 so untouched 0x00 accounts rotate with zero Ed25519 public-key exposure, plus permanent post-sunset recovery.',
  },
  {
    relPath: 'consensus/system-model-and-pq-crypto.md',
    slug: 'docs/consensus/system-model-and-pq-crypto',
    title: 'System Model, Quantized M=2,048 Quorums, Joint-Epoch Freeze & PQ Consensus Crypto',
    summary:
      'Asynchronous network model, quantized M=2,048 virtual shares, Joint-Epoch Freeze (e-2), FN-DSA-512 / XMSS-SHAKE validator keys, PQ HashRand/AVSS Common Coin, and libp2p X25519MLKEM768.',
  },
  {
    relPath: 'consensus/sentinel-workers-and-routing.md',
    slug: 'docs/consensus/sentinel-workers-and-routing',
    title: 'Sentinel D1 Ingress Sidecar, SHA3-256 2D AVID (R6/R5) & 25 Mbps Shaper',
    summary:
      'Untrusted Q1 Sentinel sidecar with 10% D0 direct Pillar bypass, ML-DSA-44 batch summaries, 2D AVID Reed-Solomon erasure coding, FN-DSA-512 BatchCerts, and 5-state credit backpressure.',
  },
  {
    relPath: 'consensus/uncertified-meta-dag.md',
    slug: 'docs/consensus/uncertified-meta-dag',
    title: 'Source-Native Steelhead (Profile B) + Mahi-Mahi (Profile C-AS) PQ Meta-DAG',
    summary:
      'LEDGER vs CONTROL(scan_id) role separation, 50B IZ/parents/v2 parent bitmaps, 3Δ healthy fast commits, and 5Δ asynchronous fallback powered by the PQ HashRand/AVSS Common Coin.',
  },
  {
    relPath: 'consensus/virtual-momentum-projection.md',
    slug: 'docs/consensus/virtual-momentum-projection',
    title: 'ZDC-MM-ER-01 3-Horizon Adapter, Serial Oracle (F0 == F1) & 1.0s Momentum v4',
    summary:
      'Engine-neutral F0/F1/F2 adapter, SubDAG-only AuthorBitmap, Serial Oracle deterministic execution, atomic Pebble WriteBatch, ZVM integer-second safety, and FN-DSA-512 MomentumQC.',
  },
  {
    relPath: 'proof-first-and-btc/proof-first-architecture.md',
    slug: 'docs/proof-first-and-btc/proof-first-architecture',
    title: 'Proof-First Architecture: smt-v1 StateRoot, Settlement (#13) & Pure-Hash STARKs',
    summary:
      'How Zenon transitions to a Proof-First verification surface: smt-v1 SHA3-256 StateRoot, SettlementContract (#13), <= 256 KiB prunable WHIR/Plonky3 STARK ProofWitness (zero BN254 pairings), and 27x PQ signature batch compression.',
  },
  {
    relPath: 'proof-first-and-btc/zeno-domains-wasm-and-zvm.md',
    slug: 'docs/proof-first-and-btc/zeno-domains-wasm-and-zvm',
    title: 'Zeno Multi-Domain Execution (d_wasm, d_zvm, d_accounts), zeno-stf & Economics',
    summary:
      'Off-chain Rust zeno-stf workers and zkVM guests, WASM MVP and ZVM EVM domains, round-robin proposers (S2), permissionless prover fallback (S3), conservation guards, and fee burn.',
  },
  {
    relPath: 'proof-first-and-btc/trust-minimized-btc-bridge.md',
    slug: 'docs/proof-first-and-btc/trust-minimized-btc-bridge',
    title: 'Trust-Minimized Bitcoin L2 (d_btc): Plain-English Guide, SPV STARKs, BitVM2 & BIP-360 Covenants',
    summary:
      'Non-technical visual guide + 4 SVGs, feeless zBTC model, SHA-256d SPV proven in PQ-STARK, 3 withdrawal lanes (HTLC/Lightning, BitVM2, Direct), and post-CRQC BIP-360 P2MR + OP_CAT STARK covenants.',
  },
  {
    relPath: 'proof-first-and-btc/unbounded-edge-channels.md',
    slug: 'docs/proof-first-and-btc/unbounded-edge-channels',
    title: 'Regime 4 Unbounded Edge Channels: FN-DSA-512 Commit Channels, PQ PTLCs & Lightning Mesh',
    summary:
      'First-principles specification of peer-to-peer account commit channels, PtlcContract PQ types 3–4, SHA-256/SHA3-256 Lightning HTLC routing, and O(Active Pairs) unbounded edge throughput.',
  },
  {
    relPath: 'roadmap/master-five-stage-roadmap.md',
    slug: 'docs/roadmap/master-five-stage-roadmap',
    title: 'Unified 5-Stage Master Spork Roadmap & Sovereign Raspberry Pi 5 Hardware Envelope',
    summary:
      'Collision-free progression from Pre-Fork v1.1 through Phase 1A (StateRoot + PQ Accounts), 2B (PQ Momentum-Mahi), 1C (Proof-First Zeno), 1D (d_btc + Edge), and 1E (Classical Curve Sunset).',
  },
  {
    relPath: 'roadmap/go-zenon-v1-master-blueprint.md',
    slug: 'docs/roadmap/go-zenon-v1-master-blueprint',
    title: '0x3639/go-zenon-v1 Master Implementation Blueprint (Go 1.26, zenon-rs, syrius, zeno-stf)',
    summary:
      'Complete L0–L9 package map, Go 1.26 crypto/mldsa & crypto/mlkem code, FN-DSA-512 NTT verifier, WHIR/Plonky3 STARK verifier, ZDC-MM-ER-01 adapter seam, Settlement (#13), and AuthRegistry (#14).',
  },
  {
    relPath: 'roadmap/formal-verification-and-fuzzing.md',
    slug: 'docs/roadmap/formal-verification-and-fuzzing',
    title: 'Bend 2.0.40 + Lean 4.34.0 Proofs, Fuzzing & Qualification Gates (G1–G10)',
    summary:
      'Machine-checked safety, async liveness, PK-cache idempotence, witness-plasma monotonicity, and STARK soundness laws across go-zenon-v1 and zenon-rs.',
  },
  {
    relPath: 'roadmap/audit-disposition-ledgers.md',
    slug: 'docs/roadmap/audit-disposition-ledgers',
    title: 'Unified Audit Ledgers: All 31 Frontier IDs (MM4-HR-001) + HR-01–12 + All 10 PQ-01–10 Findings',
    summary:
      'Complete 41-item engineering disposition matrix reconciling TminusZ Frontier Hostile Review, ZDC-MM-ER-01, Zeno-L2 ZK_VALIDITY R1–R9, and zenon-post-quantum.',
  },
  {
    relPath: 'roadmap/llm-hostile-review-and-references.md',
    slug: 'docs/roadmap/llm-hostile-review-and-references',
    title: 'LLM Hostile Review Protocol & Master Sourced Bibliography ([R1]–[R55])',
    summary:
      'Adversarial multi-agent audit prompts for Zenon Phase 1 and complete academic/repository bibliography.',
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
  text = text.replace(/\]\(\/(img|docs)\//g, `](${PAGES_NO_SLASH}/$1/`);
  return text.trim();
}

fs.mkdirSync(rawDocsOutDir, {recursive: true});

const llmsLines = [
  '# Zenon Phase 1 (ZNN-SPEC-PHASE1-v1): Proof-First Architecture, Asynchronous PQ Meta-DAG Consensus, Post-Quantum Cryptography & Bitcoin L2',
  '',
  '> Unified master specification and AI coding agent blueprint (`0x3639/go-zenon-v1`, `zenon-rs`, `syrius`, `zeno-stf`) uniting `Momentum-Mahi v5` (`Steelhead` + `Mahi-Mahi` asynchronous Meta-DAG), `Zeno` Proof-First execution (`smt-v1` + pure-hash `WHIR`/`Plonky3` STARKs with zero elliptic-curve pairings), `zenon-post-quantum` (`ML-DSA-44`, `FN-DSA-512`, `SLH-DSA-SHAKE-128s`, `AuthRegistry`, Day-1 `Ed25519-PoKoS`), Trust-Minimized Bitcoin L2 (`d_btc`), and Unbounded P2P Edge Channels.',
  '',
  '## Single-File Complete Corpus (Recommended for LLMs & Hostile Audits)',
  '',
  `- [Complete Specification & Blueprint (llms-full.txt)](${FULL_BASE}llms-full.txt): Single concatenated plain-Markdown bundle containing all ${ORDERED_DOCS.length} chapters.`,
  '- Master Repository: https://github.com/0x3639/zenon-phase-1',
  '- Target Go 1.26 Node: https://github.com/0x3639/go-zenon-v1',
  '',
  '## Chapters (Ordered for Sequential Reading & Implementation)',
  '',
];

const fullSections = [
  '# ZENON PHASE 1 (ZNN-SPEC-PHASE1-v1) — COMPLETE MASTER SPECIFICATION & GO 1.26 BLUEPRINT',
  '',
  'Repository: https://github.com/0x3639/zenon-phase-1',
  `Live Documentation Portal: ${FULL_BASE}`,
  'Target Node Codebase: https://github.com/0x3639/go-zenon-v1',
  '',
  `This single-file Markdown corpus contains all ${ORDERED_DOCS.length} unified chapters of Zenon Phase 1,`,
  'reconciling Momentum-Mahi v5 (ZDC-FRONTIER-MM4-HR-001 + ZDC-MM-ER-01), Zeno Proof-First Domains',
  '(pure-hash WHIR/Plonky3 STARKs replacing BN254 pairings), NIST Post-Quantum Cryptography (FIPS 203/204/205/206 +',
  'Day-1 Ed25519-PoKoS + PQ HashRand/AVSS Common Coin), Bitcoin d_btc (SPV + BitVM2 + BIP-360 P2MR covenants),',
  'and Regime 4 Unbounded P2P Edge Channels.',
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

llmsLines.push(
  '',
  '## Ecosystem & Component Repositories',
  '',
  '- [0x3639/zenon-phase-1](https://github.com/0x3639/zenon-phase-1): Unified Master Specification & Blueprint (this portal).',
  '- [0x3639/go-zenon-v1](https://github.com/0x3639/go-zenon-v1): Clean-room Go 1.26 full node & Pillar validator (`pebble/v2`, Bend 2.0.40 + Lean 4.34.0).',
  '- [0x3639/zenon-rs](https://github.com/0x3639/zenon-rs): Rust Network of Momentum node implementation.',
  '- [Zeno-L2](https://github.com/Zeno-L2): Off-chain verifiable domain execution & Settlement framework.',
  '- [TminusZ/zenon-developer-commons](https://github.com/TminusZ/zenon-developer-commons): Frontier consensus & dissemination research corpus.',
  '- [0x3639/zenon-consensus-upgrade](https://github.com/0x3639/zenon-consensus-upgrade): Focused Momentum-Mahi v5 consensus deep-dive archive.',
  '- [0x3639/zenon-post-quantum](https://github.com/0x3639/zenon-post-quantum): Focused NIST PQC & PoKoS deep-dive archive.',
  '',
);

const llmsTxt = llmsLines.join('\n') + '\n';
const llmsFullTxt = fullSections.join('\n') + '\n';

fs.writeFileSync(path.join(staticDir, 'llms.txt'), llmsTxt, 'utf8');
fs.writeFileSync(path.join(staticDir, 'llms-full.txt'), llmsFullTxt, 'utf8');
console.log(
  `Generated static/llms.txt (${llmsTxt.length} B), static/llms-full.txt (${llmsFullTxt.length} B), and ${ORDERED_DOCS.length} raw Markdown files.`,
);
