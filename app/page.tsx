// Descripcion: app/page.tsx - codigo del sistema SWAT Protocol Web3
// Autor: Moises J. Ramos Z.
// Correo: moisesiberico@gmail.com
// X: moisesiberico
// IG: moisesiberico
// Telegram: moisesiberico
// Discord: moisesiberico
// LinkedIn: linkedin.com/in/moisesjesusramoszabala
// Fecha de creacion: 2026-03-23
// Fecha ultima modificacion: 2026-04-23
// ---------
// Colaborador:
//
'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Cursor from '../components/Cursor';
import ThreeScene from '../components/ThreeScene';
import SectionObserver from '../components/SectionObserver';
import SolanaRiskEngine from '../components/WalletRiskEngine';
import PoolRiskMonitor from '../components/PoolRiskMonitor';
import RaydiumPoolMonitor from '../components/RaydiumPoolMonitor';
import SolanaThreatGraph from '../components/SolanaThreatGraph';
import SentinelClusterDrilldown from '../components/SentinelClusterDrilldown';
import RiskArenaBuilder from '../components/RiskArenaBuilder';
import SolanaSignalCatalog from '../components/SolanaSignalCatalog';
import WalletRiskEngineMobile from '../components/mobile/WalletRiskEngineMobile';
import PoolRiskMonitorMobile from '../components/mobile/PoolRiskMonitorMobile';
import RaydiumPoolMonitorMobile from '../components/mobile/RaydiumPoolMonitorMobile';

const GlobeLoading = () => (
  <div style={{ width: '100%', height: '100vh', display: 'grid', placeItems: 'center', background: '#090d14', color: '#00FFB0', fontFamily: 'DM Mono, monospace' }}>
    Cargando Solana Validator Globe...
  </div>
);

const SolanaValidatorGlobeTSX = dynamic(() => import('../components/SolanaValidatorGlobe'), {
  ssr: false,
  loading: GlobeLoading
});

const SolanaValidatorGlobeMobile = dynamic(() => import('../components/mobile/SolanaValidatorGlobeMobile'), {
  ssr: false,
  loading: GlobeLoading
});

