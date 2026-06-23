import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, Cpu, Zap, Brain, Bot } from 'lucide-react';

/* ── helpers ──────────────────────────────────────────────────── */

// Parse raw Ollama model name into display parts
function parseModel(name) {
  // e.g. "llama3.2:3b", "qwen2.5:7b", "mistral:latest"
  const [base, tag] = name.split(':');
  const parts = base.split(/[-_/]/);
  const family = parts[0].toLowerCase();
  const version = parts.slice(1).join(' ');
  const size = tag && tag !== 'latest' ? tag.toUpperCase() : '';

  return { family, version, size, tag: tag || 'latest', raw: name };
}

// Nice display name
function displayName(name) {
  const { family, version, size } = parseModel(name);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const familyMap = {
    llama:   'Llama',
    qwen:    'Qwen',
    mistral: 'Mistral',
    gemma:   'Gemma',
    phi:     'Phi',
    deepseek:'DeepSeek',
    codellama:'CodeLlama',
    falcon:  'Falcon',
    vicuna:  'Vicuna',
  };
  const display = familyMap[family] || cap(family);
  const ver = version ? ` ${version}` : '';
  return `${display}${ver}`;
}

// Color palette per model family
function modelTheme(family) {
  const themes = {
    llama:    { from: '#f59e0b', to: '#d97706', icon: '🦙', label: 'Meta' },
    qwen:     { from: '#7c3aed', to: '#6d28d9', icon: '🔮', label: 'Alibaba' },
    mistral:  { from: '#0ea5e9', to: '#0284c7', icon: '💨', label: 'Mistral AI' },
    gemma:    { from: '#10b981', to: '#059669', icon: '💎', label: 'Google' },
    phi:      { from: '#ec4899', to: '#db2777', icon: '⚡', label: 'Microsoft' },
    deepseek: { from: '#06b6d4', to: '#0891b2', icon: '🔍', label: 'DeepSeek' },
    codellama:{ from: '#f97316', to: '#ea580c', icon: '💻', label: 'Meta' },
    falcon:   { from: '#8b5cf6', to: '#7c3aed', icon: '🦅', label: 'TII' },
    vicuna:   { from: '#14b8a6', to: '#0d9488', icon: '🦙', label: 'LMSYS' },
  };
  return themes[family] || { from: '#6366f1', to: '#4f46e5', icon: '🤖', label: 'Local' };
}

// Short size label
function sizeLabel(name) {
  const { size } = parseModel(name);
  return size || null;
}

// Speed / quality labels based on size
function modelTags(name) {
  const { size, family } = parseModel(name);
  const tags = [];
  const s = size.toLowerCase();
  if (s.includes('3b') || s.includes('2b') || s.includes('1b')) tags.push({ label: 'Fast', color: '#34d399' });
  if (s.includes('7b') || s.includes('8b')) tags.push({ label: 'Balanced', color: '#60a5fa' });
  if (s.includes('13b') || s.includes('14b') || s.includes('32b') || s.includes('70b')) tags.push({ label: 'Powerful', color: '#a78bfa' });
  if (family === 'codellama' || family === 'deepseek') tags.push({ label: 'Code', color: '#fbbf24' });
  if (family === 'qwen') tags.push({ label: 'Multilingual', color: '#c084fc' });
  if (!tags.length) tags.push({ label: 'General', color: '#94a3b8' });
  return tags;
}

/* ── Component ────────────────────────────────────────────────── */
export default function ModelSwitcher({ models, selectedModel, onSelectModel }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  if (!models.length) {
    return (
      <div className="model-switcher-pill offline">
        <span className="status-dot-red" />
        Ollama offline
      </div>
    );
  }

  const current = selectedModel
    ? { parsed: parseModel(selectedModel), theme: modelTheme(parseModel(selectedModel).family) }
    : null;

  return (
    <div className="model-switcher-wrapper" ref={ref}>
      {/* Trigger button */}
      <button
        className={`model-switcher-trigger ${open ? 'open' : ''}`}
        onClick={() => setOpen(v => !v)}
        id="model-switcher-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {current && (
          <span
            className="model-trigger-icon"
            style={{ background: `linear-gradient(135deg, ${current.theme.from}, ${current.theme.to})` }}
          >
            {current.theme.icon}
          </span>
        )}
        <span className="model-trigger-name">
          {current ? displayName(selectedModel) : 'Select model'}
        </span>
        {current && sizeLabel(selectedModel) && (
          <span className="model-trigger-size">{sizeLabel(selectedModel)}</span>
        )}
        <ChevronDown size={14} className={`chevron ${open ? 'rotate' : ''}`} />
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="model-switcher-dropdown" role="listbox">
          <div className="model-switcher-header">
            <Cpu size={13} />
            <span>Choose a model</span>
            <span className="model-count">{models.length} installed</span>
          </div>

          <div className="model-list">
            {models.map(m => {
              const parsed = parseModel(m.name);
              const theme = modelTheme(parsed.family);
              const isActive = m.name === selectedModel;
              const tags = modelTags(m.name);

              return (
                <button
                  key={m.name}
                  className={`model-card ${isActive ? 'active' : ''}`}
                  onClick={() => { onSelectModel(m.name); setOpen(false); }}
                  role="option"
                  aria-selected={isActive}
                >
                  {/* Left: icon */}
                  <div
                    className="model-card-icon"
                    style={{ background: `linear-gradient(135deg, ${theme.from}, ${theme.to})` }}
                  >
                    {theme.icon}
                  </div>

                  {/* Center: info */}
                  <div className="model-card-info">
                    <div className="model-card-row">
                      <span className="model-card-name">{displayName(m.name)}</span>
                      {sizeLabel(m.name) && (
                        <span
                          className="model-card-size"
                          style={{ background: `${theme.from}22`, color: theme.from, border: `1px solid ${theme.from}44` }}
                        >
                          {sizeLabel(m.name)}
                        </span>
                      )}
                    </div>
                    <div className="model-card-meta">
                      <span className="model-card-provider">{theme.label}</span>
                      <span className="model-card-sep">·</span>
                      <div className="model-card-tags">
                        {tags.map(t => (
                          <span key={t.label} className="model-tag" style={{ color: t.color }}>
                            {t.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right: check */}
                  {isActive && (
                    <div className="model-card-check" style={{ color: theme.from }}>
                      <Check size={15} strokeWidth={2.5} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="model-switcher-footer">
            <Zap size={11} />
            <span>Pull more models with <code>ollama pull &lt;name&gt;</code></span>
          </div>
        </div>
      )}
    </div>
  );
}
