/**
 * Country dial codes used by the phone-number picker in PersonalInfo.
 *
 * Each entry has:
 *   - iso:  ISO-3166-1 alpha-2 code
 *   - name: display name
 *   - dial: international dialing code (without leading +)
 *   - flag: flag emoji (purely visual)
 *
 * Sorted alphabetically by display name; the top of the list contains a
 * few high-traffic countries first so picker default scrolling stays close
 * to common picks.
 */

export const COUNTRIES = [
  // Common picks pinned at the top for quick selection
  { iso: 'US', name: 'United States',     dial: '1',   flag: '🇺🇸' },
  { iso: 'GB', name: 'United Kingdom',    dial: '44',  flag: '🇬🇧' },
  { iso: 'CA', name: 'Canada',            dial: '1',   flag: '🇨🇦' },
  { iso: 'AU', name: 'Australia',         dial: '61',  flag: '🇦🇺' },
  { iso: 'IN', name: 'India',             dial: '91',  flag: '🇮🇳' },
  { iso: 'PK', name: 'Pakistan',          dial: '92',  flag: '🇵🇰' },
  { iso: 'AE', name: 'United Arab Emirates', dial: '971', flag: '🇦🇪' },
  { iso: 'DE', name: 'Germany',           dial: '49',  flag: '🇩🇪' },
  // Rest alphabetical
  { iso: 'AF', name: 'Afghanistan',       dial: '93',  flag: '🇦🇫' },
  { iso: 'AL', name: 'Albania',           dial: '355', flag: '🇦🇱' },
  { iso: 'DZ', name: 'Algeria',           dial: '213', flag: '🇩🇿' },
  { iso: 'AR', name: 'Argentina',         dial: '54',  flag: '🇦🇷' },
  { iso: 'AM', name: 'Armenia',           dial: '374', flag: '🇦🇲' },
  { iso: 'AT', name: 'Austria',           dial: '43',  flag: '🇦🇹' },
  { iso: 'AZ', name: 'Azerbaijan',        dial: '994', flag: '🇦🇿' },
  { iso: 'BH', name: 'Bahrain',           dial: '973', flag: '🇧🇭' },
  { iso: 'BD', name: 'Bangladesh',        dial: '880', flag: '🇧🇩' },
  { iso: 'BY', name: 'Belarus',           dial: '375', flag: '🇧🇾' },
  { iso: 'BE', name: 'Belgium',           dial: '32',  flag: '🇧🇪' },
  { iso: 'BO', name: 'Bolivia',           dial: '591', flag: '🇧🇴' },
  { iso: 'BA', name: 'Bosnia & Herzegovina', dial: '387', flag: '🇧🇦' },
  { iso: 'BR', name: 'Brazil',            dial: '55',  flag: '🇧🇷' },
  { iso: 'BG', name: 'Bulgaria',          dial: '359', flag: '🇧🇬' },
  { iso: 'KH', name: 'Cambodia',          dial: '855', flag: '🇰🇭' },
  { iso: 'CM', name: 'Cameroon',          dial: '237', flag: '🇨🇲' },
  { iso: 'CL', name: 'Chile',             dial: '56',  flag: '🇨🇱' },
  { iso: 'CN', name: 'China',             dial: '86',  flag: '🇨🇳' },
  { iso: 'CO', name: 'Colombia',          dial: '57',  flag: '🇨🇴' },
  { iso: 'CR', name: 'Costa Rica',        dial: '506', flag: '🇨🇷' },
  { iso: 'HR', name: 'Croatia',           dial: '385', flag: '🇭🇷' },
  { iso: 'CY', name: 'Cyprus',            dial: '357', flag: '🇨🇾' },
  { iso: 'CZ', name: 'Czech Republic',    dial: '420', flag: '🇨🇿' },
  { iso: 'DK', name: 'Denmark',           dial: '45',  flag: '🇩🇰' },
  { iso: 'EC', name: 'Ecuador',           dial: '593', flag: '🇪🇨' },
  { iso: 'EG', name: 'Egypt',             dial: '20',  flag: '🇪🇬' },
  { iso: 'EE', name: 'Estonia',           dial: '372', flag: '🇪🇪' },
  { iso: 'ET', name: 'Ethiopia',          dial: '251', flag: '🇪🇹' },
  { iso: 'FI', name: 'Finland',           dial: '358', flag: '🇫🇮' },
  { iso: 'FR', name: 'France',            dial: '33',  flag: '🇫🇷' },
  { iso: 'GE', name: 'Georgia',           dial: '995', flag: '🇬🇪' },
  { iso: 'GH', name: 'Ghana',             dial: '233', flag: '🇬🇭' },
  { iso: 'GR', name: 'Greece',            dial: '30',  flag: '🇬🇷' },
  { iso: 'HK', name: 'Hong Kong',         dial: '852', flag: '🇭🇰' },
  { iso: 'HU', name: 'Hungary',           dial: '36',  flag: '🇭🇺' },
  { iso: 'IS', name: 'Iceland',           dial: '354', flag: '🇮🇸' },
  { iso: 'ID', name: 'Indonesia',         dial: '62',  flag: '🇮🇩' },
  { iso: 'IR', name: 'Iran',              dial: '98',  flag: '🇮🇷' },
  { iso: 'IQ', name: 'Iraq',              dial: '964', flag: '🇮🇶' },
  { iso: 'IE', name: 'Ireland',           dial: '353', flag: '🇮🇪' },
  { iso: 'IL', name: 'Israel',            dial: '972', flag: '🇮🇱' },
  { iso: 'IT', name: 'Italy',             dial: '39',  flag: '🇮🇹' },
  { iso: 'JP', name: 'Japan',             dial: '81',  flag: '🇯🇵' },
  { iso: 'JO', name: 'Jordan',            dial: '962', flag: '🇯🇴' },
  { iso: 'KZ', name: 'Kazakhstan',        dial: '7',   flag: '🇰🇿' },
  { iso: 'KE', name: 'Kenya',             dial: '254', flag: '🇰🇪' },
  { iso: 'KW', name: 'Kuwait',            dial: '965', flag: '🇰🇼' },
  { iso: 'LV', name: 'Latvia',            dial: '371', flag: '🇱🇻' },
  { iso: 'LB', name: 'Lebanon',           dial: '961', flag: '🇱🇧' },
  { iso: 'LT', name: 'Lithuania',         dial: '370', flag: '🇱🇹' },
  { iso: 'LU', name: 'Luxembourg',        dial: '352', flag: '🇱🇺' },
  { iso: 'MY', name: 'Malaysia',          dial: '60',  flag: '🇲🇾' },
  { iso: 'MT', name: 'Malta',             dial: '356', flag: '🇲🇹' },
  { iso: 'MX', name: 'Mexico',            dial: '52',  flag: '🇲🇽' },
  { iso: 'MA', name: 'Morocco',           dial: '212', flag: '🇲🇦' },
  { iso: 'NP', name: 'Nepal',             dial: '977', flag: '🇳🇵' },
  { iso: 'NL', name: 'Netherlands',       dial: '31',  flag: '🇳🇱' },
  { iso: 'NZ', name: 'New Zealand',       dial: '64',  flag: '🇳🇿' },
  { iso: 'NG', name: 'Nigeria',           dial: '234', flag: '🇳🇬' },
  { iso: 'NO', name: 'Norway',            dial: '47',  flag: '🇳🇴' },
  { iso: 'OM', name: 'Oman',              dial: '968', flag: '🇴🇲' },
  { iso: 'PA', name: 'Panama',            dial: '507', flag: '🇵🇦' },
  { iso: 'PE', name: 'Peru',              dial: '51',  flag: '🇵🇪' },
  { iso: 'PH', name: 'Philippines',       dial: '63',  flag: '🇵🇭' },
  { iso: 'PL', name: 'Poland',            dial: '48',  flag: '🇵🇱' },
  { iso: 'PT', name: 'Portugal',          dial: '351', flag: '🇵🇹' },
  { iso: 'QA', name: 'Qatar',             dial: '974', flag: '🇶🇦' },
  { iso: 'RO', name: 'Romania',           dial: '40',  flag: '🇷🇴' },
  { iso: 'RU', name: 'Russia',            dial: '7',   flag: '🇷🇺' },
  { iso: 'SA', name: 'Saudi Arabia',      dial: '966', flag: '🇸🇦' },
  { iso: 'RS', name: 'Serbia',            dial: '381', flag: '🇷🇸' },
  { iso: 'SG', name: 'Singapore',         dial: '65',  flag: '🇸🇬' },
  { iso: 'SK', name: 'Slovakia',          dial: '421', flag: '🇸🇰' },
  { iso: 'SI', name: 'Slovenia',          dial: '386', flag: '🇸🇮' },
  { iso: 'ZA', name: 'South Africa',      dial: '27',  flag: '🇿🇦' },
  { iso: 'KR', name: 'South Korea',       dial: '82',  flag: '🇰🇷' },
  { iso: 'ES', name: 'Spain',             dial: '34',  flag: '🇪🇸' },
  { iso: 'LK', name: 'Sri Lanka',         dial: '94',  flag: '🇱🇰' },
  { iso: 'SE', name: 'Sweden',            dial: '46',  flag: '🇸🇪' },
  { iso: 'CH', name: 'Switzerland',       dial: '41',  flag: '🇨🇭' },
  { iso: 'TW', name: 'Taiwan',            dial: '886', flag: '🇹🇼' },
  { iso: 'TZ', name: 'Tanzania',          dial: '255', flag: '🇹🇿' },
  { iso: 'TH', name: 'Thailand',          dial: '66',  flag: '🇹🇭' },
  { iso: 'TR', name: 'Turkey',            dial: '90',  flag: '🇹🇷' },
  { iso: 'UA', name: 'Ukraine',           dial: '380', flag: '🇺🇦' },
  { iso: 'UY', name: 'Uruguay',           dial: '598', flag: '🇺🇾' },
  { iso: 'UZ', name: 'Uzbekistan',        dial: '998', flag: '🇺🇿' },
  { iso: 'VE', name: 'Venezuela',         dial: '58',  flag: '🇻🇪' },
  { iso: 'VN', name: 'Vietnam',           dial: '84',  flag: '🇻🇳' },
];

