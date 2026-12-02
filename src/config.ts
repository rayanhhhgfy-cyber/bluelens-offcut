/**
 * BLUE LENS — all copy and brand tokens in one place.
 *
 * Built on the OFFCUT design (SmartDuke Studio prompt): the motion lives
 * in components/offcut/. Change the words here.
 *
 * Every fact below is from bluelensagency.com (Blue Lens International,
 * Kuwait, since 2018). Nothing is invented: no client names, no email,
 * no phone, no address — the source site publishes none of those.
 * The contact button links to https://bluelensagency.com.
 *
 * Image paths: Unsplash marketing/business photos (verified IDs from the
 * earlier Blue Lens build) and the founder's real photo at /founder.jpg.
 */

const U = (id: string, w = 1600) =>
  `https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`;

export const BRAND = {
  name: "BLUE LENS",
  kind: "وكالة تسويق · الكويت",
  place: "الكويت · منذ 2018",
  status: "تشخيص مجاني · المقاعد الأسبوعية محدودة · ",
  email: "",
  url: "https://bluelensagency.com",
};

export const NAV = {
  links: [
    { label: "التشخيص", href: "#work" },
    { label: "الخدمات", href: "#services" },
    { label: "الوكالة", href: "#studio" },
  ],
  cta: { label: "احجز مراجعتك", href: "https://bluelensagency.com" },
};

/** The hero headline, one entry per line. Keep each line to about six letters. */
export const HERO = {
  lines: ["BLUE", "LENS", "KUWAIT"],
  note: "وكالة تسويق تبني لعلامتك خططاً مخصصة توصلك لجمهورك الصحيح وتحقق نتائج ملموسة. نسوّق مشروعك بعقلية صاحب شركة.",
  cta: { label: "شوف التشخيص", href: "#work" },
};

/** The words wrapped around the 3D shapes. Keep them short; they repeat. */
export const KINETIC = {
  hero: "BLUE LENS / MARKETING / KUWAIT / ",
  ring: "النجاح يبدأ معنا / تشخيص مجاني / ",
};

/**
 * The studio statement. Wrap a word in *asterisks* to make it swell and
 * take the accent colour. {0}, {1}… drop a small picture into the line,
 * taken from `chips` in the same order.
 */
export const ABOUT = {
  label: "الوكالة",
  text: "وكالة تسويق {0} تبني لعلامتك خططاً *مخصصة* توصلك لجمهورك الصحيح وتحقق *نتائج ملموسة*. {1} نسوّق مشروعك بعقلية *صاحب شركة* {2}",
  chips: [
    U("photo-1552664730-d307ca884978", 800),
    U("photo-1522071820081-009f0129c71c", 800),
    U("photo-1556761175-b413da4baf72", 800),
  ],
  stats: [
    { value: "+150", label: "شركة وثقت فينا" },
    { value: "2018", label: "سنة التأسيس" },
    { value: "+25", label: "سنة خبرة مشتركة للفريق" },
    { value: "5", label: "شركات أسسها المؤسس" },
  ],
};

export type Project = { name: string; tag: string; year: string; img: string; alt: string };

export const WORK: { title: string; note: string; projects: Project[] } = {
  title: "التشخيص",
  note: "تشخيص مجاني — 3 دقائق، 10 أسئلة: ليش حسابك ما يجيب عملاء؟",
  projects: [
    { name: "الهوية والوضوح", tag: "تشخيص · الهوية", year: "01", img: U("photo-1563986768609-322da13575f3"), alt: "فريق يعمل على هوية علامة تجارية" },
    { name: "المحتوى", tag: "تشخيص · المحتوى", year: "02", img: U("photo-1611926653458-09294b3142bf"), alt: "محتوى رقمي على شاشة هاتف" },
    { name: "الاستمرارية", tag: "تشخيص · الاستمرارية", year: "03", img: U("photo-1519389950473-47ba0277781c"), alt: "فريق يعمل على أجهزة محمولة" },
    { name: "الإعلانات", tag: "تشخيص · الإعلانات", year: "04", img: U("photo-1533750349088-cd871a92f312"), alt: "لوحة تحكم تحليلات وإعلانات" },
    { name: "تحويل المتابع لعميل", tag: "تشخيص · التحويل", year: "05", img: U("photo-1460925895917-afdab827c52f"), alt: "أرقام نمو على شاشة محمول" },
    { name: "مراجعة تسويق مع عبدالرحمن حميدان", tag: "استشارة · 30 دقيقة", year: "35 د.ك", img: "/founder.jpg", alt: "عبدالرحمن حميدان، مؤسس بلولنس" },
  ],
};

