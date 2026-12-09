import type {AppLanguage, ReportStatus} from '../types';

export interface TranslationDictionary {
  appName: string;
  splashSubtitle: string;
  nav: {
    dashboard: string;
    reportCenter: string;
    tools: string;
    history: string;
    help: string;
    admin: string;
    newReport: string;
  };
  dashboard: {
    heading: string;
    subheading: string;
    startReport: string;
    openTools: string;
    totalPrepared: string;
    reportsSentConfirmed: string;
    awaitingConfirmation: string;
    verifiedChannels: string;
    recentActivities: string;
    viewAllHistory: string;
    noActivitiesTitle: string;
    noActivitiesDesc: string;
    createFirstReport: string;
    reportCategories: string;
    quickAccessTools: string;
    supportCenterTitle: string;
    supportCenterDesc: string;
    helpAndInstructions: string;
    openGuide: string;
    noLoginNoticeTitle: string;
    noLoginNoticeDesc: string;
    confirmSentAction: string;
  };
  reportCenter: {
    title: string;
    subtitle: string;
    selectCategory: string;
    formTitle: string;
    countryCode: string;
    searchCountry: string;
    phoneNumber: string;
    phonePlaceholder: string;
    formattedPreview: string;
    validInternational: string;
    accountType: string;
    personalAccount: string;
    businessAccount: string;
    banType: string;
    templateLanguage: string;
    recommendedEnglish: string;
    verifiedRecipient: string;
    verifiedOnlyHint: string;
    additionalExplanation: string;
    explanationPlaceholder: string;
    optionalEmail: string;
    optionalEmailHint: string;
    previewTitle: string;
    emailSubject: string;
    emailBody: string;
    regenerateTemplate: string;
    sendInGmail: string;
    copyReport: string;
    exportPdf: string;
    saveDraft: string;
    copiedToast: string;
    draftSavedToast: string;
    pdfExportedToast: string;
    noVerifiedEmailError: string;
    errors: {
      phoneRequired: string;
      phoneTooShort: string;
      phoneTooLong: string;
      invalidEmail: string;
      subjectRequired: string;
      bodyRequired: string;
    };
    banTypes: {
      temporary: string;
      permanent: string;
      disabled: string;
      numberReview: string;
      businessRestriction: string;
      recovery: string;
      verificationError: string;
      twoStepPin: string;
    };
    gmailModal: {
      title: string;
      subtitle: string;
      notSentYetNotice: string;
      platformAndroid: string;
      platformIos: string;
      platformWeb: string;
      fallbackTriggered: string;
      recipientLabel: string;
      subjectLabel: string;
      confirmSentBtn: string;
      keepAsPreparedBtn: string;
      openGmailWebBtn: string;
      openMailtoBtn: string;
      copyAllBtn: string;
      confirmedToast: string;
    };
  };
  tools: {
    title: string;
    subtitle: string;
    phoneFormatterTitle: string;
    phoneFormatterDesc: string;
    enterRawPhone: string;
    e164Output: string;
    readableOutput: string;
    useInReport: string;
    templateGenTitle: string;
    templateGenDesc: string;
    filterByLanguage: string;
    allLanguages: string;
    loadIntoComposer: string;
    copyTemplate: string;
    quickTextGenTitle: string;
    quickTextGenDesc: string;
    generateQuickSummary: string;
  };
  history: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filterAll: string;
    emptyTitle: string;
    emptyDesc: string;
    reopenGmail: string;
    confirmSent: string;
    manualStatus: string;
    deleteReport: string;
    editInCenter: string;
    viewReport: string;
    reportDetailTitle: string;
    referenceId: string;
    createdAtLabel: string;
    notesLabel: string;
    copyText: string;
    exportPdf: string;
    notesPlaceholder: string;
    saveNote: string;
    statusHelp: string;
    statusLabels: Record<ReportStatus, string>;
  };
  help: {
    title: string;
    subtitle: string;
    howItWorksTitle: string;
    steps: Array<{title: string; desc: string}>;
    officialChannelsTitle: string;
    officialChannelsDesc: string;
    verifiedBadge: string;
    bestPracticesTitle: string;
    bestPractices: string[];
    transparencyTitle: string;
  };
  admin: {
    title: string;
    subtitle: string;
    setupTitle: string;
    setupSubtitle: string;
    loginTitle: string;
    loginSubtitle: string;
    envManagedNotice: string;
    usernameLabel: string;
    passwordLabel: string;
    confirmPasswordLabel: string;
    initializeBtn: string;
    signInBtn: string;
    signOutBtn: string;
    passwordMismatch: string;
    passwordMinLen: string;
    tabs: {
      analytics: string;
      categories: string;
      templates: string;
      emails: string;
      languages: string;
      announcements: string;
      content: string;
      users: string;
      logs: string;
      backup: string;
    };
    analytics: {
      totalDbReports: string;
      confirmedSent: string;
      openedGmailOnly: string;
      activeTemplates: string;
      categoryBreakdown: string;
      noDataYet: string;
    };
    common: {
      add: string;
      edit: string;
      save: string;
      cancel: string;
      delete: string;
      enabled: string;
      disabled: string;
      verified: string;
      unverified: string;
      defaultLabel: string;
      setDefault: string;
      refresh: string;
      savedSuccess: string;
      deletedSuccess: string;
    };
    backup: {
      exportTitle: string;
      exportDesc: string;
      downloadBtn: string;
      restoreTitle: string;
      restoreDesc: string;
      uploadBtn: string;
      restoreSuccess: string;
    };
  };
  pwa: {
    installApp: string;
    installIos: string;
    iosModalTitle: string;
    iosStep1: string;
    iosStep2: string;
    close: string;
    offlineNotice: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, TranslationDictionary> = {
  fa: {
    appName: 'WhatsApp Support Pro',
    splashSubtitle: 'مرکز حرفه‌ای گزارش‌دهی، رفع مسدودیت و پشتیبانی واتساپ',
    nav: {
      dashboard: 'داشبورد',
      reportCenter: 'مرکز گزارش و رفع مسدودیت',
      tools: 'ابزارهای پیشرفته',
      history: 'تاریخچه و پیگیری',
      help: 'راهنما و کانال‌های رسمی',
      admin: 'پنل مدیریت',
      newReport: 'گزارش جدید',
    },
    dashboard: {
      heading: 'مرکز مدیریت گزارش‌های پشتیبانی واتساپ',
      subheading:
        'گزارش‌های رسمی رفع مسدودیت و بازیابی حساب واتساپ را دقیق تنظیم کرده و با یک لمس مستقیم در برنامه جیمیل خود آماده ارسال کنید.',
      startReport: 'ساخت گزارش جدید',
      openTools: 'ابزارهای پیشرفته',
      totalPrepared: 'کل گزارش‌های آماده‌شده',
      reportsSentConfirmed: 'ارسال‌شده (تایید کاربر)',
      awaitingConfirmation: 'در انتظار تایید ارسال',
      verifiedChannels: 'ایمیل‌های رسمی تاییدشده',
      recentActivities: 'فعالیت‌های اخیر',
      viewAllHistory: 'مشاهده همه تاریخچه',
      noActivitiesTitle: 'هنوز گزارشی آماده نشده است',
      noActivitiesDesc:
        'برای شروع، یکی از دسته‌بندی‌های پشتیبانی واتساپ را انتخاب کنید تا متن حرفه‌ای برای شما ساخته شود.',
      createFirstReport: 'ایجاد اولین گزارش',
      reportCategories: 'دسته‌بندی‌های گزارش و رفع مسدودیت',
      quickAccessTools: 'دسترسی سریع به ابزارها',
      supportCenterTitle: 'مرکز پشتیبانی حساب',
      supportCenterDesc: 'دسترسی به کانال‌های تاییدشده پشتیبانی شخصی و بیزنس واتساپ بدون نیاز به ورود به حساب.',
      helpAndInstructions: 'راهنما و دستورالعمل ارسال',
      openGuide: 'مشاهده راهنمای کامل',
      noLoginNoticeTitle: 'بدون نیاز به ورود یا رمز عبور جیمیل',
      noLoginNoticeDesc:
        'این برنامه هیچ‌گاه رمز جیمیل یا دسترسی Google OAuth از شما نمی‌خواهد. پیام در برنامه جیمیل گوشی شما باز می‌شود تا شخصاً بررسی و ارسال کنید.',
      confirmSentAction: 'تایید ارسال در جیمیل',
    },
    reportCenter: {
      title: 'مرکز گزارش و رفع مسدودیت واتساپ',
      subtitle: 'نوع مشکل حساب خود را انتخاب کنید، مشخصات را وارد نمایید و گزارش حرفه‌ای را مستقیم در جیمیل باز کنید.',
      selectCategory: 'انتخاب دسته‌بندی مشکل',
      formTitle: 'مشخصات حساب و گزارش',
      countryCode: 'کد کشور',
      searchCountry: 'جستجوی کشور یا کد...',
      phoneNumber: 'شماره واتساپ',
      phonePlaceholder: 'مثلاً 701234567',
      formattedPreview: 'فرمت بین‌المللی:',
      validInternational: 'شماره بین‌المللی معتبر است',
      accountType: 'نوع حساب واتساپ',
      personalAccount: 'شخصی (Personal)',
      businessAccount: 'تجاری (Business)',
      banType: 'نوع مسدودیت / مشکل',
      templateLanguage: 'زبان متن گزارش',
      recommendedEnglish: 'انگلیسی (پیشنهادی برای پشتیبانی واتساپ)',
      verifiedRecipient: 'ایمیل رسمی تاییدشده گیرنده',
      verifiedOnlyHint: 'فقط آدرس‌های رسمی تاییدشده از پنل مدیریت نمایش داده می‌شوند.',
      additionalExplanation: 'توضیحات تکمیلی',
      explanationPlaceholder: 'شرح کوتاه و محترمانه‌ای درباره نحوه استفاده از حساب یا زمان بروز مشکل بنویسید...',
      optionalEmail: 'ایمیل تماس (اختیاری)',
      optionalEmailHint: 'اختیاری است — هیچ رمز عبوری درخواست نمی‌شود.',
      previewTitle: 'پیش‌نمایش قابل ویرایش گزارش',
      emailSubject: 'موضوع ایمیل (Subject)',
      emailBody: 'متن کامل گزارش (قابل ویرایش)',
      regenerateTemplate: 'بازسازی از قالب',
      sendInGmail: 'ارسال گزارش در جیمیل',
      copyReport: 'کاپی متن گزارش',
      exportPdf: 'دانلود به صورت PDF',
      saveDraft: 'ذخیره پیش‌نویس',
      copiedToast: 'متن کامل گزارش در حافظه کاپی شد.',
      draftSavedToast: 'گزارش در تاریخچه محلی ذخیره شد.',
      pdfExportedToast: 'فایل PDF گزارش با موفقیت دانلود شد.',
      noVerifiedEmailError: 'هیچ ایمیل رسمی تاییدشده‌ای تنظیم نشده است.',
      errors: {
        phoneRequired: 'لطفاً شماره واتساپ خود را وارد کنید.',
        phoneTooShort: 'تعداد ارقام شماره تلفن کمتر از حد استاندارد این کشور است.',
        phoneTooLong: 'تعداد ارقام شماره تلفن بیشتر از حد استاندارد این کشور است.',
        invalidEmail: 'فرمت ایمیل تماس اختیاری معتبر نیست.',
        subjectRequired: 'موضوع ایمیل نمی‌تواند خالی باشد.',
        bodyRequired: 'متن گزارش نمی‌تواند خالی باشد.',
      },
      banTypes: {
        temporary: 'مسدودیت موقت (Temporary Ban)',
        permanent: 'مسدودیت دایمی (Permanent Ban)',
        disabled: 'حساب غیرفعال شده (Account Disabled)',
        numberReview: 'بررسی شماره (Number Review)',
        businessRestriction: 'محدودیت واتساپ بیزنس',
        recovery: 'بازیابی و امنیت حساب',
        verificationError: 'خطای کد تایید / ورود',
        twoStepPin: 'مشکل پین تایید دو مرحله‌ای',
      },
      gmailModal: {
        title: 'صفحه نوشتن ایمیل در جیمیل آماده شد',
        subtitle: 'متن گزارش با گیرنده رسمی و موضوع کامل برای برنامه جیمیل شما ارسال شد.',
        notSentYetNotice:
          'توجه: تا زمانی که دکمه ارسال (Send) را داخل برنامه جیمیل نزنید، این گزارش ارسال نشده است. پس از ارسال واقعی، دکمه تایید پایین را بزنید.',
        platformAndroid: 'دستگاه اندروید شناسایی شد — باز کردن مستقیم برنامه Gmail با Intent.',
        platformIos: 'دستگاه آیفون شناسایی شد — استفاده از لینک مستقیم Gmail با گزینه جایگزین Mailto.',
        platformWeb: 'نسخه وب / PWA — صفحه نوشتن ایمیل جیمیل در تب جدید باز شد.',
        fallbackTriggered:
          'اگر برنامه جیمیل روی دستگاه شما نصب نبود یا باز نشد، از گزینه‌های جایگزین زیر استفاده کنید:',
        recipientLabel: 'گیرنده رسمی تاییدشده:',
        subjectLabel: 'موضوع:',
        confirmSentBtn: 'تایید می‌کنم در جیمیل ارسال کردم',
        keepAsPreparedBtn: 'فعلاً به عنوان آماده‌شده نگه دار',
        openGmailWebBtn: 'باز کردن در جیمیل وب',
        openMailtoBtn: 'باز کردن با برنامه ایمیل پیش‌فرض',
        copyAllBtn: 'کاپی کامل گیرنده، موضوع و متن',
        confirmedToast: 'وضعیت گزارش به «ارسال‌شده (تایید کاربر)» به‌روزرسانی شد.',
      },
    },
    tools: {
      title: 'ابزارهای پیشرفته پشتیبانی',
      subtitle: 'فرمت‌دهی استاندارد بین‌المللی شماره تلفن، انتخابگر کد کشور و تولیدکننده قالب‌های چندزبانه.',
      phoneFormatterTitle: 'فرمت‌کننده بین‌المللی شماره تلفن',
      phoneFormatterDesc: 'شماره خود را به فرمت استاندارد E.164 مورد تایید تیم پشتیبانی واتساپ تبدیل کنید.',
      enterRawPhone: 'شماره تلفن خام را وارد کنید',
      e164Output: 'فرمت استاندارد E.164',
      readableOutput: 'فرمت خوانا',
      useInReport: 'استفاده مستقیم در مرکز گزارش',
      templateGenTitle: 'تولیدکننده قالب ایمیل چندزبانه',
      templateGenDesc: 'تمام قالب‌های رسمی در زبان‌های انگلیسی، دری و پشتو را بررسی، کاپی یا وارد ویرایشگر کنید.',
      filterByLanguage: 'فیلتر بر اساس زبان',
      allLanguages: 'همه زبان‌ها',
      loadIntoComposer: 'باز کردن در ویرایشگر گزارش',
      copyTemplate: 'کاپی قالب',
      quickTextGenTitle: 'تولیدکننده سریع خلاصه پرونده',
      quickTextGenDesc: 'به‌سرعت یک خلاصه استاندارد از اطلاعات حساب برای پیوست در پاسخ‌های بعدی ایمیل بسازید.',
      generateQuickSummary: 'کاپی خلاصه آماده',
    },
    history: {
      title: 'تاریخچه گزارش‌ها و پیگیری وضعیت',
      subtitle: 'تمام گزارش‌های ذخیره‌شده روی دستگاه شما با امکان به‌روزرسانی دستی وضعیت پس از پیگیری در جیمیل.',
      searchPlaceholder: 'جستجو بر اساس شماره، موضوع یا دسته‌بندی...',
      filterAll: 'همه وضعیت‌ها',
      emptyTitle: 'تاریخچه گزارش‌ها خالی است',
      emptyDesc: 'گزارش‌هایی که آماده یا ذخیره می‌کنید به‌صورت امن در حافظه محلی دستگاه شما نگهداری می‌شوند.',
      reopenGmail: 'باز کردن مجدد در جیمیل',
      confirmSent: 'تایید ارسال',
      manualStatus: 'وضعیت دستی پیگیری',
      deleteReport: 'حذف',
      editInCenter: 'ویرایش در مرکز گزارش',
      viewReport: 'مشاهده گزارش',
      reportDetailTitle: 'جزئیات کامل گزارش',
      referenceId: 'کد پیگیری',
      createdAtLabel: 'تاریخ ایجاد',
      notesLabel: 'یادداشت‌های پیگیری',
      copyText: 'کاپی متن',
      exportPdf: 'دانلود به صورت PDF',
      notesPlaceholder: 'یادداشت شخصی پیگیری (مثلاً: پاسخ خودکار واتساپ دریافت شد)...',
      saveNote: 'ذخیره یادداشت',
      statusHelp: 'تغییر وضعیت صرفاً به صورت دستی توسط شما انجام می‌شود تا روند پیگیری پاسخ ایمیل‌ها منظم بماند.',
      statusLabels: {
        prepared: 'آماده‌شده (پیش‌نویس)',
        opened_gmail: 'در جیمیل باز شد (منتظر تایید)',
        confirmed_sent: 'ارسال‌شده (تایید کاربر)',
        under_review: 'در حال بررسی توسط واتساپ',
        resolved: 'حل شده / بازیابی شد',
        follow_up: 'نیاز به پیگیری مجدد',
      },
    },
    help: {
      title: 'مرکز پشتیبانی حساب و راهنمای ارسال',
      subtitle: 'دستورالعمل گام‌به‌گام برای ارسال موثر گزارش به کانال‌های رسمی واتساپ از طریق جیمیل.',
      howItWorksTitle: 'مراحل کارکرد برنامه',
      steps: [
        {
          title: '۱. انتخاب نوع مشکل و وارد کردن شماره بین‌المللی',
          desc: 'دسته دقیق مشکل (مسدودیت موقت، دایمی، بیزنس یا کد تایید) را انتخاب کرده و شماره خود را با کد کشور وارد کنید.',
        },
        {
          title: '۲. بررسی و ویرایش متن حرفه‌ای انگلیسی',
          desc: 'قالب استاندارد انگلیسی به صورت خودکار با اطلاعات شما پر می‌شود و می‌توانید هر بخش آن را پیش از ارسال ویرایش کنید.',
        },
        {
          title: '۳. باز کردن مستقیم در برنامه جیمیل بدون نیاز به ورود',
          desc: 'با فشردن دکمه ارسال، برنامه جیمیل گوشی شما با ایمیل رسمی واتساپ، موضوع و متن کامل باز می‌شود. پیام را مرور کرده و دکمه ارسال را در جیمیل بزنید.',
        },
        {
          title: '۴. تایید دستی ارسال و پیگیری وضعیت',
          desc: 'پس از ارسال واقعی در جیمیل، به برنامه برگردید و ارسال را تایید کنید تا در آمار و تاریخچه شما ثبت شود.',
        },
      ],
      officialChannelsTitle: 'کانال‌های ایمیل رسمی تاییدشده واتساپ',
      officialChannelsDesc: 'این آدرس‌ها توسط مدیر سیستم بررسی و تایید شده‌اند و تنها گیرندگان مجاز هنگام ارسال گزارش هستند.',
      verifiedBadge: 'کانال رسمی تاییدشده',
      bestPracticesTitle: 'نکات مهم برای افزایش احتمال بررسی دقیق',
      bestPractices: [
        'همیشه نسخه رسمی واتساپ یا واتساپ بیزنس را از Google Play یا App Store نصب داشته باشید.',
        'شماره تلفن خود را حتماً با علامت + و کد کشور دقیق (مثلاً +93 برای افغانستان) بنویسید.',
        'از ارسال چندین ایمیل تکراری در یک روز خودداری کنید و ۲۴ تا ۷۲ ساعت منتظر پاسخ بمانید.',
        'متن انگلیسی محترمانه، کوتاه و واقعی معمولاً سریع‌تر توسط تیم پشتیبانی بررسی می‌شود.',
      ],
      transparencyTitle: 'بیانیه شفافیت و محدودیت‌ها',
    },
    admin: {
      title: 'پنل امن مدیریت سیستم',
      subtitle: 'مدیریت پایگاه داده، قالب‌های گزارش، دسته‌بندی‌ها، ایمیل‌های رسمی تاییدشده، اطلاعیه‌ها و پشتیبان‌گیری.',
      setupTitle: 'راه‌اندازی اولیه رمز مدیر',
      setupSubtitle: 'برای ایمن‌سازی پنل مدیریت، نام کاربری و یک رمز عبور قوی (حداقل ۸ کاراکتر) تعیین کنید.',
      loginTitle: 'ورود به پنل مدیریت',
      loginSubtitle: 'احراز هویت مدیر در سرور با پایگاه داده SQLite انجام می‌شود. کاربران عادی به این صفحه نیازی ندارند.',
      envManagedNotice: 'رمز عبور مدیر از طریق متغیر محیطی سرور (ADMIN_PASSWORD) تنظیم شده است.',
      usernameLabel: 'نام کاربری مدیر',
      passwordLabel: 'رمز عبور مدیر',
      confirmPasswordLabel: 'تکرار رمز عبور',
      initializeBtn: 'ایجاد حساب مدیر و ورود',
      signInBtn: 'ورود به پنل مدیریت',
      signOutBtn: 'خروج از پنل مدیریت',
      passwordMismatch: 'رمز عبور و تکرار آن مطابقت ندارند.',
      passwordMinLen: 'رمز عبور باید حداقل ۸ کاراکتر باشد.',
      tabs: {
        analytics: 'آمار و تحلیل',
        categories: 'دسته‌بندی‌ها',
        templates: 'قالب‌های گزارش',
        emails: 'ایمیل‌های رسمی',
        languages: 'زبان‌ها',
        announcements: 'اطلاعیه‌ها',
        content: 'محتوای برنامه',
        users: 'کاربران اختیاری',
        logs: 'گزارش فعالیت‌ها',
        backup: 'پشتیبان و بازیابی',
      },
      analytics: {
        totalDbReports: 'کل گزارش‌های ثبت‌شده',
        confirmedSent: 'تایید ارسال توسط کاربران',
        openedGmailOnly: 'باز شده در جیمیل',
        activeTemplates: 'قالب‌های فعال',
        categoryBreakdown: 'تفکیک گزارش‌ها بر اساس دسته‌بندی',
        noDataYet: 'هنوز آماری ثبت نشده است.',
      },
      common: {
        add: 'افزودن',
        edit: 'ویرایش',
        save: 'ذخیره تغییرات',
        cancel: 'انصراف',
        delete: 'حذف',
        enabled: 'فعال',
        disabled: 'غیرفعال',
        verified: 'تاییدشده',
        unverified: 'تایید نشده',
        defaultLabel: 'پیش‌فرض',
        setDefault: 'تنظیم به عنوان پیش‌فرض',
        refresh: 'به‌روزرسانی',
        savedSuccess: 'تغییرات با موفقیت در پایگاه داده ذخیره شد.',
        deletedSuccess: 'مورد انتخابی با موفقیت حذف شد.',
      },
      backup: {
        exportTitle: 'دریافت نسخه پشتیبان کامل (JSON)',
        exportDesc: 'تمام دسته‌بندی‌ها، قالب‌ها، ایمیل‌های تاییدشده، زبان‌ها، اطلاعیه‌ها و محتوای برنامه را ذخیره کنید.',
        downloadBtn: 'دانلود فایل پشتیبان',
        restoreTitle: 'بازیابی تنظیمات از فایل پشتیبان',
        restoreDesc: 'یک فایل پشتیبان JSON معتبر انتخاب کنید تا تنظیمات پایگاه داده بازیابی شود.',
        uploadBtn: 'انتخاب و بازیابی فایل JSON',
        restoreSuccess: 'تنظیمات با موفقیت از نسخه پشتیبان بازیابی شد.',
      },
    },
    pwa: {
      installApp: 'نصب برنامه (PWA)',
      installIos: 'نصب در آیفون',
      iosModalTitle: 'نصب روی آیفون و آیپد',
      iosStep1: '۱. در نوار پایین مرورگر Safari دکمه Share (اشتراک‌گذاری) را لمس کنید.',
      iosStep2: '۲. به پایین بروید و گزینه Add to Home Screen را انتخاب کنید.',
      close: 'بستن',
      offlineNotice: 'حالت آفلاین — اطلاعات ذخیره‌شده در دسترس است.',
    },
  },

  en: {
    appName: 'WhatsApp Support Pro',
    splashSubtitle: 'Professional WhatsApp Report & Account Support Workspace',
    nav: {
      dashboard: 'Dashboard',
      reportCenter: 'Report & Unban Center',
      tools: 'Advanced Tools',
      history: 'History & Tracker',
      help: 'Help & Channels',
      admin: 'Admin Panel',
      newReport: 'New Report',
    },
    dashboard: {
      heading: 'WhatsApp Account Support & Appeal Workspace',
      subheading:
        'Draft structured English appeals for WhatsApp account restrictions and open them directly in your installed Gmail app with one tap.',
      startReport: 'Prepare New Report',
      openTools: 'Open Advanced Tools',
      totalPrepared: 'Total Reports Prepared',
      reportsSentConfirmed: 'Reports Sent (Confirmed)',
      awaitingConfirmation: 'Awaiting Confirmation',
      verifiedChannels: 'Verified Official Channels',
      recentActivities: 'Recent Activities',
      viewAllHistory: 'View Full History',
      noActivitiesTitle: 'No reports prepared yet',
      noActivitiesDesc:
        'Select any WhatsApp support category below to generate a personalized, editable appeal ready for Gmail.',
      createFirstReport: 'Create First Report',
      reportCategories: 'Report & Unban Categories',
      quickAccessTools: 'Quick Access Tools',
      supportCenterTitle: 'Account Support Center',
      supportCenterDesc:
        'Verified official WhatsApp Messenger & Business channels with zero account registration or OAuth required.',
      helpAndInstructions: 'Help & Instructions',
      openGuide: 'Open Complete Guide',
      noLoginNoticeTitle: 'No Gmail Login or Passwords Required',
      noLoginNoticeDesc:
        'This app never asks for your Gmail password or Google OAuth. Your message opens directly inside your installed Gmail app so you review and send it yourself.',
      confirmSentAction: 'Confirm Sent in Gmail',
    },
    reportCenter: {
      title: 'Report & Unban Center',
      subtitle:
        'Choose your issue category, enter your international WhatsApp number, customize the message, and launch Gmail compose directly.',
      selectCategory: 'Select Support Category',
      formTitle: 'Account & Issue Information',
      countryCode: 'Country Code',
      searchCountry: 'Search country or dial code...',
      phoneNumber: 'WhatsApp Phone Number',
      phonePlaceholder: 'e.g. 701234567',
      formattedPreview: 'International E.164:',
      validInternational: 'Valid international format',
      accountType: 'Account Type',
      personalAccount: 'Personal',
      businessAccount: 'Business',
      banType: 'Ban / Restriction Type',
      templateLanguage: 'Report Template Language',
      recommendedEnglish: 'English (Recommended for WhatsApp Support)',
      verifiedRecipient: 'Verified Official Support Recipient',
      verifiedOnlyHint: 'Only official WhatsApp support emails verified in the Admin Panel can be selected.',
      additionalExplanation: 'Additional Explanation',
      explanationPlaceholder:
        'Briefly explain how you use this account and why you believe the restriction or issue should be reviewed...',
      optionalEmail: 'Contact Email (Optional)',
      optionalEmailHint: 'Optional reference only — never requests your email password.',
      previewTitle: 'Editable Report Preview',
      emailSubject: 'Email Subject',
      emailBody: 'Complete Report Message (Editable)',
      regenerateTemplate: 'Reset from Template',
      sendInGmail: 'Send Report in Gmail',
      copyReport: 'Copy Report',
      exportPdf: 'Download as PDF',
      saveDraft: 'Save Draft',
      copiedToast: 'Complete report copied to clipboard.',
      draftSavedToast: 'Report draft saved to local history.',
      pdfExportedToast: 'Report PDF exported successfully.',
      noVerifiedEmailError: 'No verified official support email is configured.',
      errors: {
        phoneRequired: 'Please enter your WhatsApp phone number.',
        phoneTooShort: 'Phone number has fewer digits than expected for this country.',
        phoneTooLong: 'Phone number has more digits than expected for this country.',
        invalidEmail: 'Optional contact email format is invalid.',
        subjectRequired: 'Email subject cannot be empty.',
        bodyRequired: 'Report message body cannot be empty.',
      },
      banTypes: {
        temporary: 'Temporary Ban',
        permanent: 'Permanent Ban',
        disabled: 'Account Disabled',
        numberReview: 'Number Flagged / Review',
        businessRestriction: 'WhatsApp Business Restriction',
        recovery: 'Compromised / Account Recovery',
        verificationError: 'SMS / Call Verification Error',
        twoStepPin: 'Two-Step Verification PIN Issue',
      },
      gmailModal: {
        title: 'Gmail Compose Ready for Your Review',
        subtitle: 'Your editable appeal, subject, and verified WhatsApp recipient have been passed to Gmail.',
        notSentYetNotice:
          'Important: Opening Gmail does not send the email automatically. Review your message inside Gmail, press Send, and then confirm below.',
        platformAndroid: 'Android detected — launching installed Gmail app via Android Intent.',
        platformIos: 'iOS detected — launching Gmail URL scheme with automatic mailto fallback.',
        platformWeb: 'Web / PWA detected — opened Gmail compose in a new tab.',
        fallbackTriggered:
          'If the Gmail app is unavailable or did not open automatically, use any fallback option below:',
        recipientLabel: 'Verified Official Recipient:',
        subjectLabel: 'Subject:',
        confirmSentBtn: 'I Confirmed & Sent in Gmail',
        keepAsPreparedBtn: 'Keep as Prepared (Not Sent Yet)',
        openGmailWebBtn: 'Open Gmail Web Compose',
        openMailtoBtn: 'Open Default Mail App (mailto)',
        copyAllBtn: 'Copy Recipient, Subject & Body',
        confirmedToast: 'Report status updated to Sent (User Confirmed).',
      },
    },
    tools: {
      title: 'Advanced Support Tools',
      subtitle: 'International phone formatting, country code lookup, and multi-language appeal templates.',
      phoneFormatterTitle: 'International Phone Number Formatter',
      phoneFormatterDesc: 'Normalize any local or pasted phone number into strict E.164 format required by WhatsApp.',
      enterRawPhone: 'Enter raw phone number',
      e164Output: 'Standard E.164 Format',
      readableOutput: 'Readable Format',
      useInReport: 'Use in Report Center',
      templateGenTitle: 'Multi-Language Email Template Library',
      templateGenDesc: 'Browse official English, Dari, and Pashto templates and load any template directly into the editor.',
      filterByLanguage: 'Filter by language',
      allLanguages: 'All Languages',
      loadIntoComposer: 'Load into Composer',
      copyTemplate: 'Copy Template',
      quickTextGenTitle: 'Quick Case Summary Generator',
      quickTextGenDesc: 'Copy a clean metadata block for follow-up replies to WhatsApp Support emails.',
      generateQuickSummary: 'Copy Formatted Summary',
    },
    history: {
      title: 'Report History & Manual Status Tracker',
      subtitle: 'All locally persisted reports with manual tracking updates, PDF export, and one-tap Gmail reopen.',
      searchPlaceholder: 'Search by phone number, subject, or category...',
      filterAll: 'All Statuses',
      emptyTitle: 'No saved reports yet',
      emptyDesc: 'Reports you prepare or send are stored locally on your device for easy tracking and re-export.',
      reopenGmail: 'Open in Gmail',
      confirmSent: 'Confirm Sent',
      manualStatus: 'Manual Status',
      deleteReport: 'Delete',
      editInCenter: 'Edit in Center',
      viewReport: 'View Report',
      reportDetailTitle: 'Report Details',
      referenceId: 'Reference ID',
      createdAtLabel: 'Created',
      notesLabel: 'Tracking Notes',
      copyText: 'Copy',
      exportPdf: 'Download as PDF',
      notesPlaceholder: 'Add manual tracking note (e.g. received automated reply)...',
      saveNote: 'Save Note',
      statusHelp: 'Statuses are updated manually by you only—this app never fabricates WhatsApp ticket progress.',
      statusLabels: {
        prepared: 'Prepared (Draft)',
        opened_gmail: 'Opened in Gmail',
        confirmed_sent: 'Sent (User Confirmed)',
        under_review: 'Under Review (Manual)',
        resolved: 'Resolved (Manual)',
        follow_up: 'Follow-Up Needed',
      },
    },
    help: {
      title: 'Account Support Center & Instructions',
      subtitle: 'Clear guidance for submitting appeals to verified official WhatsApp support channels.',
      howItWorksTitle: 'How the Workflow Works',
      steps: [
        {
          title: '1. Choose Issue Category & Format Your Number',
          desc: 'Select the exact restriction or issue category and format your WhatsApp number with its international country code.',
        },
        {
          title: '2. Review & Personalize the Report',
          desc: 'A structured English support appeal is generated automatically. Edit every line freely before launching Gmail.',
        },
        {
          title: '3. Open Directly in Your Installed Gmail App',
          desc: 'Tap Send Report to open Gmail with the verified recipient, subject, and body prefilled. Review and press Send yourself.',
        },
        {
          title: '4. Confirm & Track Progress Manually',
          desc: 'Return to confirm that you sent the email in Gmail and keep manual notes as WhatsApp Support responds.',
        },
      ],
      officialChannelsTitle: 'Verified Official WhatsApp Support Channels',
      officialChannelsDesc: 'These support addresses are configured and verified by the administrator before use.',
      verifiedBadge: 'Verified Official',
      bestPracticesTitle: 'Best Practices for Account Review',
      bestPractices: [
        'Use only the official WhatsApp or WhatsApp Business app from Google Play or Apple App Store.',
        'Always include the full international phone number with a leading + sign and country code.',
        'Avoid sending duplicate appeals within 24–72 hours while your initial inquiry is queued.',
        'Keep your explanation polite, factual, and in clear English for the fastest review.',
      ],
      transparencyTitle: 'Transparency & Compliance Notice',
    },
    admin: {
      title: 'Administrator Control Panel',
      subtitle: 'Backend-persisted management for categories, templates, verified support emails, languages, announcements, logs, and backups.',
      setupTitle: 'First-Run Admin Setup',
      setupSubtitle: 'Create your administrator username and password (minimum 8 characters) to lock and secure the Admin Panel.',
      loginTitle: 'Administrator Sign In',
      loginSubtitle: 'Server-verified administrator access backed by SQLite persistence. Regular app users never see this screen.',
      envManagedNotice: 'Administrator passcode is managed by the server ADMIN_PASSWORD environment variable.',
      usernameLabel: 'Admin Username',
      passwordLabel: 'Admin Password',
      confirmPasswordLabel: 'Confirm Password',
      initializeBtn: 'Create Admin Account & Sign In',
      signInBtn: 'Sign In to Admin Panel',
      signOutBtn: 'Sign Out',
      passwordMismatch: 'Passwords do not match.',
      passwordMinLen: 'Password must be at least 8 characters.',
      tabs: {
        analytics: 'Analytics',
        categories: 'Categories',
        templates: 'Templates',
        emails: 'Support Emails',
        languages: 'Languages',
        announcements: 'Announcements',
        content: 'App Content',
        users: 'Optional Users',
        logs: 'Activity Logs',
        backup: 'Backup & Restore',
      },
      analytics: {
        totalDbReports: 'Total Recorded Reports',
        confirmedSent: 'User-Confirmed Sent',
        openedGmailOnly: 'Opened in Gmail',
        activeTemplates: 'Active Templates',
        categoryBreakdown: 'Reports by Support Category',
        noDataYet: 'No report activity recorded yet.',
      },
      common: {
        add: 'Add',
        edit: 'Edit',
        save: 'Save Changes',
        cancel: 'Cancel',
        delete: 'Delete',
        enabled: 'Enabled',
        disabled: 'Disabled',
        verified: 'Verified',
        unverified: 'Unverified',
        defaultLabel: 'Default',
        setDefault: 'Set Default',
        refresh: 'Refresh',
        savedSuccess: 'Saved to database successfully.',
        deletedSuccess: 'Item removed successfully.',
      },
      backup: {
        exportTitle: 'Export Full Configuration Backup (JSON)',
        exportDesc: 'Download all categories, report templates, verified emails, languages, announcements, and app content.',
        downloadBtn: 'Download Backup JSON',
        restoreTitle: 'Restore Settings from Backup',
        restoreDesc: 'Upload a previously exported JSON backup file to restore database configuration.',
        uploadBtn: 'Select & Restore JSON File',
        restoreSuccess: 'Database configuration restored successfully.',
      },
    },
    pwa: {
      installApp: 'Install App',
      installIos: 'Install on iOS',
      iosModalTitle: 'Install on iPhone / iPad',
      iosStep1: '1. Tap the Share button in Safari toolbar.',
      iosStep2: '2. Scroll down and tap Add to Home Screen.',
      close: 'Close',
      offlineNotice: 'Offline Mode — Locally saved reports remain available.',
    },
  },

  ps: {
    appName: 'WhatsApp Support Pro',
    splashSubtitle: 'د واټساپ راپور ورکولو او حساب ملاتړ مسلکي مرکز',
    nav: {
      dashboard: 'ډشبورډ',
      reportCenter: 'د راپور او خلاصون مرکز',
      tools: 'پرمختللي وسایل',
      history: 'تاریخچه او تعقیب',
      help: 'لارښود او رسمي چینلونه',
      admin: 'اداري پینل',
      newReport: 'نوی راپور',
    },
    dashboard: {
      heading: 'د واټساپ حساب ملاتړ او راپور چمتو کولو مرکز',
      subheading:
        'د بند شوي واټساپ حساب لپاره مسلکي رسمي راپور چمتو کړئ او په یوه کلیک یې مستقیم په خپل جیمیل اپلیکیشن کې د لېږلو لپاره خلاص کړئ.',
      startReport: 'نوی راپور جوړول',
      openTools: 'پرمختللي وسایل',
      totalPrepared: 'ټول چمتو شوي راپورونه',
      reportsSentConfirmed: 'لېږل شوي (د کارونکي تایید)',
      awaitingConfirmation: 'د تایید په تمه',
      verifiedChannels: 'تایید شوي رسمي ایمیلونه',
      recentActivities: 'وروستي فعالیتونه',
      viewAllHistory: 'ټوله تاریخچه وګورئ',
      noActivitiesTitle: 'تر اوسه هیڅ راپور نه دی چمتو شوی',
      noActivitiesDesc:
        'د پیل لپاره لاندې یوه د ملاتړ کټګوري غوره کړئ ترڅو مسلکي راپور درته جوړ شي.',
      createFirstReport: 'لومړی راپور جوړ کړئ',
      reportCategories: 'د راپور او خلاصون کټګورۍ',
      quickAccessTools: 'وسایلو ته چټک لاسرسی',
      supportCenterTitle: 'د حساب ملاتړ مرکز',
      supportCenterDesc: 'پرته له ننوتلو یا ثبت نام څخه د واټساپ شخصي او سوداګریز رسمي ایمیلونو ته لاسرسی.',
      helpAndInstructions: 'لارښود او سپارښتنې',
      openGuide: 'بشپړ لارښود خلاص کړئ',
      noLoginNoticeTitle: 'د جیمیل ننوتلو یا پټنوم اړتیا نشته',
      noLoginNoticeDesc:
        'دا اپلیکیشن هیڅکله ستاسو د جیمیل پټنوم یا Google OAuth نه غواړي. پیغام ستاسو په جیمیل اپلیکیشن کې خلاصېږي ترڅو پخپله یې وګورئ او ولېږئ.',
      confirmSentAction: 'په جیمیل کې لېږل تایید کړئ',
    },
    reportCenter: {
      title: 'د واټساپ راپور او خلاصون مرکز',
      subtitle: 'د ستونزې ډول غوره کړئ، خپله نړیواله شمېره ولیکئ او راپور مستقیم په جیمیل کې چمتو کړئ.',
      selectCategory: 'د ستونزې کټګوري غوره کړئ',
      formTitle: 'د حساب او ستونزې معلومات',
      countryCode: 'د هېواد کوډ',
      searchCountry: 'هېواد یا کوډ ولټوئ...',
      phoneNumber: 'د واټساپ شمېره',
      phonePlaceholder: 'لکه 701234567',
      formattedPreview: 'نړیوال فارمټ:',
      validInternational: 'نړیواله شمېره سمه ده',
      accountType: 'د واټساپ حساب ډول',
      personalAccount: 'شخصي (Personal)',
      businessAccount: 'سوداګریز (Business)',
      banType: 'د بندیز / ستونزې ډول',
      templateLanguage: 'د راپور متن ژبه',
      recommendedEnglish: 'انګلیسي (د واټساپ ملاتړ لپاره سپارښتنه شوې)',
      verifiedRecipient: 'تایید شوی رسمي ترلاسه کونکی ایمیل',
      verifiedOnlyHint: 'یوازې هغه رسمي ایمیلونه کارول کېږي چې په اداري پینل کې تایید شوي وي.',
      additionalExplanation: 'اضافي وضاحت',
      explanationPlaceholder: 'په لنډه او محترمانه توګه د خپلې ستونزې او حساب کارونې په اړه ولیکئ...',
      optionalEmail: 'د اړیکې ایمیل (اختیاري)',
      optionalEmailHint: 'اختیاري دی — هیڅ پټنوم نه غوښتل کېږي.',
      previewTitle: 'د راپور د سمون وړ مخکتنه',
      emailSubject: 'د ایمیل موضوع (Subject)',
      emailBody: 'د راپور بشپړ متن (سمون وړ)',
      regenerateTemplate: 'له قالب څخه بیا جوړول',
      sendInGmail: 'په جیمیل کې راپور ولېږئ',
      copyReport: 'متن کاپي کړئ',
      exportPdf: 'د PDF په بڼه ډاونلوډ',
      saveDraft: 'مسوده خوندي کړئ',
      copiedToast: 'بشپړ راپور کاپي شو.',
      draftSavedToast: 'راپور په محلي تاریخچه کې خوندي شو.',
      pdfExportedToast: 'د راپور PDF فایل په بریالیتوب سره ډاونلوډ شو.',
      noVerifiedEmailError: 'هیڅ تایید شوی رسمي ملاتړ ایمیل نه دی تنظیم شوی.',
      errors: {
        phoneRequired: 'مهرباني وکړئ د خپل واټساپ شمېره ولیکئ.',
        phoneTooShort: 'د شمېرې عددونه د دې هېواد له معیار څخه کم دي.',
        phoneTooLong: 'د شمېرې عددونه د دې هېواد له معیار څخه زیات دي.',
        invalidEmail: 'د اختیاري ایمیل بڼه سمه نه ده.',
        subjectRequired: 'د ایمیل موضوع تشه نشي پاتې کېدای.',
        bodyRequired: 'د راپور متن تش نشي پاتې کېدای.',
      },
      banTypes: {
        temporary: 'لنډمهاله بندیز (Temporary Ban)',
        permanent: 'دایمي بندیز (Permanent Ban)',
        disabled: 'غیرفعال شوی حساب (Account Disabled)',
        numberReview: 'د شمېرې بیاکتنه',
        businessRestriction: 'د واټساپ بیزنس محدودیت',
        recovery: 'د حساب بېرته ترلاسه کول',
        verificationError: 'د تایید کوډ / ننوتلو ستونزه',
        twoStepPin: 'د دوه پړاویز پین ستونزه',
      },
      gmailModal: {
        title: 'په جیمیل کې د ایمیل لیکلو پاڼه چمتو شوه',
        subtitle: 'ستاسو راپور، موضوع او د واټساپ رسمي ایمیل جیمیل ته واستول شول.',
        notSentYetNotice:
          'پاملرنه: یوازې د جیمیل خلاصولو سره ایمیل نه لېږل کېږي. پیغام وګورئ، په جیمیل کې Send ووهئ او بیا لاندې تایید کړئ.',
        platformAndroid: 'اندروید وموندل شو — د جیمیل اپلیکیشن مستقیم خلاصېږي.',
        platformIos: 'آیفون وموندل شو — د جیمیل لینک له بدیل Mailto سره خلاصېږي.',
        platformWeb: 'ویب / PWA — د جیمیل لیکلو پاڼه په نوې پاڼه کې خلاصه شوه.',
        fallbackTriggered: 'که جیمیل اپلیکیشن نه وي نصب یا خلاص نه شو، له لاندې بدیل انتخابونو کار واخلئ:',
        recipientLabel: 'تایید شوی رسمي ایمیل:',
        subjectLabel: 'موضوع:',
        confirmSentBtn: 'تاییدوم چې په جیمیل کې مې ولېږه',
        keepAsPreparedBtn: 'د چمتو شوي په توګه یې وساته',
        openGmailWebBtn: 'په ویب جیمیل کې خلاص کړئ',
        openMailtoBtn: 'په اصلي ایمیل اپلیکیشن کې خلاص کړئ',
        copyAllBtn: 'ټول معلومات کاپي کړئ',
        confirmedToast: 'د راپور حالت «لېږل شوی (د کارونکي تایید)» ته تازه شو.',
      },
    },
    tools: {
      title: 'پرمختللي ملاتړ وسایل',
      subtitle: 'د نړیوالې شمېرې معیاري کول، د هېواد کوډ لټون او څوژبیز رسمي قالبونه.',
      phoneFormatterTitle: 'د نړیوالې شمېرې فارمټ کونکی',
      phoneFormatterDesc: 'خپله شمېره د واټساپ رسمي E.164 معیار ته واړوئ.',
      enterRawPhone: 'خامه شمېره ولیکئ',
      e164Output: 'د E.164 معیاري بڼه',
      readableOutput: 'لوستونکې بڼه',
      useInReport: 'په راپور مرکز کې یې وکاروئ',
      templateGenTitle: 'د څوژبیزو ایمیل قالبونو کتابتون',
      templateGenDesc: 'په انګلیسي، دري او پښتو کې ټول رسمي قالبونه وګورئ او مستقیم یې ویرایشګر ته ولېږئ.',
      filterByLanguage: 'د ژبې له مخې فلټر',
      allLanguages: 'ټولې ژبې',
      loadIntoComposer: 'په راپور جوړونکې کې خلاص کړئ',
      copyTemplate: 'قالب کاپي کړئ',
      quickTextGenTitle: 'د قضیې چټک لنډیز جوړونکی',
      quickTextGenDesc: 'د راتلونکو تعقیبي ایمیلونو لپاره د حساب معیاري لنډیز کاپي کړئ.',
      generateQuickSummary: 'لنډیز کاپي کړئ',
    },
    history: {
      title: 'د راپورونو تاریخچه او د حالت تعقیب',
      subtitle: 'ستاسو په وسیله کې خوندي شوي راپورونه، لاسي حالت تازه کول او د PDF ډاونلوډ.',
      searchPlaceholder: 'د شمېرې، موضوع یا کټګورۍ له مخې لټون...',
      filterAll: 'ټول حالتونه',
      emptyTitle: 'تاریخچه تشه ده',
      emptyDesc: 'هر راپور چې تاسو چمتو کوئ دلته ستاسو په وسیله کې په خوندي توګه ساتل کېږي.',
      reopenGmail: 'بیا په جیمیل کې خلاص کړئ',
      confirmSent: 'لېږل تایید کړئ',
      manualStatus: 'د تعقیب لاسي حالت',
      deleteReport: 'حذف',
      editInCenter: 'په مرکز کې سمون',
      viewReport: 'راپور وګورئ',
      reportDetailTitle: 'د راپور بشپړ جزئیات',
      referenceId: 'د ثبت کوډ',
      createdAtLabel: 'د جوړېدو نېټه',
      notesLabel: 'د تعقیب یادښتونه',
      copyText: 'کاپي',
      exportPdf: 'د PDF په بڼه ډاونلوډ',
      notesPlaceholder: 'خپل شخصي یادښت ولیکئ...',
      saveNote: 'یادښت خوندي کړئ',
      statusHelp: 'حالت یوازې ستاسو له خوا په لاسي ډول بدلېږي.',
      statusLabels: {
        prepared: 'چمتو شوی (مسوده)',
        opened_gmail: 'په جیمیل کې خلاص شو',
        confirmed_sent: 'لېږل شوی (د کارونکي تایید)',
        under_review: 'د واټساپ تر بیاکتنې لاندې',
        resolved: 'حل شوی / خلاص شو',
        follow_up: 'بیا تعقیب ته اړتیا لري',
      },
    },
    help: {
      title: 'د حساب ملاتړ مرکز او لارښود',
      subtitle: 'د واټساپ تایید شویو رسمي چینلونو ته د اغېزمن راپور لېږلو بشپړ لارښود.',
      howItWorksTitle: 'د کار طریقه',
      steps: [
        {
          title: '۱. د ستونزې کټګوري او نړیواله شمېره انتخاب کړئ',
          desc: 'سمه کټګوري غوره کړئ او خپله شمېره د هېواد له کوډ سره ولیکئ.',
        },
        {
          title: '۲. مسلکي انګلیسي متن وګورئ او سم یې کړئ',
          desc: 'قالب په اتوماتیک ډول ستاسو په معلوماتو ډکېږي او تاسو یې هره کرښه بدلولی شئ.',
        },
        {
          title: '۳. پرته له ننوتلو مستقیم په جیمیل کې خلاص کړئ',
          desc: 'په یوه تڼۍ جیمیل د رسمي ایمیل او بشپړ متن سره خلاصېږي. پیغام وګورئ او Send ووهئ.',
        },
        {
          title: '۴. لېږل تایید کړئ او حالت یې تعقیب کړئ',
          desc: 'بېرته اپلیکیشن ته راشئ، لېږل تایید کړئ او د ځواب تر راتګ پورې یادښتونه وساتئ.',
        },
      ],
      officialChannelsTitle: 'د واټساپ تایید شوي رسمي ملاتړ ایمیلونه',
      officialChannelsDesc: 'دا ادرسونه د مدیر له خوا تایید شوي دي او یوازې همدا د لېږلو لپاره کارول کېږي.',
      verifiedBadge: 'تایید شوی رسمي',
      bestPracticesTitle: 'د غوره پایلې لپاره مهمې سپارښتنې',
      bestPractices: [
        'تل د واټساپ رسمي اپلیکیشن له Google Play یا App Store څخه وکاروئ.',
        'خپله شمېره خامخا د + نښې او د هېواد کوډ سره ولیکئ (لکه +93).',
        'په ۲۴ تر ۷۲ ساعتونو کې له پرله پسې تکراری ایمیلونو لېږلو ډډه وکړئ.',
        'لنډ، دقیق او محترمانه انګلیسي متن معمولاً ژر تر بیاکتنې لاندې نیول کېږي.',
      ],
      transparencyTitle: 'د روڼتیا او محدودیتونو خبرتیا',
    },
    admin: {
      title: 'خوندي اداري پینل',
      subtitle: 'د ډیټابیس، کټګوریو، راپور قالبونو، تایید شویو ایمیلونو، خبرتیاوو او بیک اپ بشپړ مدیریت.',
      setupTitle: 'د مدیر لومړنی تنظیم',
      setupSubtitle: 'د اداري پینل د خوندي کولو لپاره کارن نوم او قوي پټنوم (لږ تر لږه ۸ توري) وټاکئ.',
      loginTitle: 'اداري پینل ته ننوتل',
      loginSubtitle: 'په سرور کې خوندي احراز هویت له SQLite ډیټابیس سره. عادي کارونکي دې پاڼې ته اړتیا نلري.',
      envManagedNotice: 'د مدیر پټنوم د سرور ADMIN_PASSWORD له لارې تنظیم شوی دی.',
      usernameLabel: 'د مدیر کارن نوم',
      passwordLabel: 'د مدیر پټنوم',
      confirmPasswordLabel: 'د پټنوم تایید',
      initializeBtn: 'اداري حساب جوړول او ننوتل',
      signInBtn: 'ننوتل',
      signOutBtn: 'وتل',
      passwordMismatch: 'پټنومونه یو شان نه دي.',
      passwordMinLen: 'پټنوم باید لږ تر لږه ۸ توري ولري.',
      tabs: {
        analytics: 'احصایه',
        categories: 'کټګورۍ',
        templates: 'قالبونه',
        emails: 'رسمي ایمیلونه',
        languages: 'ژبې',
        announcements: 'خبرتیاوې',
        content: 'د اپلیکیشن محتوا',
        users: 'اختیاري کارونکي',
        logs: 'د فعالیت ثبت',
        backup: 'بیک اپ او بیا رغونه',
      },
      analytics: {
        totalDbReports: 'ټول ثبت شوي راپورونه',
        confirmedSent: 'تایید شوي لېږل',
        openedGmailOnly: 'په جیمیل کې خلاص شوي',
        activeTemplates: 'فعال قالبونه',
        categoryBreakdown: 'د کټګورۍ له مخې راپورونه',
        noDataYet: 'تر اوسه احصایه نشته.',
      },
      common: {
        add: 'زیاتول',
        edit: 'سمون',
        save: 'خوندي کول',
        cancel: 'لغوه',
        delete: 'حذف',
        enabled: 'فعال',
        disabled: 'غیرفعال',
        verified: 'تایید شوی',
        unverified: 'تایید شوی نه دی',
        defaultLabel: 'اصلي',
        setDefault: 'اصلي وټاکئ',
        refresh: 'تازه کول',
        savedSuccess: 'بدلونونه په ډیټابیس کې خوندي شول.',
        deletedSuccess: 'ټاکل شوی مورد حذف شو.',
      },
      backup: {
        exportTitle: 'د بشپړ بیک اپ ډاونلوډ (JSON)',
        exportDesc: 'ټولې کټګورۍ، قالبونه، تایید شوي ایمیلونه، ژبې او خبرتیاوې خوندي کړئ.',
        downloadBtn: 'بیک اپ ډاونلوډ کړئ',
        restoreTitle: 'له بیک اپ څخه بیا رغونه',
        restoreDesc: 'یو باوري JSON بیک اپ فایل انتخاب کړئ ترڅو تنظیمات بېرته راوګرځي.',
        uploadBtn: 'JSON فایل انتخاب او بیا رغونه',
        restoreSuccess: 'تنظیمات په بریالیتوب سره بېرته راوګرځېدل.',
      },
    },
    pwa: {
      installApp: 'اپلیکیشن نصب کړئ',
      installIos: 'په آیفون نصب کړئ',
      iosModalTitle: 'په آیفون / آیپد کې نصبول',
      iosStep1: '۱. په Safari کې د Share تڼۍ کښېکاږئ.',
      iosStep2: '۲. لاندې لاړ شئ او Add to Home Screen غوره کړئ.',
      close: 'بندول',
      offlineNotice: 'آفلاین حالت — خوندي شوي راپورونه شته دي.',
    },
  },
};

export function getLocalizedField(
  item: {title_fa?: string; title_en?: string; title_ps?: string},
  lang: AppLanguage,
): string {
  if (lang === 'fa') return item.title_fa || item.title_en || '';
  if (lang === 'ps') return item.title_ps || item.title_en || '';
  return item.title_en || item.title_fa || '';
}

export function getLocalizedDescription(
  item: {description_fa?: string; description_en?: string; description_ps?: string},
  lang: AppLanguage,
): string {
  if (lang === 'fa') return item.description_fa || item.description_en || '';
  if (lang === 'ps') return item.description_ps || item.description_en || '';
  return item.description_en || item.description_fa || '';
}
