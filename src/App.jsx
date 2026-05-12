/**
 * App — ResumeForge Root Layout
 *
 * Desktop:
 *   ┌────────────────────────────────────────────────────────────┐
 *   │ Header: Brand · Mode · Reset · Export PDF                  │
 *   ├──────────┬────────────────────────┬───────────────────────┤
 *   │ Sidebar  │ Builder (ATS + Forms)  │ Resume Preview        │
 *   │ Nav +    │                        │ + zoom + view toggle  │
 *   │ Strength │                        │                       │
 *   └──────────┴────────────────────────┴───────────────────────┘
 *
 * Tablet / Mobile:
 *   - Brand header collapses to compact form
 *   - Bottom navigation: Home (builder), Preview, Tips, Profile
 *   - Horizontal section pills replace the side nav
 */

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  FileText,
  Eye,
  User,
  Briefcase,
  GraduationCap,
  Wrench,
  FolderGit2,
  Award,
  Globe2,
  Trophy,
  BarChart3,
  RotateCcw,
  Home,
  Lightbulb,
  Sparkles,
  ChevronRight,
  Save,
} from 'lucide-react';
import { useResume } from './context/ResumeContext';
import { getOnboarded, setOnboarded, formatRelativeTime } from './hooks/useLocalStoragePersistence';
import { useAISettings } from './hooks/useAISettings';
import { createSampleResume } from './constants/sampleResume';
import OnboardingChooser from './components/onboarding/OnboardingChooser';
import AISettingsModal from './components/ai/AISettingsModal';
import HelpHint from './components/ui/HelpHint';

// Form sections
import PersonalInfo from './components/form/PersonalInfo';
import Summary from './components/form/Summary';
import Experience from './components/form/Experience';
import Education from './components/form/Education';
import Skills from './components/form/Skills';
import Projects from './components/form/Projects';
import Certifications from './components/form/Certifications';
import LanguagesSection from './components/form/Languages';
import Accomplishments from './components/form/Accomplishments';

// Preview & ATS
import ResumePreview from './components/preview/ResumePreview';
import ATSScore from './components/ats/ATSScore';
import KeywordGap from './components/ats/KeywordGap';

// PDF & UI
import DownloadPDF from './components/pdf/DownloadPDF';
import Button from './components/ui/Button';

/* -----------------------------------------------------------------------
   Navigation Items
   ----------------------------------------------------------------------- */
const NAV_ITEMS = [
  { id: 'section-personal-info', label: 'Personal', icon: User, key: 'personalInfo' },
  { id: 'section-summary', label: 'Summary', icon: FileText, key: 'summary' },
  { id: 'section-experience', label: 'Experience', icon: Briefcase, key: 'experience' },
  { id: 'section-education', label: 'Education', icon: GraduationCap, key: 'education' },
  { id: 'section-skills', label: 'Skills', icon: Wrench, key: 'skills' },
  { id: 'section-projects', label: 'Projects', icon: FolderGit2, key: 'projects' },
  { id: 'section-certifications', label: 'Certs', icon: Award, key: 'certifications' },
  { id: 'section-languages', label: 'Languages', icon: Globe2, key: 'languages' },
  { id: 'section-accomplishments', label: 'Awards', icon: Trophy, key: 'accomplishments' },
];

/* -----------------------------------------------------------------------
   Mobile Tips (ATS guidance)
   ----------------------------------------------------------------------- */
const MOBILE_TIPS = [
  {
    icon: FileText,
    title: 'Use standard headings',
    desc: 'Stick to "Work Experience", "Education", "Skills". Creative headings can confuse ATS parsers.',
  },
  {
    icon: Sparkles,
    title: 'Match the job description',
    desc: 'Borrow exact keywords (e.g. "React", "REST API") and weave them into your bullet points.',
  },
  {
    icon: BarChart3,
    title: 'Quantify your impact',
    desc: 'Replace "Worked on dashboards" with "Built a dashboard used by 12K users, cutting reporting time 40%".',
  },
  {
    icon: User,
    title: 'Keep contact in the body',
    desc: 'Name, email, phone, and LinkedIn belong in the body — not the header or footer.',
  },
  {
    icon: Briefcase,
    title: 'Reverse chronological order',
    desc: 'List your most recent role first. ATS and recruiters both scan top-down.',
  },
  {
    icon: Lightbulb,
    title: 'Avoid tables and graphics',
    desc: 'Skip columns, icons, charts, and skill bars in the exported resume — ATS struggles with them.',
  },
];

/* -----------------------------------------------------------------------
   App Component
   ----------------------------------------------------------------------- */
