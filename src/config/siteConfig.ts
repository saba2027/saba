/**
 * ملف الإعدادات المركزي لموقع «شركة سبأ» وتطبيق «مُلوك سَبَأ».
 * يمكن تعديل البيانات والروابط والتواريخ هنا فقط دون الحاجة لتعديل صفحات الموقع.
 */

export type RoutePath =
  | '/'
  | '/about'
  | '/translate'
  | '/visitors'
  | '/privacy'
  | '/terms'
  | '/delete-account'
  | '/contact'
  | '/admin';

export interface SocialLinks {
  x?: string;
  instagram?: string;
  youtube?: string;
  telegram?: string;
  linkedin?: string;
}

export interface OptionalCompanyDetails {
  /** رقم الهاتف الرسمي — يُعرض فقط عند تعبئته */
  phone: string;
  /** عنوان المقر الرسمي — يُعرض فقط عند تعبئته */
  address: string;
  /** رقم السجل التجاري — يُعرض فقط عند تعبئته */
  commercialRegistration: string;
}

export interface SiteConfig {
  companyName: string;
  appName: string;
  shortBrand: string;
  tagline: string;
  description: string;
  /** رابط تطبيق مُلوك سَبَأ (مثال: https://app.example.com) — اتركه فارغاً حتى تفعيل الرابط الرسمي */
  appUrl: string;
  /** البريد الرسمي للدعم وطلبات الخصوصية وحذف الحساب */
  supportEmail: string;
  /** تاريخ آخر تحديث للسياسات والشروط */
  policiesUpdatedAt: string;
  /** سنة حقوق النشر */
  copyrightYear: number;
  /** روابط الحسابات الرسمية — لا تُعرض الروابط الفارغة */
  socialLinks: SocialLinks;
  /** حقول قانونية اختيارية قابلة للتعبئة لاحقاً */
  optionalDetails: OptionalCompanyDetails;
  /** المدة المتوقعة لتنفيذ طلب حذف الحساب بالبريد */
  deletionWindowText: string;
}

export const SITE_CONFIG: SiteConfig = {
  companyName: 'شركة سبأ',
  appName: 'مُلوك سَبَأ',
  shortBrand: 'سبأ',
  tagline: 'أصالةٌ ووقارٌ عربي بتقنية تواصل عصرية وآمنة',
  description:
    'منصة عربية راقية تجمع التواصل الهادف، الغرف الصوتية والصفوف الدراسية، اللوحات الفنية، والمنشورات ضمن تجربة سريعة تحترم خصوصيتك.',
  appUrl: '',
  supportEmail: 'ipsf.cga@gmail.com',
  policiesUpdatedAt: '24 ديسمبر 2026',
  copyrightYear: 2026,
  socialLinks: {
    x: '',
    instagram: '',
    youtube: '',
    telegram: '',
    linkedin: '',
  },
  optionalDetails: {
    phone: '',
    address: '',
    commercialRegistration: '',
  },
  deletionWindowText: 'حتى 7 أيام عمل من تأكيد ملكية البريد المسجّل (وبحد أقصى 30 يوماً للمسح الكامل من النسخ الاحتياطية إن وُجدت)',
};

export interface NavItem {
  path: RoutePath;
  label: string;
  footerLabel: string;
}

export const HEADER_NAV_ITEMS: NavItem[] = [
  { path: '/', label: 'الرئيسية', footerLabel: 'الرئيسية' },
  { path: '/translate', label: 'الترجمة', footerLabel: 'خدمات الترجمة الذكية' },
  { path: '/visitors', label: 'الزوار', footerLabel: 'عدد الزوار والدول' },
  { path: '/about', label: 'عن سبأ', footerLabel: 'عن شركة سبأ' },
  { path: '/privacy', label: 'الخصوصية', footerLabel: 'سياسة الخصوصية' },
  { path: '/contact', label: 'التواصل', footerLabel: 'الدعم والتواصل' },
];