export default function Page() {
  const [view, setView] = useState<'home' | 'wallet' | 'pool' | 'raydium' | 'threatGraph' | 'clusterDrilldown' | 'riskArena' | 'signalCatalog' | 'validatorGlobe'>('home');
  const [isMobile, setIsMobile] = useState(false);
  const isGlobeView = view === 'validatorGlobe';

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const ua = navigator.userAgent || '';
    const uaMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
    const mq = window.matchMedia('(max-width: 900px), (pointer: coarse)');
    const updateMobile = () => setIsMobile(uaMobile || mq.matches);

    updateMobile();
    mq.addEventListener?.('change', updateMobile);

    return () => {
      mq.removeEventListener?.('change', updateMobile);
    };
  }, []);

  useEffect(() => {
    if (view !== 'home') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, [view]);

  const handleBack = () => {
    setView('home');
    setTimeout(() => {
      document.getElementById('cta')?.scrollIntoView({ behavior: 'instant', block: 'center' });
    }, 50);
  };

  if (view !== 'home') {
    return (
      <>
        {!isMobile && !isGlobeView && <Cursor />}
        {view === 'wallet' && (isMobile ? <WalletRiskEngineMobile onBack={handleBack} /> : <SolanaRiskEngine onBack={handleBack} />)}
        {view === 'pool' && (isMobile ? <PoolRiskMonitorMobile onBack={handleBack} /> : <PoolRiskMonitor onBack={handleBack} />)}
        {view === 'raydium' && (isMobile ? <RaydiumPoolMonitorMobile onBack={handleBack} /> : <RaydiumPoolMonitor onBack={handleBack} />)}
        {view === 'threatGraph' && <SolanaThreatGraph onBack={handleBack} />}
        {view === 'clusterDrilldown' && <SentinelClusterDrilldown onBack={handleBack} />}
        {view === 'riskArena' && <RiskArenaBuilder onBack={handleBack} />}
        {view === 'signalCatalog' && <SolanaSignalCatalog onBack={handleBack} />}
        {view === 'validatorGlobe' && (
          isMobile ? <SolanaValidatorGlobeMobile onBack={handleBack} /> : <SolanaValidatorGlobeTSX onBack={handleBack} />
        )}
      </>
    );
  }

  return (
    <>
      {!isMobile && <Cursor />}
      <div className="scan"></div>

      <nav>
        <div className="nav-brand">
          <div className="nav-dots">
            <div className="nd"></div>
            <div className="nd"></div>
            <div className="nd"></div>
          </div>
          ForensIQ
        </div>
        <div className="nav-badge">◎ Harmony365, Solana Protocol.</div>
      </nav>

      <div id="stage">
        <ThreeScene />
        <div id="hero">
          <div id="hero-title">FORENS<br />IQ</div>
          <div id="hero-sub">Análisis Forense de Riesgo en Solana</div>
          <div id="hero-chain">◎ Liquidity Pools · Wallets · On-Chain Intelligence</div>
          <div className="sh">
            <span>Scroll</span>
            <div className="sa"></div>
          </div>
        </div>
      </div>

      <div id="content">
        <div className="section">
          <div className="card c-red">
            <div className="cn">01 / Detección</div>
            <div className="ct">Riesgo invisible en pools de <em>liquidez</em></div>
            <div className="cb">Cada pool en Raydium, Orca o Jupiter esconde señales de manipulación: rug pulls, wash trading, concentración anómala de LP tokens. ForensIQ las detecta antes de que impacten tu capital.</div>
            <span className="ctag">⬡ Pool Forensics</span>
          </div>
        </div>

        <div className="section">
          <div className="card c-blue">
            <div className="cn">02 / Trazabilidad</div>
            <div className="ct">Grafo de <em>transacciones</em> wallet a wallet</div>
            <div className="cb">Mapeamos el flujo de fondos entre wallets de Solana en tiempo real. Identificamos clusters de wallets relacionadas, mixing patterns y comportamientos de drainer contracts.</div>
            <span className="ctag">⬡ Wallet Graph</span>
          </div>
        </div>

        <div className="section">
          <div className="card c-orange">
            <div className="cn">03 / Scoring</div>
            <div className="ct">Risk score <em>0–100</em> por asset y wallet</div>
            <div className="cb">Nuestro modelo analiza más de 40 variables on-chain: edad de la wallet, volumen anómalo, patrones de front-running, exposición a contratos no auditados y correlación con wallets blacklisteadas.</div>
            <span className="ctag">⬡ AI Risk Model</span>
          </div>
        </div>

        <div className="section">
          <div className="card c-green">
            <div className="cn">04 / Velocidad</div>
            <div className="ct">Análisis en <em>400ms</em> sobre Solana L1</div>
            <div className="cb">Aprovechamos la velocidad nativa de Solana para procesar miles de transacciones por segundo. El análisis forense ocurre en tiempo real, no post-mortem. Cada bloque, cada instrucción.</div>
            <span className="ctag">⬡ Real-time</span>
          </div>
        </div>

        <div className="section">
          <div className="card c-purple">
            <div className="cn">05 / Protocolo</div>
            <div className="ct">Reportes <em>on-chain</em> verificables</div>
            <div className="cb">Cada análisis genera un reporte firmado y almacenado en Solana. Auditable, inmutable, portable. Útil para due diligence, compliance DeFi y gestión de riesgo institucional.</div>
            <span className="ctag">⬡ On-chain Proof</span>
          </div>
        </div>

        <div className="section">
          <div className="card c-blue">
            <div className="cn">06 / Visualización</div>
            <div className="ct">Threat <em>Graph</em> multi-entidad</div>
            <div className="cb">Vista táctica de wallets, pools, bridges y programas conectados en tiempo real. Permite detectar rutas de ataque, nodos calientes y señales activas con contexto inmediato.</div>
            <span className="ctag">⬡ Threat Graph</span>
          </div>
        </div>

        <div className="section">
          <div className="card c-orange">
            <div className="cn">07 / Investigación</div>
            <div className="ct">Cluster <em>Drilldown</em> hasta executor</div>
            <div className="cb">Navega de cluster a subcluster y wallets para ubicar la wallet ejecutora. Incluye ruta de investigación, scoring por nivel y acciones forenses operativas.</div>
            <span className="ctag">⬡ Cluster Drilldown</span>
          </div>
        </div>

        <div className="section">
          <div className="card c-purple">
            <div className="cn">08 / Diseño Estratégico</div>
            <div className="ct">Risk <em>Arena</em> model builder</div>
            <div className="cb">Constructor guiado para definir estrategias forenses: hipótesis, señales, secuencia de ataque, scoring y respuesta automática. Compila un YAML operativo listo para ejecución.</div>
            <span className="ctag">⬡ Strategy Builder</span>
          </div>
        </div>

        <div className="section">
          <div className="card c-green">
            <div className="cn">09 / Inteligencia</div>
            <div className="ct">Solana <em>Signal Catalog</em> operativo</div>
            <div className="cb">Catálogo técnico de señales SWAT para Solana con severidad, pesos y método de detección. Filtra por categoría, busca por ID y usa cada señal en estrategias YAML.</div>
            <span className="ctag">⬡ Signal Catalog</span>
          </div>
        </div>

        <div className="section">
          <div className="card c-blue">
            <div className="cn">10 / Topología Global</div>
            <div className="ct">Solana <em>Validator Globe</em> en tiempo real</div>
            <div className="cb">Visualiza validadores activos y delinquent sobre un globo 3D, con stake, clusters y enlaces entre nodos. Útil para detectar concentración geográfica, dependencia de clústeres y comportamiento operativo de la red.</div>
            <span className="ctag">⬡ Validator Globe</span>
          </div>
        </div>

        <div id="cta">
          <div id="cta-title">Analiza. Detecta.<br /><span>Actúa antes.</span></div>
          <div id="cta-desc">Selecciona qué quieres analizar</div>
          <div className="btn-row">
            <button className="btn btn-solid" onClick={() => setView('wallet')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
              </svg>
              Analizar Wallets
            </button>
            <button className="btn btn-ghost" onClick={() => setView('pool')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
              </svg>
              Analizar Pools
            </button>
            <button className="btn btn-ghost" onClick={() => setView('raydium')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
              </svg>
              Analizar Raydium Pools
            </button>
            <button className="btn btn-ghost" onClick={() => setView('threatGraph')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="6" cy="6" r="2" /><circle cx="18" cy="6" r="2" /><circle cx="12" cy="18" r="2" />
                <path d="M8 6h8" /><path d="M7.5 7.7l3.5 8" /><path d="M16.5 7.7l-3.5 8" />
              </svg>
              Threat Graph
            </button>
            <button className="btn btn-ghost" onClick={() => setView('clusterDrilldown')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="4" width="7" height="5" rx="1" /><rect x="14" y="4" width="7" height="5" rx="1" />
                <rect x="8.5" y="15" width="7" height="5" rx="1" /><path d="M10 9v3h4V9" /><path d="M12 12v3" />
              </svg>
              Cluster Drilldown
            </button>
            <button className="btn btn-ghost" onClick={() => setView('riskArena')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M4 5h16v4H4z" /><path d="M4 11h7v8H4z" /><path d="M13 11h7v3h-7z" /><path d="M13 16h7v3h-7z" />
              </svg>
              Risk Arena
            </button>
            <button className="btn btn-ghost" onClick={() => setView('signalCatalog')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M4 5h16v4H4z" /><path d="M4 11h16v8H4z" />
                <path d="M7 8h.01" /><path d="M7 14h3" /><path d="M7 17h6" />
              </svg>
              Signal Catalog
            </button>
            <button className="btn btn-ghost" onClick={() => setView('validatorGlobe')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3a13 13 0 0 1 0 18" /><path d="M12 3a13 13 0 0 0 0 18" />
              </svg>
              Validator Globe
            </button>
          </div>
          <div className="cta-foot">◎ Powered by Harmony365, Solana · ForensIQ Protocol v1.0</div>
        </div>
      </div>

      <SectionObserver />
    </>
  );
}
