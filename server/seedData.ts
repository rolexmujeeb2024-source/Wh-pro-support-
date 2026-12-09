export interface SeedCategory {
  id: string;
  slug: string;
  icon: string;
  sort_order: number;
  enabled: number;
  default_ban_type: string;
  recommended_channel: 'personal' | 'business' | 'general';
  title_fa: string;
  title_en: string;
  title_ps: string;
  description_fa: string;
  description_en: string;
  description_ps: string;
}

export interface SeedTemplate {
  id: string;
  category_id: string;
  name: string;
  language: 'en' | 'fa' | 'ps';
  subject_template: string;
  body_template: string;
  account_type_scope: 'all' | 'personal' | 'business';
  is_default: number;
}

export interface SeedSupportEmail {
  id: string;
  label: string;
  email: string;
  channel_type: 'personal' | 'business' | 'general';
  verified: number;
  is_default: number;
  notes: string;
}

export const DEFAULT_SUPPORT_EMAILS: SeedSupportEmail[] = [
  {
    id: 'wa-messenger-official',
    label: 'WhatsApp Messenger Official Support',
    email: 'support@support.whatsapp.com',
    channel_type: 'personal',
    verified: 1,
    is_default: 1,
    notes: 'Primary verified support email for WhatsApp personal accounts, bans, and recovery.',
  },
  {
    id: 'wa-business-official',
    label: 'WhatsApp Business Official Support',
    email: 'smb_web@support.whatsapp.com',
    channel_type: 'business',
    verified: 1,
    is_default: 0,
    notes: 'Verified official channel for WhatsApp Business app and merchant accounts.',
  },
  {
    id: 'wa-android-official',
    label: 'WhatsApp Android Technical Support',
    email: 'android@support.whatsapp.com',
    channel_type: 'general',
    verified: 1,
    is_default: 0,
    notes: 'Official WhatsApp support address for Android verification and app issues.',
  },
  {
    id: 'wa-ios-official',
    label: 'WhatsApp iPhone Technical Support',
    email: 'iphone@support.whatsapp.com',
    channel_type: 'general',
    verified: 1,
    is_default: 0,
    notes: 'Official WhatsApp support address for iOS verification and login issues.',
  },
];

