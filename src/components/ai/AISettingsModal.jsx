/**
 * AISettingsModal — configure the BYOK (Bring Your Own Key) AI provider.
 *
 * The key + base URL + model are persisted in localStorage under a key
 * separate from resume state, so "Reset Resume" never deletes them.
 *
 * Privacy note: the key is stored locally and the chat request is fired
 * directly from the browser. We warn the user up front.
 */

import { useState } from 'react';
import {
  Sparkles, Key, X, ExternalLink, ShieldCheck, AlertTriangle,
  Eye, EyeOff, Trash2, CheckCircle2, Loader2, PlugZap,
} from 'lucide-react';
import { AI_PRESETS, clearAISettings } from '../../utils/aiSettings';
import { chatComplete } from '../../utils/aiClient';

const AISettingsModal = ({ settings, onChange, onClose }) => {
  const [showKey, setShowKey] = useState(false);
  const [localSettings, setLocalSettings] = useState(settings);
  /* test state: { status: 'idle'|'testing'|'ok'|'fail', message?: string } */
  const [test, setTest] = useState({ status: 'idle' });
  const currentPreset =
    AI_PRESETS.find((p) => localSettings.baseUrl?.startsWith(p.baseUrl)) || AI_PRESETS[0];

  const handleTest = async () => {
    setTest({ status: 'testing' });
    try {
      await chatComplete({
        settings: localSettings,
        messages: [
          { role: 'system', content: 'Reply with exactly: ok' },
          { role: 'user', content: 'ping' },
        ],
        temperature: 0,
        maxTokens: 4,
      });
      setTest({ status: 'ok', message: `Connected to ${localSettings.model}.` });
    } catch (err) {
      setTest({ status: 'fail', message: err?.message || 'Request failed.' });
    }
  };

  const applyPreset = (preset) => {
    setLocalSettings((s) => ({
      ...s,
      baseUrl: preset.baseUrl,
      model: preset.models[0],
    }));
  };

  const save = () => {
    onChange(localSettings);
    onClose?.();
  };

  const handleClear = () => {
    if (!window.confirm('Remove your API key and AI settings from this browser?')) return;
    clearAISettings();
    onChange({ apiKey: '', baseUrl: AI_PRESETS[0].baseUrl, model: AI_PRESETS[0].models[0], enabled: true });
    onClose?.();
  };

  return (
    <div className="onboarding-backdrop" role="dialog" aria-modal="true" aria-labelledby="ai-settings-title">
      <div className="onboarding-card" style={{ maxWidth: 560 }}>
        <button
          type="button"
          onClick={onClose}
          className="ai-modal-close"
          aria-label="Close"
        >
          <X size={16} />
        </button>

        <div className="onboarding-eyebrow">
          <Sparkles size={14} />
          AI assistant
        </div>
        <h2 id="ai-settings-title" className="onboarding-title">Connect your own AI key</h2>
        <p className="onboarding-sub">
          ResumeForge uses your key directly from your browser — we never send it to a server. Pick a provider and paste a key to turn on Write with AI, Improve bullet, and JD tailoring.
        </p>

        {/* Provider presets */}
        <div className="ai-presets">
          {AI_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="ai-preset"
              data-active={currentPreset.id === p.id}
              onClick={() => applyPreset(p)}
            >
              {p.label}
              {p.badge && <span className="ai-preset-badge">{p.badge}</span>}
            </button>
          ))}
        </div>
        {currentPreset.hint && (
          <p className="ai-preset-hint">{currentPreset.hint}</p>
        )}

        {/* Key input */}
        <div className="ai-field">
          <label htmlFor="ai-key" className="ai-field-label">
            <Key size={12} /> API key
          </label>
          <div className="ai-key-row">
            <input
              id="ai-key"
              type={showKey ? 'text' : 'password'}
              className="input-base"
              placeholder={currentPreset.id === 'ollama' ? 'Not needed for local Ollama' : 'sk-…'}
              value={localSettings.apiKey}
              onChange={(e) => setLocalSettings((s) => ({ ...s, apiKey: e.target.value }))}
              autoComplete="off"
              spellCheck="false"
            />
            <button
              type="button"
              className="ai-key-eye"
              onClick={() => setShowKey((v) => !v)}
              aria-label={showKey ? 'Hide key' : 'Show key'}
            >
              {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
          {currentPreset.keyDocsUrl && (
            <a className="ai-field-help" href={currentPreset.keyDocsUrl} target="_blank" rel="noreferrer">
              Get a key from {currentPreset.label} <ExternalLink size={11} />
            </a>
          )}
        </div>

        {/* Base URL */}
        <div className="ai-field">
          <label htmlFor="ai-base-url" className="ai-field-label">Base URL</label>
          <input
            id="ai-base-url"
            type="text"
            className="input-base"
            value={localSettings.baseUrl}
            onChange={(e) => setLocalSettings((s) => ({ ...s, baseUrl: e.target.value }))}
            spellCheck="false"
          />
        </div>

        {/* Model picker */}
        <div className="ai-field">
          <label htmlFor="ai-model" className="ai-field-label">Model</label>
          <input
            id="ai-model"
            type="text"
            className="input-base"
            list="ai-model-suggestions"
            value={localSettings.model}
            onChange={(e) => setLocalSettings((s) => ({ ...s, model: e.target.value }))}
            spellCheck="false"
          />
          <datalist id="ai-model-suggestions">
            {currentPreset.models.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </div>

        {/* Privacy + safety footer */}
        <div className="ai-info-row">
          <ShieldCheck size={14} />
          <div>
            <strong>Stored locally only.</strong> Your key lives in this browser's localStorage and is sent
            directly to the provider you chose. Clear it any time below.
          </div>
        </div>
        <div className="ai-info-row ai-info-warn">
          <AlertTriangle size={14} />
          <div>
            <strong>Don't paste a key on a shared computer.</strong> Anyone with access to this browser could read it.
          </div>
        </div>

        {/* Test connection result */}
        {test.status !== 'idle' && (
          <div
            className={`ai-test-row ${test.status === 'ok' ? 'ai-test-ok' : test.status === 'fail' ? 'ai-test-fail' : ''}`}
            role="status"
          >
            {test.status === 'testing' && <><Loader2 size={13} className="ai-spin" /> Testing connection…</>}
            {test.status === 'ok' && <><CheckCircle2 size={13} /> {test.message}</>}
            {test.status === 'fail' && <><AlertTriangle size={13} /> {test.message}</>}
          </div>
        )}

        <div className="ai-modal-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleClear}>
            <Trash2 size={13} /> Remove key
          </button>
          <div style={{ flex: 1 }} />
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleTest}
            disabled={test.status === 'testing' || (!localSettings.apiKey && !localSettings.baseUrl?.includes('localhost'))}
            title="Send a tiny ping to verify your key and model"
          >
            <PlugZap size={13} /> Test
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={save}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default AISettingsModal;
