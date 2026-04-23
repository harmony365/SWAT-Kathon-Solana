// Descripcion: components/RiskArenaBuilder.tsx - codigo del sistema SWAT Protocol Web3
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

import { useMemo, useState } from 'react';

type TagGroup = 'owners' | 'tags' | 'contracts' | 'wallets' | 'pools' | 'labels';
type PreviewTab = 'yaml' | 'validate' | 'score';

type Props = {
  onBack?: () => void;
};

type SequenceStep = {
  name: string;
  sigs: string[];
};

const STEPS = [
  { label: 'Identity', icon: '⬡' },
  { label: 'Target', icon: '🎯' },
  { label: 'Hypothesis', icon: '💡' },
  { label: 'Signals', icon: '📡' },
  { label: 'Sequence', icon: '⛓' },
  { label: 'Scoring', icon: '⚖' },
  { label: 'Response', icon: '⚡' },
];

const MACROS = [
  { id: 'proxy_exit_risk', name: 'Proxy Exit Risk', desc: 'Upgrade + admin change + liquidity drain' },
  { id: 'governance_takeover', name: 'Governance Takeover', desc: 'Voting manipulation + timelock bypass' },
  { id: 'oracle_manipulation', name: 'Oracle Manipulation', desc: 'Price feed deviation + flash loan vectors' },
  { id: 'liquidity_rugpull', name: 'Liquidity Rugpull', desc: 'LP concentration + sudden withdrawal' },
  { id: 'bridge_exfiltration', name: 'Bridge Exfiltration', desc: 'Cross-chain fund movement post-exploit' },
  { id: 'mixer_obfuscation', name: 'Mixer Obfuscation', desc: 'Layering + mixer interaction patterns' },
  { id: 'treasury_drain', name: 'Treasury Drain', desc: 'Admin outflow + privileged function calls' },
  { id: 'allowance_abuse', name: 'Allowance Abuse', desc: 'Excessive approve + transferFrom patterns' },
  { id: 'flashloan_attack', name: 'Flash Loan Attack', desc: 'Single-tx large borrow + price impact' },
  { id: 'erc4626_inflation', name: 'ERC4626 Inflation', desc: 'Share inflation rounding exploit risk' },
];

const SIGNALS = [
  'admin_change',
  'implementation_upgrade',
  'privileged_function_call',
  'pause_activation',
  'blacklist_usage',
  'mint_spike',
  'burn_spike',
  'liquidity_removal',
  'sudden_cex_exposure',
  'bridge_outflow',
  'mixer_interaction',
  'fan_out_distribution',
  'layering_pattern',
  'anomalous_timing',
  'oracle_dependency_change',
  'proxy_detected',
  'owner_has_mint_role',
  'signer_rotation',
  'treasury_outflow',
  'governance_proposal',
  'timelock_bypass',
  'allowance_spike',
  'wash_trading',
  'price_manipulation',
  'bridge_outflow_large',
];

const RESPONSES = [
  { id: 'raise_risk_score', icon: '📈', name: 'Raise Risk Score', desc: 'Immediately escalate the score on all target entities' },
  { id: 'open_case', icon: '📂', name: 'Open Investigation Case', desc: 'Create a new SWAT case with all context attached' },
  { id: 'create_recursive_targets', icon: '🔄', name: 'Create Recursive Targets', desc: 'Expand monitoring to related wallets and contracts' },
  { id: 'expand_governance_graph', icon: '🕸', name: 'Expand Governance Graph', desc: 'Map governance relationships from current target' },
  { id: 'trace_taint_routes', icon: '🔍', name: 'Trace Taint Routes', desc: 'Follow fund flows using taint propagation' },
  { id: 'alert_ops', icon: '🚨', name: 'Alert Ops Team', desc: 'Send real-time alert with context to operations' },
  { id: 'monitor_every_5m', icon: '⏱', name: 'Monitor 5m', desc: 'Set high-frequency monitoring on all targets' },
  { id: 'notify_team', icon: '📣', name: 'Notify Team', desc: 'Broadcast notification to forensics team channel' },
  { id: 'freeze_ui', icon: '🛑', name: 'Flag UI Warning', desc: 'Surface a warning in the SWAT risk interface' },
  { id: 'export_evidence', icon: '💾', name: 'Export Evidence', desc: 'Auto-export current signals as evidence package' },
];

const SIGNAL_WEIGHTS: Record<string, number> = {
  admin_change: 0.15,
  implementation_upgrade: 0.2,
  bridge_outflow: 0.2,
  mixer_interaction: 0.25,
  liquidity_removal: 0.18,
  mint_spike: 0.12,
  treasury_outflow: 0.16,
  oracle_dependency_change: 0.14,
  proxy_detected: 0.1,
  fan_out_distribution: 0.12,
  layering_pattern: 0.18,
  signer_rotation: 0.13,
  privileged_function_call: 0.15,
  pause_activation: 0.1,
  blacklist_usage: 0.12,
  burn_spike: 0.08,
  sudden_cex_exposure: 0.12,
  anomalous_timing: 0.1,
  owner_has_mint_role: 0.1,
  governance_proposal: 0.08,
  timelock_bypass: 0.18,
  allowance_spike: 0.12,
  wash_trading: 0.15,
  price_manipulation: 0.22,
  bridge_outflow_large: 0.22,
};

const esc = (input: string) =>
  input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const fmt = (s: string) => s.replaceAll('_', ' ');

