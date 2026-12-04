import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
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
    index: '01 · THREAT & RESEARCH',
    title: 'Quantum Audit, DAG-BFT & Pure-Hash STARKs',
    desc: 'Shor vs. Grover audit across go-zenon-v1, Zeno BN254, and BLS12-381 coins; why Phase 2 pairs NIST FIPS 203–206 with WHIR/Plonky3 STARKs and Steelhead/Mahi-Mahi.',
    to: '/docs/research/quantum-threat-and-industry-survey',
    cta: 'Read threat & crypto audit →',
  },
  {
    index: '02 · POST-QUANTUM L1',
    title: 'AccountBlock v2, 0x02 Addr, AuthRegistry & PoKoS',
    desc: 'Go 1.26 crypto/mldsa, FN-DSA-512, SLH-DSA-128s, AccountStore[0x09] PK caching, H+1 lock-free rotation (#14), WitnessPlasma, and Day-1 Ed25519-PoKoS rescue.',
    to: '/docs/post-quantum/addresses-and-key-derivation',
    cta: 'Inspect PQ account spec →',
  },
  {
    index: '03 · PQ META-DAG',
    title: 'Momentum-Mahi PQ Consensus (1.0s Finality)',
    desc: 'Steelhead (3Δ) + Mahi-Mahi (5Δ mandatory async liveness), FN-DSA-512 vertices, 50B parent bitmaps, PQ HashRand/AVSS coin, and Sovereign Pi 5 (<= 25 Mbps) envelope.',
    to: '/docs/consensus/uncertified-meta-dag',
    cta: 'Explore PQ Meta-DAG spec →',
  },
  {
    index: '04 · PROOF-FIRST ZENO',
    title: 'smt-v1 StateRoot, Settlement (#13) & Domains',
    desc: 'Stateless 1.2 KB L1 proofs, pure-hash WHIR/Plonky3 STARK verification (~2 ms, zero pairings), d_wasm + d_zvm execution, and 27x PQ signature batch compression.',
    to: '/docs/proof-first-and-btc/proof-first-architecture',
    cta: 'View Proof-First architecture →',
  },
  {
    index: '05 · BITCOIN & EDGE',
    title: 'Trust-Minimized d_btc & Unbounded Edge Channels',
    desc: 'Plain-English visual guide + 4 SVGs: feeless zBTC via SPV PQ-STARKs, BitVM2 → BIP-360 P2MR covenants, and O(Active Pairs) P2P Commit & Lightning channels.',
    to: '/docs/proof-first-and-btc/trust-minimized-btc-bridge',
    cta: 'Explore Bitcoin & Edge →',
  },
  {
    index: '06 · MASTER ROADMAP',
    title: '5-Stage Spork Plan, Go 1.26 Blueprint & 41-Item Audit',
    desc: 'Collision-free Pre-Fork v1.1 → Phase 2A–2E rollout, L0–L9 go-zenon-v1 code blueprint, Bend + Lean laws, and all 41 Frontier + PQ audit dispositions.',
    to: '/docs/roadmap/master-five-stage-roadmap',
    cta: 'Open 5-stage master plan →',
  },
];