function App() {
  const { state, dispatch, lastSavedAt } = useResume();
  const ai = useAISettings();
  const [showAISettings, setShowAISettings] = useState(false);
  const [mobileTab, setMobileTab] = useState('builder');
  const [activeSection, setActiveSection] = useState('section-personal-info');
  const editorRef = useRef(null);
  const isScrollingRef = useRef(false);

  const isStateEmpty = useMemo(() => (
    !state.personalInfo.name &&
    !state.personalInfo.email &&
    !state.summary &&
    state.experience.length === 0 &&
    state.education.length === 0 &&
    state.skills.length === 0 &&
    state.projects.length === 0
  ), [state]);

  const [showOnboarding, setShowOnboarding] = useState(() => !getOnboarded() && isStateEmpty);

  /* Re-render the "Saved · 2s ago" label every 5s without saving */
  const [, setSavedTick] = useState(0);
  useEffect(() => {
    if (!lastSavedAt) return;
    const id = setInterval(() => setSavedTick((n) => n + 1), 5000);
    return () => clearInterval(id);
  }, [lastSavedAt]);

  /* ----- Track active section by scroll position ----- */
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;

    let timeoutId;
    const handleScroll = () => {
      if (isScrollingRef.current) return;
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        const sections = NAV_ITEMS
          .map((item) => document.getElementById(item.id))
          .filter(Boolean);

        let currentSection = activeSection;
        let minDistance = Infinity;
        const editorRect = editor.getBoundingClientRect();

        sections.forEach((section) => {
          const rect = section.getBoundingClientRect();
          const distance = Math.abs(rect.top - editorRect.top - 100);
          if (distance < minDistance) {
            minDistance = distance;
            currentSection = section.id;
          }
        });
        if (currentSection !== activeSection) setActiveSection(currentSection);
      }, 60);
    };

    editor.addEventListener('scroll', handleScroll);
    return () => {
      editor.removeEventListener('scroll', handleScroll);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [activeSection]);

  const scrollToSection = useCallback((sectionId) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    isScrollingRef.current = true;
    setActiveSection(sectionId);
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => { isScrollingRef.current = false; }, 800);
  }, []);

  const handleReset = () => {
    if (window.confirm('Reset all resume data? This action cannot be undone.')) {
      dispatch({ type: 'RESET_ALL' });
      setOnboarded(false);
      setShowOnboarding(true);
    }
  };

  const handleLoadSample = () => {
    if (!isStateEmpty) {
      if (!window.confirm('Loading the sample will overwrite your current resume. Continue?')) return;
    }
    dispatch({ type: 'LOAD_STATE', state: createSampleResume() });
    setOnboarded(true);
    setShowOnboarding(false);
  };

  /* ----- Section completion (for sidebar checkmarks + profile strength) ----- */
  const completion = useMemo(() => {
    const c = {
      personalInfo: !!(state.personalInfo.name && state.personalInfo.email && state.personalInfo.phone),
      summary: state.summary.trim().length >= 50,
      experience: state.experience.some((e) => e.title && e.company),
      education: state.education.some((e) => e.degree && e.school),
      skills: state.skills.some((s) => s.category && s.items.length > 0),
      projects: state.projects.some((p) => p.name),
      certifications: state.certifications.some((c) => c.name),
      languages: state.languages.some((l) => l.language),
      accomplishments: state.accomplishments.some((a) => a.text.trim()),
    };
    const completed = Object.values(c).filter(Boolean).length;
    const total = Object.keys(c).length;
    return { ...c, completed, total, pct: Math.round((completed / total) * 100) };
  }, [state]);

  const profileStrengthMessage = useMemo(() => {
    if (completion.pct >= 90) return 'Excellent! Your resume looks recruiter-ready.';
    if (completion.pct >= 60) return 'Looking great. Fill in a couple more sections to stand out.';
    if (completion.pct >= 30) return 'Good start. Complete more sections to boost your score.';
    return 'Add your basics to start building a strong resume.';
  }, [completion.pct]);

  const handleModeChange = (e) => {
    dispatch({ type: 'SET_SETTINGS', field: 'mode', value: e.target.value });
  };

  return (
    <>
      {showOnboarding && <OnboardingChooser onClose={() => setShowOnboarding(false)} />}
      {showAISettings && (
        <AISettingsModal
          settings={ai.settings}
          onChange={(next) => ai.update(next)}
          onClose={() => setShowAISettings(false)}
        />
      )}
    <div className="app-shell">
      {/* ============================================================
          App Header
          ============================================================ */}
      <header className="app-header" role="banner">
        <div className="app-brand">
          <div className="app-brand-logo" aria-hidden="true">R</div>
          <div>
            <h1 className="app-brand-title">ResumeForge</h1>
            <p className="app-brand-sub">ATS Friendly Resume Builder</p>
          </div>
        </div>

        <div className="header-actions">
          {lastSavedAt && (
            <span className="saved-pill hidden-sm-down" title="Autosaved to your browser">
              <Save size={11} aria-hidden="true" />
              {formatRelativeTime(lastSavedAt)}
            </span>
          )}

          <div className="mode-select-wrap" title="Resume layout style">
            <BarChart3 size={14} className="mode-select-icon" aria-hidden="true" />
            <select
              id="mode-select"
              className="mode-select"
              value={state.settings.mode}
              onChange={handleModeChange}
              aria-label="Choose resume style: experienced or fresher"
            >
              <option value="experienced">Experienced</option>
              <option value="fresher">Fresher</option>
            </select>
            <HelpHint text="Experienced leads with Work Experience. Fresher leads with Education and is best for students or recent graduates." />
          </div>

          <Button size="sm" variant="ghost" icon={Sparkles} onClick={handleLoadSample} title="Load a realistic sample resume">
            <span className="hidden-sm-down">Sample</span>
          </Button>

          <button
            type="button"
            className="ai-header-btn"
            data-ready={ai.ready}
            onClick={() => setShowAISettings(true)}
            title={ai.ready ? `AI connected · ${ai.settings.model}` : 'Connect your AI key to enable Write with AI'}
          >
            <span className="ai-header-dot" aria-hidden="true" />
            <Sparkles size={12} />
            <span className="hidden-sm-down">{ai.ready ? 'AI on' : 'AI off'}</span>
          </button>

          <Button size="sm" variant="secondary" icon={RotateCcw} onClick={handleReset} aria-label="Reset all resume data">
            <span className="hidden-sm-down">Reset</span>
          </Button>

          <DownloadPDF />
        </div>
      </header>

      {/* ============================================================
          Mobile section pills (only when on Builder tab)
          ============================================================ */}
      {mobileTab === 'builder' && (
        <nav className="section-pills" aria-label="Resume sections">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className="section-pill"
              data-active={activeSection === item.id}
              onClick={() => scrollToSection(item.id)}
              type="button"
            >
              <item.icon size={13} />
              {item.label}
            </button>
          ))}
        </nav>
      )}

      {/* ============================================================
          Main Content
          ============================================================ */}
      <main className="app-main" role="main">
        {/* ---------- Sidebar (desktop) ---------- */}
        <aside className="sidebar-nav" aria-label="Resume navigation">
          <div className="sidebar-list">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              const done = completion[item.key];
              return (
                <button
                  key={item.id}
                  type="button"
                  className="sidebar-item"
                  data-active={isActive}
                  onClick={() => scrollToSection(item.id)}
                  aria-current={isActive ? 'true' : undefined}
                >
                  <item.icon size={16} className="sidebar-icon" />
                  <span className="sidebar-label">{item.label}</span>
                  <span className="sidebar-status" aria-hidden="true">
                    {done ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" fill="var(--color-success-soft)" />
                        <path d="M8 12.5l2.5 2.5L16 9.5" stroke="var(--color-success)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : (
                      <span className="sidebar-status-dot" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="profile-strength" role="status" aria-live="polite">
            <div className="profile-strength-title">
              <TrendingIcon /> Profile Strength
            </div>
            <p className="profile-strength-msg">{profileStrengthMessage}</p>
            <div className="profile-strength-bar" aria-hidden="true">
              <div className="profile-strength-fill" style={{ width: `${completion.pct}%` }} />
            </div>
            <p className="profile-strength-count">
              {completion.completed} of {completion.total} sections complete
            </p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ width: '100%' }}
              onClick={() => {
                const first = NAV_ITEMS.find((n) => !completion[n.key]);
                if (first) scrollToSection(first.id);
              }}
            >
              <Lightbulb size={14} />
              View Suggestions
            </button>
          </div>
        </aside>

        {/* ---------- Editor / Builder ---------- */}
        <section
          ref={editorRef}
          className="editor-panel mobile-panel"
          data-mobile-active={mobileTab === 'builder'}
          aria-label="Resume builder"
        >
          <div className="editor-inner">
            <ATSScore />

            <PersonalInfo />
            <Summary />
            <Experience />
            <Education />
            <Skills />
            <Projects />
            <Certifications />
            <LanguagesSection />
            <Accomplishments />

            <KeywordGap />
          </div>
        </section>

        {/* ---------- Preview ---------- */}
        <section
          className="preview-panel mobile-panel"
          data-mobile-active={mobileTab === 'preview'}
          aria-label="Resume preview"
        >
          <ResumePreview />
        </section>

        {/* ---------- Tips (mobile only) ---------- */}
        <section
          className="editor-panel mobile-only-panel"
          data-mobile-active={mobileTab === 'tips'}
          aria-label="ATS tips"
        >
          <div className="editor-inner">
            <div className="clean-card" style={{ padding: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <Lightbulb size={16} style={{ color: 'var(--color-warning)' }} />
                <h2 style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                  ATS Resume Tips
                </h2>
              </div>
              <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-tertiary)', marginBottom: '0.75rem' }}>
                Quick rules that help your resume parse correctly and stay recruiter friendly.
              </p>
              <div className="tips-list">
                {MOBILE_TIPS.map((t, i) => (
                  <div className="tip-card" key={i}>
                    <div className="tip-card-icon"><t.icon size={16} /></div>
                    <div>
                      <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>{t.title}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--color-text-tertiary)', marginTop: 2 }}>{t.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Profile (mobile only) ---------- */}
        <section
          className="editor-panel mobile-only-panel"
          data-mobile-active={mobileTab === 'profile'}
          aria-label="Profile completion"
        >
          <div className="editor-inner">
            <div className="clean-card" style={{ padding: '1rem' }}>
              <h2 style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                Profile Strength
              </h2>
              <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-tertiary)', marginTop: 4, marginBottom: 12 }}>
                {profileStrengthMessage}
              </p>
              <div className="profile-strength-bar" aria-hidden="true">
                <div className="profile-strength-fill" style={{ width: `${completion.pct}%` }} />
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--color-text-tertiary)', marginTop: 8 }}>
                {completion.completed} of {completion.total} sections complete · {completion.pct}%
              </p>
              <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>
                {NAV_ITEMS.map((item) => {
                  const done = completion[item.key];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => { setMobileTab('builder'); setTimeout(() => scrollToSection(item.id), 60); }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '10px 12px',
                        background: 'transparent',
                        border: '1px solid var(--color-border-default)',
                        borderRadius: 'var(--radius-md)',
                        cursor: 'pointer',
                        color: 'var(--color-text-primary)',
                        fontSize: '0.8125rem',
                        textAlign: 'left',
                      }}
                    >
                      <item.icon size={15} style={{ color: 'var(--color-text-tertiary)' }} />
                      <span style={{ flex: 1 }}>{item.label}</span>
                      <span style={{ fontSize: '0.6875rem', color: done ? 'var(--color-success)' : 'var(--color-text-muted)', fontWeight: 600 }}>
                        {done ? 'Complete' : 'Incomplete'}
                      </span>
                      <ChevronRight size={14} style={{ color: 'var(--color-text-muted)' }} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ============================================================
          Mobile Bottom Navigation
          ============================================================ */}
      <nav className="mobile-bottom-nav" aria-label="App navigation">
        <button
          type="button"
          className="mobile-bottom-btn"
          data-active={mobileTab === 'builder'}
          onClick={() => setMobileTab('builder')}
          aria-label="Resume builder"
        >
          <Home size={20} />
          <span>Home</span>
        </button>
        <button
          type="button"
          className="mobile-bottom-btn"
          data-active={mobileTab === 'preview'}
          onClick={() => setMobileTab('preview')}
          aria-label="Resume preview"
        >
          <Eye size={20} />
          <span>Preview</span>
        </button>
        <button
          type="button"
          className="mobile-bottom-btn"
          data-active={mobileTab === 'tips'}
          onClick={() => setMobileTab('tips')}
          aria-label="Resume tips"
        >
          <Lightbulb size={20} />
          <span>Tips</span>
        </button>
        <button
          type="button"
          className="mobile-bottom-btn"
          data-active={mobileTab === 'profile'}
          onClick={() => setMobileTab('profile')}
          aria-label="Profile completion"
        >
          <User size={20} />
          <span>Profile</span>
        </button>
      </nav>

      {/* Mobile-only panel visibility (kept inline for proximity to JSX) */}
      <style>{`
        .hidden-sm-down { display: inline-flex; align-items: center; }
        .mobile-only-panel { display: none; }
        @media (max-width: 768px) {
          .hidden-sm-down { display: none; }
          .mobile-panel[data-mobile-active="false"] { display: none !important; }
          .mobile-only-panel[data-mobile-active="true"] { display: block; flex: 1; }
        }
      `}</style>
    </div>
    </>
  );
}

function TrendingIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--color-accent-primary)' }}>
      <polyline points="3 17 9 11 13 15 21 7" />
      <polyline points="14 7 21 7 21 14" />
    </svg>
  );
}

export default App;