export default function RiskArenaBuilder({ onBack }: Props) {
  const [step, setStep] = useState(0);
  const [previewTab, setPreviewTab] = useState<PreviewTab>('yaml');

  const [form, setForm] = useState({
    id: '',
    title: '',
    status: 'draft',
    version: '1',
    notes: '',
    targetType: 'wallet',
    chain: 'solana',
    narrative: '',
    likelihood: 'high',
    impact: 'critical',
    confidence: 'medium',
    baseScore: '0.40',
    scoreCap: '1.0',
    priority: 'p1',
    recheck: '5m',
  });

  const [tags, setTags] = useState<Record<TagGroup, string[]>>({
    owners: [],
    tags: [],
    contracts: [],
    wallets: [],
    pools: [],
    labels: [],
  });
  const [tagInput, setTagInput] = useState<Record<TagGroup, string>>({
    owners: '',
    tags: '',
    contracts: '',
    wallets: '',
    pools: '',
    labels: '',
  });

  const [pills, setPills] = useState({
    attacker: 'admin_or_privileged_actor',
    objective: 'drain_funds',
    horizon: '7d',
  });

  const [macros, setMacros] = useState<string[]>([]);
  const [signals, setSignals] = useState<string[]>([]);
  const [responses, setResponses] = useState<string[]>(['raise_risk_score', 'open_case', 'alert_ops']);
  const [sequence, setSequence] = useState<SequenceStep[]>([
    { name: 'gain_control', sigs: ['admin_change', 'signer_rotation'] },
    { name: 'logic_mutation', sigs: ['implementation_upgrade', 'privilege_change'] },
    { name: 'value_movement', sigs: ['treasury_outflow', 'bridge_outflow'] },
    { name: 'obfuscation', sigs: ['fan_out_distribution', 'layering_pattern'] },
  ]);
  const [copyDone, setCopyDone] = useState(false);

  const setField = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const onTagKeyDown = (event: React.KeyboardEvent<HTMLInputElement>, group: TagGroup) => {
    if (event.key !== 'Enter' && event.key !== ',') return;
    event.preventDefault();
    const raw = (tagInput[group] || '').trim().replace(',', '');
    if (!raw) return;
    setTags((prev) => {
      if (prev[group].includes(raw)) return prev;
      return { ...prev, [group]: [...prev[group], raw] };
    });
    setTagInput((prev) => ({ ...prev, [group]: '' }));
  };

  const removeTag = (group: TagGroup, value: string) => {
    setTags((prev) => ({ ...prev, [group]: prev[group].filter((item) => item !== value) }));
  };

  const toggleInList = (id: string, current: string[], setter: (val: string[]) => void) => {
    if (current.includes(id)) setter(current.filter((item) => item !== id));
    else setter([...current, id]);
  };

  const addSeqStep = () => {
    const next = typeof window !== 'undefined' ? window.prompt('Step name (snake_case):', 'new_step') : null;
    if (!next) return;
    setSequence((prev) => [...prev, { name: next, sigs: [] }]);
  };

  const yamlData = useMemo(() => {
    const id = form.id.trim() || 'untitled_strategy';
    const title = form.title.trim() || 'Untitled Strategy';
    const status = form.status || 'draft';
    const version = form.version.trim() || '1';
    const narrative = form.narrative.trim();
    const notes = form.notes.trim();
    const targetType = form.targetType || 'wallet';
    const chain = form.chain || 'solana';
    const likelihood = form.likelihood || 'high';
    const impact = form.impact || 'critical';
    const confidence = form.confidence || 'medium';
    const horizon = pills.horizon || '7d';
    const base = Number.parseFloat(form.baseScore || '0.40');
    const cap = Number.parseFloat(form.scoreCap || '1.0');

    const lines: string[] = [];
    const plain: string[] = [];

    const yc = (text: string) => {
      lines.push(`<span class="y-comment"># ${esc(text)}</span>`);
      plain.push(`# ${text}`);
    };
    const yk = (key: string, val: string, indent = '') => {
      lines.push(
        `${indent}<span class="y-key">${esc(key)}</span>: <span class="y-str">${esc(val)}</span>`,
      );
      plain.push(`${indent}${key}: ${val}`);
    };
    const yn = (key: string, val: string, indent = '') => {
      lines.push(`${indent}<span class="y-key">${esc(key)}</span>: <span class="y-num">${esc(val)}</span>`);
      plain.push(`${indent}${key}: ${val}`);
    };
    const ys = (
      key: 'target' | 'hypothesis' | 'predict' | 'use' | 'watch' | 'sequence' | 'score' | 'response' | 'owners' | 'tags',
      indent = '',
    ) => {
      lines.push(`${indent}<span class="y-section y-sec-${key}">${key}:</span>`);
      plain.push(`${indent}${key}:`);
    };
    const yb = (val: string, indent = '  ') => {
      lines.push(`${indent}<span class="y-bullet">-</span> <span class="y-str">${esc(val)}</span>`);
      plain.push(`${indent}- ${val}`);
    };

    yc('swat-strategy DSL v0.1');
    yc('Generated by RISK ARENA');
    lines.push('');
    plain.push('');

    yk('strategy', id);
    yn('version', version);
    yk('title', title);
    yk('status', status);

    if (tags.owners.length) {
      ys('owners');
      tags.owners.forEach((item) => yb(item));
    }
    if (tags.tags.length) {
      ys('tags');
      tags.tags.forEach((item) => yb(item));
    }
    if (notes) {
      yk('notes', '|');
      const note = esc(notes.replaceAll('\n', '\n  '));
      lines.push(`  <span class="y-str">${note.replaceAll('\n', '<br/>')}</span>`);
      plain.push(`  ${notes.replaceAll('\n', '\n  ')}`);
    }

    lines.push('');
    plain.push('');
    ys('target');
    yk('type', targetType, '  ');
    yk('chain', chain, '  ');
    if (tags.contracts.length || tags.wallets.length || tags.pools.length || tags.labels.length) {
      lines.push(`  <span class="y-key">scope</span>:`);
      plain.push('  scope:');
      if (tags.contracts.length) {
        lines.push(`    <span class="y-key">contracts</span>:`);
        plain.push('    contracts:');
        tags.contracts.forEach((item) => yb(item, '      '));
      }
      if (tags.wallets.length) {
        lines.push(`    <span class="y-key">wallets</span>:`);
        plain.push('    wallets:');
        tags.wallets.forEach((item) => yb(item, '      '));
      }
      if (tags.pools.length) {
        lines.push(`    <span class="y-key">pools</span>:`);
        plain.push('    pools:');
        tags.pools.forEach((item) => yb(item, '      '));
      }
      if (tags.labels.length) {
        lines.push(`    <span class="y-key">labels</span>:`);
        plain.push('    labels:');
        tags.labels.forEach((item) => yb(item, '      '));
      }
    }

    lines.push('');
    plain.push('');
    ys('hypothesis');
    yk('attacker', pills.attacker, '  ');
    yk('objective', pills.objective, '  ');
    if (narrative) {
      lines.push(`  <span class="y-key">narrative</span>: <span class="y-kw">&gt;</span>`);
      lines.push(`    <span class="y-str">${esc(narrative).replaceAll('\n', '<br/>    ')}</span>`);
      plain.push('  narrative: >');
      plain.push(`    ${narrative.replaceAll('\n', '\n    ')}`);
    }

    lines.push('');
    plain.push('');
    ys('predict');
    yk('likelihood', likelihood, '  ');
    yk('impact', impact, '  ');
    yk('confidence', confidence, '  ');
    yk('time_horizon', horizon, '  ');

    if (macros.length) {
      lines.push('');
      plain.push('');
      ys('use');
      macros.forEach((item) => yb(item));
    }

    if (signals.length) {
      lines.push('');
      plain.push('');
      ys('watch');
      signals.forEach((item) => yb(item));
    }

    if (sequence.length) {
      lines.push('');
      plain.push('');
      ys('sequence');
      sequence.forEach((item) => {
        lines.push(`  <span class="y-bullet">-</span> <span class="y-key">step</span>: <span class="y-str">${esc(item.name)}</span>`);
        plain.push(`  - step: ${item.name}`);
        if (item.sigs.length) {
          lines.push(`    <span class="y-key">expect</span>:`);
          plain.push('    expect:');
          item.sigs.forEach((sig) => yb(sig, '      '));
        }
      });
    }

    lines.push('');
    plain.push('');
    ys('score');
    yn('base', Number.isFinite(base) ? base.toFixed(2) : '0.40', '  ');
    if (signals.length) {
      lines.push(`  <span class="y-key">modifiers</span>:`);
      plain.push('  modifiers:');
      signals.forEach((sig) => {
        const w = SIGNAL_WEIGHTS[sig] ?? 0.1;
        lines.push(`    <span class="y-bullet">-</span> <span class="y-key">when</span>: <span class="y-str">${esc(sig)}</span>`);
        lines.push(`      <span class="y-key">add</span>: <span class="y-num">${w.toFixed(2)}</span>`);
        plain.push(`    - when: ${sig}`);
        plain.push(`      add: ${w.toFixed(2)}`);
      });
    }
    yn('cap', Number.isFinite(cap) ? cap.toFixed(2) : '1.00', '  ');

    lines.push('');
    plain.push('');
    ys('response');
    if (responses.length) {
      lines.push(`  <span class="y-key">actions</span>:`);
      plain.push('  actions:');
      responses.forEach((item) => yb(item, '    '));
    }
    lines.push(`  <span class="y-key">sla</span>:`);
    plain.push('  sla:');
    yk('priority', form.priority, '    ');
    yk('recheck', form.recheck, '    ');

    return {
      status,
      yamlHtml: lines.join('\n'),
      yamlText: plain.join('\n'),
    };
  }, [form, tags, pills, macros, signals, sequence, responses]);

  const validations = useMemo(() => {
    const hasScope = tags.contracts.length > 0 || tags.wallets.length > 0;
    return [
      { ok: !!form.id.trim(), msg: 'Strategy ID defined', sev: 'ok' as const },
      { ok: !!form.title.trim(), msg: 'Title defined', sev: 'ok' as const },
      { ok: !!form.narrative.trim(), msg: 'Hypothesis narrative written', sev: form.narrative.trim() ? 'ok' : 'err' as const },
      {
        ok: macros.length > 0 || signals.length > 0,
        msg: 'At least one signal or macro selected',
        sev: macros.length > 0 || signals.length > 0 ? 'ok' : ('err' as const),
      },
      {
        ok: responses.length > 0,
        msg: 'At least one response action configured',
        sev: responses.length > 0 ? 'ok' : ('err' as const),
      },
      { ok: hasScope, msg: 'Target scope has at least one address', sev: 'warn' as const },
      { ok: sequence.length > 0, msg: 'Attack sequence defined', sev: sequence.length > 0 ? 'ok' : ('warn' as const) },
      { ok: tags.owners.length > 0, msg: 'Strategy owner assigned', sev: tags.owners.length > 0 ? 'ok' : ('warn' as const) },
    ];
  }, [form.id, form.title, form.narrative, macros, signals, responses, sequence.length, tags.contracts.length, tags.owners.length, tags.wallets.length]);

  const scorePreview = useMemo(() => {
    const base = Number.parseFloat(form.baseScore || '0.40');
    const cap = Number.parseFloat(form.scoreCap || '1.0');
    const totalRaw = signals.reduce((acc, sig) => acc + (SIGNAL_WEIGHTS[sig] ?? 0.1), Number.isFinite(base) ? base : 0.4);
    const total = Math.min(totalRaw, Number.isFinite(cap) ? cap : 1);
    return {
      base: Number.isFinite(base) ? base : 0.4,
      total,
      pct: Math.round(total * 100),
    };
  }, [form.baseScore, form.scoreCap, signals]);

  const copyYaml = async () => {
    try {
      await navigator.clipboard.writeText(yamlData.yamlText);
      setCopyDone(true);
      setTimeout(() => setCopyDone(false), 1400);
    } catch {
      setCopyDone(false);
    }
  };

  const isLast = step === STEPS.length - 1;
  const previewBadgeClass =
    yamlData.status === 'active'
      ? 'status-active'
      : yamlData.status === 'review'
        ? 'status-review'
        : 'status-draft';

  return (
    <div className="risk-arena-root">
      <div id="risk-arena-app">
        <header>
          {onBack && (
            <button className="header-back-btn" onClick={onBack} type="button">
              ⟵ VOLVER
            </button>
          )}
          <div className="logo-block">
            <div className="logo">RISK <em>ARENA</em></div>
            <div className="logo-divider"></div>
            <div className="logo-sub">Strategy Builder</div>
          </div>
          <div className="header-sep"></div>

          <div className="header-steps">
            {STEPS.map((item, i) => (
              <div key={item.label} className="header-step-wrap">
                {i > 0 && <span className="hstep-arrow">›</span>}
                <button
                  type="button"
                  className={`hstep ${i < step ? 'done' : ''} ${i === step ? 'active' : ''}`}
                  onClick={() => setStep(i)}
                >
                  <span className="hstep-num">{i + 1}</span>
                  <span>{item.label}</span>
                </button>
              </div>
            ))}
          </div>

          <div className="header-right">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div className="live-dot"></div>
              <span className="live-txt">DSL v0.1</span>
            </div>
            <div className="ver-tag">SWAT PROTOCOL</div>
          </div>
        </header>

        <div className="body">
          <div className="wizard">
            <div className="step-bar">
              {STEPS.map((item, i) => (
                <button
                  type="button"
                  key={item.label}
                  className={`step-tab ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`}
                  onClick={() => setStep(i)}
                >
                  <div className="st-num">{i + 1}</div>
                  <div className="st-label">{item.label}</div>
                  <div className="step-check"></div>
                </button>
              ))}
            </div>

            <div className="step-content">
              <div className={`step-panel ${step === 0 ? 'active' : ''}`}>
                <div className="step-head">
                  <div className="step-head-row">
                    <div className="step-icon">⬡</div>
                    <div>
                      <div className="step-title">Strategy Identity</div>
                      <div className="step-sub">Define the model&apos;s identity, scope and classification. This becomes the root of your compiled DSL.</div>
                    </div>
                  </div>
                </div>

                <div className="inp-grid">
                  <div className="fg full">
                    <div className="fg-label">Strategy ID <span className="fg-req">*</span></div>
                    <input className="inp" value={form.id} onChange={(e) => setField('id', e.target.value)} placeholder="bridge_exfiltration_after_upgrade" />
                    <div className="fg-hint">Lowercase, underscores only. Becomes the strategy filename.</div>
                  </div>
                  <div className="fg full">
                    <div className="fg-label">Title <span className="fg-req">*</span></div>
                    <input className="inp" value={form.title} onChange={(e) => setField('title', e.target.value)} placeholder="Exfiltración cross-chain posterior a upgrade" />
                  </div>
                </div>

                <div className="inp-grid">
                  <div className="fg">
                    <div className="fg-label">Status <span className="fg-req">*</span></div>
                    <select className="inp" value={form.status} onChange={(e) => setField('status', e.target.value)}>
                      <option value="draft">Draft</option>
                      <option value="review">Review</option>
                      <option value="active">Active</option>
                      <option value="deprecated">Deprecated</option>
                    </select>
                  </div>
                  <div className="fg">
                    <div className="fg-label">Version</div>
                    <input className="inp" value={form.version} onChange={(e) => setField('version', e.target.value)} />
                  </div>
                </div>

                <TagInput
                  label="Owners"
                  placeholder="Add owner and press Enter…"
                  group="owners"
                  value={tagInput.owners}
                  tags={tags.owners}
                  onChange={(v) => setTagInput((prev) => ({ ...prev, owners: v }))}
                  onKeyDown={onTagKeyDown}
                  onRemove={removeTag}
                />
                <TagInput
                  label="Tags"
                  placeholder="defi, proxy, bridge…"
                  group="tags"
                  value={tagInput.tags}
                  tags={tags.tags}
                  onChange={(v) => setTagInput((prev) => ({ ...prev, tags: v }))}
                  onKeyDown={onTagKeyDown}
                  onRemove={removeTag}
                />

                <div className="fg">
                  <div className="fg-label">Notes</div>
                  <textarea className="inp" rows={3} value={form.notes} onChange={(e) => setField('notes', e.target.value)} placeholder="Contexto operativo del equipo..." />
                </div>
              </div>

              <div className={`step-panel ${step === 1 ? 'active' : ''}`}>
                <div className="step-head">
                  <div className="step-head-row">
                    <div className="step-icon">🎯</div>
                    <div>
                      <div className="step-title">Target Scope</div>
                      <div className="step-sub">Define exactly what entities and assets are under surveillance. SWAT will attach monitoring jobs to each entry.</div>
                    </div>
                  </div>
                </div>

                <div className="inp-grid">
                  <div className="fg">
                    <div className="fg-label">Entity Type <span className="fg-req">*</span></div>
                    <select className="inp" value={form.targetType} onChange={(e) => setField('targetType', e.target.value)}>
                      <option value="protocol">Protocol</option>
                      <option value="wallet">Wallet</option>
                      <option value="contract">Contract</option>
                      <option value="token_project">Token Project</option>
                      <option value="bridge">Bridge</option>
                      <option value="multisig_cluster">Multisig Cluster</option>
                    </select>
                  </div>
                  <div className="fg">
                    <div className="fg-label">Chain <span className="fg-req">*</span></div>
                    <select className="inp" value={form.chain} onChange={(e) => setField('chain', e.target.value)}>
                      <option value="ethereum">Ethereum</option>
                      <option value="solana">Solana</option>
                      <option value="arbitrum">Arbitrum</option>
                      <option value="base">Base</option>
                      <option value="polygon">Polygon</option>
                      <option value="bnb">BNB Chain</option>
                      <option value="avalanche">Avalanche</option>
                      <option value="optimism">Optimism</option>
                    </select>
                  </div>
                </div>

                <TagInput
                  label="Contracts"
                  hint="EVM addresses or program IDs (Solana)"
                  placeholder="0x... and press Enter"
                  group="contracts"
                  value={tagInput.contracts}
                  tags={tags.contracts}
                  onChange={(v) => setTagInput((prev) => ({ ...prev, contracts: v }))}
                  onKeyDown={onTagKeyDown}
                  onRemove={removeTag}
                />
                <TagInput
                  label="Wallets"
                  placeholder="0x... or labels"
                  group="wallets"
                  value={tagInput.wallets}
                  tags={tags.wallets}
                  onChange={(v) => setTagInput((prev) => ({ ...prev, wallets: v }))}
                  onKeyDown={onTagKeyDown}
                  onRemove={removeTag}
                />

                <div className="inp-grid">
                  <TagInput
                    label="Pools"
                    placeholder="Pool address…"
                    group="pools"
                    value={tagInput.pools}
                    tags={tags.pools}
                    onChange={(v) => setTagInput((prev) => ({ ...prev, pools: v }))}
                    onKeyDown={onTagKeyDown}
                    onRemove={removeTag}
                  />
                  <TagInput
                    label="Labels"
                    placeholder="admin, treasury…"
                    group="labels"
                    value={tagInput.labels}
                    tags={tags.labels}
                    onChange={(v) => setTagInput((prev) => ({ ...prev, labels: v }))}
                    onKeyDown={onTagKeyDown}
                    onRemove={removeTag}
                  />
                </div>
              </div>

              <div className={`step-panel ${step === 2 ? 'active' : ''}`}>
                <div className="step-head">
                  <div className="step-head-row">
                    <div className="step-icon">💡</div>
                    <div>
                      <div className="step-title">Hypothesis</div>
                      <div className="step-sub">Who attacks, what they want, and the narrative. No hypothesis = no strategy. This is the analytical core.</div>
                    </div>
                  </div>
                </div>

                <div className="fg">
                  <div className="fg-label">Attacker Profile <span className="fg-req">*</span></div>
                  <div className="pill-group">
                    {[
                      ['outsider', 'Outsider'],
                      ['insider', 'Insider'],
                      ['admin_or_privileged_actor', 'Admin / Privileged'],
                      ['compromised_multisig', 'Compromised Multisig'],
                      ['mev_actor', 'MEV Actor'],
                      ['crosschain_operator', 'Crosschain Operator'],
                    ].map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        className={`pill ${pills.attacker === value ? 'selected danger' : ''}`}
                        onClick={() => setPills((prev) => ({ ...prev, attacker: value }))}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="fg">
                  <div className="fg-label">Objective <span className="fg-req">*</span></div>
                  <div className="pill-group">
                    {[
                      ['drain_funds', 'Drain Funds'],
                      ['manipulate_price', 'Manipulate Price'],
                      ['governance_takeover', 'Governance Takeover'],
                      ['liquidity_exit', 'Liquidity Exit'],
                      ['hide_flows', 'Hide Flows'],
                      ['freeze_users', 'Freeze Users'],
                    ].map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        className={`pill ${pills.objective === value ? 'selected danger' : ''}`}
                        onClick={() => setPills((prev) => ({ ...prev, objective: value }))}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="fg">
                  <div className="fg-label">Narrative <span className="fg-req">*</span></div>
                  <textarea
                    className="inp"
                    rows={4}
                    value={form.narrative}
                    onChange={(e) => setField('narrative', e.target.value)}
                    placeholder="Si el control operativo cambia o se activa una capacidad privilegiada..."
                  />
                  <div className="fg-hint">Plain language. What does the attack look like from the outside?</div>
                </div>

                <div className="sep"></div>

                <div className="fg">
                  <div className="fg-label">Prediction Model</div>
                  <div className="inp-grid-3">
                    <div>
                      <div className="fg-label slim">Likelihood</div>
                      <select className="inp" value={form.likelihood} onChange={(e) => setField('likelihood', e.target.value)}>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>
                    <div>
                      <div className="fg-label slim">Impact</div>
                      <select className="inp" value={form.impact} onChange={(e) => setField('impact', e.target.value)}>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>
                    <div>
                      <div className="fg-label slim">Confidence</div>
                      <select className="inp" value={form.confidence} onChange={(e) => setField('confidence', e.target.value)}>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="fg">
                  <div className="fg-label">Time Horizon</div>
                  <div className="pill-group">
                    {[
                      ['24h', '24h'],
                      ['7d', '7 days'],
                      ['30d', '30 days'],
                      ['90d', '90 days'],
                    ].map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        className={`pill ${pills.horizon === value ? 'selected danger' : ''}`}
                        onClick={() => setPills((prev) => ({ ...prev, horizon: value }))}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className={`step-panel ${step === 3 ? 'active' : ''}`}>
                <div className="step-head">
                  <div className="step-head-row">
                    <div className="step-icon">📡</div>
                    <div>
                      <div className="step-title">Signals & Macros</div>
                      <div className="step-sub">Select known attack pattern macros and/or individual signals. Macros auto-expand into signal clusters.</div>
                    </div>
                  </div>
                </div>
                <div className="fg">
                  <div className="fg-label">Macro Patterns</div>
                  <div className="macro-grid">
                    {MACROS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        className={`macro-card ${macros.includes(m.id) ? 'selected' : ''}`}
                        onClick={() => toggleInList(m.id, macros, setMacros)}
                      >
                        <div className="mc-name">{m.name}</div>
                        <div className="mc-desc">{m.desc}</div>
                        <div className="mc-check">✓</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sep"></div>

                <div className="fg">
                  <div className="fg-label">Individual Signals <span className="fg-label-inline">(click to toggle)</span></div>
                  <div className="signal-grid">
                    {SIGNALS.map((sig) => (
                      <button
                        key={sig}
                        type="button"
                        className={`sig-chip ${signals.includes(sig) ? 'on' : ''}`}
                        onClick={() => toggleInList(sig, signals, setSignals)}
                      >
                        {sig}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className={`step-panel ${step === 4 ? 'active' : ''}`}>
                <div className="step-head">
                  <div className="step-head-row">
                    <div className="step-icon">⛓</div>
                    <div>
                      <div className="step-title">Attack Sequence</div>
                      <div className="step-sub">Model the multi-step progression of the attack. SWAT uses this for temporal correlation and pattern matching.</div>
                    </div>
                  </div>
                </div>

                <div className="seq-list">
                  {sequence.map((item, idx) => (
                    <div className="seq-item" key={`${item.name}-${idx}`}>
                      <div className="seq-left">
                        <div className="seq-num">{idx + 1}</div>
                        <div className="seq-line"></div>
                      </div>
                      <div className="seq-body">
                        <div className="seq-step-name">{fmt(item.name)}</div>
                        <div className="seq-signals">
                          {item.sigs.map((sig) => (
                            <span key={sig} className="seq-sig">{sig}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 14 }}>
                  <button className="nav-btn nav-prev full-btn" type="button" onClick={addSeqStep}>+ Add Step</button>
                </div>
              </div>

              <div className={`step-panel ${step === 5 ? 'active' : ''}`}>
                <div className="step-head">
                  <div className="step-head-row">
                    <div className="step-icon">⚖</div>
                    <div>
                      <div className="step-title">Risk Scoring</div>
                      <div className="step-sub">Define the base score and signal modifiers. SWAT uses this to compute the real-time risk score for the target.</div>
                    </div>
                  </div>
                </div>

                <div className="fg">
                  <div className="fg-label">Base Score (0.0 – 1.0)</div>
                  <input className="inp" type="number" min={0} max={1} step={0.05} value={form.baseScore} onChange={(e) => setField('baseScore', e.target.value)} />
                  <div className="fg-hint">Starting score before signals trigger modifiers.</div>
                </div>

                <div className="score-block">
                  <div className="score-header">
                    <div className="score-title">Signal Modifiers</div>
                    <div className="score-header-note">Auto-generated from selected signals</div>
                  </div>
                  <div className="score-body">
                    {!signals.length && <div className="score-empty">Select signals in Step 4 to generate modifiers.</div>}
                    {signals.map((sig) => (
                      <div className="score-row" key={sig}>
                        <div className="score-when">{sig}</div>
                        <div className="score-badge">+{(SIGNAL_WEIGHTS[sig] ?? 0.1).toFixed(2)}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="fg">
                  <div className="fg-label">Score Cap</div>
                  <input className="inp" type="number" min={0} max={1} step={0.05} value={form.scoreCap} onChange={(e) => setField('scoreCap', e.target.value)} />
                </div>
              </div>

              <div className={`step-panel ${step === 6 ? 'active' : ''}`}>
                <div className="step-head">
                  <div className="step-head-row">
                    <div className="step-icon">⚡</div>
                    <div>
                      <div className="step-title">Response Actions</div>
                      <div className="step-sub">Define what SWAT does automatically when this strategy triggers. No action = the strategy is just paper.</div>
                    </div>
                  </div>
                </div>

                <div className="fg">
                  <div className="fg-label">Automated Actions <span className="fg-req">*</span></div>
                  <div className="response-grid">
                    {RESPONSES.map((item) => {
                      const on = responses.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={`resp-item ${on ? 'on' : ''}`}
                          onClick={() => toggleInList(item.id, responses, setResponses)}
                        >
                          <div className="resp-icon">{item.icon}</div>
                          <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                            <div className="resp-name">{item.name}</div>
                            <div className="resp-desc">{item.desc}</div>
                          </div>
                          <div className="resp-check">{on ? '✓' : ''}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="sep"></div>

                <div className="fg">
                  <div className="fg-label">SLA Configuration</div>
                  <div className="sla-row">
                    <div className="sla-cell">
                      <div className="sla-label">Priority</div>
                      <select className="inp" value={form.priority} onChange={(e) => setField('priority', e.target.value)}>
                        <option value="p0">P0 — Immediate</option>
                        <option value="p1">P1 — Critical</option>
                        <option value="p2">P2 — High</option>
                        <option value="p3">P3 — Medium</option>
                      </select>
                    </div>
                    <div className="sla-cell">
                      <div className="sla-label">Recheck Interval</div>
                      <select className="inp" value={form.recheck} onChange={(e) => setField('recheck', e.target.value)}>
                        <option value="1m">Every 1 min</option>
                        <option value="5m">Every 5 min</option>
                        <option value="15m">Every 15 min</option>
                        <option value="1h">Every 1 hour</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="step-nav">
              <button
                className="nav-btn nav-prev"
                style={{ visibility: step === 0 ? 'hidden' : 'visible' }}
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
              >
                ← Prev
              </button>
              <div className="nav-progress">{`Step ${step + 1} of ${STEPS.length}`}</div>
              <button
                className={`nav-btn ${isLast ? 'nav-compile' : 'nav-next'}`}
                type="button"
                onClick={() => (isLast ? setPreviewTab('yaml') : setStep((s) => Math.min(STEPS.length - 1, s + 1)))}
              >
                {isLast ? '⬡ Compile Strategy' : 'Next →'}
              </button>
            </div>
          </div>

          <div className="preview-panel">
            <div className="preview-header">
              <div className="preview-title">Live Preview</div>
              <div className={`preview-badge ${previewBadgeClass}`}>{yamlData.status.toUpperCase()}</div>
            </div>
            <div className="preview-tabs">
              <button className={`ptab ${previewTab === 'yaml' ? 'active' : ''}`} type="button" onClick={() => setPreviewTab('yaml')}>YAML</button>
              <button className={`ptab ${previewTab === 'validate' ? 'active' : ''}`} type="button" onClick={() => setPreviewTab('validate')}>Validate</button>
              <button className={`ptab ${previewTab === 'score' ? 'active' : ''}`} type="button" onClick={() => setPreviewTab('score')}>Score</button>
            </div>

            <div className="preview-body">
              {previewTab === 'yaml' && <div className="yaml-code" dangerouslySetInnerHTML={{ __html: yamlData.yamlHtml }} />}

              {previewTab === 'validate' && (
                <div className="val-list">
                  {validations.map((item) => (
                    <div key={item.msg} className={`val-item val-${item.sev}`}>
                      <div className="val-icon">{item.sev === 'ok' ? '✓' : item.sev === 'err' ? '✗' : '⚠'}</div>
                      <div className="val-msg">{item.msg}</div>
                    </div>
                  ))}
                </div>
              )}

              {previewTab === 'score' && (
                <>
                  <div className="score-preview">
                    <div className="sp-label">Computed Risk Score</div>
                    <div className="sp-num">{scorePreview.total.toFixed(2)}</div>
                    <div className="sp-bar-track"><div className="sp-bar-fill" style={{ width: `${scorePreview.pct}%` }}></div></div>
                  </div>
                  <div className="val-list">
                    <div className="val-item val-ok">
                      <div className="val-icon">⬡</div>
                      <div className="val-msg">Base: {scorePreview.base.toFixed(2)}</div>
                    </div>
                    {signals.map((sig) => (
                      <div className="val-item val-warn" key={sig}>
                        <div className="val-icon">+</div>
                        <div className="val-msg">{sig}: +{(SIGNAL_WEIGHTS[sig] ?? 0.1).toFixed(2)}</div>
                      </div>
                    ))}
                    <div className={`val-item ${scorePreview.total > 0.8 ? 'val-err' : scorePreview.total > 0.6 ? 'val-warn' : 'val-ok'}`}>
                      <div className="val-icon">⚖</div>
                      <div className="val-msg"><strong>Total: {scorePreview.total.toFixed(2)}</strong> ({scorePreview.pct}%)</div>
                    </div>
                  </div>
                </>
              )}

              <button className={`copy-btn ${copyDone ? 'copied' : ''}`} type="button" onClick={copyYaml}>
                {copyDone ? '✓ Copied!' : '⬡ Copy YAML to Clipboard'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@400;600;700;800&family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300&display=swap');

        .risk-arena-root,
        #risk-arena-app {
          --bg: #060709;
          --surface: #0d0f12;
          --surface2: #12151a;
          --border: #1e2229;
          --border2: #252b34;
          --border3: #2e3540;
          --text: #c8cdd6;
          --dim: #5a6272;
          --dim2: #3d4452;
          --bright: #e8ecf2;
          --accent: #00e5ff;
          --accent-dim: rgba(0, 229, 255, 0.08);
          --danger: #ff3b5c;
          --danger-dim: rgba(255, 59, 92, 0.08);
          --warn: #ffad1f;
          --warn-dim: rgba(255, 173, 31, 0.08);
          --ok: #00d68f;
          --ok-dim: rgba(0, 214, 143, 0.08);
          --purple: #b47cff;
          --gold: #f5c842;
          --mono: 'Space Mono', monospace;
          --dm: 'DM Mono', monospace;
          --display: 'Syne', sans-serif;
        }
        .risk-arena-root {
          height: 100vh;
          background: var(--bg);
          color: var(--text);
          font-family: var(--mono);
          font-size: 13px;
          overflow: hidden;
          cursor: default;
          position: relative;
        }
        .risk-arena-root::before {
          content: '';
          position: absolute;
          inset: 0;
          z-index: 0;
          background-image: linear-gradient(rgba(255, 255, 255, 0.016) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.016) 1px, transparent 1px);
          background-size: 44px 44px;
          pointer-events: none;
        }
        .risk-arena-root::after {
          content: '';
          position: absolute;
          inset: 0;
          z-index: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.03'/%3E%3C/svg%3E");
          opacity: 0.4;
          pointer-events: none;
        }
        #risk-arena-app {
          position: relative;
          z-index: 1;
          display: grid;
          height: 100vh;
          grid-template-rows: 56px 1fr;
          grid-template-columns: 1fr;
        }
        #risk-arena-app header {
          display: flex;
          align-items: center;
          padding: 0 24px;
          gap: 16px;
          border-bottom: 1px solid var(--border);
          background: rgba(6, 7, 9, 0.97);
          backdrop-filter: blur(12px);
          overflow: hidden;
        }
        .logo-block {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
          background: transparent;
          border: none;
          padding: 0;
          color: inherit;
        }
        .header-back-btn {
          background: transparent;
          border: 1px solid rgba(0, 229, 255, 0.35);
          border-radius: 4px;
          color: var(--accent);
          padding: 6px 12px;
          font-size: 12px;
          font-family: var(--mono);
          cursor: pointer;
          flex-shrink: 0;
          transition: all 0.2s;
        }
        .header-back-btn:hover {
          border-color: rgba(0, 229, 255, 0.6);
          background: rgba(0, 229, 255, 0.08);
        }
        .logo-block.can-back {
          cursor: pointer;
        }
        .logo {
          font-family: var(--display);
          font-size: 18px;
          font-weight: 800;
          letter-spacing: 0.14em;
          color: var(--bright);
          white-space: nowrap;
        }
        .logo em {
          color: var(--gold);
          font-style: normal;
        }
        .logo-divider {
          width: 1px;
          height: 28px;
          background: var(--border2);
        }
        .logo-sub {
          font-size: 9px;
          letter-spacing: 0.18em;
          color: var(--dim);
          text-transform: uppercase;
        }
        .header-sep {
          width: 1px;
          height: 32px;
          background: var(--border);
          flex-shrink: 0;
        }
        .header-steps {
          display: flex;
          align-items: center;
          flex: 1;
          min-width: 0;
          overflow: hidden;
          padding: 0 8px;
        }
        .header-step-wrap {
          display: inline-flex;
          align-items: center;
        }
        .hstep {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 0 10px;
          cursor: pointer;
          transition: all 0.2s;
          font-size: 9px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--dim2);
          white-space: nowrap;
          flex-shrink: 1;
          background: transparent;
          border: none;
          font-family: var(--mono);
        }
        .hstep.done {
          color: var(--ok);
        }
        .hstep.active {
          color: var(--accent);
        }
        .hstep-num {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 9px;
          font-weight: 700;
          border: 1px solid var(--dim2);
        }
        .hstep.done .hstep-num {
          background: var(--ok);
          border-color: var(--ok);
          color: #000;
        }
        .hstep.active .hstep-num {
          background: var(--accent);
          border-color: var(--accent);
          color: #000;
          box-shadow: 0 0 8px var(--accent);
        }
        .hstep-arrow {
          color: var(--dim2);
          font-size: 10px;
          margin: 0 2px;
        }
        .header-right {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-left: auto;
          flex-shrink: 0;
        }
        .live-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--ok);
          animation: pdot 1.4s ease-in-out infinite;
        }
        @keyframes pdot {
          0%,
          100% {
            box-shadow: 0 0 0 0 rgba(0, 214, 143, 0.6);
          }
          50% {
            box-shadow: 0 0 0 4px transparent;
          }
        }
        .live-txt {
          font-size: 9px;
          letter-spacing: 0.12em;
          color: var(--ok);
        }
        .ver-tag {
          font-size: 9px;
          letter-spacing: 0.1em;
          color: var(--dim);
          border: 1px solid var(--border2);
          padding: 3px 8px;
          border-radius: 2px;
        }

        #risk-arena-app .body {
          display: grid;
          grid-template-columns: 1fr clamp(300px, 30vw, 400px);
          height: 100%;
          overflow: hidden;
          min-width: 0;
        }
        .wizard {
          display: flex;
          flex-direction: column;
          overflow: hidden;
          min-width: 0;
        }
        .step-bar {
          display: flex;
          align-items: stretch;
          border-bottom: 1px solid var(--border);
          background: var(--surface);
          flex-shrink: 0;
          overflow-x: auto;
        }
        .step-tab {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 10px 14px;
          gap: 4px;
          cursor: pointer;
          border-right: 1px solid var(--border);
          border-bottom: 2px solid transparent;
          transition: all 0.15s;
          min-width: 80px;
          flex-shrink: 0;
          position: relative;
          background: transparent;
          color: inherit;
          font-family: var(--mono);
        }
        .step-tab:hover {
          background: var(--surface2);
        }
        .step-tab.active {
          background: var(--surface2);
          border-bottom-color: var(--accent);
        }
        .step-tab.done {
          border-bottom-color: var(--ok);
        }
        .st-num {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 9px;
          font-weight: 700;
          border: 1px solid var(--dim2);
          color: var(--dim);
        }
        .step-tab.done .st-num {
          background: var(--ok);
          color: #000;
          border-color: var(--ok);
        }
        .step-tab.active .st-num {
          background: var(--accent);
          color: #000;
          border-color: var(--accent);
          box-shadow: 0 0 6px var(--accent);
        }
        .st-label {
          font-size: 8px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--dim);
          white-space: nowrap;
        }
        .step-tab.active .st-label {
          color: var(--accent);
        }
        .step-tab.done .st-label {
          color: var(--ok);
        }
        .step-check {
          position: absolute;
          top: 4px;
          right: 4px;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--ok);
          display: none;
        }
        .step-tab.done .step-check {
          display: block;
        }

        .step-content {
          flex: 1;
          overflow-y: auto;
          padding: 0;
        }
        .step-content::-webkit-scrollbar {
          width: 3px;
        }
        .step-content::-webkit-scrollbar-thumb {
          background: var(--border2);
        }
        .step-panel {
          display: none;
          padding: 24px;
        }
        .step-panel.active {
          display: block;
        }
        .step-head {
          margin-bottom: 24px;
        }
        .step-head-row {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 6px;
        }
        .step-icon {
          width: 36px;
          height: 36px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          flex-shrink: 0;
          background: var(--surface2);
          border: 1px solid var(--border2);
        }
        .step-title {
          font-family: var(--display);
          font-size: 20px;
          font-weight: 800;
          color: var(--bright);
          line-height: 1.1;
        }
        .step-sub {
          font-size: 11px;
          color: var(--dim);
          line-height: 1.6;
          margin-top: 4px;
        }
        .sep {
          height: 1px;
          background: var(--border);
          margin: 20px 0;
        }
        .fg {
          margin-bottom: 18px;
        }
        .fg.full {
          grid-column: 1/-1;
        }
        .fg-label {
          font-size: 9px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--dim);
          margin-bottom: 7px;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .fg-label.slim {
          margin-bottom: 5px;
        }
        .fg-label-inline {
          color: var(--dim);
          font-weight: normal;
          text-transform: none;
          font-size: 9px;
        }
        .fg-req {
          color: var(--danger);
          font-size: 10px;
        }
        .fg-hint {
          font-size: 9px;
          color: var(--dim2);
          margin-top: 5px;
          line-height: 1.5;
        }
        .inp {
          width: 100%;
          background: var(--surface);
          border: 1px solid var(--border2);
          border-radius: 3px;
          padding: 9px 12px;
          font-family: var(--mono);
          font-size: 12px;
          color: var(--bright);
          outline: none;
        }
        .inp:focus {
          border-color: var(--accent);
          box-shadow: 0 0 0 2px rgba(0, 229, 255, 0.06);
        }
        .inp::placeholder {
          color: var(--dim2);
        }
        textarea.inp {
          resize: vertical;
          min-height: 80px;
          line-height: 1.6;
        }
        select.inp {
          cursor: pointer;
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%235a6272'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 10px center;
        }
        .inp-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .inp-grid-3 {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 10px;
        }
        .tag-input-wrap {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          padding: 8px;
          background: var(--surface);
          border: 1px solid var(--border2);
          border-radius: 3px;
          min-height: 42px;
        }
        .tag-input-wrap:focus-within {
          border-color: var(--accent);
        }
        .tag-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 2px 8px;
          border-radius: 10px;
          font-size: 10px;
          background: var(--accent-dim);
          border: 1px solid rgba(0, 229, 255, 0.2);
          color: var(--accent);
        }
        .tag-remove {
          cursor: pointer;
          opacity: 0.6;
          font-size: 12px;
          line-height: 1;
          border: none;
          background: transparent;
          color: inherit;
        }
        .tag-remove:hover {
          opacity: 1;
        }
        .tag-input {
          border: none;
          background: transparent;
          color: var(--bright);
          font-family: var(--mono);
          font-size: 11px;
          outline: none;
          min-width: 120px;
          flex: 1;
        }
        .tag-input::placeholder {
          color: var(--dim2);
        }
        .pill-group {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .pill {
          padding: 5px 12px;
          border-radius: 20px;
          font-size: 10px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          cursor: pointer;
          border: 1px solid var(--border2);
          color: var(--dim);
          background: transparent;
          font-family: var(--mono);
        }
        .pill.selected {
          background: var(--accent-dim);
          border-color: var(--accent);
          color: var(--accent);
        }
        .pill.selected.danger {
          background: var(--danger-dim);
          border-color: var(--danger);
          color: var(--danger);
        }
        .macro-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }
        .macro-card {
          padding: 10px 12px;
          border-radius: 4px;
          cursor: pointer;
          background: var(--surface);
          border: 1px solid var(--border);
          position: relative;
          text-align: left;
          color: inherit;
          font-family: var(--mono);
        }
        .macro-card.selected {
          background: var(--accent-dim);
          border-color: var(--accent);
        }
        .mc-name {
          font-size: 10px;
          font-weight: 700;
          color: var(--bright);
          margin-bottom: 3px;
          letter-spacing: 0.06em;
        }
        .mc-desc {
          font-size: 9px;
          color: var(--dim);
          line-height: 1.4;
        }
        .mc-check {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: var(--accent);
          color: #000;
          font-size: 8px;
          display: none;
          align-items: center;
          justify-content: center;
          font-weight: 700;
        }
        .macro-card.selected .mc-check {
          display: flex;
        }
        .signal-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .sig-chip {
          padding: 4px 10px;
          border-radius: 2px;
          font-size: 10px;
          letter-spacing: 0.06em;
          cursor: pointer;
          border: 1px solid var(--border2);
          color: var(--dim);
          background: transparent;
          font-family: var(--mono);
          text-transform: lowercase;
        }
        .sig-chip.on {
          background: rgba(0, 229, 255, 0.07);
          border-color: rgba(0, 229, 255, 0.35);
          color: var(--accent);
        }
        .seq-list {
          display: flex;
          flex-direction: column;
        }
        .seq-item {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 10px 0;
          border-bottom: 1px solid var(--border);
        }
        .seq-left {
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .seq-num {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: var(--surface2);
          border: 1px solid var(--border2);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 9px;
          font-weight: 700;
          color: var(--dim);
        }
        .seq-line {
          width: 1px;
          flex: 1;
          background: var(--border);
          min-height: 24px;
          margin-top: 4px;
        }
        .seq-body {
          flex: 1;
          min-width: 0;
        }
        .seq-step-name {
          font-size: 10px;
          font-weight: 700;
          color: var(--bright);
          margin-bottom: 5px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }
        .seq-signals {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
        }
        .seq-sig {
          font-size: 9px;
          padding: 2px 7px;
          border-radius: 2px;
          background: var(--surface2);
          border: 1px solid var(--border2);
          color: var(--dim);
        }
        .score-block {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 4px;
          overflow: hidden;
          margin-bottom: 10px;
        }
        .score-header {
          padding: 10px 14px;
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .score-title {
          font-size: 10px;
          font-weight: 700;
          color: var(--bright);
          letter-spacing: 0.06em;
        }
        .score-header-note {
          margin-left: auto;
          font-size: 9px;
          color: var(--dim);
        }
        .score-body {
          padding: 14px;
        }
        .score-empty {
          font-size: 10px;
          color: var(--dim);
          padding: 8px 0;
        }
        .score-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        }
        .score-when {
          font-size: 10px;
          color: var(--dim);
          flex: 1;
          min-width: 0;
        }
        .score-badge {
          font-size: 10px;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 2px;
          background: var(--ok-dim);
          border: 1px solid rgba(0, 214, 143, 0.2);
          color: var(--ok);
        }
        .response-grid {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .resp-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 9px 12px;
          border-radius: 3px;
          border: 1px solid var(--border);
          cursor: pointer;
          background: transparent;
          color: inherit;
          font-family: var(--mono);
        }
        .resp-item.on {
          background: var(--danger-dim);
          border-color: rgba(255, 59, 92, 0.3);
        }
        .resp-icon {
          font-size: 14px;
          width: 20px;
          text-align: center;
        }
        .resp-name {
          font-size: 11px;
          color: var(--text);
        }
        .resp-desc {
          font-size: 9px;
          color: var(--dim);
          margin-top: 1px;
        }
        .resp-check {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          border: 1px solid var(--border2);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 9px;
          flex-shrink: 0;
        }
        .resp-item.on .resp-check {
          background: var(--danger);
          border-color: var(--danger);
          color: #fff;
        }
        .sla-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-top: 14px;
        }
        .sla-cell {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 3px;
          padding: 10px;
        }
        .sla-label {
          font-size: 9px;
          color: var(--dim);
          text-transform: uppercase;
          letter-spacing: 0.1em;
          margin-bottom: 6px;
        }
        .step-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 24px;
          border-top: 1px solid var(--border);
          background: rgba(6, 7, 9, 0.9);
          flex-shrink: 0;
        }
        .nav-btn {
          padding: 9px 20px;
          border-radius: 3px;
          font-family: var(--mono);
          font-size: 11px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          cursor: pointer;
          border: 1px solid;
        }
        .nav-prev {
          background: transparent;
          border-color: var(--border2);
          color: var(--dim);
        }
        .nav-next {
          background: var(--accent-dim);
          border-color: var(--accent);
          color: var(--accent);
          font-weight: 700;
        }
        .nav-compile {
          background: var(--gold);
          border-color: var(--gold);
          color: #000;
          font-weight: 700;
        }
        .full-btn {
          width: 100%;
        }
        .nav-progress {
          font-size: 10px;
          color: var(--dim);
          letter-spacing: 0.08em;
        }
        .preview-panel {
          border-left: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          min-width: 0;
          background: var(--surface);
        }
        .preview-header {
          padding: 12px 16px;
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        .preview-title {
          font-family: var(--display);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--bright);
        }
        .preview-badge {
          margin-left: auto;
          font-size: 9px;
          padding: 2px 8px;
          border-radius: 2px;
          letter-spacing: 0.08em;
          border: 1px solid transparent;
        }
        .preview-badge.status-active {
          background: var(--ok-dim);
          color: var(--ok);
          border-color: rgba(0, 214, 143, 0.2);
        }
        .preview-badge.status-review {
          background: var(--warn-dim);
          color: var(--warn);
          border-color: rgba(255, 173, 31, 0.2);
        }
        .preview-badge.status-draft {
          background: var(--danger-dim);
          color: var(--danger);
          border-color: rgba(255, 59, 92, 0.2);
        }
        .preview-tabs {
          display: flex;
          border-bottom: 1px solid var(--border);
          flex-shrink: 0;
        }
        .ptab {
          flex: 1;
          padding: 9px;
          text-align: center;
          font-size: 9px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--dim);
          cursor: pointer;
          border-bottom: 2px solid transparent;
          background: transparent;
          border-top: none;
          border-left: none;
          border-right: none;
          font-family: var(--mono);
        }
        .ptab.active {
          color: var(--accent);
          border-bottom-color: var(--accent);
        }
        .preview-body {
          flex: 1;
          overflow-y: auto;
          padding: 0;
        }
        .preview-body::-webkit-scrollbar {
          width: 6px;
        }
        .preview-body::-webkit-scrollbar-thumb {
          background: var(--border2);
        }
        .yaml-code {
          font-family: var(--dm);
          font-size: 11px;
          line-height: 1.8;
          padding: 16px;
          white-space: pre;
          color: var(--text);
          overflow-x: auto;
          overflow-y: auto;
          min-height: 100%;
          max-height: calc(100vh - 180px);
        }
        .y-key {
          color: var(--accent);
        }
        .y-str {
          color: var(--ok);
        }
        .y-num {
          color: var(--gold);
        }
        .y-comment {
          color: var(--dim);
          font-style: italic;
        }
        .y-kw {
          color: var(--purple);
        }
        .y-bullet {
          color: var(--danger);
        }
        .y-section {
          font-weight: 700;
        }
        .y-sec-owners,
        .y-sec-tags {
          color: #8fb9ff;
        }
        .y-sec-target {
          color: #ffbe4d;
        }
        .y-sec-hypothesis {
          color: #f18cff;
        }
        .y-sec-predict {
          color: #ff7d8a;
        }
        .y-sec-use {
          color: #7df4ff;
        }
        .y-sec-watch {
          color: #8dffa8;
        }
        .y-sec-sequence {
          color: #ffd780;
        }
        .y-sec-score {
          color: #ff9a4d;
        }
        .y-sec-response {
          color: #9af2ff;
        }
        .val-list {
          padding: 12px 14px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .val-item {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          padding: 7px 10px;
          border-radius: 3px;
          font-size: 10px;
        }
        .val-ok {
          background: var(--ok-dim);
          border: 1px solid rgba(0, 214, 143, 0.15);
        }
        .val-err {
          background: var(--danger-dim);
          border: 1px solid rgba(255, 59, 92, 0.15);
        }
        .val-warn {
          background: var(--warn-dim);
          border: 1px solid rgba(255, 173, 31, 0.15);
        }
        .val-icon {
          flex-shrink: 0;
          font-size: 11px;
          margin-top: 0;
        }
        .val-msg {
          color: var(--text);
          line-height: 1.4;
        }
        .score-preview {
          padding: 14px;
          border-bottom: 1px solid var(--border);
        }
        .sp-label {
          font-size: 9px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--dim);
          margin-bottom: 8px;
        }
        .sp-num {
          font-family: var(--display);
          font-size: 36px;
          font-weight: 800;
          color: var(--gold);
          line-height: 1;
        }
        .sp-bar-track {
          height: 4px;
          background: var(--border2);
          border-radius: 2px;
          margin-top: 8px;
          overflow: hidden;
        }
        .sp-bar-fill {
          height: 100%;
          border-radius: 2px;
          background: linear-gradient(90deg, var(--ok), var(--gold), var(--danger));
        }
        .copy-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          margin: 10px 14px;
          padding: 8px 12px;
          border-radius: 3px;
          cursor: pointer;
          background: transparent;
          border: 1px solid var(--border2);
          color: var(--dim);
          font-family: var(--mono);
          font-size: 10px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          width: calc(100% - 28px);
          justify-content: center;
        }
        .copy-btn.copied {
          color: var(--ok);
          border-color: var(--ok);
        }
        @media (max-width: 1100px) {
          #risk-arena-app .body {
            grid-template-columns: 1fr clamp(260px, 26vw, 340px);
          }
          .hstep .st-label {
            display: none;
          }
        }
        @media (max-width: 820px) {
          #risk-arena-app .body {
            grid-template-columns: 1fr;
          }
          .preview-panel {
            display: none;
          }
          .header-steps {
            display: none;
          }
        }
        @media (max-width: 600px) {
          #risk-arena-app header {
            padding: 0 12px;
            gap: 10px;
          }
          .header-back-btn {
            padding: 5px 8px;
            font-size: 10px;
          }
          .logo {
            font-size: 15px;
          }
          .step-panel {
            padding: 16px;
          }
          .step-nav {
            padding: 12px 16px;
          }
          .inp-grid,
          .inp-grid-3,
          .macro-grid,
          .sla-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

type TagInputProps = {
  label: string;
  placeholder: string;
  group: TagGroup;
  value: string;
  tags: string[];
  hint?: string;
  onChange: (value: string) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>, group: TagGroup) => void;
  onRemove: (group: TagGroup, value: string) => void;
};

function TagInput({ label, placeholder, group, value, tags, hint, onChange, onKeyDown, onRemove }: TagInputProps) {
  return (
    <div className="fg">
      <div className="fg-label">{label}</div>
      <div className="tag-input-wrap">
        {tags.map((item) => (
          <span key={item} className="tag-pill">
            <span>{item}</span>
            <button type="button" className="tag-remove" onClick={() => onRemove(group, item)}>×</button>
          </span>
        ))}
        <input
          className="tag-input"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => onKeyDown(e, group)}
        />
      </div>
      {hint && <div className="fg-hint">{hint}</div>}
    </div>
  );
}
