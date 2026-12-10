import type { Locale } from "@/types/api";

const listingEn = {
  search: "Search",
  placeholder: "What article are you looking for",
  popularTags: "Popular tags:",
  sortBy: "Sort by",
  sortNewest: "Newest",
  sortOldest: "Oldest",
  asc: "A to Z",
  desc: "Z to A",
  newestTitle: "Newest articles",
  resultsTitle: "Latest travel stories",
  empty: "There are no blogs found :)",
  emptyTitle: "No articles found",
  resetFilters: "Reset search & filters",
  error: "Something went wrong. Please try again.",
  seeMore: "See more",
};

type ListingCopy = typeof listingEn;

const copy: Record<Locale, ListingCopy> = {
  en: listingEn,
  fr: { search: "Rechercher", placeholder: "Quel article recherchez-vous ?", popularTags: "Tags populaires :", sortBy: "Trier par", sortNewest: "Plus récents", sortOldest: "Plus anciens", asc: "A à Z", desc: "Z à A", newestTitle: "Articles les plus récents", resultsTitle: "Dernières histoires de voyage", empty: "Aucun blog trouvé.", emptyTitle: "Aucun article trouvé", resetFilters: "Réinitialiser la recherche et les filtres", error: "Une erreur est survenue. Veuillez réessayer.", seeMore: "Voir plus" },
  de: { search: "Suchen", placeholder: "Welchen Artikel suchen Sie?", popularTags: "Beliebte Tags:", sortBy: "Sortieren nach", sortNewest: "Neueste", sortOldest: "Älteste", asc: "A bis Z", desc: "Z bis A", newestTitle: "Neueste Artikel", resultsTitle: "Neueste Reiseberichte", empty: "Keine Blogs gefunden.", emptyTitle: "Keine Artikel gefunden", resetFilters: "Suche & Filter zurücksetzen", error: "Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.", seeMore: "Mehr ansehen" },
  it: { search: "Cerca", placeholder: "Quale articolo stai cercando?", popularTags: "Tag popolari:", sortBy: "Ordina per", sortNewest: "Più recenti", sortOldest: "Più vecchi", asc: "A–Z", desc: "Z–A", newestTitle: "Articoli più recenti", resultsTitle: "Ultime storie di viaggio", empty: "Nessun blog trovato.", emptyTitle: "Nessun articolo trovato", resetFilters: "Reimposta ricerca e filtri", error: "Qualcosa è andato storto. Riprova.", seeMore: "Vedi altro" },
  pt: { search: "Pesquisar", placeholder: "Que artigo procura?", popularTags: "Tags populares:", sortBy: "Ordenar por", sortNewest: "Mais recentes", sortOldest: "Mais antigos", asc: "A a Z", desc: "Z a A", newestTitle: "Artigos mais recentes", resultsTitle: "Últimas histórias de viagem", empty: "Nenhum blog encontrado.", emptyTitle: "Nenhum artigo encontrado", resetFilters: "Reiniciar pesquisa e filtros", error: "Algo deu errado. Tente novamente.", seeMore: "Ver mais" },
  es: { search: "Buscar", placeholder: "¿Qué artículo estás buscando?", popularTags: "Etiquetas populares:", sortBy: "Ordenar por", sortNewest: "Más recientes", sortOldest: "Más antiguos", asc: "A a Z", desc: "Z a A", newestTitle: "Artículos más recientes", resultsTitle: "Últimas historias de viaje", empty: "No se encontraron blogs.", emptyTitle: "No se encontraron artículos", resetFilters: "Restablecer búsqueda y filtros", error: "Algo salió mal. Inténtalo de nuevo.", seeMore: "Ver más" },
  zh: { search: "搜索", placeholder: "您正在查找哪篇文章？", popularTags: "热门标签：", sortBy: "排序方式", sortNewest: "最新", sortOldest: "最早", asc: "A 到 Z", desc: "Z 到 A", newestTitle: "最新文章", resultsTitle: "最新旅行故事", empty: "未找到博客。", emptyTitle: "未找到文章", resetFilters: "重置搜索和筛选", error: "出现问题，请重试。", seeMore: "查看更多" },
};

export function blogCopy(locale: Locale) {
  return copy[locale] ?? copy.en;
}