export const DEFAULT_CATEGORIES: SeedCategory[] = [
  {
    id: 'account-banned',
    slug: 'account-banned',
    icon: 'ShieldAlert',
    sort_order: 1,
    enabled: 1,
    default_ban_type: 'Standard Account Ban',
    recommended_channel: 'personal',
    title_fa: 'گزارش مسدود شدن حساب واتساپ',
    title_en: 'WhatsApp Account Banned Report',
    title_ps: 'د واټساپ حساب بندیدو راپور',
    description_fa: 'ارسال درخواست رسمی برای بررسی و رفع مسدودیت حساب واتساپ مسدود شده.',
    description_en: 'Submit a formal report requesting review of a banned WhatsApp account.',
    description_ps: 'د بند شوي واټساپ حساب د بیاکتنې او خلاصون لپاره رسمي راپور چمتو کړئ.',
  },
  {
    id: 'number-review',
    slug: 'number-review',
    icon: 'PhoneCall',
    sort_order: 2,
    enabled: 1,
    default_ban_type: 'Number Flagged / Review',
    recommended_channel: 'personal',
    title_fa: 'درخواست بررسی شماره واتساپ',
    title_en: 'WhatsApp Number Review Request',
    title_ps: 'د واټساپ شمېرې د بیاکتنې غوښتنه',
    description_fa: 'درخواست ارزیابی مجدد شماره تلفنی که به اشتباه محدود یا علامت‌گذاری شده است.',
    description_en: 'Request manual reassessment of a phone number flagged or restricted in error.',
    description_ps: 'د هغې شمېرې د بیاکتنې غوښتنه چې په تېروتنه محدوده شوې وي.',
  },
  {
    id: 'account-disabled',
    slug: 'account-disabled',
    icon: 'UserX',
    sort_order: 3,
    enabled: 1,
    default_ban_type: 'Account Disabled',
    recommended_channel: 'personal',
    title_fa: 'درخواست تجدید نظر حساب غیرفعال شده',
    title_en: 'Account Disabled Appeal',
    title_ps: 'د غیرفعال شوي حساب د بیاکتنې غوښتنه',
    description_fa: 'تنظیم استیناف رسمی برای حسابی که به‌صورت ناگهانی غیرفعال شده است.',
    description_en: 'Draft a structured appeal when your account displays a disabled notice.',
    description_ps: 'د هغه حساب لپاره رسمي غوښتنه چې ناڅاپه غیرفعال شوی وي.',
  },
  {
    id: 'business-support',
    slug: 'business-support',
    icon: 'Briefcase',
    sort_order: 4,
    enabled: 1,
    default_ban_type: 'Business Account Restriction',
    recommended_channel: 'business',
    title_fa: 'پشتیبانی حساب واتساپ بیزنس',
    title_en: 'WhatsApp Business Account Support',
    title_ps: 'د واټساپ بیزنس حساب ملاتړ',
    description_fa: 'درخواست تخصصی برای بازگردانی حساب تجاری و حفظ ارتباط با مشتریان.',
    description_en: 'Dedicated appeal format for WhatsApp Business accounts and commerce compliance.',
    description_ps: 'د سوداګریز واټساپ حساب د بېرته فعالولو او ملاتړ لپاره ځانګړی راپور.',
  },
  {
    id: 'temporary-ban',
    slug: 'temporary-ban',
    icon: 'Clock',
    sort_order: 5,
    enabled: 1,
    default_ban_type: 'Temporary Ban',
    recommended_channel: 'personal',
    title_fa: 'راهنمایی و رفع مسدودیت موقت',
    title_en: 'Temporary Ban Assistance',
    title_ps: 'د لنډمهاله بندیز مرسته',
    description_fa: 'گزارش رسمی برای رفع محدودیت موقت پس از مهاجرت به نسخه رسمی واتساپ.',
    description_en: 'Request review for temporary restrictions after switching to the official app.',
    description_ps: 'د رسمي اپلیکیشن کارولو وروسته د لنډمهاله بندیز د لرې کولو غوښتنه.',
  },
  {
    id: 'permanent-ban',
    slug: 'permanent-ban',
    icon: 'Ban',
    sort_order: 6,
    enabled: 1,
    default_ban_type: 'Permanent Ban',
    recommended_channel: 'personal',
    title_fa: 'استیناف مسدودیت دایمی',
    title_en: 'Permanent Ban Appeal',
    title_ps: 'دایمي بندیز ته رسمي اپیل',
    description_fa: 'تهیه نامه استیناف دقیق و مستدل برای بررسی مجدد مسدودیت دایمی حساب.',
    description_en: 'Comprehensive second-review appeal for accounts marked as permanently banned.',
    description_ps: 'د دایمي بند شوي حساب د بیا ارزونې لپاره بشپړ او مسلکي اپیل.',
  },
  {
    id: 'account-recovery',
    slug: 'account-recovery',
    icon: 'KeyRound',
    sort_order: 7,
    enabled: 1,
    default_ban_type: 'Compromised / Lost Access',
    recommended_channel: 'personal',
    title_fa: 'درخواست بازیابی حساب',
    title_en: 'Account Recovery Request',
    title_ps: 'د حساب بېرته ترلاسه کولو غوښتنه',
    description_fa: 'کمک برای بازیابی حساب پس از مفقود شدن سیم‌کارت یا دسترسی غیرمجاز.',
    description_en: 'Request recovery assistance for a hijacked, stolen, or inaccessible account.',
    description_ps: 'د غلا شوي یا له لاسه وتلي حساب د بېرته ترلاسه کولو رسمي غوښتنه.',
  },
  {
    id: 'login-verification',
    slug: 'login-verification',
    icon: 'Smartphone',
    sort_order: 8,
    enabled: 1,
    default_ban_type: 'SMS / Call Verification Error',
    recommended_channel: 'general',
    title_fa: 'مشکلات ورود و کد تایید',
    title_en: 'Login and Verification Problems',
    title_ps: 'د ننوتلو او تایید کوډ ستونزې',
    description_fa: 'گزارش عدم دریافت کد تایید پیامکی یا خطا در هنگام ورود به واتساپ.',
    description_en: 'Report SMS/call OTP delivery failures or registration lockout issues.',
    description_ps: 'د تایید کوډ نه رسېدو یا حساب ته د ننوتلو تخنیکي ستونزو راپور.',
  },
  {
    id: 'two-step-verification',
    slug: 'two-step-verification',
    icon: 'Lock',
    sort_order: 9,
    enabled: 1,
    default_ban_type: 'Two-Step PIN Lockout',
    recommended_channel: 'general',
    title_fa: 'مشکلات تایید دو مرحله‌ای',
    title_en: 'Two-Step Verification Issues',
    title_ps: 'د دوه پړاویز تایید ستونزې',
    description_fa: 'درخواست راهنمایی برای فراموشی پین تایید دو مرحله‌ای یا خطای ایمیل بازیابی.',
    description_en: 'Request assistance with forgotten two-step verification PIN or reset links.',
    description_ps: 'د هېر شوي دوه پړاویز پین یا د بیا رغونې ایمیل ستونزو لپاره غوښتنه.',
  },
];