/** The orange band between sections. */
export const BAND = ["النجاح يبدأ معنا", "نسوّق بعقلية صاحب شركة", "نتائج ملموسة"];

export const SERVICES = {
  title: "الخدمات",
  note: "كل ما يحتاجه مشروعك تحت سقف واحد",
  items: [
    {
      name: "الهوية والوضوح",
      copy: "وضوح علامتك ورسالتك قبل أي إعلان.",
      list: ["الهوية", "الرسالة", "التموضع"],
      img: U("photo-1559136555-9303baea8ebd"),
      alt: "تنفيذ وتطوير خطة عمل",
    },
    {
      name: "المحتوى",
      copy: "محتوى يوصل لجمهورك الصحيح ويبني ثقة.",
      list: ["المحتوى", "القصص", "الفيديو"],
      img: U("photo-1553877522-43269d4ea984"),
      alt: "كتابة وتخطيط محتوى",
    },
    {
      name: "الاستمرارية",
      copy: "حضور ثابت بدل حملات متقطعة.",
      list: ["النشر", "الجدولة", "المتابعة"],
      img: U("photo-1507679799987-c73779587ccf"),
      alt: "رجل أعمال ببدلة رسمية",
    },
    {
      name: "الإعلانات",
      copy: "إعلانات موجهة لجمهورك الصحيح.",
      list: ["الاستهداف", "الميزانية", "التحسين"],
      img: U("photo-1551288049-bebda4e38f71"),
      alt: "لوحة تحكم تحليلات",
    },
    {
      name: "تحويل المتابع لعميل",
      copy: "من متابع إلى عميل يدفع.",
      list: ["التحويل", "العروض", "المتابعة"],
      img: U("photo-1556155092-490a1ba16284"),
      alt: "اجتماع عمل حول طاولة",
    },
  ],
};

export type AwardRow = { year: string; award: string; project: string; count: string; img: string };

export const AWARDS: { title: string; note: string; rows: AwardRow[] } = {
  title: "المسيرة",
  note: "أرقام حقيقية",
  rows: [
    { year: "2018", award: "تأسيس بلولنس", project: "الكويت", count: "×1", img: U("photo-1552664730-d307ca884978", 800) },
    { year: "2018", award: "5 شركات أسسها المؤسس", project: "عبدالرحمن حميدان", count: "×5", img: "/founder.jpg" },
    { year: "2024", award: "+150 شركة وثقت فينا", project: "عملاء", count: "×150", img: U("photo-1522071820081-009f0129c71c", 800) },
    { year: "2024", award: "+25 سنة خبرة مشتركة", project: "الفريق", count: "×25", img: U("photo-1542744173-8e7e53415bb0", 800) },
  ],
};

export const CONTACT = {
  label: "مراجعة تسويق مشروعك مع عبدالرحمن حميدان — جلسة 30 دقيقة مع مراجعة مسبقة لحسابك وخطة مكتوبة 30 يوماً. الرسوم تُخصم من أول شهر إذا اشتركت خلال 14 يوماً. المقاعد الأسبوعية محدودة.",
  lines: ["جاهز", "تاخذ مشروعك", "للمستوى الجاي؟"],
  /** the strip of words that runs under the headline */
  strip: ["تشخيص مجاني", "35 د.ك", "احجز مراجعتك"],
  href: "https://bluelensagency.com",
  mail: "bluelensagency.com",
};

export const FOOTER = {
  links: [
    { title: "الوكالة", items: ["التشخيص", "الخدمات", "المسيرة"] },
    { title: "المؤسس", items: ["عبدالرحمن حميدان", "مؤسس منذ 2018", "5 شركات"] },
    { title: "تواصل", items: ["bluelensagency.com", "الكويت", "تشخيص مجاني"] },
  ],
  legal: "© 2026 Blue Lens International. هذا الموقع بُني بالكامل بواسطة ريان الجمل.",
};
