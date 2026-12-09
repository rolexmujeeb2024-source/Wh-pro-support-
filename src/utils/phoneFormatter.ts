import {COUNTRY_CODES, type CountryCode} from '../data/countries';

export interface FormattedPhoneResult {
  e164: string;
  formatted: string;
  nationalDigits: string;
  dialCode: string;
  country: CountryCode | null;
  isValid: boolean;
  errorKey?: 'phoneRequired' | 'phoneTooShort' | 'phoneTooLong';
}

export function normalizeDigits(input: string): string {
  // Convert Persian/Arabic-Indic numerals to ASCII digits
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
  let out = '';
  for (const ch of input) {
    const pIdx = persianDigits.indexOf(ch);
    if (pIdx >= 0) {
      out += String(pIdx);
      continue;
    }
    const aIdx = arabicDigits.indexOf(ch);
    if (aIdx >= 0) {
      out += String(aIdx);
      continue;
    }
    if (/[0-9+]/.test(ch)) {
      out += ch;
    }
  }
  return out;
}

export function formatInternationalPhone(dialCode: string, rawNumber: string): FormattedPhoneResult {
  const country = COUNTRY_CODES.find((c) => c.dial === dialCode) || null;
  let cleaned = normalizeDigits(rawNumber).trim();

  if (!cleaned) {
    return {
      e164: '',
      formatted: '',
      nationalDigits: '',
      dialCode,
      country,
      isValid: false,
      errorKey: 'phoneRequired',
    };
  }

  const dialDigits = dialCode.replace(/\D/g, '');

  // Strip leading '+' or '00' and duplicate dial code if user pasted full international number
  if (cleaned.startsWith('+')) {
    cleaned = cleaned.slice(1);
    if (cleaned.startsWith(dialDigits)) {
      cleaned = cleaned.slice(dialDigits.length);
    }
  } else if (cleaned.startsWith('00')) {
    cleaned = cleaned.slice(2);
    if (cleaned.startsWith(dialDigits)) {
      cleaned = cleaned.slice(dialDigits.length);
    }
  }

  // Remove non-digits and leading national trunk zero (e.g., 070... -> 70...)
  let national = cleaned.replace(/\D/g, '');
  if (national.startsWith('0') && national.length > 6) {
    national = national.replace(/^0+/, '');
  }

  const e164 = `+${dialDigits}${national}`;
  const minLen = country ? country.minDigits : 7;
  const maxLen = country ? country.maxDigits : 14;

  // Group national digits cleanly for display
  const groups: string[] = [];
  if (national.length <= 4) {
    groups.push(national);
  } else if (national.length <= 7) {
    groups.push(national.slice(0, 3), national.slice(3));
  } else if (national.length === 9) {
    groups.push(national.slice(0, 2), national.slice(2, 5), national.slice(5));
  } else {
    groups.push(national.slice(0, 3), national.slice(3, 6), national.slice(6));
  }

  const formatted = `${dialCode} ${groups.filter(Boolean).join(' ')}`.trim();

  if (national.length < minLen) {
    return {
      e164,
      formatted,
      nationalDigits: national,
      dialCode,
      country,
      isValid: false,
      errorKey: 'phoneTooShort',
    };
  }
  if (national.length > maxLen) {
    return {
      e164,
      formatted,
      nationalDigits: national,
      dialCode,
      country,
      isValid: false,
      errorKey: 'phoneTooLong',
    };
  }

  return {
    e164,
    formatted,
    nationalDigits: national,
    dialCode,
    country,
    isValid: true,
  };
}

export interface TemplateFillVars {
  phone: string;
  accountType: string;
  category: string;
  banType: string;
  explanation: string;
  contactEmail?: string;
}

export function renderReportTemplate(template: string, vars: TemplateFillVars): string {
  const contactEmailLine = vars.contactEmail?.trim()
    ? `- Contact Email: ${vars.contactEmail.trim()}\n`
    : '';
  const safeExplanation = vars.explanation.trim()
    ? vars.explanation.trim()
    : 'I kindly request a manual review of my WhatsApp account as I strictly follow WhatsApp Terms of Service.';

  return template
    .replace(/\{\{phone\}\}/g, vars.phone || '+[CountryCode][Number]')
    .replace(/\{\{accountType\}\}/g, vars.accountType)
    .replace(/\{\{category\}\}/g, vars.category)
    .replace(/\{\{banType\}\}/g, vars.banType)
    .replace(/\{\{contactEmailLine\}\}/g, contactEmailLine)
    .replace(/\{\{explanation\}\}/g, safeExplanation);
}