const ISO_LOOKUP = Object.fromEntries(COUNTRIES.map((c) => [c.iso, c]));
export const findCountry = (iso) => ISO_LOOKUP[(iso || '').toUpperCase()];

/**
 * Detect the user's country from the browser's locale.
 * Returns the country object or undefined.
 *
 * Strategy (in order):
 *   1. `navigator.language` like "en-PK" → region "PK"
 *   2. `Intl.DateTimeFormat().resolvedOptions().locale` if region present
 *   3. Default: undefined (caller picks a sensible default like US)
 */
export function detectUserCountry() {
  if (typeof navigator === 'undefined') return undefined;
  const tryLocale = (locale) => {
    if (!locale || typeof locale !== 'string') return undefined;
    const parts = locale.split('-');
    if (parts.length < 2) return undefined;
    const region = parts[parts.length - 1].toUpperCase();
    if (region.length === 2) return findCountry(region);
    return undefined;
  };

  return (
    tryLocale(navigator.language) ||
    (navigator.languages || []).map(tryLocale).find(Boolean) ||
    tryLocale(Intl.DateTimeFormat().resolvedOptions().locale)
  );
}

/**
 * Strip the +<dial> prefix from a phone string (if it matches the country).
 * Returns the "local" portion the user actually typed.
 */
export function stripDialPrefix(phone, country) {
  if (!phone || !country) return phone || '';
  const plus = `+${country.dial}`;
  if (phone.startsWith(plus)) return phone.slice(plus.length).trimStart();
  return phone;
}

/**
 * Combine a country and local number into "+CC LOCAL".
 * Local is sanitized (single internal spaces, leading +CC removed if doubled).
 */
export function combinePhone(country, local) {
  if (!country) return (local || '').trim();
  const cleanLocal = (local || '')
    .trim()
    .replace(/^\+?\d{1,3}[ -]?/, (m) => {
      // If the user typed their dial code at the start, drop it (we'll prepend ours).
      return m.replace(/\D/g, '') === country.dial ? '' : m;
    })
    .trim();
  if (!cleanLocal) return '';
  return `+${country.dial} ${cleanLocal}`;
}