const postCopy = {
  en: { home: "Home", blogs: "Blogs", contents: "Table of Content", plan: "Plan your next adventure now", explore: "Explore Tours", make: "Make Your Trip", relatedTours: "Related Tours", faqs: "Frequently Asked Questions", noFaqs: "There are no frequently asked questions :)", relatedBlogs: "Related Blogs", seeMore: "See more" },
  fr: { home: "Accueil", blogs: "Blogs", contents: "Table des matières", plan: "Planifiez votre prochaine aventure", explore: "Explorer les circuits", make: "Créer votre voyage", relatedTours: "Circuits associés", faqs: "Questions fréquentes", noFaqs: "Il n’y a pas encore de questions fréquentes :)", relatedBlogs: "Blogs associés", seeMore: "Voir plus" },
  de: { home: "Startseite", blogs: "Blogs", contents: "Inhaltsverzeichnis", plan: "Planen Sie jetzt Ihr nächstes Abenteuer", explore: "Touren entdecken", make: "Reise erstellen", relatedTours: "Ähnliche Touren", faqs: "Häufig gestellte Fragen", noFaqs: "Es gibt noch keine häufig gestellten Fragen :)", relatedBlogs: "Ähnliche Blogs", seeMore: "Mehr ansehen" },
  it: { home: "Home", blogs: "Blog", contents: "Indice", plan: "Pianifica ora la tua prossima avventura", explore: "Esplora i tour", make: "Crea il tuo viaggio", relatedTours: "Tour correlati", faqs: "Domande frequenti", noFaqs: "Non ci sono ancora domande frequenti :)", relatedBlogs: "Blog correlati", seeMore: "Vedi altro" },
  pt: { home: "Início", blogs: "Blogs", contents: "Índice", plan: "Planeie agora a sua próxima aventura", explore: "Explorar passeios", make: "Criar a sua viagem", relatedTours: "Passeios relacionados", faqs: "Perguntas frequentes", noFaqs: "Ainda não há perguntas frequentes :)", relatedBlogs: "Blogs relacionados", seeMore: "Ver mais" },
  es: { home: "Inicio", blogs: "Blogs", contents: "Tabla de contenido", plan: "Planifica ahora tu próxima aventura", explore: "Explorar tours", make: "Crear tu viaje", relatedTours: "Tours relacionados", faqs: "Preguntas frecuentes", noFaqs: "Todavía no hay preguntas frecuentes :)", relatedBlogs: "Blogs relacionados", seeMore: "Ver más" },
  zh: { home: "首页", blogs: "博客", contents: "目录", plan: "立即规划您的下一次冒险", explore: "探索行程", make: "定制旅程", relatedTours: "相关行程", faqs: "常见问题", noFaqs: "暂时没有常见问题 :) ", relatedBlogs: "相关博客", seeMore: "查看更多" },
} satisfies Record<Locale, Record<string, string>>;

export function blogPostCopy(locale: Locale) {
  return postCopy[locale] ?? postCopy.en;
}

const journeyEn = {
  heading: "PLAN YOUR JOURNEY",
  name: "Name *",
  email: "E-mail *",
  nationality: "Select your Nationality",
  destination: "Where do you want to go",
  from: "From *",
  to: "To *",
  adults: "ADULTS",
  adultsAge: "(+ 12 Years)",
  children: "CHILDREN",
  childrenAge: "(2 To 11 Years)",
  infants: "INFANTS",
  infantsAge: "(0 To 2 Years)",
  notesPlaceholder:
    "Tell us about your dream trip and let’s create your magical moment. What are your tour requirements, or special occasion?",
  submit: "Submit",
  datesRequired: "Please select both From and To dates.",
  endDateBeforeStart: "Return date must be on or after the arrival date.",
};

type BlogJourneyCopy = typeof journeyEn;

