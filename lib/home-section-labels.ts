import type { Locale } from "@/types/api";

type SectionLabels = {
  why: string;
  seasonal: string;
  plan: string;
  offers: string;
  how: string;
  destinations: string;
  blogs: string;
  sustainability: string;
  gallery: string;
  galleryPosterAlt: {
    grilledFood: string;
    flamingo: string;
    festivals: string;
    redSea: string;
    valley: string;
  };
  faq: string;
  help: string;
};

const labels: Record<Locale, SectionLabels> = {
  en: {
    why: "Our Difference",
    seasonal: "Christmas & New Year",
    plan: "Plan Your Journey",
    offers: "Tour Offers",
    how: "Three Simple Steps",
    destinations: "Highlights of Egypt",
    blogs: "Travel Blogs",
    sustainability: "Responsible Travel",
    gallery: "Travel Moments",
    galleryPosterAlt: {
      grilledFood: "A plate of grilled food",
      flamingo: "A flamingo feeding in shallow water",
      festivals: "A visitor walking toward a temple doorway under the words Festivals of Egypt",
      redSea: "A boat on the Red Sea, with text about its marine life",
      valley: "A river winding through a green valley",
    },
    faq: "Good to Know",
    help: "Trip Planning Help",
  },
  fr: {
    why: "Notre différence",
    seasonal: "Voyages de saison",
    plan: "Planifiez votre voyage",
    offers: "Offres de circuits",
    how: "Trois étapes simples",
    destinations: "Explorez l’Égypte",
    blogs: "Récits de voyage",
    sustainability: "Voyage responsable",
    gallery: "Moments de voyage",
    galleryPosterAlt: {
      grilledFood: "Une assiette de grillades",
      flamingo: "Un flamant rose se nourrissant dans une eau peu profonde",
      festivals: "Un visiteur se dirige vers l’entrée d’un temple sous le titre Festivals d’Égypte",
      redSea: "Un bateau sur la mer Rouge et un texte sur sa vie marine",
      valley: "Une rivière serpente dans une vallée verdoyante",
    },
    faq: "Bon à savoir",
    help: "Aide à la planification",
  },
  de: {
    why: "Unser Unterschied",
    seasonal: "Saisonale Reisen",
    plan: "Reise planen",
    offers: "Reiseangebote",
    how: "Drei einfache Schritte",
    destinations: "Ägypten entdecken",
    blogs: "Reisegeschichten",
    sustainability: "Verantwortungsvolles Reisen",
    gallery: "Reisemomente",
    galleryPosterAlt: {
      grilledFood: "Ein Teller mit gegrillten Speisen",
      flamingo: "Ein Flamingo sucht im flachen Wasser nach Nahrung",
      festivals: "Ein Besucher geht unter der Überschrift Feste Ägyptens auf einen Tempeleingang zu",
      redSea: "Ein Boot auf dem Roten Meer mit einem Text über seine Unterwasserwelt",
      valley: "Ein Fluss schlängelt sich durch ein grünes Tal",
    },
    faq: "Gut zu wissen",
    help: "Hilfe bei der Reiseplanung",
  },
  it: {
    why: "La nostra differenza",
    seasonal: "Viaggi stagionali",
    plan: "Pianifica il tuo viaggio",
    offers: "Offerte di viaggio",
    how: "Tre semplici passi",
    destinations: "Esplora l’Egitto",
    blogs: "Storie di viaggio",
    sustainability: "Viaggio responsabile",
    gallery: "Momenti di viaggio",
    galleryPosterAlt: {
      grilledFood: "Un piatto di cibo alla griglia",
      flamingo: "Un fenicottero si nutre in acque poco profonde",
      festivals: "Un visitatore si avvicina all’ingresso di un tempio sotto il titolo Festival d’Egitto",
      redSea: "Una barca sul Mar Rosso con un testo sulla vita marina",
      valley: "Un fiume serpeggia in una valle verde",
    },
    faq: "Buono a sapersi",
    help: "Aiuto per pianificare",
  },
  pt: {
    why: "O nosso diferencial",
    seasonal: "Viagens sazonais",
    plan: "Planeie a sua viagem",
    offers: "Ofertas de passeios",
    how: "Três passos simples",
    destinations: "Explore o Egito",
    blogs: "Histórias de viagem",
    sustainability: "Viagem responsável",
    gallery: "Momentos de viagem",
    galleryPosterAlt: {
      grilledFood: "Um prato de grelhados",
      flamingo: "Um flamingo alimenta-se em águas pouco profundas",
      festivals: "Um visitante caminha para a entrada de um templo sob o título Festivais do Egito",
      redSea: "Um barco no Mar Vermelho com um texto sobre a vida marinha",
      valley: "Um rio serpenteia por um vale verde",
    },
    faq: "É bom saber",
    help: "Ajuda para planear a viagem",
  },
  es: {
    why: "Nuestra diferencia",
    seasonal: "Viajes de temporada",
    plan: "Planifica tu viaje",
    offers: "Ofertas de tours",
    how: "Tres pasos sencillos",
    destinations: "Explora Egipto",
    blogs: "Historias de viaje",
    sustainability: "Viajes responsables",
    gallery: "Momentos de viaje",
    galleryPosterAlt: {
      grilledFood: "Un plato de comida a la parrilla",
      flamingo: "Un flamenco se alimenta en aguas poco profundas",
      festivals: "Un visitante camina hacia la entrada de un templo bajo el título Festivales de Egipto",
      redSea: "Un barco en el mar Rojo con un texto sobre su vida marina",
      valley: "Un río serpentea por un valle verde",
    },
    faq: "Información útil",
    help: "Ayuda para planificar",
  },
  zh: {
    why: "我们的优势",
    seasonal: "季节精选行程",
    plan: "规划您的旅程",
    offers: "旅游优惠",
    how: "简单三步",
    destinations: "探索埃及",
    blogs: "旅行故事",
    sustainability: "负责任的旅行",
    gallery: "旅行瞬间",
    galleryPosterAlt: {
      grilledFood: "一盘烤制的食物",
      flamingo: "一只火烈鸟在浅水中觅食",
      festivals: "一名游客走向神庙入口，上方写着埃及节庆",
      redSea: "红海上的一艘船，配有介绍海洋生物的文字",
      valley: "一条河流蜿蜒穿过绿色山谷",
    },
    faq: "出行须知",
    help: "行程规划帮助",
  },
};

export function homeSectionLabels(locale: Locale): SectionLabels {
  return labels[locale] ?? labels.en;
}