export const DEFAULT_TEMPLATES: SeedTemplate[] = [
  {
    id: 'tpl-account-banned-en',
    category_id: 'account-banned',
    name: 'Official Ban Review Request (English)',
    language: 'en',
    account_type_scope: 'all',
    is_default: 1,
    subject_template: 'Account Review Request — {{phone}} ({{accountType}})',
    body_template: `Dear WhatsApp Support Team,

I am writing to respectfully request a manual review of my {{accountType}} WhatsApp account registered with the phone number {{phone}}, which was recently banned ({{banType}}).

I rely on this account for legitimate everyday communication and always aim to follow WhatsApp's Terms of Service. I believe this restriction may have been triggered in error or by an automated system.

Account Details:
- Phone Number: {{phone}}
- Account Type: {{accountType}}
- Issue Category: {{category}}
- Restriction Type: {{banType}}
{{contactEmailLine}}
Additional Context:
{{explanation}}

I confirm that I am using the official WhatsApp application downloaded from the official app store and will strictly adhere to all WhatsApp guidelines moving forward. I kindly request that your team review my account activity and consider restoring access.

Thank you very much for your time and assistance.

Best regards,
WhatsApp Account Holder
{{phone}}`,
  },
  {
    id: 'tpl-number-review-en',
    category_id: 'number-review',
    name: 'Phone Number Reassessment (English)',
    language: 'en',
    account_type_scope: 'all',
    is_default: 1,
    subject_template: 'Request for Phone Number Review — {{phone}}',
    body_template: `Dear WhatsApp Support Team,

I kindly request a reassessment of my phone number {{phone}}, which is currently prevented from registering or operating normally on WhatsApp ({{accountType}}).

I am the verified owner of this mobile number and use it strictly for genuine personal and professional contacts. If this number was previously owned by someone else or flagged mistakenly, I would greatly appreciate a manual check.

Submission Summary:
- Mobile Number (International Format): {{phone}}
- Account Type: {{accountType}}
- Category: {{category}}
- Reported Status: {{banType}}
{{contactEmailLine}}
Explanation:
{{explanation}}

Please review my number and let me know if any additional verification steps are needed on my part.

Sincerely,
{{phone}}`,
  },
  {
    id: 'tpl-account-disabled-en',
    category_id: 'account-disabled',
    name: 'Disabled Account Formal Appeal (English)',
    language: 'en',
    account_type_scope: 'all',
    is_default: 1,
    subject_template: 'Formal Appeal for Disabled WhatsApp Account — {{phone}}',
    body_template: `Dear WhatsApp Support Team,

My {{accountType}} WhatsApp account associated with {{phone}} has been disabled. I am submitting this formal appeal to request a careful review of the decision.

I have reviewed WhatsApp's Terms of Service and community standards and have not intentionally engaged in spam, unauthorized automation, or abusive behavior. Losing access to this account disrupts essential communications with my family and contacts.

Case Information:
- Registered Phone Number: {{phone}}
- Account Type: {{accountType}}
- Issue: {{category}} ({{banType}})
{{contactEmailLine}}
Details Provided by User:
{{explanation}}

I respectfully ask your review team to inspect this account and reinstate it if no policy violation occurred.

Thank you for your attention.

Kind regards,
{{phone}}`,
  },
  {
    id: 'tpl-business-support-en',
    category_id: 'business-support',
    name: 'WhatsApp Business Support Appeal (English)',
    language: 'en',
    account_type_scope: 'business',
    is_default: 1,
    subject_template: 'WhatsApp Business Account Support & Review — {{phone}}',
    body_template: `Dear WhatsApp Business Support Team,

I am contacting you regarding our WhatsApp Business account registered under {{phone}}, which is currently restricted ({{banType}}).

We use the official WhatsApp Business application to provide customer service and respond to inquiries from customers who voluntarily message our business. We respect WhatsApp's Business and Commerce Policies and do not send unsolicited bulk messages.

Business Account Details:
- Business Phone Number: {{phone}}
- Account Type: {{accountType}}
- Support Topic: {{category}}
- Current Restriction: {{banType}}
{{contactEmailLine}}
Business Context & Explanation:
{{explanation}}

This restriction significantly impacts our ability to assist existing customers. We kindly ask your team to review our account and guide us on restoring full compliance and access.

Thank you for supporting small businesses.

Respectfully,
WhatsApp Business Account Owner
{{phone}}`,
  },
  {
    id: 'tpl-temporary-ban-en',
    category_id: 'temporary-ban',
    name: 'Temporary Ban Review Request (English)',
    language: 'en',
    account_type_scope: 'all',
    is_default: 1,
    subject_template: 'Temporary Ban Assistance Request — {{phone}}',
    body_template: `Dear WhatsApp Support Team,

My {{accountType}} WhatsApp account ({{phone}}) has received a temporary ban notice. I want to confirm that I have uninstalled any unsupported third-party software if previously present and am now exclusively using the official WhatsApp application from the official store.

Account Information:
- Phone Number: {{phone}}
- Account Type: {{accountType}}
- Category: {{category}}
- Ban Type: {{banType}}
{{contactEmailLine}}
Additional Information:
{{explanation}}

I am committed to following all WhatsApp Terms of Service going forward. Please review my account status and advise if anything else is required to keep my account in good standing once access resumes.

Thank you for your help.

Best regards,
{{phone}}`,
  },
  {
    id: 'tpl-permanent-ban-en',
    category_id: 'permanent-ban',
    name: 'Permanent Ban Second-Review Appeal (English)',
    language: 'en',
    account_type_scope: 'all',
    is_default: 1,
    subject_template: 'Permanent Ban Reconsideration Appeal — {{phone}}',
    body_template: `Dear WhatsApp Appeals & Support Team,

I am writing to sincerely request a second manual review regarding the permanent ban placed on my {{accountType}} WhatsApp account linked to phone number {{phone}}.

I value the safety and integrity of the WhatsApp platform. If any activity on my account inadvertently triggered an automated policy flag, I assure you it was unintentional. I strictly use the official WhatsApp app and communicate with known contacts.

Appeal Summary:
- Phone Number: {{phone}}
- Account Type: {{accountType}}
- Appeal Category: {{category}}
- Restriction Status: {{banType}}
{{contactEmailLine}}
Full Explanation:
{{explanation}}

I humbly ask that a human specialist review my account history and consider lifting the permanent restriction so I may continue using WhatsApp responsibly in full compliance with your policies.

Thank you for considering my appeal.

Sincerely,
{{phone}}`,
  },
  {
    id: 'tpl-account-recovery-en',
    category_id: 'account-recovery',
    name: 'Account Recovery & Security Request (English)',
    language: 'en',
    account_type_scope: 'all',
    is_default: 1,
    subject_template: 'Urgent Account Recovery & Security Assistance — {{phone}}',
    body_template: `Dear WhatsApp Security & Support Team,

I am requesting urgent assistance to secure and recover my {{accountType}} WhatsApp account registered to phone number {{phone}}.

I am the legitimate owner of this SIM card and phone number, and I need help regaining control of my account and ensuring no unauthorized party has access.

Recovery Details:
- Phone Number (Full International Format): {{phone}}
- Account Type: {{accountType}}
- Request Type: {{category}}
- Issue Summary: {{banType}}
{{contactEmailLine}}
Incident Details:
{{explanation}}

Please advise on the necessary verification steps to deactivate unauthorized sessions and safely restore my account on my device.

Thank you for your prompt support.

Regards,
{{phone}}`,
  },
  {
    id: 'tpl-login-verification-en',
    category_id: 'login-verification',
    name: 'Login & Verification Code Troubleshooting (English)',
    language: 'en',
    account_type_scope: 'all',
    is_default: 1,
    subject_template: 'Login & Verification Code Issue — {{phone}}',
    body_template: `Dear WhatsApp Technical Support Team,

I am experiencing difficulties verifying and logging into my {{accountType}} WhatsApp account with phone number {{phone}}.

I have confirmed that my mobile network signal is active, SMS and voice calls work with other services, and I am running the latest official version of WhatsApp, yet the verification code is not arriving or registration cannot complete.

Technical Details:
- Phone Number: {{phone}}
- Account Type: {{accountType}}
- Issue Category: {{category}}
- Specific Problem: {{banType}}
{{contactEmailLine}}
Troubleshooting Already Attempted & Notes:
{{explanation}}

Could you please check if there is a registration block or SMS delivery issue affecting my number and help me complete verification?

Thank you for your technical assistance.

Best regards,
{{phone}}`,
  },
  {
    id: 'tpl-two-step-en',
    category_id: 'two-step-verification',
    name: 'Two-Step Verification PIN Assistance (English)',
    language: 'en',
    account_type_scope: 'all',
    is_default: 1,
    subject_template: 'Two-Step Verification Assistance — {{phone}}',
    body_template: `Dear WhatsApp Support Team,

I am requesting assistance with the Two-Step Verification PIN on my {{accountType}} WhatsApp account registered under {{phone}}.

I am currently unable to complete sign-in because of a Two-Step Verification PIN issue or because the recovery email reset link is unavailable. I retain physical possession of the SIM card and can verify the phone number via SMS or call.

Account Details:
- Phone Number: {{phone}}
- Account Type: {{accountType}}
- Issue Category: {{category}}
- Status: {{banType}}
{{contactEmailLine}}
Additional Details:
{{explanation}}

Please let me know the official procedure and waiting timeframe required to safely reset Two-Step Verification and regain access to my account.

Thank you for your guidance.

Kind regards,
{{phone}}`,
  },
  // Multi-language templates (Dari Persian & Pashto variants for the Multi-language Report Templates tool)
  {
    id: 'tpl-account-banned-fa',
    category_id: 'account-banned',
    name: 'قالب رسمی بررسی مسدودیت (دری)',
    language: 'fa',
    account_type_scope: 'all',
    is_default: 0,
    subject_template: 'درخواست بررسی مسدودیت حساب واتساپ — {{phone}}',
    body_template: `تیم محترم پشتیبانی واتساپ،

با سلام و احترام، اینجانب درخواست بررسی مجدد حساب {{accountType}} واتساپ خود به شماره {{phone}} را دارم که اخیراً مسدود شده است ({{banType}}).

من از این شماره تنها برای ارتباطات قانونی و روزمره استفاده می‌کنم و همواره به قوانین و شرایط استفاده واتساپ پایبند هستم. باور دارم این محدودیت ممکن است به صورت اشتباه اعمال شده باشد.

مشخصات حساب:
- شماره تلفن: {{phone}}
- نوع حساب: {{accountType}}
- دسته‌بندی مشکل: {{category}}
- نوع محدودیت: {{banType}}
{{contactEmailLine}}
توضیحات تکمیلی:
{{explanation}}

خواهشمند است حساب بنده را به صورت دقیق بررسی نموده و در صورت نبود تخلف، دسترسی آن را بازیابی فرمایید.

با تشکر و احترام،
{{phone}}`,
  },
  {
    id: 'tpl-account-banned-ps',
    category_id: 'account-banned',
    name: 'د بند شوي حساب رسمي قالب (پښتو)',
    language: 'ps',
    account_type_scope: 'all',
    is_default: 0,
    subject_template: 'د واټساپ حساب د بیاکتنې غوښتنه — {{phone}}',
    body_template: `د واټساپ محترم ملاتړ ټیم ته،

سلامونه او احترامات، زه په درنښت غوښتنه کوم چې زما د {{accountType}} واټساپ حساب چې شمېره یې {{phone}} ده بیا وڅېړئ، کوم چې په دې وروستیو کې بند شوی دی ({{banType}}).

زه له دې حساب څخه یوازې د قانوني او ورځنیو اړیکو لپاره کار اخلم او تل د واټساپ اصولو ته ژمن یم. زه باور لرم چې دا بندیز ممکن په تېروتنه لګول شوی وي.

د حساب معلومات:
- د تلیفون شمېره: {{phone}}
- د حساب ډول: {{accountType}}
- د ستونزې کټګوري: {{category}}
- د بندیز ډول: {{banType}}
{{contactEmailLine}}
اضافي وضاحت:
{{explanation}}

مهرباني وکړئ زما حساب بیا وارزوئ او د خلاصولو په برخه کې مرسته وکړئ.

په درنښت،
{{phone}}`,
  },
];

