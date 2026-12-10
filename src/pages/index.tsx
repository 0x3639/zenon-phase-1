import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import ZoomableImage from '@site/src/components/ZoomableImage';
import styles from './index.module.css';

interface DocCard {
  index: string;
  title: string;
  desc: string;
  to: string;
  cta: string;
}

const CARDS: DocCard[] = [
  {
    index: '01 · START HERE',
    title: 'Phase 1 Roadmap (Starts with go-zenon-v1)',
    desc: 'How Zenon upgrades from Phase 0 Alphanet to Phase 1—starting with go-zenon-v1 (10× speed, Dynamic Plasma & libp2p) and rolling out smoothly via Sporks.',
    to: '/docs/roadmap/master-five-stage-roadmap',
    cta: 'See the step-by-step plan →',
  },
  {
    index: '02 · QUANTUM-SAFE WALLETS',
    title: 'Post-Quantum Accounts & Same-Seed Rescue',
    desc: 'Keep your existing 24-word Syrius phrase, rotate staked & Pillar keys in place (H_inc+1), and protect untouched wallets from quantum computers on Day 1.',
    to: '/docs/post-quantum/plain-english-overview',
    cta: 'Start with the plain-English guide →',
  },
  {
    index: '03 · 1-SECOND CONSENSUS',
    title: '1-Second Meta-DAG on a Raspberry Pi 5',
    desc: 'All Pillars build DAG waves together (1.0s final Momentums, 0 rollbacks, M=4,096 shares) with guaranteed progress even under internet attacks.',
    to: '/docs/consensus/uncertified-meta-dag',
    cta: 'Explore the new consensus →',
  },
  {
    index: '04 · PROOF-FIRST APPS',
    title: 'Zeno Smart Contracts & <= 3.5 ms Math Proofs',
    desc: 'Run rich WASM and EVM apps off-chain while Zenon L1 stays fast and lightweight by checking a <= 3.5 ms (Pi 5) / < 1 ms (iPhone) pure-SHA3 STARK proof.',
    to: '/docs/proof-first-and-btc/proof-first-architecture',
    cta: 'How Proof-First apps work →',
  },
  {
    index: '05 · BITCOIN & EDGE',
    title: 'Feeless Bitcoin (zBTC) & Unlimited Channels',
    desc: 'Plain-English visual guide: bring real BTC onto feeless Zenon rails with zero middlemen, plus unlimited peer-to-peer & Lightning channels.',
    to: '/docs/proof-first-and-btc/trust-minimized-btc-bridge',
    cta: 'Read the visual BTC guide →',
  },
  {
    index: '06 · HOSTILE REVIEWS & CHANGELOG',
    title: 'Iterative Hostile Reviews (v0 → v4 · 118 Tracked)',
    desc: 'Track all 4 adversarial review rounds (MM4-HR-001, ZDC-ZP1-HR-001, ZDC-QS-DEEZ-HR-001, and Round-4 v4-RC3 + Crypto/Source Audit) and see what changed.',
    to: '/docs/reviews/iteration-changelog',
    cta: 'Inspect reviews & changelog →',
  },
];

