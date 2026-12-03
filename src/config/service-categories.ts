/**
 * Directory sub-categories for the Projects & Services trades (2026-12-03). Each one sits under an EXISTING top-level
 * category, so a business imported later can be tagged with its exact trade and every parent listing, count and filter
 * still includes it (category-tree descendants). Same rows as prisma/seed.ts and
 * prisma/d1/data/20261203_service_subcategories.sql (checked by tests/projects.test.ts).
 */
export type ServiceSubCategory = {
  key: string;
  parent: "construction-crafts" | "auto-garage";
  names: { ckb: string; kmr: string; de: string; en: string; ar: string; fa: string; tr: string };
};

export const SERVICE_SUBCATEGORIES: readonly ServiceSubCategory[] = [
  { key: "plumbing", parent: "construction-crafts", names: { ckb: "ئاوەڕۆچی و بۆری", kmr: "Tesîsata avê", de: "Sanitär & Klempner", en: "Plumbing", ar: "السباكة", fa: "لوله‌کشی", tr: "Sıhhi Tesisat" } },
  { key: "heating-cooling", parent: "construction-crafts", names: { ckb: "گەرمکەرەوە و ساردکەرەوە", kmr: "Germkirin û sarkirin", de: "Heizung & Klima", en: "Heating & Cooling", ar: "التدفئة والتبريد", fa: "گرمایش و سرمایش", tr: "Isıtma ve Soğutma" } },
  { key: "electricians", parent: "construction-crafts", names: { ckb: "کارەباچی", kmr: "Elektrîkvan", de: "Elektriker", en: "Electricians", ar: "الكهربائيون", fa: "برق‌کاران", tr: "Elektrikçiler" } },
  { key: "appliance-repair", parent: "construction-crafts", names: { ckb: "چاککردنەوەی ئامێر", kmr: "Tamîra amûran", de: "Gerätereparatur", en: "Appliance Repair", ar: "تصليح الأجهزة", fa: "تعمیر لوازم خانگی", tr: "Beyaz Eşya Tamiri" } },
  { key: "handyman", parent: "construction-crafts", names: { ckb: "کاری دەستی و چاککردنەوە", kmr: "Karên destî û tamîr", de: "Handwerkerservice", en: "Handyman", ar: "أعمال يدوية وتصليح", fa: "کارهای دستی و تعمیرات", tr: "Ufak Tamir İşleri" } },
  { key: "general-contractors", parent: "construction-crafts", names: { ckb: "بەڵێندەری گشتی", kmr: "Mûteahîdên giştî", de: "Bauunternehmen", en: "General Contractors", ar: "مقاولون عامّون", fa: "پیمانکاران عمومی", tr: "Genel Müteahhitler" } },
  { key: "renovation", parent: "construction-crafts", names: { ckb: "نوێکردنەوەی ماڵ", kmr: "Nûkirina malê", de: "Renovierung", en: "Home Renovation", ar: "تجديد المنازل", fa: "بازسازی منزل", tr: "Ev Tadilatı" } },
  { key: "painters", parent: "construction-crafts", names: { ckb: "ڕەنگکەر", kmr: "Boyaxker", de: "Maler", en: "Painters", ar: "الدهّانون", fa: "نقاشان ساختمان", tr: "Boyacılar" } },
  { key: "roofing", parent: "construction-crafts", names: { ckb: "سەربان", kmr: "Ban", de: "Dachdecker", en: "Roofing", ar: "الأسقف", fa: "سقف و بام", tr: "Çatı" } },
  { key: "furniture-assembly", parent: "construction-crafts", names: { ckb: "سازکردنی کەلوپەلی ماڵ", kmr: "Sazkirina mobîlyayan", de: "Möbelmontage", en: "Furniture Assembly", ar: "تركيب الأثاث", fa: "مونتاژ مبلمان", tr: "Mobilya Montajı" } },
  { key: "gardening", parent: "construction-crafts", names: { ckb: "باخەوانی", kmr: "Baxçevanî", de: "Gartenpflege", en: "Gardening", ar: "البستنة", fa: "باغبانی", tr: "Bahçıvanlık" } },
  { key: "landscaping", parent: "construction-crafts", names: { ckb: "دیزاینی باخچە", kmr: "Sêwirana baxçe", de: "Garten- & Landschaftsbau", en: "Landscaping", ar: "تنسيق الحدائق", fa: "طراحی فضای سبز", tr: "Peyzaj" } },
  { key: "locksmith", parent: "construction-crafts", names: { ckb: "قفڵساز", kmr: "Kilîtçêker", de: "Schlüsseldienst", en: "Locksmiths", ar: "الأقفال", fa: "قفل‌سازی", tr: "Çilingir" } },
  { key: "car-repair", parent: "auto-garage", names: { ckb: "چاککردنەوەی ئۆتۆمبێل", kmr: "Tamîra otomobîlê", de: "Autoreparatur", en: "Car Repair", ar: "تصليح السيارات", fa: "تعمیر خودرو", tr: "Araç Tamiri" } },
  { key: "auto-detailing", parent: "auto-garage", names: { ckb: "پاککردنەوەی وردی ئۆتۆمبێل", kmr: "Paqijkirina otomobîlê", de: "Autoaufbereitung", en: "Auto Detailing", ar: "تنظيف السيارات التفصيلي", fa: "دیتیلینگ خودرو", tr: "Araç Detaylı Temizlik" } },
];