export const DEFAULT_LANGUAGES = [
  {code: 'fa', name: 'Dari Persian', native_name: 'دری', dir: 'rtl', enabled: 1, is_default: 1},
  {code: 'en', name: 'English', native_name: 'English', dir: 'ltr', enabled: 1, is_default: 0},
  {code: 'ps', name: 'Pashto', native_name: 'پښتو', dir: 'rtl', enabled: 1, is_default: 0},
];

export const DEFAULT_ANNOUNCEMENTS = [
  {
    id: 'ann-official-notice',
    title_fa: 'راهنمای ارسال امن از طریق جیمیل',
    title_en: 'Direct Gmail Preparation Notice',
    title_ps: 'د جیمیل له لارې د خوندي لېږلو لارښود',
    message_fa: 'تمام گزارش‌ها بدون نیاز به ورود یا رمز عبور، مستقیم در برنامه جیمیل گوشی شما آماده می‌شوند. پس از بررسی متن، دکمه ارسال را داخل جیمیل بزنید.',
    message_en: 'All reports open directly in your installed Gmail app with no login or password required. Review your message and tap Send inside Gmail.',
    message_ps: 'ټول راپورونه پرته له ننوتلو یا پټنوم څخه ستاسو په جیمیل اپلیکیشن کې چمتو کېږي. متن وګورئ او په جیمیل کې یې ولېږئ.',
    severity: 'info',
    active: 1,
  },
];