export default function Home(): ReactNode {
  const roadmapImgUrl = useBaseUrl('/img/phase1/01-home-roadmap-for-humans.svg');
  const pqCompareImgUrl = useBaseUrl('/img/phase1/03-pq-blockchain-comparison.svg');

  return (
    <Layout
      title="Zenon Phase 1 (v4) · From Alphanet (Phase 0) to a Quantum-Safe, Proof-First Network"
      description="Plain-English visual guide and complete v4 technical blueprint for upgrading Zenon from Phase 0 Alphanet to Phase 1: starting with go-zenon-v1 (10x speed, Dynamic Plasma, libp2p), Quantum-Safe Wallets, 1-Second Meta-DAG Consensus, Proof-First Zeno Apps, Feeless Bitcoin (zBTC), and Unbounded Edge Channels.">
      <main className={styles.page}>
        {/* Hero Card (Written for Humans) */}
        <section className={styles.heroCard}>
          <div className={styles.heroTop}>
            <span className="znn-chip znn-chip-ok">
              <span className="znn-dot" />
              ZENON PHASE 1 (V4) · THE ROAD FROM PHASE 0
            </span>
            <span className="znn-chip znn-chip-wait">
              STARTS WITH GO-ZENON-V1 (10× SPEED)
            </span>
            <span className="znn-chip znn-chip-pink">
              118 AUDIT FINDINGS VERIFIED &amp; TRACKED
            </span>
          </div>

          <div className={styles.heroMain}>
            <div>
              <h1 className={styles.heroTitle}>
                From Alphanet (Phase 0) to{' '}
                <span className={styles.heroAccent}>Zenon Phase 1.</span>
              </h1>
              <p className={styles.heroSub}>
                Zenon is currently in <strong>Phase 0</strong> (Alphanet).{' '}
                <strong>Phase 1</strong> begins immediately by upgrading nodes
                from <code>go-zenon</code> to <code>go-zenon-v1</code>—unlocking{' '}
                <strong>10× faster performance</strong>,{' '}
                <strong>Dynamic Plasma</strong>, and <strong>libp2p</strong>—then
                smoothly adds <strong>quantum-safe wallets</strong>,{' '}
                <strong>1-second attack-proof consensus</strong>,{' '}
                <strong>Proof-First smart contracts (Zeno)</strong>,{' '}
                <strong>feeless Bitcoin (zBTC)</strong>, and{' '}
                <strong>unlimited peer-to-peer edge channels</strong>.
              </p>
              <div className={styles.heroActions}>
                <Link className={styles.btnPrimary} to="/docs/intro">
                  Read Plain-English Overview
                </Link>
                <Link
                  className={styles.btnSecondary}
                  to="/docs/roadmap/master-five-stage-roadmap">
                  Step-by-Step Upgrade Plan
                </Link>
                <Link
                  className={styles.btnSecondary}
                  to="/docs/post-quantum/go-zenon-v1-pq-implementation-spec">
                  go-zenon-v1 PQ Impl Spec (v4)
                </Link>
                <Link
                  className={styles.btnSecondary}
                  to="/docs/reviews/iteration-changelog">
                  Hostile Reviews &amp; Changelog (v4)
                </Link>
                <Link
                  className={styles.btnSecondary}
                  href="pathname:///llms-full.txt">
                  AI / Engineer Spec (llms-full.txt) ↗
                </Link>
              </div>
            </div>

            <div className={styles.benchCard}>
              <div className={styles.benchHd}>
                <span>PHASE 0 TODAY → PHASE 1 UPGRADE PATH</span>
                <span>ZERO DOWNTIME</span>
              </div>
              <div className={styles.benchBody}>
                <div className={styles.barRow}>
                  <div className={styles.barMeta}>
                    <span className={styles.barName}>
                      Today — Phase 0 (2021 go-zenon · 10s blocks)
                    </span>
                    <span className={styles.barVal}>Quantum-Weak · Reorgs</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={`${styles.barFill} ${styles.fillErr}`}
                      style={{width: '100%'}}
                    />
                  </div>
                </div>
                <div className={styles.barRow}>
                  <div className={styles.barMeta}>
                    <span className={styles.barName}>
                      Step 1 — Upgrade to go-zenon-v1 (Start Now)
                    </span>
                    <span className={styles.barVal}>10× Faster · DynPlasma · libp2p</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={`${styles.barFill} ${styles.fillWarn}`}
                      style={{width: '74%'}}
                    />
                  </div>
                </div>
                <div className={styles.barRow}>
                  <div className={styles.barMeta}>
                    <span className={styles.barName}>
                      Step 2 — Quantum-Safe Wallets (Same 24 Words)
                    </span>
                    <span className={styles.barVal}>NIST PQ · In-Place Rotate</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={`${styles.barFill} ${styles.fillZnn}`}
                      style={{width: '52%'}}
                    />
                  </div>
                </div>
                <div className={styles.barRow}>
                  <div className={styles.barMeta}>
                    <span className={styles.barName}>
                      Steps 3 &amp; 4 — 1s Meta-DAG + Proof-First Zeno
                    </span>
                    <span className={styles.barVal}>1.0s Final · ~2 ms Proofs</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={`${styles.barFill} ${styles.fillQsr}`}
                      style={{width: '28%'}}
                    />
                  </div>
                </div>
                <div className={styles.barRow}>
                  <div className={styles.barMeta}>
                    <span className={styles.barName}>
                      Step 5 — Feeless Bitcoin (zBTC) &amp; P2P Edge
                    </span>
                    <span className={styles.barVal}>Instant · Unlimited TPS</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={`${styles.barFill} ${styles.fillPlasma}`}
                      style={{width: '12%'}}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quote Callout Box */}
        <figure className={styles.quoteCallout}>
          <div className={styles.quoteMark} aria-hidden="true">
            &ldquo;
          </div>
          <div className={styles.quoteBody}>
            <blockquote className={styles.quoteText}>
              &ldquo;Only the vision and the architecture design will matter.
              The implementation will be done by AI.&rdquo;
            </blockquote>
            <figcaption className={styles.quoteMeta}>
              <span className={styles.quoteAuthor}>&mdash; Mr. Kaine</span>
              <span className={styles.quoteTag}>ARCHITECTURAL THESIS</span>
            </figcaption>
          </div>
        </figure>

        {/* Visual Step-by-Step Deployment Roadmap Graphic for Humans */}
        <section className={styles.matrixCard}>
          <div className={styles.cardHd}>
            <span>
              How We Deploy Zenon Phase 1 — Visual Step-by-Step Guide
            </span>
            <span className={styles.cardTag}>PLAIN-ENGLISH ROADMAP</span>
          </div>
          <div style={{padding: '16px', background: 'var(--znn-bg)'}}>
            <ZoomableImage
              src={roadmapImgUrl}
              alt="Six-step visual roadmap from Phase 0 Alphanet today to Zenon Phase 1, starting with upgrading go-zenon to go-zenon-v1 for 10x speed, Dynamic Plasma, and libp2p"
            />
          </div>
        </section>

        {/* Visual Post-Quantum Blockchain Comparison Graphic */}
        <section className={styles.matrixCard}>
          <div className={styles.cardHd}>
            <span>
              How Zenon&apos;s NIST Quantum Upgrade Compares to Other Blockchains
            </span>
            <Link
              className={styles.cardTag}
              to="/docs/post-quantum/quantum-algorithms-and-industry-comparison"
              style={{textDecoration: 'none'}}>
              PLAIN-ENGLISH NIST GUIDE →
            </Link>
          </div>
          <div style={{padding: '16px', background: 'var(--znn-bg)'}}>
            <ZoomableImage
              src={pqCompareImgUrl}
              alt="Plain-English scorecard comparing Zenon Phase 1's NIST post-quantum upgrade against Algorand, QRL/Zond, Sui, Aptos, Solana, Ethereum, and Bitcoin"
            />
          </div>
        </section>

        {/* Telemetry Metric Strip */}
        <section
          className={styles.stripCard}
          aria-label="Target protocol metrics">
          <div className={styles.stat}>
            <span className={styles.statLabel}>Step 1 Node Upgrade</span>
            <span className={`${styles.statValue} ${styles.statZnn}`}>
              10× Faster (v1)
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Consensus Finality</span>
            <span className={`${styles.statValue} ${styles.statQsr}`}>
              1.0 s (0 Reorgs)
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Quantum Protection</span>
            <span className={styles.statValue}>NIST + Pure-SHA3</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Home Validator</span>
            <span className={`${styles.statValue} ${styles.statZnn}`}>
              Raspberry Pi 5
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Smart App Check</span>
            <span className={`${styles.statValue} ${styles.statQsr}`}>
              ~2 ms Proof
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>P2P Edge Channels</span>
            <span className={`${styles.statValue} ${styles.statPink}`}>
              Unlimited TPS
            </span>
          </div>
        </section>

        {/* 5 Physical Scaling Regimes Matrix Card (Positioned Above the 6 Navigation Cards) */}
        <section className={styles.matrixCard}>
          <div className={styles.cardHd}>
            <span>
              How Zenon Scales Without Losing Decentralization (5 Concentric
              Layers)
            </span>
            <span className={styles.cardTag}>SOVEREIGN CORE → UNLIMITED EDGE</span>
          </div>
          <div className={styles.tableScroll}>
            <table className={styles.matrixTable}>
              <thead>
                <tr>
                  <th>Scaling Layer</th>
                  <th>How It Works (In Plain English)</th>
                  <th>What Limits Capacity</th>
                  <th>Throughput Ceiling</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>0. Feeless Base Layer (L1)</td>
                  <td>
                    Direct account-to-account transfers verified by every{' '}
                    <strong>Raspberry Pi 5</strong> Pillar (feeless via{' '}
                    <code>QSR</code> Plasma)
                  </td>
                  <td className={styles.mono}>
                    67–264 feeless PQ L1 txs/s (Pi 5) · up to 250k/s server
                    engine ceiling
                  </td>
                  <td>
                    <span className="znn-chip znn-chip-ok">
                      67–264/s (Pi 5 L1)
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>1. Proof-First Zeno Rollups</td>
                  <td>
                    Smart contracts run off-chain; Zenon checks one{' '}
                    <code>90 KiB</code> math proof covering 1,000+ txs (
                    <code>26.3×</code> smaller!)
                  </td>
                  <td className={styles.mono}>
                    1 Gbps Sentinel data stream ÷ 12 bytes per compressed update
                  </td>
                  <td>
                    <span className="znn-chip znn-chip-wait">
                      ~10,400,000 TPS
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>2. Sharded Sentinel Network</td>
                  <td>
                    Sentinel nodes split rollup data across 100+ parallel lanes
                    so no single machine downloads everything
                  </td>
                  <td className={styles.mono}>
                    100 Sentinel cohorts × 50 MB/s (grows as more Sentinels
                    join)
                  </td>
                  <td>
                    <span className="znn-chip znn-chip-ok">
                      400,000,000+ TPS
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>3. Pure Proof Anchoring</td>
                  <td>
                    App chains keep their own data and anchor only a{' '}
                    <code>~2 ms</code> pure-SHA3 validity proof on Zenon
                  </td>
                  <td className={styles.mono}>
                    2 proofs/s L1 lane (200k/s) → 100 Mbps RX (13.6M/s) → 4-core
                    CPU ideal (200M/s)
                  </td>
                  <td>
                    <span className="znn-chip znn-chip-pink">
                      200k – 200M TPS
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>4. P2P Edge &amp; Lightning Channels</td>
                  <td>
                    Two accounts open a feeless channel once, then stream
                    instant payments directly peer-to-peer (
                    <code>0</code> Pillar bytes!)
                  </td>
                  <td className={styles.mono}>
                    20–6,400 updates/s per pair × unlimited active user &amp; AI
                    pairs
                  </td>
                  <td>
                    <span className="znn-chip znn-chip-ok">Unlimited Edge</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Documentation Navigation Cards */}
        <section className={styles.grid}>
          {CARDS.map((card) => (
            <Link key={card.to} className={styles.card} to={card.to}>
              <div className={styles.cardHd}>
                <span>{card.title}</span>
                <span className={styles.cardTag}>{card.index}</span>
              </div>
              <div className={styles.cardBd}>
                <p className={styles.cardDesc}>{card.desc}</p>
                <span className={styles.cardLink}>{card.cta}</span>
              </div>
            </Link>
          ))}
        </section>
      </main>
    </Layout>
  );
}