export default function Home(): ReactNode {
  return (
    <Layout
      title="Zenon Phase 2 · Proof-First, Post-Quantum & Asynchronous Meta-DAG Master Specification"
      description="Unified master specification (ZNN-SPEC-PHASE2-v1) upgrading Zenon Network of Momentum to a Proof-First, Post-Quantum, Asynchronously Live Meta-DAG with Bitcoin L2 settlement and Unbounded Edge Channels.">
      <main className={styles.page}>
        {/* Hero Card */}
        <section className={styles.heroCard}>
          <div className={styles.heroTop}>
            <span className="znn-chip znn-chip-ok">
              <span className="znn-dot" />
              MASTER SPEC · ZNN-SPEC-PHASE2-V1
            </span>
            <span className="znn-chip znn-chip-wait">
              PROOF-FIRST · PURE-HASH STARKS + ZENO
            </span>
            <span className="znn-chip znn-chip-pink">
              POST-QUANTUM · ASYNC META-DAG · UNBOUNDED EDGE
            </span>
          </div>

          <div className={styles.heroMain}>
            <div>
              <h1 className={styles.heroTitle}>
                Architecting{' '}
                <span className={styles.heroAccent}>Zenon Phase 2.</span>
              </h1>
              <p className={styles.heroSub}>
                One collision-free master blueprint uniting{' '}
                <strong>Momentum-Mahi PQ Consensus</strong> (Steelhead{' '}
                <code>~350 ms</code> + Mahi-Mahi mandatory async liveness),{' '}
                <strong>Proof-First Zeno Domains</strong> (pure-hash{' '}
                <code>WHIR/Plonky3</code> STARKs with zero elliptic pairings),{' '}
                <strong>NIST Post-Quantum Accounts &amp; Day-1 PoKoS</strong>,{' '}
                <strong>Bitcoin L2 (d_btc)</strong>, and{' '}
                <strong>Unbounded P2P Edge Channels</strong>.
              </p>
              <div className={styles.heroActions}>
                <Link className={styles.btnPrimary} to="/docs/intro">
                  Read Phase 2 Master Spec
                </Link>
                <Link
                  className={styles.btnSecondary}
                  to="/docs/roadmap/master-five-stage-roadmap">
                  5-Stage Upgrade Plan
                </Link>
                <Link
                  className={styles.btnSecondary}
                  to="/docs/roadmap/audit-disposition-ledgers">
                  41-Item Audit Ledger
                </Link>
                <Link
                  className={styles.btnSecondary}
                  href="pathname:///llms-full.txt">
                  LLM Corpus (llms-full.txt) ↗
                </Link>
              </div>
            </div>

            <div className={styles.benchCard}>
              <div className={styles.benchHd}>
                <span>PHASE 1 ALPHANET → PHASE 2 EVOLUTION</span>
                <span>100% PQ + ASYNC</span>
              </div>
              <div className={styles.benchBody}>
                <div className={styles.barRow}>
                  <div className={styles.barMeta}>
                    <span className={styles.barName}>
                      Phase 1 Alphanet (Ed25519 · 30-blk sync reorgs)
                    </span>
                    <span className={styles.barVal}>10s – 300s · Shor-Broken</span>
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
                      Phase 2A: smt-v1 StateRoot + PQ Accounts &amp; PoKoS
                    </span>
                    <span className={styles.barVal}>FIPS 204/205/206 · 1.2KB Proof</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={`${styles.barFill} ${styles.fillWarn}`}
                      style={{width: '66%'}}
                    />
                  </div>
                </div>
                <div className={styles.barRow}>
                  <div className={styles.barMeta}>
                    <span className={styles.barName}>
                      Phase 2B: PQ Steelhead / Mahi-Mahi (Momentum v4)
                    </span>
                    <span className={styles.barVal}>~350 ms (3Δ) · 1.0s Final</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={`${styles.barFill} ${styles.fillZnn}`}
                      style={{width: '32%'}}
                    />
                  </div>
                </div>
                <div className={styles.barRow}>
                  <div className={styles.barMeta}>
                    <span className={styles.barName}>
                      Phase 2C: Proof-First Zeno (Pure-Hash WHIR STARKs)
                    </span>
                    <span className={styles.barVal}>~2 ms Verify · 27× PQ Compress</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={`${styles.barFill} ${styles.fillQsr}`}
                      style={{width: '22%'}}
                    />
                  </div>
                </div>
                <div className={styles.barRow}>
                  <div className={styles.barMeta}>
                    <span className={styles.barName}>
                      Phase 2D: d_btc + Off-Chain PQ Commit &amp; HTLC Edge
                    </span>
                    <span className={styles.barVal}>1 RTT · Unbounded TPS</span>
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

        {/* Telemetry Metric Strip */}
        <section
          className={styles.stripCard}
          aria-label="Target protocol metrics">
          <div className={styles.stat}>
            <span className={styles.statLabel}>Healthy PQ DAG Commit</span>
            <span className={`${styles.statValue} ${styles.statZnn}`}>
              ~350 ms (3Δ)
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Async Coin Progress</span>
            <span className={`${styles.statValue} ${styles.statQsr}`}>
              5Δ PQ HashRand
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Quantum Security</span>
            <span className={styles.statValue}>≥ 128-bit (0 Curves)</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Pi 5 PQ DAG Wire</span>
            <span className={`${styles.statValue} ${styles.statZnn}`}>
              1.95–6.50 Mbps
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Proof-First Verify</span>
            <span className={`${styles.statValue} ${styles.statQsr}`}>
              ~2 ms Pure STARK
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Edge Channel TPS</span>
            <span className={`${styles.statValue} ${styles.statPink}`}>
              Unbounded
            </span>
          </div>
        </section>

        {/* 5 Physical Scaling Regimes Matrix Card (Positioned Above the 6 Navigation Cards) */}
        <section className={styles.matrixCard}>
          <div className={styles.cardHd}>
            <span>
              The 5 Concentric Scaling Regimes (Sovereign PQ Core → Proof-First
              Domains → Unbounded Edge TPS)
            </span>
            <span className={styles.cardTag}>FIRST-PRINCIPLES CAPACITY</span>
          </div>
          <div className={styles.tableScroll}>
            <table className={styles.matrixTable}>
              <thead>
                <tr>
                  <th>Scaling Regime</th>
                  <th>Hardware &amp; Active Physical Bound</th>
                  <th>First-Principles Equation</th>
                  <th>Capacity Ceiling</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>0. Feeless PQ L1 Block-Lattice</td>
                  <td>
                    <strong>Pi 5 Sovereign Pillar</strong> (<code>25 Mbps</code>{' '}
                    up, PK-cached <code>FN-DSA-512</code> /{' '}
                    <code>ML-DSA-44</code>) → <code>1 Gbps</code> server
                  </td>
                  <td className={styles.mono}>
                    200–1,200 PQ txs/s (Pi 5) · 100k–250k PQ blocks/s (1 Gbps
                    server)
                  </td>
                  <td>
                    <span className="znn-chip znn-chip-ok">
                      Sovereign → 250k blk/s
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>1. Unsharded Proof-First Zeno DA</td>
                  <td>
                    Single-node <code>1 Gbps = 125 MB/s</code> state-diff mirror
                    + <code>~90 KiB</code> pure-hash STARK (<code>27×</code> sig
                    compression)
                  </td>
                  <td className={styles.mono}>
                    (125 MB/s) ÷ (12 B/tx compressed ZK state-diff) [&lt;0.5% L1
                    Pillar load]
                  </td>
                  <td>
                    <span className="znn-chip znn-chip-wait">
                      ~10,400,000 TPS
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>2. Sharded Sentinel 2D AVID + DAS</td>
                  <td>
                    Provisioned Sentinels running <code>SHA3-256 2D AVID</code>{' '}
                    + Data Availability Sampling
                  </td>
                  <td className={styles.mono}>
                    (100 shards × 50 MB/s) ÷ (12 B/tx) [scales linearly O(S)
                    with Sentinels]
                  </td>
                  <td>
                    <span className="znn-chip znn-chip-ok">
                      400,000,000+ TPS
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>3. Recursive Pure-Hash STARK Anchor</td>
                  <td>
                    Validium / Sovereign DA + L1 <code>WHIR/Plonky3</code> FRI
                    verify (<code>~2 ms</code> pure Go, zero pairings)
                  </td>
                  <td className={styles.mono}>
                    Recursive Keccak/Poseidon2 STARKs × (10k–100k PQ txs/proof)
                  </td>
                  <td>
                    <span className="znn-chip znn-chip-pink">
                      800M – 8B+ TPS
                    </span>
                  </td>
                </tr>
                <tr>
                  <td>4. Edge PQ Commit &amp; HTLC Channels</td>
                  <td>
                    Zero L1 consensus or DA bytes per off-chain hop (feeless L1
                    open/settle in <code>≤ 1.0 s</code>)
                  </td>
                  <td className={styles.mono}>
                    O(Active Peer-to-Peer FN-DSA Commit, PQ-PTLC &amp; Lightning
                    HTLC Pairs)
                  </td>
                  <td>
                    <span className="znn-chip znn-chip-ok">Unbounded Edge</span>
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
