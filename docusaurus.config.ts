import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const siteUrl = process.env.DOCUSAURUS_URL ?? 'https://0x3639.com';
const baseUrl = process.env.DOCUSAURUS_BASE_URL ?? '/zenon-phase-1/';

const config: Config = {
  title: 'Zenon Phase 1 · ZNN-SPEC-PHASE1-v4',
  tagline:
    'Unified Master Specification for Zenon Network of Momentum (v4): Proof-First Architecture (Zeno + 2^-128 QROM WHIR-SHA3-v1 STARKs), Asynchronous PQ Meta-DAG Consensus (Mahi-Mahi M=4,096 + Pure-SHA3 HashRand-PQ Coin), Post-Quantum Cryptography (Go 1.27+ BoundSigningDigest FIPS 204/205/206 + PoKoS), Bitcoin L2 (d_btc), and Unbounded Edge Channels (d_channels).',
  favicon: 'img/favicon.svg',

  url: siteUrl,
  baseUrl,

  organizationName: '0x3639',
  projectName: 'zenon-phase-1',

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'warn',

  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  stylesheets: [
    {
      href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap',
      type: 'text/css',
    },
  ],

  themes: ['@docusaurus/theme-mermaid'],

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          editUrl: 'https://github.com/0x3639/zenon-phase-1/tree/main/',
          showLastUpdateAuthor: false,
          showLastUpdateTime: false,
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    colorMode: {
      defaultMode: 'dark',
      disableSwitch: false,
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'zenon-phase-1 (v4)',
      logo: {
        alt: 'zenon-phase-1 mark',
        src: 'img/logo.svg',
        width: 28,
        height: 28,
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'docsSidebar',
          position: 'left',
          label: 'Overview',
        },
        {
          to: '/docs/post-quantum/plain-english-overview',
          label: 'Post-Quantum',
          position: 'left',
        },
        {
          to: '/docs/consensus/uncertified-meta-dag',
          label: 'PQ Meta-DAG',
          position: 'left',
        },
        {
          to: '/docs/proof-first-and-btc/proof-first-architecture',
          label: 'Proof-First & BTC',
          position: 'left',
        },
        {
          to: '/docs/roadmap/master-five-stage-roadmap',
          label: 'Phase 1 Roadmap',
          position: 'left',
        },
        {
          to: '/docs/reviews/iteration-changelog',
          label: 'Hostile Reviews (v0→v4)',
          position: 'left',
        },
        {
          href: 'pathname:///llms-full.txt',
          label: 'llms-full.txt',
          position: 'right',
        },
        {
          href: 'https://github.com/0x3639/zenon-phase-1',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Foundations & Post-Quantum',
          items: [
            {label: 'Executive Overview (v4)', to: '/docs/intro'},
            {label: 'Quantum Threat & Industry Survey', to: '/docs/research/quantum-threat-and-industry-survey'},
            {label: 'NIST PQ Signatures & Pure-SHA3 STARKs', to: '/docs/research/pq-signatures-and-pure-hash-starks'},
            {label: 'Post-Quantum in Plain English', to: '/docs/post-quantum/plain-english-overview'},
            {label: '0x02 Addresses & AuthRegistry (#14)', to: '/docs/post-quantum/addresses-and-key-derivation'},
            {label: 'Day-1 Ed25519-PoKoS Seed Rescue', to: '/docs/post-quantum/ed25519-pokos-seed-rescue'},
            {label: 'go-zenon-v1 PQ Impl Spec (v4)', to: '/docs/post-quantum/go-zenon-v1-pq-implementation-spec'},
          ],
        },
        {
          title: 'PQ Meta-DAG & Proof-First',
          items: [
            {label: 'Mahi-Mahi + Steelhead Meta-DAG', to: '/docs/consensus/uncertified-meta-dag'},
            {label: '3-Horizon Adapter & 1s Momentum v4', to: '/docs/consensus/virtual-momentum-projection'},
            {label: 'Proof-First Zeno + WHIR-SHA3-v1', to: '/docs/proof-first-and-btc/proof-first-architecture'},
            {label: 'Trust-Minimized Bitcoin L2 (d_btc)', to: '/docs/proof-first-and-btc/trust-minimized-btc-bridge'},
            {label: 'Unbounded Edge d_channels (#15)', to: '/docs/proof-first-and-btc/unbounded-edge-channels'},
          ],
        },
        {
          title: 'Iterative Hostile Reviews & LLM',
          items: [
            {label: 'Iteration Changelog (v0 → v4)', to: '/docs/reviews/iteration-changelog'},
            {label: 'Round 2 Response (ZDC-ZP1-HR-001 37/37)', to: '/docs/reviews/round-2-zp1-hr-001-maintainer-response'},
            {label: 'Round 3 Response (ZDC-QS-DEEZ-HR-001 26/26)', to: '/docs/reviews/round-3-deez-pq-hr-001-maintainer-response'},
            {label: 'Round 4 Audit (v4-RC3 + R4-01..09 14/14)', to: '/docs/reviews/round-4-rc3-and-crypto-audit'},
            {label: 'llms.txt (Agent Index)', href: 'pathname:///llms.txt'},
            {label: 'llms-full.txt (Complete v4 Spec)', href: 'pathname:///llms-full.txt'},
          ],
        },
        {
          title: 'Zenon Ecosystem',
          items: [
            {label: '0x3639/go-zenon-v1', href: 'https://github.com/0x3639/go-zenon-v1'},
            {label: '0x3639/zenon-rs', href: 'https://github.com/0x3639/zenon-rs'},
            {label: 'Zeno-L2', href: 'https://github.com/Zeno-L2'},
            {label: 'zenon-developer-commons', href: 'https://github.com/TminusZ/zenon-developer-commons'},
            {label: 'syrius.zenon.foo', href: 'https://syrius.zenon.foo/'},
          ],
        },
      ],
      copyright:
        'zenon-phase-1 · ZNN-SPEC-PHASE1-v4 · Unified Proof-First, Asynchronous PQ Meta-DAG & Bitcoin L2 Architecture for the Zenon Network of Momentum',
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.vsDark,
      additionalLanguages: ['go', 'rust', 'bash', 'json', 'yaml', 'protobuf', 'python'],
    },
    mermaid: {
      theme: {light: 'neutral', dark: 'dark'},
    },
    tableOfContents: {
      minHeadingLevel: 2,
      maxHeadingLevel: 4,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
