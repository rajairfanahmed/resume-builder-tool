/**
 * PersonalInfo — Form section for contact details.
 *
 * Phone field now ships with an auto-detected country code:
 *   - On first mount we read `navigator.language` (e.g. "en-PK") and pick
 *     the matching country. The user can change it from the dropdown.
 *   - The dropdown lives inside the phone input so the user just types the
 *     local number — the +CC is prepended automatically when we render the
 *     resume.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { User, Mail, Phone, MapPin, Link2, CodeXml, Globe, Briefcase, ChevronDown } from 'lucide-react';
import { useResume } from '../../context/ResumeContext';
import SectionCard from '../ui/SectionCard';
import Input from '../ui/Input';
import {
  COUNTRIES, detectUserCountry, findCountry, combinePhone, stripDialPrefix,
} from '../../constants/countries';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PersonalInfo = () => {
  const { state, dispatch } = useResume();
  const { personalInfo } = state;

  const handleChange = (field) => (value) => {
    dispatch({ type: 'SET_PERSONAL_INFO', field, value });
  };

  /* ---------- Phone country code ---------- */

  // The selected country is stored on state.personalInfo.phoneCountry (ISO-2).
  // On first mount if no country is set, auto-detect from browser locale.
  const autoDetectedRef = useRef(false);
  useEffect(() => {
    if (autoDetectedRef.current) return;
    if (personalInfo.phoneCountry) {
      autoDetectedRef.current = true;
      return;
    }
    const country = detectUserCountry() || findCountry('US');
    if (country) {
      dispatch({ type: 'SET_PERSONAL_INFO', field: 'phoneCountry', value: country.iso });
    }
    autoDetectedRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const country = findCountry(personalInfo.phoneCountry) || findCountry('US');

  // Display the LOCAL number in the input (without +CC). When the user
  // edits it, we recombine and persist "+CC LOCAL" into state.phone so all
  // renderers consume one canonical value.
  const localPhone = useMemo(
    () => stripDialPrefix(personalInfo.phone || '', country),
    [personalInfo.phone, country],
  );

  const setLocalPhone = (value) => {
    const combined = combinePhone(country, value);
    dispatch({ type: 'SET_PERSONAL_INFO', field: 'phone', value: combined });
  };

  const setPhoneCountry = (iso) => {
    const nextCountry = findCountry(iso) || country;
    dispatch({ type: 'SET_PERSONAL_INFO', field: 'phoneCountry', value: nextCountry.iso });
    // Re-combine with the new country so the stored phone keeps its prefix correct.
    const next = combinePhone(nextCountry, localPhone);
    dispatch({ type: 'SET_PERSONAL_INFO', field: 'phone', value: next });
  };

  const [countryOpen, setCountryOpen] = useState(false);
  const [countryFilter, setCountryFilter] = useState('');
  const countryWrapRef = useRef(null);

  useEffect(() => {
    if (!countryOpen) return;
    const onDocClick = (e) => {
      if (!countryWrapRef.current?.contains(e.target)) setCountryOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [countryOpen]);

  const filteredCountries = useMemo(() => {
    const q = countryFilter.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter((c) =>
      c.name.toLowerCase().includes(q) ||
      c.iso.toLowerCase().includes(q) ||
      c.dial.includes(q),
    );
  }, [countryFilter]);

  /* ---------- Email / LinkedIn validation hints ---------- */

  const emailError =
    personalInfo.email && !EMAIL_REGEX.test(personalInfo.email)
      ? 'Enter a valid email (e.g. name@example.com).'
      : '';
  const linkedInWarning =
    personalInfo.linkedin && !personalInfo.linkedin.toLowerCase().includes('linkedin.com/in/')
      ? 'Use the full URL: linkedin.com/in/yourname'
      : '';

  return (
    <SectionCard
      id="section-personal-info"
      title="Personal Information"
      description="Keep contact details in the body of the resume (not headers or footers) so ATS can parse them."
      icon={User}
      isCompleted={!!personalInfo.name && !!personalInfo.email && !!personalInfo.phone}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          id="personal-name"
          label="Full Name"
          value={personalInfo.name}
          onChange={handleChange('name')}
          placeholder="Raja Irfan Ahmed"
          icon={User}
          autoComplete="name"
          required
          hint="No credentials (e.g. MBA / PhD) next to your name — list them in Certifications."
        />
        <Input
          id="personal-targetTitle"
          label="Target Role / Headline"
          value={personalInfo.targetTitle}
          onChange={handleChange('targetTitle')}
          placeholder="Senior Frontend Engineer"
          icon={Briefcase}
          hint="Appears under your name in Ivy League / Modern templates and improves keyword matching."
        />
        <Input
          id="personal-email"
          label="Email"
          type="email"
          value={personalInfo.email}
          onChange={handleChange('email')}
          placeholder="raja@example.com"
          icon={Mail}
          inputMode="email"
          autoComplete="email"
          required
          error={emailError}
        />

        {/* Phone with country code picker */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="personal-phone"
            className="text-sm font-medium"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            Phone Number
            <span aria-hidden="true" style={{ color: 'var(--color-error)' }}> *</span>
          </label>

          <div className="phone-input-group" ref={countryWrapRef}>
            <button
              type="button"
              className="phone-country-btn"
              onClick={() => setCountryOpen((v) => !v)}
              aria-haspopup="listbox"
              aria-expanded={countryOpen}
              title={`${country.name} (+${country.dial})`}
            >
              <span className="phone-country-flag" aria-hidden="true">{country.flag}</span>
              <span className="phone-country-dial">+{country.dial}</span>
              <ChevronDown size={12} aria-hidden="true" />
            </button>

            <div className="phone-icon-divider" aria-hidden="true">
              <Phone size={14} />
            </div>

            <input
              id="personal-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              className="phone-input-field"
              value={localPhone}
              onChange={(e) => setLocalPhone(e.target.value)}
              placeholder="555 000 0000"
              required
            />

            {countryOpen && (
              <div className="phone-country-menu" role="listbox" aria-label="Country code">
                <input
                  type="text"
                  className="phone-country-search"
                  placeholder="Search country or code"
                  value={countryFilter}
                  onChange={(e) => setCountryFilter(e.target.value)}
                  autoFocus
                />
                <ul className="phone-country-list">
                  {filteredCountries.map((c) => (
                    <li key={c.iso}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={c.iso === country.iso}
                        className="phone-country-option"
                        data-active={c.iso === country.iso}
                        onClick={() => {
                          setPhoneCountry(c.iso);
                          setCountryOpen(false);
                          setCountryFilter('');
                        }}
                      >
                        <span className="phone-country-flag">{c.flag}</span>
                        <span className="phone-country-name">{c.name}</span>
                        <span className="phone-country-dial-small">+{c.dial}</span>
                      </button>
                    </li>
                  ))}
                  {filteredCountries.length === 0 && (
                    <li className="phone-country-empty">No matches</li>
                  )}
                </ul>
              </div>
            )}
          </div>

          <p className="text-xs" style={{ color: 'var(--color-text-muted)', lineHeight: 1.4 }}>
            Country code is auto-detected from your browser. Click the flag to change.
          </p>
        </div>

        <Input
          id="personal-location"
          label="Location"
          value={personalInfo.location}
          onChange={handleChange('location')}
          placeholder="San Francisco, CA"
          icon={MapPin}
          autoComplete="address-level2"
        />
        <Input
          id="personal-linkedin"
          label="LinkedIn"
          value={personalInfo.linkedin}
          onChange={handleChange('linkedin')}
          placeholder="linkedin.com/in/yourname"
          icon={Link2}
          inputMode="url"
          hint={linkedInWarning || 'Use the full URL (linkedin.com/in/...) for better ATS parsing.'}
        />
        <Input
          id="personal-github"
          label="GitHub"
          value={personalInfo.github}
          onChange={handleChange('github')}
          placeholder="github.com/yourname"
          icon={CodeXml}
          inputMode="url"
        />
        <Input
          id="personal-portfolio"
          label="Portfolio / Website"
          value={personalInfo.portfolio}
          onChange={handleChange('portfolio')}
          placeholder="yourname.dev"
          icon={Globe}
          inputMode="url"
          className="sm:col-span-2"
        />
      </div>
    </SectionCard>
  );
};

export default PersonalInfo;
