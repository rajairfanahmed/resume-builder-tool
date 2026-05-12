/**
 * OnboardingChooser — first-load welcome modal.
 *
 * Shows three options:
 *   1. Start blank
 *   2. Load sample resume
 *   3. Import LinkedIn URL (stub — disabled with "Coming soon")
 *
 * Persists `resumeforge.onboarded` to localStorage once a choice is made
 * so it never reappears unless the user clicks Reset.
 */

import { Sparkles, FileText, Link2 } from 'lucide-react';
import { setOnboarded } from '../../hooks/useLocalStoragePersistence';
import { useResume } from '../../context/ResumeContext';
import { createSampleResume } from '../../constants/sampleResume';

const OnboardingChooser = ({ onClose }) => {
  const { dispatch } = useResume();

  const finish = () => {
    setOnboarded(true);
    onClose?.();
  };

  const startBlank = () => finish();

  const loadSample = () => {
    dispatch({ type: 'LOAD_STATE', state: createSampleResume() });
    finish();
  };

  return (
    <div className="onboarding-backdrop" role="dialog" aria-modal="true" aria-labelledby="onboarding-title">
      <div className="onboarding-card">
        <div className="onboarding-eyebrow">
          <Sparkles size={14} />
          Welcome to ResumeForge
        </div>
        <h2 id="onboarding-title" className="onboarding-title">How would you like to start?</h2>
        <p className="onboarding-sub">
          Pick a starting point — you can switch templates and edit everything at any time.
        </p>

        <div className="onboarding-options">
          <button type="button" className="onboarding-option" onClick={startBlank}>
            <div className="onboarding-option-icon onboarding-option-icon-blank">
              <FileText size={20} />
            </div>
            <div className="onboarding-option-meta">
              <div className="onboarding-option-title">Start blank</div>
              <div className="onboarding-option-desc">A clean slate. Recommended if you have your resume content handy.</div>
            </div>
          </button>

          <button type="button" className="onboarding-option onboarding-option-featured" onClick={loadSample}>
            <div className="onboarding-option-icon onboarding-option-icon-sample">
              <Sparkles size={20} />
            </div>
            <div className="onboarding-option-meta">
              <div className="onboarding-option-title">
                Load sample resume
                <span className="onboarding-badge">Quick start</span>
              </div>
              <div className="onboarding-option-desc">Populates a realistic resume so you can explore templates and ATS scoring instantly.</div>
            </div>
          </button>

          <button type="button" className="onboarding-option" disabled>
            <div className="onboarding-option-icon onboarding-option-icon-linkedin">
              <Link2 size={20} />
            </div>
            <div className="onboarding-option-meta">
              <div className="onboarding-option-title">
                Import from LinkedIn
                <span className="onboarding-badge onboarding-badge-soon">Coming soon</span>
              </div>
              <div className="onboarding-option-desc">Paste your LinkedIn URL and we'll prefill the form.</div>
            </div>
          </button>
        </div>

        <button type="button" className="onboarding-skip" onClick={finish}>
          Skip for now
        </button>
      </div>
    </div>
  );
};

export default OnboardingChooser;
