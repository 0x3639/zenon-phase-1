import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  docsSidebar: [
    'intro',
    {
      type: 'category',
      label: '01 · Research, Threat & Scaling',
      collapsed: false,
      items: [
        'research/whitepaper-vs-mainnet',
        'research/community-and-commons-synthesis',
        'research/quantum-threat-and-industry-survey',
        'research/pq-signatures-and-pure-hash-starks',
        'research/dag-bft-comparison',
        'research/throughput-and-scaling-math',
      ],
    },
    {
      type: 'category',
      label: '02 · Post-Quantum Accounts & Plasma',
      collapsed: false,
      items: [
        'post-quantum/plain-english-overview',
        'post-quantum/rollout-guide',
        'post-quantum/quantum-algorithms-and-industry-comparison',
        'post-quantum/addresses-and-key-derivation',
        'post-quantum/account-blocks-and-pk-caching',
        'post-quantum/dynamic-plasma-and-dos',
        'post-quantum/ed25519-pokos-seed-rescue',
        'post-quantum/go-zenon-v1-pq-implementation-spec',
      ],
    },
    {
      type: 'category',
      label: '03 · Asynchronous PQ Meta-DAG',
      collapsed: false,
      items: [
        'consensus/system-model-and-pq-crypto',
        'consensus/sentinel-workers-and-routing',
        'consensus/uncertified-meta-dag',
        'consensus/virtual-momentum-projection',
      ],
    },
    {
      type: 'category',
      label: '04 · Proof-First Zeno, BTC & Edge',
      collapsed: false,
      items: [
        'proof-first-and-btc/proof-first-architecture',
        'proof-first-and-btc/zeno-domains-wasm-and-zvm',
        'proof-first-and-btc/trust-minimized-btc-bridge',
        'proof-first-and-btc/unbounded-edge-channels',
      ],
    },
    {
      type: 'category',
      label: '05 · Master Roadmap, Blueprint & Gates',
      collapsed: false,
      items: [
        'roadmap/master-five-stage-roadmap',
        'roadmap/go-zenon-v1-master-blueprint',
        'roadmap/formal-verification-and-fuzzing',
        'roadmap/audit-disposition-ledgers',
        'roadmap/llm-hostile-review-and-references',
      ],
    },
    {
      type: 'category',
      label: '06 · Iterative Hostile Reviews',
      collapsed: false,
      items: [
        'reviews/iteration-changelog',
        'reviews/round-1-mm4-hr-001',
        'reviews/round-2-zp1-hr-001-maintainer-response',
        'reviews/archive-zdc-zp1-hr-001-verbatim',
        'reviews/round-3-deez-pq-hr-001-maintainer-response',
        'reviews/archive-zdc-qs-deez-hr-001-verbatim',
        'reviews/round-4-rc3-and-crypto-audit',
      ],
    },
  ],
};

export default sidebars;