export const DEFAULT_APP_CONTENT = [
  {
    key: 'compliance_notice',
    value_fa: 'این برنامه دسترسی مستقیم به سیستم‌های داخلی واتساپ ندارد و رفع مسدودیت حساب را تضمین نمی‌کند. تمام گزارش‌ها صرفاً از طریق کانال‌های رسمی و تاییدشده واتساپ و با تایید مستقیم شما در جیمیل ارسال می‌شوند.',
    value_en: 'WhatsApp Support Pro does not have direct access to internal WhatsApp systems and cannot guarantee account unbanning. Reports are prepared strictly for verified official WhatsApp support channels and require your manual confirmation in Gmail.',
    value_ps: 'دا اپلیکیشن د واټساپ داخلي سیسټمونو ته مستقیم لاسرسی نلري او د حساب خلاصېدو تضمین نه کوي. ټول راپورونه یوازې د واټساپ تایید شویو رسمي ایمیلونو ته ستاسو په خپله تاییدۍ لېږل کېږي.',
  },
  {
    key: 'help_intro',
    value_fa: 'برای بهترین نتیجه هنگام ارسال درخواست به پشتیبانی واتساپ، شماره تلفن خود را با کد کشور دقیق وارد کنید، از نسخه رسمی واتساپ استفاده نمایید و توضیح کوتاه و محترمانه بنویسید.',
    value_en: 'For the clearest review by WhatsApp Support, include your exact phone number with country code, ensure you use the official WhatsApp app, and keep your explanation concise and factual.',
    value_ps: 'د غوره پایلې لپاره خپله شمېره د هېواد له کوډ سره سمه ولیکئ، د واټساپ رسمي اپلیکیشن وکاروئ او خپله ستونزه لنډه او روښانه بیان کړئ.',
  },
  {
    key: 'optional_users_enabled',
    value_fa: 'false',
    value_en: 'false',
    value_ps: 'false',
  },
];
