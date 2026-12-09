export interface CountryCode {
  iso: string;
  dial: string;
  name_en: string;
  name_fa: string;
  name_ps: string;
  minDigits: number;
  maxDigits: number;
  example: string;
}

export const COUNTRY_CODES: CountryCode[] = [
  {iso: 'AF', dial: '+93', name_en: 'Afghanistan', name_fa: 'افغانستان', name_ps: 'افغانستان', minDigits: 9, maxDigits: 9, example: '70 123 4567'},
  {iso: 'IR', dial: '+98', name_en: 'Iran', name_fa: 'ایران', name_ps: 'ایران', minDigits: 10, maxDigits: 10, example: '912 345 6789'},
  {iso: 'PK', dial: '+92', name_en: 'Pakistan', name_fa: 'پاکستان', name_ps: 'پاکستان', minDigits: 10, maxDigits: 10, example: '300 123 4567'},
  {iso: 'AE', dial: '+971', name_en: 'United Arab Emirates', name_fa: 'امارات متحده عربی', name_ps: 'متحده عربي امارات', minDigits: 9, maxDigits: 9, example: '50 123 4567'},
  {iso: 'TR', dial: '+90', name_en: 'Turkey', name_fa: 'ترکیه', name_ps: 'ترکیه', minDigits: 10, maxDigits: 10, example: '532 123 4567'},
  {iso: 'SA', dial: '+966', name_en: 'Saudi Arabia', name_fa: 'عربستان سعودی', name_ps: 'سعودي عربستان', minDigits: 9, maxDigits: 9, example: '50 123 4567'},
  {iso: 'DE', dial: '+49', name_en: 'Germany', name_fa: 'آلمان', name_ps: 'جرمني', minDigits: 10, maxDigits: 11, example: '151 2345 6789'},
  {iso: 'GB', dial: '+44', name_en: 'United Kingdom', name_fa: 'بریتانیا', name_ps: 'انګلستان', minDigits: 10, maxDigits: 10, example: '7700 900123'},
  {iso: 'US', dial: '+1', name_en: 'United States / Canada', name_fa: 'ایالات متحده / کانادا', name_ps: 'امریکا / کاناډا', minDigits: 10, maxDigits: 10, example: '415 555 0199'},
  {iso: 'TJ', dial: '+992', name_en: 'Tajikistan', name_fa: 'تاجیکستان', name_ps: 'تاجکستان', minDigits: 9, maxDigits: 9, example: '90 123 4567'},
  {iso: 'UZ', dial: '+998', name_en: 'Uzbekistan', name_fa: 'ازبکستان', name_ps: 'ازبکستان', minDigits: 9, maxDigits: 9, example: '90 123 4567'},
  {iso: 'IN', dial: '+91', name_en: 'India', name_fa: 'هندوستان', name_ps: 'هند', minDigits: 10, maxDigits: 10, example: '98765 43210'},
  {iso: 'QA', dial: '+974', name_en: 'Qatar', name_fa: 'قطر', name_ps: 'قطر', minDigits: 8, maxDigits: 8, example: '5512 3456'},
  {iso: 'KW', dial: '+965', name_en: 'Kuwait', name_fa: 'کویت', name_ps: 'کویت', minDigits: 8, maxDigits: 8, example: '5012 3456'},
  {iso: 'OM', dial: '+968', name_en: 'Oman', name_fa: 'عمان', name_ps: 'عمان', minDigits: 8, maxDigits: 8, example: '9123 4567'},
  {iso: 'AU', dial: '+61', name_en: 'Australia', name_fa: 'استرالیا', name_ps: 'اسټرالیا', minDigits: 9, maxDigits: 9, example: '412 345 678'},
  {iso: 'FR', dial: '+33', name_en: 'France', name_fa: 'فرانسه', name_ps: 'فرانسه', minDigits: 9, maxDigits: 9, example: '6 12 34 56 78'},
  {iso: 'NL', dial: '+31', name_en: 'Netherlands', name_fa: 'هالند', name_ps: 'هالینډ', minDigits: 9, maxDigits: 9, example: '6 1234 5678'},
  {iso: 'SE', dial: '+46', name_en: 'Sweden', name_fa: 'سویدن', name_ps: 'سویډن', minDigits: 9, maxDigits: 10, example: '70 123 45 67'},
  {iso: 'NO', dial: '+47', name_en: 'Norway', name_fa: 'ناروی', name_ps: 'ناروې', minDigits: 8, maxDigits: 8, example: '412 34 567'},
  {iso: 'AT', dial: '+43', name_en: 'Austria', name_fa: 'اتریش', name_ps: 'اتریش', minDigits: 10, maxDigits: 11, example: '660 123 4567'},
  {iso: 'CH', dial: '+41', name_en: 'Switzerland', name_fa: 'سوئیس', name_ps: 'سویس', minDigits: 9, maxDigits: 9, example: '79 123 45 67'},
  {iso: 'IT', dial: '+39', name_en: 'Italy', name_fa: 'ایتالیا', name_ps: 'ایټالیا', minDigits: 9, maxDigits: 10, example: '320 123 4567'},
  {iso: 'ES', dial: '+34', name_en: 'Spain', name_fa: 'اسپانیا', name_ps: 'هسپانیه', minDigits: 9, maxDigits: 9, example: '612 345 678'},
  {iso: 'MY', dial: '+60', name_en: 'Malaysia', name_fa: 'مالیزیا', name_ps: 'مالیزیا', minDigits: 9, maxDigits: 10, example: '12 345 6789'},
  {iso: 'ID', dial: '+62', name_en: 'Indonesia', name_fa: 'اندونیزیا', name_ps: 'اندونیزیا', minDigits: 10, maxDigits: 12, example: '812 3456 7890'},
  {iso: 'EG', dial: '+20', name_en: 'Egypt', name_fa: 'مصر', name_ps: 'مصر', minDigits: 10, maxDigits: 10, example: '100 123 4567'},
  {iso: 'IQ', dial: '+964', name_en: 'Iraq', name_fa: 'عراق', name_ps: 'عراق', minDigits: 10, maxDigits: 10, example: '770 123 4567'},
  {iso: 'RU', dial: '+7', name_en: 'Russia / Kazakhstan', name_fa: 'روسیه / قزاقستان', name_ps: 'روسیه / قزاقستان', minDigits: 10, maxDigits: 10, example: '912 345 6789'},
  {iso: 'BR', dial: '+55', name_en: 'Brazil', name_fa: 'برازیل', name_ps: 'برازیل', minDigits: 10, maxDigits: 11, example: '11 91234 5678'},
];