const journeyCopy: Record<Locale, BlogJourneyCopy> = {
  en: journeyEn,
  fr: {
    heading: "PLANIFIEZ VOTRE VOYAGE",
    name: "Nom *",
    email: "E-mail *",
    nationality: "Sélectionnez votre nationalité",
    destination: "Où voulez-vous aller",
    from: "Du *",
    to: "Au *",
    adults: "ADULTES",
    adultsAge: "(+ 12 ans)",
    children: "ENFANTS",
    childrenAge: "(2 à 11 ans)",
    infants: "BÉBÉS",
    infantsAge: "(0 à 2 ans)",
    notesPlaceholder:
      "Parlez-nous de votre voyage de rêve et créons votre moment magique. Quels sont vos besoins ou votre occasion spéciale ?",
    submit: "Envoyer",
    datesRequired: "Veuillez sélectionner les dates de début et de fin.",
    endDateBeforeStart: "La date de retour doit être égale ou postérieure à la date d’arrivée.",
  },
  de: {
    heading: "REISE PLANEN",
    name: "Name *",
    email: "E-Mail *",
    nationality: "Nationalität wählen",
    destination: "Wohin möchten Sie reisen",
    from: "Von *",
    to: "Bis *",
    adults: "ERWACHSENE",
    adultsAge: "(+ 12 Jahre)",
    children: "KINDER",
    childrenAge: "(2 bis 11 Jahre)",
    infants: "KLEINKINDER",
    infantsAge: "(0 bis 2 Jahre)",
    notesPlaceholder:
      "Erzählen Sie uns von Ihrer Traumreise. Welche Wünsche, Tour-Anforderungen oder besonderen Anlässe haben Sie?",
    submit: "Absenden",
    datesRequired: "Bitte wählen Sie sowohl das Start- als auch das Enddatum aus.",
    endDateBeforeStart: "Das Rückreisedatum muss am oder nach dem Anreisedatum liegen.",
  },
  it: {
    heading: "PIANIFICA IL TUO VIAGGIO",
    name: "Nome *",
    email: "E-mail *",
    nationality: "Seleziona la tua nazionalità",
    destination: "Dove vuoi andare",
    from: "Dal *",
    to: "Al *",
    adults: "ADULTI",
    adultsAge: "(+ 12 anni)",
    children: "BAMBINI",
    childrenAge: "(2–11 anni)",
    infants: "NEONATI",
    infantsAge: "(0–2 anni)",
    notesPlaceholder:
      "Raccontaci il tuo viaggio da sogno: quali sono le tue esigenze di tour o un’occasione speciale?",
    submit: "Invia",
    datesRequired: "Seleziona sia la data di inizio che quella di fine.",
    endDateBeforeStart: "La data di ritorno deve essere uguale o successiva alla data di arrivo.",
  },
  pt: {
    heading: "PLANEJE SUA VIAGEM",
    name: "Nome *",
    email: "E-mail *",
    nationality: "Selecione sua nacionalidade",
    destination: "Para onde você quer ir",
    from: "De *",
    to: "Até *",
    adults: "ADULTOS",
    adultsAge: "(+ 12 anos)",
    children: "CRIANÇAS",
    childrenAge: "(2 a 11 anos)",
    infants: "BEBÊS",
    infantsAge: "(0 a 2 anos)",
    notesPlaceholder:
      "Conte-nos sobre a viagem dos seus sonhos. Quais são suas preferências ou ocasião especial?",
    submit: "Enviar",
    datesRequired: "Selecione as datas de início e fim.",
    endDateBeforeStart: "A data de retorno deve ser igual ou posterior à data de chegada.",
  },
  es: {
    heading: "PLANIFICA TU VIAJE",
    name: "Nombre *",
    email: "Correo electrónico *",
    nationality: "Selecciona tu nacionalidad",
    destination: "A dónde quieres ir",
    from: "Desde *",
    to: "Hasta *",
    adults: "ADULTOS",
    adultsAge: "(+ 12 años)",
    children: "NIÑOS",
    childrenAge: "(2 a 11 años)",
    infants: "BEBÉS",
    infantsAge: "(0 a 2 años)",
    notesPlaceholder:
      "Cuéntanos sobre tu viaje soñado: ¿cuáles son tus requisitos del tour u ocasión especial?",
    submit: "Enviar",
    datesRequired: "Por favor selecciona las fechas de inicio y fin.",
    endDateBeforeStart: "La fecha de regreso debe ser igual o posterior a la fecha de llegada.",
  },
  zh: {
    heading: "规划您的旅程",
    name: "姓名 *",
    email: "电子邮箱 *",
    nationality: "选择您的国籍",
    destination: "您想去哪里",
    from: "出发日期 *",
    to: "返回日期 *",
    adults: "成人",
    adultsAge: "(12 岁以上)",
    children: "儿童",
    childrenAge: "(2 至 11 岁)",
    infants: "婴儿",
    infantsAge: "(0 至 2 岁)",
    notesPlaceholder: "告诉我们您的梦想旅程、行程要求或特别安排。",
    submit: "提交",
    datesRequired: "请选择出发日期和返回日期。",
    endDateBeforeStart: "返回日期必须在抵达日期当天或之后。",
  },
};

export function blogJourneyCopy(locale: Locale): BlogJourneyCopy {
  return journeyCopy[locale] ?? journeyCopy.en;
}
