/**
 * ResumePreview — single-template (Classic) preview with view toggle,
 * zoom, and accent colour picker.
 */

import { useState } from 'react';
import { Monitor, Smartphone, Minus, Plus, FileText } from 'lucide-react';
import { useResume } from '../../context/ResumeContext';
import { ACCENT_PRESETS } from '../../constants/resumeDefaults';
import ClassicTemplate from './templates/ClassicTemplate';

const ZOOM_STEPS = [50, 60, 75, 90, 100, 110, 125];

const ResumePreview = () => {
  const { state, dispatch } = useResume();
  const {
    personalInfo,
    summary,
    experience,
    education,
    skills,
    projects,
    settings,
  } = state;

  const [view, setView] = useState('desktop');
  const [zoomIdx, setZoomIdx] = useState(4);
  const zoom = ZOOM_STEPS[zoomIdx];

  const accentColor = settings.accentColor || ACCENT_PRESETS[0].value;

  const isEmpty =
    !personalInfo.name &&
    !personalInfo.email &&
    !summary &&
    experience.length === 0 &&
    education.length === 0 &&
    skills.length === 0 &&
    projects.length === 0;

  const setAccent = (color) => {
    dispatch({ type: 'SET_SETTINGS', field: 'accentColor', value: color });
  };

  return (
    <>
      {/* ----- Preview Header (sticky) ----- */}
      <div className="preview-header">
        <p className="preview-title">Resume Preview</p>

        <div className="preview-controls">
          <div className="preview-toggle-group" role="tablist" aria-label="Preview viewport">
            <button
              type="button"
              role="tab"
              className="preview-toggle-btn"
              data-active={view === 'desktop'}
              onClick={() => setView('desktop')}
              aria-label="Desktop preview"
              aria-selected={view === 'desktop'}
            >
              <Monitor size={14} />
            </button>
            <button
              type="button"
              role="tab"
              className="preview-toggle-btn"
              data-active={view === 'mobile'}
              onClick={() => setView('mobile')}
              aria-label="Mobile preview"
              aria-selected={view === 'mobile'}
            >
              <Smartphone size={14} />
            </button>
          </div>

          <div className="preview-zoom" role="group" aria-label="Zoom controls">
            <button
              type="button"
              className="preview-zoom-btn"
              onClick={() => setZoomIdx((i) => Math.max(0, i - 1))}
              disabled={zoomIdx === 0}
              aria-label="Zoom out"
            >
              <Minus size={14} />
            </button>
            <span className="preview-zoom-value">{zoom}%</span>
            <button
              type="button"
              className="preview-zoom-btn"
              onClick={() => setZoomIdx((i) => Math.min(ZOOM_STEPS.length - 1, i + 1))}
              disabled={zoomIdx === ZOOM_STEPS.length - 1}
              aria-label="Zoom in"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* ----- Accent Picker (small toolbar) ----- */}
      <div className="accent-toolbar" role="group" aria-label="Resume accent colour">
        <span className="accent-toolbar-label">Accent</span>
        <div className="accent-picker-swatches">
          {ACCENT_PRESETS.map((c) => (
            <button
              key={c.id}
              type="button"
              className="accent-swatch"
              data-active={accentColor === c.value}
              aria-label={`Use ${c.label} accent`}
              aria-pressed={accentColor === c.value}
              style={{ background: c.value, color: c.value }}
              title={c.label}
              onClick={() => setAccent(c.value)}
            />
          ))}
        </div>
        <span className="accent-toolbar-note">ATS-safe · one-page layout</span>
      </div>

      {/* ----- Scrollable preview stage ----- */}
      <div className="preview-scroll">
        <div className="preview-stage" data-view={view}>
          <div
            className="resume-page"
            id="resume-preview"
            data-template="classic"
            style={{
              transform: `scale(${zoom / 100})`,
              '--resume-accent': accentColor,
            }}
          >
            {isEmpty ? <BlankCanvas /> : <ClassicTemplate state={state} />}
          </div>
        </div>

        <p className="preview-footer">
          ATS-optimized template · Clean formatting · Recruiter-friendly layout
        </p>
      </div>
    </>
  );
};

/* ---------- Empty State ---------- */
const BlankCanvas = () => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      minHeight: '520px',
      color: 'var(--color-text-tertiary)',
      fontFamily: 'var(--font-sans)',
      textAlign: 'center',
    }}
  >
    <div
      style={{
        width: 64,
        height: 64,
        borderRadius: 12,
        background: 'var(--color-bg-tertiary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
      }}
      aria-hidden="true"
    >
      <FileText size={28} style={{ color: 'var(--color-text-muted)' }} />
    </div>
    <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: 6 }}>
      Your resume is a blank canvas
    </p>
    <p style={{ fontSize: '13px', color: 'var(--color-text-tertiary)', maxWidth: 280, lineHeight: 1.5 }}>
      Start adding your information on the left.<br />
      Your resume preview will appear here.
    </p>

    <div style={{ width: '100%', maxWidth: 240, marginTop: 28, opacity: 0.6 }} aria-hidden="true">
      <div style={{ height: 6, background: 'var(--color-bg-tertiary)', borderRadius: 3, marginBottom: 8 }} />
      <div style={{ height: 6, background: 'var(--color-bg-tertiary)', borderRadius: 3, width: '85%', marginBottom: 8 }} />
      <div style={{ height: 6, background: 'var(--color-bg-tertiary)', borderRadius: 3, width: '60%', marginBottom: 16 }} />
      <div style={{ height: 2, background: 'var(--color-bg-tertiary)', marginBottom: 12 }} />
      <div style={{ height: 6, background: 'var(--color-bg-tertiary)', borderRadius: 3, marginBottom: 6 }} />
      <div style={{ height: 6, background: 'var(--color-bg-tertiary)', borderRadius: 3, width: '95%', marginBottom: 6 }} />
      <div style={{ height: 6, background: 'var(--color-bg-tertiary)', borderRadius: 3, width: '70%' }} />
    </div>
  </div>
);

export default ResumePreview;
