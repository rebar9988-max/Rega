/** Copy of the home glass cards in every site language (no fallback between languages). */
import type { Locale } from "@/config/locales";

export type CardKey = "smartlife" | "welcome";
type Copy = { cta: string; label: string } & Record<CardKey, { title: string; lead: string }>;

const COPY: Record<Locale, Copy> = {
  ckb: { cta: "زیاتر بزانە", label: "گەشت، ژیانی زیرەک و ئەڵمانیا",
    smartlife: { title: "ژیانی زیرەک", lead: "مۆبایل، ئینتەرنێت، کارەبا، بیمە و خزمەتگوزارییە ڕۆژانەکان بە زیرەکی بەراورد بکە." },
    welcome: { title: "بەخێربێیت بۆ ئەڵمانیا", lead: "ڕێنمایی، زانیاری و پاڵپشتی بۆ ژیان، خوێندن، کار و نیشتەجێبوون لە ئەڵمانیا." } },
  kmr: { cta: "Bêtir bizane", label: "Rêwîtî, jiyana jîr û Almanya",
    smartlife: { title: "Jiyana jîr", lead: "Mobîl, înternet, elektrîk, sîgorte û xizmetên rojane bi jîrî berhev bike." },
    welcome: { title: "Bi xêr hatî Almanyayê", lead: "Rêberî, agahî û piştgirî ji bo jiyan, xwendin, kar û bicihbûna li Almanyayê." } },
  ar: { cta: "اعرف المزيد", label: "السفر والحياة الذكية وألمانيا",
    smartlife: { title: "الحياة الذكية", lead: "قارن الجوال والإنترنت والكهرباء والتأمين والخدمات اليومية بذكاء." },
    welcome: { title: "مرحباً بك في ألمانيا", lead: "إرشاد ومعلومات ودعم للحياة والدراسة والعمل والاستقرار في ألمانيا." } },
  fa: { cta: "بیشتر بدانید", label: "سفر، زندگی هوشمند و آلمان",
    smartlife: { title: "زندگی هوشمند", lead: "موبایل، اینترنت، برق، بیمه و خدمات روزمره را هوشمندانه مقایسه کنید." },
    welcome: { title: "به آلمان خوش آمدید", lead: "راهنمایی، اطلاعات و پشتیبانی برای زندگی، تحصیل، کار و اقامت در آلمان." } },
  de: { cta: "Mehr erfahren", label: "Reisen, SmartLife und Deutschland",
    smartlife: { title: "Smart leben", lead: "Handy, Internet, Strom, Versicherungen und Alltagsdienste clever vergleichen." },
    welcome: { title: "Willkommen in Deutschland", lead: "Orientierung, Infos und Hilfe für Leben, Studium, Arbeit und Ankommen in Deutschland." } },
  en: { cta: "Learn more", label: "Travel, smart living and Germany",
    smartlife: { title: "Smart living", lead: "Compare mobile, internet, energy, insurance and everyday services the smart way." },
    welcome: { title: "Welcome to Germany", lead: "Guidance, information and support for living, studying, working and settling in Germany." } },
  tr: { cta: "Daha fazla bilgi", label: "Seyahat, akıllı yaşam ve Almanya",
    smartlife: { title: "Akıllı yaşam", lead: "Mobil, internet, enerji, sigorta ve günlük hizmetleri akıllıca karşılaştırın." },
    welcome: { title: "Almanya'ya hoş geldiniz", lead: "Almanya'da yaşam, eğitim, iş ve yerleşim için rehberlik, bilgi ve destek." } },
  fr: { cta: "En savoir plus", label: "Voyage, vie intelligente et Allemagne",
    smartlife: { title: "Vie intelligente", lead: "Comparez mobile, internet, énergie, assurances et services du quotidien intelligemment." },
    welcome: { title: "Bienvenue en Allemagne", lead: "Conseils, informations et soutien pour vivre, étudier, travailler et s'installer en Allemagne." } },
  sv: { cta: "Läs mer", label: "Resor, smart vardag och Tyskland",
    smartlife: { title: "Smart vardag", lead: "Jämför mobil, internet, el, försäkring och vardagstjänster på ett smart sätt." },
    welcome: { title: "Välkommen till Tyskland", lead: "Vägledning, information och stöd för att bo, studera, arbeta och etablera dig i Tyskland." } },
  nl: { cta: "Meer weten", label: "Reizen, slim leven en Duitsland",
    smartlife: { title: "Slim leven", lead: "Vergelijk mobiel, internet, energie, verzekeringen en dagelijkse diensten slim." },
    welcome: { title: "Welkom in Duitsland", lead: "Begeleiding, informatie en steun voor wonen, studeren, werken en settelen in Duitsland." } },
  it: { cta: "Scopri di più", label: "Viaggi, vita smart e Germania",
    smartlife: { title: "Vita smart", lead: "Confronta in modo intelligente mobile, internet, energia, assicurazioni e servizi quotidiani." },
    welcome: { title: "Benvenuto in Germania", lead: "Orientamento, informazioni e supporto per vivere, studiare, lavorare e stabilirti in Germania." } },
};
export const HOME_GLASS_COPY = COPY;

