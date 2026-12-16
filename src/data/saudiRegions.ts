/** The single source for Saudi administrative regions and their main
 * cities/governorates, used to group, order and search every city list in
 * the app (home, explore, join, admin).
 *
 * Source: the 13 administrative regions and their governorates as defined
 * by the Saudi Regions Law and the Ministry of Interior (Emirates of the
 * regions). Each region lists its capital first, then governorates.
 *
 * The `cities` table in the database is still what a project actually saves
 * (city_id). This file decides how those cities are grouped and ordered; a
 * city in the database that isn't listed here appears under "مدن أخرى".
 * `id` values are the ids used by the migration that adds these cities to
 * the database (supabase/migrations/20261217000001_saudi_cities.sql).
 *
 * No imports: this module is also read by Node scripts and tests. */

export interface SaudiCity {
  id: string;
  name: string;
}

export interface SaudiRegion {
  id: string;
  name: string;
  cities: SaudiCity[];
}

export const SAUDI_REGIONS: SaudiRegion[] = [
  {
    id: "riyadh-region",
    name: "منطقة الرياض",
    cities: [
      { id: "riyadh", name: "الرياض" },
      { id: "diriyah", name: "الدرعية" },
      { id: "kharj", name: "الخرج" },
      { id: "dawadmi", name: "الدوادمي" },
      { id: "majmaah", name: "المجمعة" },
      { id: "quwayiyah", name: "القويعية" },
      { id: "wadi-dawasir", name: "وادي الدواسر" },
      { id: "aflaj", name: "الأفلاج" },
      { id: "zulfi", name: "الزلفي" },
      { id: "shaqra", name: "شقراء" },
      { id: "hotat-bani-tamim", name: "حوطة بني تميم" },
      { id: "afif", name: "عفيف" },
      { id: "sulayyil", name: "السليل" },
      { id: "dhurma", name: "ضرما" },
      { id: "muzahmiyah", name: "المزاحمية" },
      { id: "rumah", name: "رماح" },
      { id: "thadiq", name: "ثادق" },
      { id: "huraymila", name: "حريملاء" },
      { id: "hariq", name: "الحريق" },
      { id: "ghat", name: "الغاط" },
      { id: "marat", name: "مرات" },
      { id: "dilam", name: "الدلم" },
    ],
  },
  {
    id: "makkah-region",
    name: "منطقة مكة المكرمة",
    cities: [
      { id: "makkah", name: "مكة المكرمة" },
      { id: "jeddah", name: "جدة" },
      { id: "taif", name: "الطائف" },
      { id: "qunfudhah", name: "القنفذة" },
      { id: "lith", name: "الليث" },
      { id: "rabigh", name: "رابغ" },
      { id: "khulais", name: "خليص" },
      { id: "jumum", name: "الجموم" },
      { id: "kamil", name: "الكامل" },
      { id: "khurmah", name: "الخرمة" },
      { id: "ranyah", name: "رنية" },
      { id: "turabah", name: "تربة" },
      { id: "bahrah", name: "بحرة" },
      { id: "adham", name: "أضم" },
      { id: "ardiyat", name: "العرضيات" },
      { id: "maysan", name: "ميسان" },
      { id: "muwayh", name: "المويه" },
    ],
  },
  {
    id: "madinah-region",
    name: "منطقة المدينة المنورة",
    cities: [
      { id: "madinah", name: "المدينة المنورة" },
      { id: "yanbu", name: "ينبع" },
      { id: "ula", name: "العلا" },
      { id: "mahd-dhahab", name: "مهد الذهب" },
      { id: "hanakiyah", name: "الحناكية" },
      { id: "badr", name: "بدر" },
      { id: "khaybar", name: "خيبر" },
      { id: "ais", name: "العيص" },
      { id: "wadi-fara", name: "وادي الفرع" },
    ],
  },
  {
    id: "qassim-region",
    name: "منطقة القصيم",
    cities: [
      { id: "buraydah", name: "بريدة" },
      { id: "unaizah", name: "عنيزة" },
      { id: "rass", name: "الرس" },
      { id: "midhnab", name: "المذنب" },
      { id: "bukayriyah", name: "البكيرية" },
      { id: "badai", name: "البدائع" },
      { id: "asyah", name: "الأسياح" },
      { id: "nabhaniyah", name: "النبهانية" },
      { id: "uyun-jiwa", name: "عيون الجواء" },
      { id: "riyadh-khabra", name: "رياض الخبراء" },
      { id: "shimasiyah", name: "الشماسية" },
      { id: "uqlat-suqur", name: "عقلة الصقور" },
      { id: "dariyah", name: "ضرية" },
    ],
  },
  {
    id: "eastern-region",
    name: "المنطقة الشرقية",
    cities: [
      { id: "dammam", name: "الدمام" },
      { id: "khobar", name: "الخبر" },
      { id: "dhahran", name: "الظهران" },
      { id: "ahsa", name: "الأحساء" },
      { id: "aljbyl", name: "الجبيل" },
      { id: "qatif", name: "القطيف" },
      { id: "hafr-albatin", name: "حفر الباطن" },
      { id: "khafji", name: "الخفجي" },
      { id: "ras-tanura", name: "رأس تنورة" },
      { id: "abqaiq", name: "بقيق" },
      { id: "nairyah", name: "النعيرية" },
      { id: "qaryat-ulya", name: "قرية العليا" },
    ],
  },
  {
    id: "asir-region",
    name: "منطقة عسير",
    cities: [
      { id: "abha", name: "أبها" },
      { id: "khamis-mushait", name: "خميس مشيط" },
      { id: "bisha", name: "بيشة" },
      { id: "namas", name: "النماص" },
      { id: "muhayil", name: "محايل عسير" },
      { id: "dhahran-janub", name: "ظهران الجنوب" },
      { id: "tathlith", name: "تثليث" },
      { id: "sarat-abidah", name: "سراة عبيدة" },
      { id: "rijal-alma", name: "رجال ألمع" },
      { id: "balqarn", name: "بلقرن" },
      { id: "ahad-rufaidah", name: "أحد رفيدة" },
      { id: "majaridah", name: "المجاردة" },
      { id: "birk", name: "البرك" },
      { id: "bariq", name: "بارق" },
      { id: "tanomah", name: "تنومة" },
      { id: "tarib", name: "طريب" },
      { id: "harajah", name: "الحرجة" },
    ],
  },
  {
    id: "tabuk-region",
    name: "منطقة تبوك",
    cities: [
      { id: "tabuk", name: "تبوك" },
      { id: "wajh", name: "الوجه" },
      { id: "duba", name: "ضباء" },
      { id: "tayma", name: "تيماء" },
      { id: "umluj", name: "أملج" },
      { id: "haql", name: "حقل" },
      { id: "bada", name: "البدع" },
    ],
  },
  {
    id: "hail-region",
    name: "منطقة حائل",
    cities: [
      { id: "hail", name: "حائل" },
      { id: "baqaa", name: "بقعاء" },
      { id: "ghazalah", name: "الغزالة" },
      { id: "shinan", name: "الشنان" },
      { id: "hait", name: "الحائط" },
      { id: "sulaimi", name: "السليمي" },
      { id: "shamli", name: "الشملي" },
      { id: "mawqaq", name: "موقق" },
      { id: "samira", name: "سميراء" },
    ],
  },
  {
    id: "northern-borders-region",
    name: "منطقة الحدود الشمالية",
    cities: [
      { id: "arar", name: "عرعر" },
      { id: "rafha", name: "رفحاء" },
      { id: "turaif", name: "طريف" },
      { id: "uwayqilah", name: "العويقيلة" },
    ],
  },
  {
    id: "jazan-region",
    name: "منطقة جازان",
    cities: [
      { id: "jazan", name: "جازان" },
      { id: "sabya", name: "صبيا" },
      { id: "abu-arish", name: "أبو عريش" },
      { id: "samtah", name: "صامطة" },
      { id: "baish", name: "بيش" },
      { id: "darb", name: "الدرب" },
      { id: "harth", name: "الحرث" },
      { id: "damad", name: "ضمد" },
      { id: "rayth", name: "الريث" },
      { id: "aridah", name: "العارضة" },
      { id: "aydabi", name: "العيدابي" },
      { id: "farasan", name: "فرسان" },
      { id: "dayer", name: "الداير" },
      { id: "ahad-masarihah", name: "أحد المسارحة" },
      { id: "tuwal", name: "الطوال" },
      { id: "harub", name: "هروب" },
      { id: "fifa", name: "فيفاء" },
    ],
  },
  {
    id: "najran-region",
    name: "منطقة نجران",
    cities: [
      { id: "najran", name: "نجران" },
      { id: "sharurah", name: "شرورة" },
      { id: "hubuna", name: "حبونا" },
      { id: "badr-janub", name: "بدر الجنوب" },
      { id: "yadamah", name: "يدمة" },
      { id: "thar", name: "ثار" },
      { id: "khubash", name: "خباش" },
      { id: "kharkhir", name: "الخرخير" },
    ],
  },
  {
    id: "baha-region",
    name: "منطقة الباحة",
    cities: [
      { id: "baha", name: "الباحة" },
      { id: "baljurashi", name: "بلجرشي" },
      { id: "mandaq", name: "المندق" },
      { id: "mikhwah", name: "المخواة" },
      { id: "aqiq", name: "العقيق" },
      { id: "qilwah", name: "قلوة" },
      { id: "qura", name: "القرى" },
      { id: "bani-hasan", name: "بني حسن" },
      { id: "ghamid-zinad", name: "غامد الزناد" },
      { id: "hajrah", name: "الحجرة" },
    ],
  },
  {
    id: "jouf-region",
    name: "منطقة الجوف",
    cities: [
      { id: "sakaka", name: "سكاكا" },
      { id: "qurayyat", name: "القريات" },
      { id: "dumat-jandal", name: "دومة الجندل" },
      { id: "tabarjal", name: "طبرجل" },
    ],
  },
];

/** Older city rows that name a region rather than a city (kept as-is so no
 * existing project loses its city), mapped to the region they belong under. */
export const LEGACY_REGION_NAMED_CITIES: Record<string, string> = {
  "القصيم": "qassim-region",
};

export const OTHER_CITIES_GROUP = "مدن أخرى";