export const FOOTER_LEGAL_ITEMS: NavItem[] = [
  { path: '/privacy', label: 'سياسة الخصوصية', footerLabel: 'سياسة الخصوصية' },
  { path: '/terms', label: 'شروط الاستخدام وميثاق الغرف والصفوف', footerLabel: 'شروط الاستخدام وميثاق الغرف والصفوف' },
  { path: '/delete-account', label: 'حذف الحساب والبيانات', footerLabel: 'حذف الحساب والبيانات' },
];

export const ROUTE_META: Record<RoutePath, { title: string; description: string }> = {
  '/': {
    title: 'شركة سبأ — مُلوك سَبَأ | الغرف الصوتية والصفوف الدراسية',
    description:
      'الموقع الرسمي لشركة سبأ وتطبيقها الرئيسي مُلوك سَبَأ: تواصل هادف، غرف صوتية وصفوف دراسية، لوحات فنية، ومنشورات بخصوصية عالية وسرعة فائقة.',
  },
  '/about': {
    title: 'عن شركة سبأ | رؤيتنا ورسالتنا وقيمنا',
    description:
      'تعرّف على رؤية شركة سبأ ورسالتها في جمع الأصالة والوقار العربي والسبئي مع تقنيات تواصل حديثة وآمنة وسريعة في تطبيق مُلوك سَبَأ.',
  },
  '/translate': {
    title: 'خدمات الترجمة بالذكاء الاصطناعي | شركة سبأ',
    description:
      'ترجمة فورية ذكية، ترجمة مستندات ورسائل، وصياغة وتوطين احترافي متعدد اللغات بدعم الذكاء الاصطناعي من شركة سبأ.',
  },
  '/visitors': {
    title: 'عدد الزوار وتوزيع الدول | شركة سبأ',
    description:
      'إحصاءات شفافة ومباشرة لإجمالي زيارات موقع شركة سبأ وتوزيع الزوار حسب الدولة دون جمع بيانات شخصية.',
  },
  '/privacy': {
    title: 'سياسة الخصوصية | شركة سبأ — مُلوك سَبَأ',
    description:
      'سياسة الخصوصية الرسمية لتطبيق مُلوك سَبَأ: البيانات التي نجمعها، حماية Cloud Firestore و Firebase Auth، الأذونات الاختيارية، وحقوق المستخدم.',
  },
  '/terms': {
    title: 'شروط الاستخدام وميثاق الغرف والصفوف | شركة سبأ',
    description:
      'شروط الاستخدام المقبول وحقوق الملكية الفكرية وميثاق الغرف الصوتية والصفوف الدراسية في تطبيق مُلوك سَبَأ التابع لشركة سبأ.',
  },
  '/delete-account': {
    title: 'حذف الحساب والبيانات | مُلوك سَبَأ — شركة سبأ',
    description:
      'دليل واضح خطوة بخطوة لحذف حسابك وبياناتك في تطبيق مُلوك سَبَأ من داخل التطبيق أو عبر مراسلة الدعم الرسمي لشركة سبأ.',
  },
  '/contact': {
    title: 'الدعم والتواصل | شركة سبأ — مُلوك سَبَأ',
    description:
      'تواصل مع فريق دعم شركة سبأ عبر البريد الرسمي ipsf.cga@gmail.com أو نموذج المراسلة، واطّلع على الأسئلة الشائعة حول مُلوك سَبَأ.',
  },
  '/admin': {
    title: 'شركة سبأ — مُلوك سَبَأ | الغرف الصوتية والصفوف الدراسية',
    description:
      'الموقع الرسمي لشركة سبأ وتطبيقها الرئيسي مُلوك سَبَأ.',
  },
};

export const SITE_IMAGES = {
  heroPalace: '/src/assets/images/hero_saba_palace_1798061272625.webp',
  majlisHall: '/src/assets/images/feature_majlis_hall_1798061273334.webp',
  artGallery: '/src/assets/images/feature_art_gallery_1798061272939.webp',
  heritageStone: '/src/assets/images/about_saba_heritage_1798061274350.webp',
} as const;
