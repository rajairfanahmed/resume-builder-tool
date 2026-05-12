/**
 * ATSScore — Category-based ATS readiness card with click-to-fix actions.
 *
 * Layout:
 *   ┌──────────────────────────────────────────────────────────────┐
 *   │ [Score ring]   ATS Score    [Status]   X issues              │
 *   │                "X / Y passed"                                │
 *   ├──────────────────────────────────────────────────────────────┤
 *   │ CONTENT         50%  ▾                                       │
 *   │   - Quantifying Impact   12 / 12  ✓                          │
 *   │   - Action Verbs          5 /  7  Fix                        │
 *   │ SECTIONS       100%  ▾                                       │
 *   │ ATS ESSENTIALS  89%  ▾                                       │
 *   │ HR RED FLAGS    70%  ▾                                       │
 *   │ SENIORITY       78%  ▾                                       │
 *   │ TAILORING        —   ▾  (not evaluated)                      │
 *   └──────────────────────────────────────────────────────────────┘
 */

import { useState } from 'react';
import {
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  Wand2,
} from 'lucide-react';
import { useATSScore } from '../../hooks/useATSScore';
import { useResume } from '../../context/ResumeContext';
import {
  fixName, fixLinkedInUrl, fixAsciiFold, fixSpelling, applyPatches,
} from '../../utils/autoFixes';
import { highlightField } from '../../hooks/useFieldHighlight';

/* ----- Helpers ----- */
const getStatus = (s) => {
  if (s >= 90) return { label: 'Excellent', key: 'excellent' };
  if (s >= 75) return { label: 'Strong', key: 'strong' };
  if (s >= 60) return { label: 'Good', key: 'good' };
  if (s >= 40) return { label: 'Fair', key: 'fair' };
  return { label: 'Needs Work', key: 'needs-work' };
};

const ringColor = (s) => {
  if (s >= 75) return 'var(--color-success)';
  if (s >= 50) return 'var(--color-warning)';
  return 'var(--color-error)';
};

const pctTone = (pct) => {
  if (pct == null) return 'muted';
  if (pct >= 85) return 'success';
  if (pct >= 70) return 'info';
  if (pct >= 50) return 'warning';
  return 'error';
};

/* ----- Score Ring ----- */
const ScoreRing = ({ score, size = 84, strokeWidth = 7 }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;
  const color = ringColor(score);

  return (
    <div className="score-ring" style={{ width: size, height: size }} aria-hidden="true">
      <svg width={size} height={size}>
        <circle className="score-track" cx={size / 2} cy={size / 2} r={radius} strokeWidth={strokeWidth} />
        <circle
          className="score-fill"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          stroke={color}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="score-value">
        <span className="score-num">{Math.round(score)}</span>
        <span className="score-unit">/ 100</span>
      </div>
    </div>
  );
};

/* ----- Component ----- */
const ATSScore = () => {
  const { score, categories, issues } = useATSScore();
  const { state, dispatch } = useResume();
  const [openCategory, setOpenCategory] = useState(null);

  const status = getStatus(score);

  /* Auto-fix handlers */
  const runFix = (check) => {
    if (!check.fixAction) return;
    const action = check.fixAction;

    let result;
    switch (action) {
      case 'fixName':
        result = fixName(state.personalInfo.name);
        break;
      case 'fixLinkedInUrl':
        result = fixLinkedInUrl(state.personalInfo.linkedin);
        break;
      case 'fixAsciiFold':
        result = fixAsciiFold(state);
        break;
      case 'fixSpelling':
        result = fixSpelling(state);
        break;
      case 'scrollTo':
      default:
        if (check.fixTarget) highlightField(check.fixTarget);
        return;
    }

    if (result?.ok && result.patches?.length) {
      applyPatches(dispatch, result.patches);
      if (check.fixTarget) {
        setTimeout(() => highlightField(check.fixTarget), 100);
      }
    } else if (check.fixTarget) {
      highlightField(check.fixTarget);
    }
  };

  return (
    <div className="ats-card" role="region" aria-label={`ATS score ${score}, ${status.label}`}>
      {/* Top band */}
      <div className="ats-top">
        <ScoreRing score={score} />
        <div className="ats-top-meta">
          <div className="ats-top-row">
            <h2 className="ats-top-title">ATS Score</h2>
            <span className="status-badge" data-status={status.key}>{status.label}</span>
          </div>
          <div className="ats-top-stats">
            <span className="ats-stat">
              <CheckCircle2 size={13} style={{ color: 'var(--color-success)' }} />
              <strong>
                {categories.reduce((a, c) => a + c.passed, 0)} / {categories.reduce((a, c) => a + c.total, 0)}
              </strong>{' '}checks passed
            </span>
            {issues > 0 && (
              <span className="ats-stat ats-stat-issues">
                <AlertCircle size={13} />
                {issues} issue{issues === 1 ? '' : 's'} to fix
              </span>
            )}
          </div>
          <p className="ats-top-hint">
            Click a category to expand. Use “Fix” buttons to apply safe, automatic improvements.
          </p>
        </div>
      </div>

      {/* Category rows */}
      <div className="ats-category-list">
        {categories.map((cat) => {
          const open = openCategory === cat.id;
          const tone = pctTone(cat.pct);
          const notEvaluated = cat.pct == null;
          return (
            <div key={cat.id} className="ats-category" data-open={open}>
              <button
                type="button"
                className="ats-category-row"
                onClick={() => setOpenCategory(open ? null : cat.id)}
                aria-expanded={open}
              >
                <span className="ats-category-label">{cat.label.toUpperCase()}</span>
                <span className="ats-category-meta">
                  <span className={`ats-pill ats-pill-${tone}`}>
                    {notEvaluated ? '—' : `${cat.pct}%`}
                  </span>
                  <ChevronDown size={14} className="ats-category-chevron" />
                </span>
              </button>

              {open && (
                <div className="ats-category-body">
                  {notEvaluated && (
                    <div className="ats-note">
                      <Info size={13} aria-hidden="true" />
                      <span>Paste a job description below to evaluate this category.</span>
                    </div>
                  )}
                  {cat.checks.map((check) => {
                    const passed = check.score >= 0.85 && !check.notEvaluated;
                    const severity = check.severity || (passed ? 'ok' : 'warning');
                    return (
                      <div key={check.id} className="ats-check-row" data-severity={severity}>
                        <span className="ats-check-icon" aria-hidden="true">
                          {check.notEvaluated ? <Info size={14} /> :
                            passed ? <CheckCircle2 size={14} /> :
                            severity === 'error' ? <AlertCircle size={14} /> :
                            <AlertTriangle size={14} />}
                        </span>
                        <div className="ats-check-body">
                          <div className="ats-check-head">
                            <span className="ats-check-name">{check.name}</span>
                            <span className="ats-check-score">
                              {check.notEvaluated ? 'Not evaluated' : `${Math.round(check.score * check.weight)} / ${check.weight}`}
                            </span>
                          </div>
                          {check.suggestions.map((s, i) => (
                            <p key={i} className="ats-check-suggestion">{s}</p>
                          ))}
                        </div>
                        {!passed && check.fixAction && !check.notEvaluated && (
                          <button
                            type="button"
                            className="ats-fix-btn"
                            onClick={() => runFix(check)}
                            title={check.fixAction === 'scrollTo'
                              ? 'Jump to the field that needs your attention'
                              : 'Apply a safe, automatic fix'}
                          >
                            <Wand2 size={11} />
                            {check.fixAction === 'scrollTo' ? 'Show me' : 'Fix'}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ATSScore;
