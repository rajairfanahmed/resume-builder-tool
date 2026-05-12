/**
 * AIProposalCard — a generic "review and accept" card used by every AI
 * action. Renders the streaming AI output side-by-side with Accept / Reject
 * buttons. Nothing is auto-applied; the user is always in control.
 *
 * Props:
 *   title:        string  – heading shown above the proposal
 *   original:     string  – (optional) the original text being replaced
 *   text:         string  – the current proposal text (streamed)
 *   streaming:    bool    – true while tokens are still arriving
 *   error:        string  – (optional) error message
 *   onAccept:     fn(text)→ called when user accepts the proposal
 *   onReject:     fn()   → called when user dismisses
 *   onRegenerate: fn()   → (optional) re-run the prompt
 */

import { Sparkles, Check, X, RefreshCw, AlertTriangle, Loader2 } from 'lucide-react';

const AIProposalCard = ({
  title = 'AI suggestion',
  original,
  text,
  streaming = false,
  error,
  onAccept,
  onReject,
  onRegenerate,
}) => {
  return (
    <div className="ai-proposal" role="region" aria-live="polite">
      <div className="ai-proposal-head">
        <div className="ai-proposal-head-title">
          <Sparkles size={13} />
          {title}
          {streaming && <Loader2 size={12} className="ai-spin" />}
        </div>
        <button type="button" className="ai-proposal-x" onClick={onReject} aria-label="Dismiss">
          <X size={14} />
        </button>
      </div>

      {error ? (
        <div className="ai-proposal-error">
          <AlertTriangle size={13} />
          <span>{error}</span>
        </div>
      ) : (
        <>
          {original && (
            <div className="ai-proposal-original">
              <span className="ai-proposal-label">Current</span>
              <p>{original}</p>
            </div>
          )}
          <div className="ai-proposal-new">
            <span className="ai-proposal-label">Proposed</span>
            <p>{text || (streaming ? '…' : '')}</p>
          </div>
        </>
      )}

      <div className="ai-proposal-actions">
        {onRegenerate && (
          <button
            type="button"
            className="btn btn-ghost btn-xs"
            onClick={onRegenerate}
            disabled={streaming}
            title="Try again"
          >
            <RefreshCw size={12} /> Regenerate
          </button>
        )}
        <div style={{ flex: 1 }} />
        <button type="button" className="btn btn-ghost btn-xs" onClick={onReject}>
          Reject
        </button>
        <button
          type="button"
          className="btn btn-primary btn-xs"
          onClick={() => onAccept?.(text)}
          disabled={streaming || !text}
        >
          <Check size={12} /> Accept
        </button>
      </div>
    </div>
  );
};

export default AIProposalCard;
