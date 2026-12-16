import type { Locale } from "@/types/api";

export type EclipsePhaseKey = "first-contact" | "crescent" | "totality" | "diamond-ring" | "fourth-contact";
export type EclipseModeKey = "eclipse" | "daywear" | "evening";
export type EclipseFinishKey = "noir" | "tortie";

export type SolarEclipseShowcaseMode = {
  id: EclipseModeKey;
  title: string;
  subtitle: string;
  badge: string;
  detail: string;
  image: string;
  isSafeForSun: boolean;
};

export type SolarEclipseFinishOption = {
  id: EclipseFinishKey;
  name: string;
  detail: string;
  swatch: string;
};

export type SolarEclipseGlassesCopy = {
  fallbackTitle: string;
  heroEyebrow: string;
  heroLead: string;
  heroPrice: string;
  heroPriceNote: string;
  primaryCta: string;
  reserveFormCta: string;
  secondaryCta: string;
  heroFacts: ReadonlyArray<{ label: string; value: string }>;
  cmsTitle: string;
  galleryTitle: string;
  showcaseEyebrow: string;
  showcaseTitle: string;
  showcaseIntro: string;
  showcaseModes: ReadonlyArray<SolarEclipseShowcaseMode>;
  flatlayCaption: string;
  finishesTitle: string;
  finishes: ReadonlyArray<SolarEclipseFinishOption>;
  inBoxTitle: string;
  inBoxItems: ReadonlyArray<string>;
  proofTitle: string;
  proofIntro: string;
  proofStats: ReadonlyArray<{ value: string; detail: string }>;
  orlabNote: string;
  partnerLine: string;
  specsTitle: string;
  specsRows: ReadonlyArray<{ label: string; value: string }>;
  journeyCardTitle: string;
  journeyCardSubtitle: string;
  journeyCardCta: string;
  howToOrderTitle: string;
  howToOrderIntro: string;
  howToOrderSteps: ReadonlyArray<{ title: string; detail: string }>;
  preOrderDeadline: string;
  nonBookedTitle: string;
  nonBookedDetail: string;
  orderFormBadge: string;
  orderFormTitle: string;
  orderFormSubtitle: string;
  orderFormPriceLabel: string;
  orderFormRetailNote: string;
  orderFormDeadlineNote: string;
  orderFormQuantityLabel: string;
  orderFormEstimatedTotalLabel: string;
  orderFormGroupTotalSuffix: string;
  orderFormFinishLabel: string;
  orderFormBookedLabel: string;
  orderFormBookedYes: string;
  orderFormBookedNo: string;
  orderFormNotesLabel: string;
  orderFormNotesPlaceholder: string;
  orderFormSubmit: string;
  orderFormWhatsappNote: string;
  phasesTitle: string;
  phasesIntro: string;
  phases: ReadonlyArray<{
    phase: EclipsePhaseKey;
    title: string;
    safety: string;
    isTotalityOff: boolean;
    detail: string;
  }>;
  timingTitle: string;
  timingMilestones: ReadonlyArray<{ label: string; time: string; isPeak?: boolean }>;
  timingTotalLabel: string;
  timingTotalValue: string;
  safeTitle: string;
  safeHeading: string;
  unsafeHeading: string;
  safeItems: ReadonlyArray<string>;
  unsafeItems: ReadonlyArray<string>;
  opticsTitle: string;
  opticsWarning: string;
  regionsTitle: string;
  regionsIntro: string;
  regionColHeader: string;
  eclipseTypeColHeader: string;
  glassesRuleColHeader: string;
  regions: ReadonlyArray<{
    name: string;
    type: string;
    glasses: string;
    isTotalityPath: boolean;
  }>;
  toursTitle: string;
  toursIntro: string;
  toursLink: string;
  eventLink: string;
  emptyToursHint: string;
  faqTitle: string;
  inquiryTitle: string;
  inquiryIntro: string;
  safetyFooterTitle: string;
  safetyFooterLine: string;
};

const en: SolarEclipseGlassesCopy = {
  fallbackTitle: "Eclipse Glasses for Egypt's 2027 Total Solar Eclipse",
  heroEyebrow: "KARNAK, LUXOR · MONDAY 2 AUGUST 2027",
  heroLead: "One frame for 2 August at Karnak, for the Egyptian sun, and for home.",
  heroPrice: "USD 230",
  heroPriceNote: "Complete 3-lens set · Maker retail USD 249",
  primaryCta: "Reserve on WhatsApp",
  reserveFormCta: "Reserve Your Set",
  secondaryCta: "See our eclipse tours",
  heroFacts: [
    { label: "Total Eclipse Date", value: "2 Aug 2027 · Karnak" },
    { label: "Peak Totality", value: "6m 22s" },
    { label: "Solar Standard", value: "Meets ISO 12312-2:2015" },
    { label: "Complete 3-Lens Set", value: "USD 230 · Pre-order by 1 Jul" },
  ],
  cmsTitle: "Official Eclipse Viewing Brief",
  galleryTitle: "Eclipse Viewing Gallery",
  showcaseEyebrow: "THE ECLIPSE EYEWEAR SET",
  showcaseTitle: "One Frame, Three Ways to Wear It",
  showcaseIntro:
    "Hand-polished recycled acetate with magnetic overlays. Switch from the 2 August solar eclipse at Karnak to bright Egyptian sightseeing and evening dinners in a second.",
  showcaseModes: [
    {
      id: "eclipse",
      title: "Eclipse",
      subtitle: "Silver reflective, non-polarizing magnetic filter · 12 g",
      badge: "The ONLY lens for looking at the Sun",
      detail:
        "Meets ISO 12312-2:2015 for direct solar viewing during all partial phases on 2 August. Independently tested to transmit just 0.00053–0.00055% visible light, <0.00001% UV, and <0.03% infrared.",
      image: "/images/eclipse-eyewear/mode-eclipse.webp",
      isSafeForSun: true,
    },
    {
      id: "daywear",
      title: "Daywear",
      subtitle: "Polarized UV400 sunglass overlay · magnetic · 12 g",
      badge: "Sightseeing only · NOT for looking at the Sun",
      detail:
        "Clip on the polarized UV400 overlay for the Giza Plateau, Nile cruising, and sunny Upper Egypt sightseeing. Never look directly at the Sun through the sunglass overlay.",
      image: "/images/eclipse-eyewear/mode-daywear.webp",
      isSafeForSun: false,
    },
    {
      id: "evening",
      title: "Evening",
      subtitle: "Clear blue-light base lenses · Everyday keepsake",
      badge: "Prescription-ready for everyday wear",
      detail:
        "Wear the lightweight 32 g recycled acetate frame indoors and for dinners in Cairo and Luxor—and keep wearing it back home. An optician can fit your personal prescription lenses while keeping both magnetic overlays usable.",
      image: "/images/eclipse-eyewear/mode-evening.webp",
      isSafeForSun: false,
    },
  ],
  flatlayCaption: "Both overlays snap onto the frame with magnets, by hand, in a second.",
  finishesTitle: "Choose Your Finish",
  finishes: [
    { id: "noir", name: "Noir", detail: "Gloss black hand-polished acetate", swatch: "#1a1c20" },
    { id: "tortie", name: "Tortie", detail: "Classic tortoiseshell acetate", swatch: "#7c471e" },
  ],
  inBoxTitle: "In the Box",
  inBoxItems: [
    "Hand-polished recycled acetate frame with clear blue-light lenses",
    "Magnetic polarized UV400 sunglass overlay (12 g)",
    "Magnetic silver solar eclipse filter overlay (12 g)",
    "Felt-lined hard protective carrying case",
    "Microfiber cleaning cloth",
    "Eclipse viewing guide and safety card",
  ],
  proofTitle: "Safety You Can Trust",
  proofIntro:
    "Every solar eclipse filter in The Eclipse Eyewear Set is tested to international solar viewing standards before you ever step onto the sands of Karnak.",
  proofStats: [
    { value: "ISO 12312-2:2015", detail: "The eclipse overlay meets the 2015 international standard for direct solar viewing." },
    { value: "0.00055%", detail: "Maximum visible light passes through the silver filter; <0.00001% UV and <0.03% infrared." },
    { value: "AAS-Listed", detail: "Made by a manufacturer listed by the American Astronomical Society as a safe solar viewer supplier." },
  ],
  orlabNote:
    "Independently tested by ORLAB, the Optics & Radiometry Laboratory at UNSW Sydney (accredited to ISO/IEC 17025), test reports 23203.1 (Tortie) and 23203.2 (Noir). Complete laboratory PDF reports are available on request.",
  partnerLine: "Official HALO partner — Coordinated and supplied in Egypt exclusively by Sun Pyramids Tours.",
  specsTitle: "Technical Specifications",
  specsRows: [
    { label: "Product Model", value: "The Eclipse Eyewear Set (HALO Phoenix)" },
    { label: "Frame Material", value: "Hand-polished recycled acetate, spring hinges, prescription-ready" },
    { label: "Dimensions & Weight", value: "Lens 49 mm · Bridge 21 mm · Temple 142 mm · Frame 32 g · Overlays 12 g each" },
    { label: "Available Finishes", value: "Noir (gloss black) · Tortie (tortoiseshell)" },
    { label: "Included Overlays", value: "Silver eclipse filter (ISO 12312-2:2015) · Polarized UV400 overlay · Clear base lenses" },
  ],
  journeyCardTitle: "Egypt's Solar Legacy — 8-Day Total Eclipse Journey",
  journeyCardSubtitle: "Watch over 6 minutes of totality from Karnak Temple in Luxor with our Egyptologist team.",
  journeyCardCta: "Watch it with us",
  howToOrderTitle: "How to Get Your Set",
  howToOrderIntro: "USD 230 per complete set (maker retail elsewhere USD 249). Pre-order closes 1 July 2027.",
  howToOrderSteps: [
    {
      title: "Reserve Quantity & Finish",
      detail: "Submit the order form or message us on WhatsApp with the number of sets and your preferred finish (Noir or Tortie).",
    },
    {
      title: "Flexible Payment Before or On Arrival",
      detail: "Booked guests can add USD 230 per set to their trip balance or pay by card or cash on arrival in Egypt.",
    },
    {
      title: "Hand-Over & 2-Minute Demo in Egypt",
      detail: "Receive your set in your Day 1 welcome kit with a live guide demonstration and pre-eclipse safety briefing at Karnak.",
    },
  ],
  preOrderDeadline: "Pre-order deadline: 1 July 2027. After that date, remaining stock is offered first come, first served.",
  nonBookedTitle: "Not travelling with Sun Pyramids Tours?",
  nonBookedDetail:
    "You do not need to book a tour with us to buy The Eclipse Eyewear Set. Pre-pay USD 230 per set in advance and collect it from our Giza office or from our Luxor team on 31 July or 1 August 2027.",
  orderFormBadge: "Pre-Order Inquiry",
  orderFormTitle: "Reserve The Eclipse Eyewear Set",
  orderFormSubtitle: "Reserve your finish and quantity in Egypt—coordinated directly by our local Cairo team.",
  orderFormPriceLabel: "USD 230",
  orderFormRetailNote: "per complete set · Maker retail USD 249",
  orderFormDeadlineNote: "Pre-order by 1 July 2027 · Limited Egypt allocation",
  orderFormQuantityLabel: "Number of Sets",
  orderFormEstimatedTotalLabel: "Estimated Total",
  orderFormGroupTotalSuffix: "USD 2,300+ (confirmed on inquiry)",
  orderFormFinishLabel: "Preferred Finish",
  orderFormBookedLabel: "Booked an eclipse trip with Sun Pyramids?",
  orderFormBookedYes: "Yes — add to trip balance or pay on arrival",
  orderFormBookedNo: "No — pre-pay & collect in Giza or Luxor",
  orderFormNotesLabel: "Arrival Date, Hotel or Delivery Notes",
  orderFormNotesPlaceholder: "e.g. Arriving in Luxor Aug 1, or collecting in Giza...",
  orderFormSubmit: "Reserve Your Set",
  orderFormWhatsappNote: "Prefer instant WhatsApp reservation?",
  phasesTitle: "5-Stage Eclipse Viewing Guide",
  phasesIntro:
    "Eye safety depends on the exact phase of the eclipse and your location in Egypt. Follow this sequence from first contact (~11:40 AM) to final contact (~2:26 PM).",
  phases: [
    {
      phase: "first-contact",
      title: "1. Partial Eclipse Begins",
      safety: "Silver Overlay ON",
      isTotalityOff: false,
      detail: "The Moon first touches the edge of the Sun (~11:40 AM). Snap on the silver eclipse overlay for every glimpse of the Sun.",
    },
    {
      phase: "crescent",
      title: "2. Approaching Totality",
      safety: "Silver Overlay ON",
      isTotalityOff: false,
      detail: "As the Sun narrows into a thin crescent, daylight dims—keep the silver eclipse filter on at all times.",
    },
    {
      phase: "totality",
      title: "3. Totality (Luxor Path Only)",
      safety: "Filter OFF · Totality Only",
      isTotalityOff: true,
      detail: "Only inside the path of totality (1:02–1:08 PM at Karnak) and only while the Sun is 100% covered may you remove the silver overlay. Outside the path, keep it ON 100% of the time.",
    },
    {
      phase: "diamond-ring",
      title: "4. Third Contact / Diamond Ring",
      safety: "Silver Overlay ON",
      isTotalityOff: false,
      detail: "The instant the first brilliant bead of sunlight reappears at the Moon's edge, snap the silver eclipse overlay back on immediately.",
    },
    {
      phase: "fourth-contact",
      title: "5. Partial Eclipse Ends",
      safety: "Silver Overlay ON",
      isTotalityOff: false,
      detail: "Keep the silver eclipse overlay on throughout the closing partial phases until the Moon clears the solar disc (~2:26 PM).",
    },
  ],
  timingTitle: "Luxor Totality Schedule (August 2, 2027)",
  timingMilestones: [
    { label: "Totality begins", time: "1:02 PM" },
    { label: "Maximum eclipse", time: "1:05 PM", isPeak: true },
    { label: "Totality ends", time: "1:08 PM" },
  ],
  timingTotalLabel: "Entire eclipse process",
  timingTotalValue: "Approximately 2 hours and 46 minutes.",
  safeTitle: "Safe vs. Never Safe",
  safeHeading: "Safe Solar Viewing",
  unsafeHeading: "Never Safe for Direct Viewing",
  safeItems: [
    "Silver eclipse overlay meeting ISO 12312-2:2015",
    "Solar viewers from AAS-listed manufacturers meeting ISO 12312-2",
    "Indirect pinhole or optical projection methods",
  ],
  unsafeItems: [
    "Polarized UV400 sunglass overlay or any regular sunglasses",
    "Clear blue-light lenses, smoked glass, tinted plastic, or CDs",
    "Exposed photographic or X-ray film",
    "Unfiltered camera, smartphone telephoto, binoculars, or telescope",
  ],
  opticsTitle: "Optics & Photography Safety",
  opticsWarning:
    "Never look through an unfiltered camera, smartphone telephoto lens, binoculars, or telescope—even while wearing the eclipse overlay. Concentrated sunlight requires a dedicated front-mounted solar filter on the lens itself.",
  regionsTitle: "Egypt Viewing Regions on August 2, 2027",
  regionsIntro:
    "Only locations inside the path of totality experience total darkness. Travelers elsewhere in Egypt will see a partial eclipse and must keep the silver eclipse filter on continuously.",
  regionColHeader: "Region in Egypt",
  eclipseTypeColHeader: "Eclipse Experience",
  glassesRuleColHeader: "Overlay Guidance",
  regions: [
    {
      name: "Luxor & Karnak",
      type: "Path of Totality (6m 22s)",
      glasses: "Overlay OFF during totality only",
      isTotalityPath: true,
    },
    {
      name: "Aswan & Southern Nile",
      type: "Deep Partial",
      glasses: "Silver overlay ON 100% of the time",
      isTotalityPath: false,
    },
    {
      name: "Cairo & Giza",
      type: "Partial",
      glasses: "Silver overlay ON 100% of the time",
      isTotalityPath: false,
    },
    {
      name: "Hurghada & Red Sea",
      type: "Partial",
      glasses: "Silver overlay ON 100% of the time",
      isTotalityPath: false,
    },
  ],
  toursTitle: "Live Solar Eclipse 2027 Tours",
  toursIntro: "Explore August 2027 Egypt itineraries along the Nile Valley and Luxor path of totality.",
  toursLink: "View all eclipse tours",
  eventLink: "Solar Eclipse Event in Egypt 2027",
  emptyToursHint: "Explore the 2027 Solar Eclipse event schedule or request a custom Luxor and Nile itinerary with our local team.",
  faqTitle: "Frequently Asked Questions",
  inquiryTitle: "Direct Sales & Travel Support",
  inquiryIntro: "Speak directly with our local Egypt team for eyewear reservations, Nile cruises, or private arrangements.",
  safetyFooterTitle: "Important Solar Viewing Safety Notice",
  safetyFooterLine:
    "Only the silver eclipse overlay is for looking at the Sun. Never look at the Sun through the clear or polarized lenses, or through cameras, binoculars or telescopes. Remove the filter only during totality, and put it back as soon as the Sun reappears.",
};

const fr: SolarEclipseGlassesCopy = {
  fallbackTitle: "Lunettes d'éclipse pour l'Égypte 2027",
  heroEyebrow: "KARNAK, LOUXOR · LUNDI 2 AOÛT 2027",
  heroLead: "Une seule monture pour le 2 août à Karnak, pour le soleil d'Égypte et pour chez vous.",
  heroPrice: "230 USD",
  heroPriceNote: "Coffret complet 3 verres · Prix fabricant 249 USD",
  primaryCta: "Réserver sur WhatsApp",
  reserveFormCta: "Réserver votre coffret",
  secondaryCta: "Voir nos circuits éclipse",
  heroFacts: [
    { label: "Date de l'éclipse", value: "2 août 2027 · Karnak" },
    { label: "Totalité maximale", value: "6m 22s" },
    { label: "Norme solaire", value: "Conforme ISO 12312-2:2015" },
    { label: "Coffret complet 3 verres", value: "230 USD · Précommande avant le 1er juil." },
  ],
  cmsTitle: "Guide officiel d'observation",
  galleryTitle: "Galerie d'observation",
  showcaseEyebrow: "THE ECLIPSE EYEWEAR SET",
  showcaseTitle: "Une monture, trois façons de la porter",
  showcaseIntro:
    "Acétate recyclé poli à la main avec filtres magnétiques. Passez de l'éclipse du 2 août à Karnak aux visites sous le soleil d'Égypte puis aux dîners du soir en une seconde.",
  showcaseModes: [
    {
      id: "eclipse",
      title: "Éclipse",
      subtitle: "Filtre argenté non polarisant magnétique · 12 g",
      badge: "Le SEUL verre pour observer le Soleil",
      detail: "Conforme à la norme ISO 12312-2:2015 pour l'observation solaire directe. Transmet seulement 0,00053–0,00055 % de la lumière visible, <0,00001 % des UV et <0,03 % des infrarouges.",
      image: "/images/eclipse-eyewear/mode-eclipse.webp",
      isSafeForSun: true,
    },
    {
      id: "daywear",
      title: "Soleil",
      subtitle: "Clip solaire polarisé UV400 magnétique · 12 g",
      badge: "Visites uniquement · NE PAS regarder le Soleil",
      detail: "Idéal pour les pyramides de Gizeh, les croisières sur le Nil et les excursions. Ne regardez jamais le Soleil avec le clip solaire polarisé.",
      image: "/images/eclipse-eyewear/mode-daywear.webp",
      isSafeForSun: false,
    },
    {
      id: "evening",
      title: "Soirée",
      subtitle: "Verres transparents anti-lumière bleue",
      badge: "Compatible verres correcteurs chez votre opticien",
      detail: "Portez la monture légère de 32 g le soir au Caire ou à Louxor et continuez à l'utiliser chez vous comme lunettes du quotidien.",
      image: "/images/eclipse-eyewear/mode-evening.webp",
      isSafeForSun: false,
    },
  ],
  flatlayCaption: "Les deux clips s'aimantent sur la monture à la main en une seconde.",
  finishesTitle: "Choisissez votre finition",
  finishes: [
    { id: "noir", name: "Noir", detail: "Acétate noir brillant poli à la main", swatch: "#1a1c20" },
    { id: "tortie", name: "Tortie", detail: "Acétate écaille classique", swatch: "#7c471e" },
  ],
  inBoxTitle: "Contenu du coffret",
  inBoxItems: [
    "Monture en acétate recyclé avec verres clairs anti-lumière bleue",
    "Clip solaire polarisé UV400 magnétique (12 g)",
    "Filtre solaire argenté magnétique pour l'éclipse (12 g)",
    "Étui rigide doublé de feutrine",
    "Chiffon en microfibre",
    "Guide d'observation et fiche de sécurité",
  ],
  proofTitle: "Sécurité éprouvée en laboratoire",
  proofIntro: "Chaque filtre éclipse est testé selon les normes internationales d'observation solaire avant votre voyage en Égypte.",
  proofStats: [
    { value: "ISO 12312-2:2015", detail: "Le filtre éclipse répond à la norme internationale pour l'observation solaire directe." },
    { value: "0,00055 %", detail: "Transmission maximale de lumière visible ; <0,00001 % UV et <0,03 % infrarouge." },
    { value: "Liste AAS", detail: "Fabriqué par un fournisseur référencé par l'American Astronomical Society." },
  ],
  orlabNote: "Testé de façon indépendante par ORLAB (UNSW Sydney, laboratoire accrédité ISO/IEC 17025), rapports 23203.1 (Tortie) et 23203.2 (Noir). Rapports PDF complets disponibles sur demande.",
  partnerLine: "Partenaire officiel HALO — Coordonné et distribué en Égypte exclusivement par Sun Pyramids Tours.",
  specsTitle: "Spécifications techniques",
  specsRows: [
    { label: "Modèle", value: "The Eclipse Eyewear Set (HALO Phoenix)" },
    { label: "Monture", value: "Acétate recyclé poli main, charnières souples, compatible correction optique" },
    { label: "Dimensions & Poids", value: "Verre 49 mm · Pont 21 mm · Branche 142 mm · Monture 32 g · Clips 12 g chacun" },
    { label: "Finitions", value: "Noir (noir brillant) · Tortie (écaille)" },
    { label: "Filtres inclus", value: "Filtre éclipse argenté (ISO 12312-2:2015) · Clip polarisé UV400 · Verres clairs" },
  ],
  journeyCardTitle: "Egypt's Solar Legacy — Circuit éclipse totale de 8 jours",
  journeyCardSubtitle: "Observez plus de 6 minutes de totalité depuis le temple de Karnak avec nos égyptologues.",
  journeyCardCta: "Vivre l'éclipse avec nous",
  howToOrderTitle: "Comment obtenir votre coffret",
  howToOrderIntro: "230 USD par coffret complet (prix fabricant 249 USD). Clôture des précommandes le 1er juillet 2027.",
  howToOrderSteps: [
    { title: "Choisissez quantité et finition", detail: "Indiquez le nombre de coffrets et votre finition (Noir ou Tortie) via le formulaire ou WhatsApp." },
    { title: "Paiement flexible", detail: "Ajoutez 230 USD à votre solde voyage ou réglez par carte/espèces à l'arrivée en Égypte." },
    { title: "Remise et démonstration en Égypte", detail: "Remis le jour 1 dans votre kit d'accueil avec démonstration de 2 minutes par votre guide." },
  ],
  preOrderDeadline: "Date limite de précommande : 1er juillet 2027. Ensuite, vente selon le stock restant.",
  nonBookedTitle: "Vous ne voyagez pas avec Sun Pyramids ?",
  nonBookedDetail: "Aucune réservation de circuit requise : réglez 230 USD à l'avance et retirez votre coffret à notre bureau de Gizeh ou auprès de notre équipe à Louxor les 31 juillet et 1er août.",
  orderFormBadge: "Précommande officielle",
  orderFormTitle: "Réserver The Eclipse Eyewear Set",
  orderFormSubtitle: "Sélectionnez la finition et la quantité souhaitées auprès de notre équipe au Caire.",
  orderFormPriceLabel: "230 USD",
  orderFormRetailNote: "coffret complet · Prix fabricant 249 USD",
  orderFormDeadlineNote: "Précommande avant le 1er juillet 2027",
  orderFormQuantityLabel: "Nombre de coffrets",
  orderFormEstimatedTotalLabel: "Total estimé",
  orderFormGroupTotalSuffix: "2 300+ USD (confirmé sur devis)",
  orderFormFinishLabel: "Finition souhaitée",
  orderFormBookedLabel: "Voyage éclipse réservé avec Sun Pyramids ?",
  orderFormBookedYes: "Oui — ajouter au dossier ou payer à l'arrivée",
  orderFormBookedNo: "Non — prépaiement et retrait à Gizeh ou Louxor",
  orderFormNotesLabel: "Date d'arrivée, hôtel ou notes",
  orderFormNotesPlaceholder: "Ex. Arrivée à Louxor le 1er août...",
  orderFormSubmit: "Réserver votre coffret",
  orderFormWhatsappNote: "Réservation rapide sur WhatsApp :",
  phasesTitle: "Les 5 phases de l'éclipse à Karnak",
  phasesIntro: "Suivez ces cinq phases du premier contact (~11:40) jusqu'à la fin de l'éclipse (~14:26).",
  phases: [
    { phase: "first-contact", title: "1. Début de l'éclipse partielle", safety: "Filtre argenté POSÉ", isTotalityOff: false, detail: "Fixez le filtre argenté conforme ISO 12312-2 dès le début de l'éclipse (~11:40)." },
    { phase: "crescent", title: "2. Approche de la totalité", safety: "Filtre argenté POSÉ", isTotalityOff: false, detail: "Même lorsque la lumière baisse, le croissant solaire reste dangereux sans filtre argenté." },
    { phase: "totality", title: "3. Totalité (bande de Louxor uniquement)", safety: "Sans filtre · Totalité uniquement", isTotalityOff: true, detail: "Uniquement dans la bande de totalité (13:02–13:08 à Karnak) lorsque le Soleil est couvert à 100 %. Ailleurs, filtre posé 100 % du temps." },
    { phase: "diamond-ring", title: "4. Troisième contact / Bague de diamant", safety: "Filtre argenté POSÉ", isTotalityOff: false, detail: "Dès le premier éclat lumineux, replacez immédiatement le filtre argenté magnétique." },
    { phase: "fourth-contact", title: "5. Fin de l'éclipse partielle", safety: "Filtre argenté POSÉ", isTotalityOff: false, detail: "Conservez le filtre argenté jusqu'à la fin complète du passage lunaire (~14:26)." },
  ],
  timingTitle: "Calendrier de la totalité à Louxor (2 août 2027)",
  timingMilestones: [
    { label: "Début de la totalité", time: "13:02" },
    { label: "Maximum de l'éclipse", time: "13:05", isPeak: true },
    { label: "Fin de la totalité", time: "13:08" },
  ],
  timingTotalLabel: "Durée totale de l'éclipse",
  timingTotalValue: "Environ 2 heures et 46 minutes.",
  safeTitle: "Méthodes sûres et à éviter",
  safeHeading: "Méthodes sûres",
  unsafeHeading: "Jamais sûr pour observer le Soleil",
  safeItems: ["Filtre solaire argenté conforme ISO 12312-2:2015", "Visionneuses solaires de fabricants listés AAS conformes ISO 12312-2", "Méthodes de projection indirecte"],
  unsafeItems: ["Clip solaire polarisé UV400 ou lunettes de soleil ordinaires", "Verres clairs, verre fumé ou plastique teinté", "Films radiographiques ou photographiques", "Appareil photo, téléobjectif, jumelles ou télescope sans filtre frontal"],
  opticsTitle: "Sécurité optique et photo",
  opticsWarning: "Ne regardez jamais dans un appareil photo, téléobjectif, des jumelles ou un télescope, même avec le filtre éclipse.",
  regionsTitle: "Zones d'observation en Égypte le 2 août 2027",
  regionsIntro: "Seule la bande de totalité connaît l'obscurité complète. Ailleurs, gardez le filtre argenté 100 % du temps.",
  regionColHeader: "Région en Égypte",
  eclipseTypeColHeader: "Type d'éclipse",
  glassesRuleColHeader: "Règle pour le filtre",
  regions: [
    { name: "Louxor & Karnak", type: "Bande de totalité (6m 22s)", glasses: "Retrait uniquement pendant la totalité", isTotalityPath: true },
    { name: "Assouan & Sud du Nil", type: "Partielle profonde", glasses: "Filtre argenté 100 % du temps", isTotalityPath: false },
    { name: "Le Caire & Gizeh", type: "Partielle", glasses: "Filtre argenté 100 % du temps", isTotalityPath: false },
    { name: "Hurghada & Mer Rouge", type: "Partielle", glasses: "Filtre argenté 100 % du temps", isTotalityPath: false },
  ],
  toursTitle: "Circuits Éclipse Solaire 2027 en direct",
  toursIntro: "Découvrez nos itinéraires d'août 2027 dans la vallée du Nil et à Louxor.",
  toursLink: "Voir tous les circuits éclipse",
  eventLink: "Événement Éclipse Solaire en Égypte 2027",
  emptyToursHint: "Consultez la page de l'événement Éclipse 2027 ou demandez un itinéraire sur mesure à notre équipe.",
  faqTitle: "Questions fréquentes",
  inquiryTitle: "Support direct et voyages",
  inquiryIntro: "Contactez notre équipe locale en Égypte pour vos commandes de coffrets ou voyages privés.",
  safetyFooterTitle: "Avertissement de sécurité solaire",
  safetyFooterLine:
    "Seul le filtre éclipse argenté est conçu pour regarder le Soleil. Ne regardez jamais le Soleil à travers les verres clairs ou polarisés, ni à travers un appareil photo, des jumelles ou un télescope. Retirez le filtre uniquement pendant la totalité et remettez-le dès la réapparition de la lumière.",
};

const de: SolarEclipseGlassesCopy = {
  fallbackTitle: "Sonnenfinsternis-Brillen für Ägypten 2027",
  heroEyebrow: "KARNAK, LUXOR · MONTAG, 2. AUGUST 2027",
  heroLead: "Ein Rahmen für den 2. August in Karnak, für die ägyptische Sonne und für zu Hause.",
  heroPrice: "USD 230",
  heroPriceNote: "Komplettset (3 Gläser) · UVP des Herstellers USD 249",
  primaryCta: "Per WhatsApp reservieren",
  reserveFormCta: "Set jetzt reservieren",
  secondaryCta: "Finsternis-Touren ansehen",
  heroFacts: [
    { label: "Datum der Finsternis", value: "2. Aug. 2027 · Karnak" },
    { label: "Maximale Totalität", value: "6m 22s" },
    { label: "Sonnenfilter-Standard", value: "Erfüllt ISO 12312-2:2015" },
    { label: "Komplettset", value: "USD 230 · Vorbestellung bis 1. Jul." },
  ],
  cmsTitle: "Offizielle Beobachtungshinweise",
  galleryTitle: "Bildergalerie",
  showcaseEyebrow: "THE ECLIPSE EYEWEAR SET",
  showcaseTitle: "Ein Rahmen, drei Tragevarianten",
  showcaseIntro:
    "Handpoliertes Recycling-Acetat mit Magnetaufsätzen. Wechseln Sie sekundenschnell zwischen Sonnenfinsternis in Karnak, ägyptischem Tageslicht und Abenden im Restaurant.",
  showcaseModes: [
    {
      id: "eclipse",
      title: "Eclipse",
      subtitle: "Silberner, nicht-polarisierender Magnetfilter · 12 g",
      badge: "Das EINZIGE Glas für den Blick in die Sonne",
      detail: "Erfüllt ISO 12312-2:2015 für direkte Sonnenbeobachtung. Unabhängig gemessen: nur 0,00053–0,00055 % sichtbares Licht, <0,00001 % UV und <0,03 % Infrarot.",
      image: "/images/eclipse-eyewear/mode-eclipse.webp",
      isSafeForSun: true,
    },
    {
      id: "daywear",
      title: "Daywear",
      subtitle: "Polarisierter UV400-Sonnenschutzaufsatz · 12 g",
      badge: "Nur für Besichtigungen · NICHT für die Sonne",
      detail: "Ideal für die Pyramiden von Gizeh, Nilkreuzfahrten und Ausflüge. Schauen Sie niemals mit dem polarisierten Aufsatz in die Sonne.",
      image: "/images/eclipse-eyewear/mode-daywear.webp",
      isSafeForSun: false,
    },
    {
      id: "evening",
      title: "Evening",
      subtitle: "Klare Blaulichtfilter-Basisgläser",
      badge: "Für Sehstärke beim Optiker geeignet",
      detail: "Tragen Sie die leichte 32-g-Fassung abends in Kairo oder Luxor und zu Hause im Alltag. Ihr Optiker kann problemlos Korrekturgläser einsetzen.",
      image: "/images/eclipse-eyewear/mode-evening.webp",
      isSafeForSun: false,
    },
  ],
  flatlayCaption: "Beide Aufsätze rasten sekundenschnell per Hand magnetisch auf dem Rahmen ein.",
  finishesTitle: "Wählen Sie Ihr Finish",
  finishes: [
    { id: "noir", name: "Noir", detail: "Glänzend schwarzes handpoliertes Acetat", swatch: "#1a1c20" },
    { id: "tortie", name: "Tortie", detail: "Klassisches Schildpatt-Acetat", swatch: "#7c471e" },
  ],
  inBoxTitle: "Lieferumfang",
  inBoxItems: [
    "Handpolierte Acetatfassung mit klaren Blaulichtgläsern",
    "Magnetischer polarisierter UV400-Sonnenbrillenaufsatz (12 g)",
    "Magnetischer silberner Sonnenfinsternis-Filter (12 g)",
    "Gefüttertes Hartschalenetui",
    "Mikrofasertuch",
    "Beobachtungsleitfaden und Sicherheitskarte",
  ],
  proofTitle: "Unabhängig geprüfte Sicherheit",
  proofIntro: "Jeder Sonnenfinsternis-Filter wird vor Ihrer Reise nach internationalen Sicherheitsstandards geprüft.",
  proofStats: [
    { value: "ISO 12312-2:2015", detail: "Der Finsternis-Aufsatz erfüllt die internationale Norm für direkte Sonnenbeobachtung." },
    { value: "0,00055 %", detail: "Maximale Lichtdurchlässigkeit des Silberfilters; <0,00001 % UV und <0,03 % Infrarot." },
    { value: "AAS-gelistet", detail: "Gefertigt von einem bei der American Astronomical Society gelisteten Hersteller." },
  ],
  orlabNote: "Unabhängig getestet von ORLAB an der UNSW Sydney (akkreditiert nach ISO/IEC 17025), Berichte 23203.1 (Tortie) und 23203.2 (Noir). Vollständige PDF-Berichte auf Anfrage.",
  partnerLine: "Offizieller HALO-Partner — Koordiniert und ausgegeben in Ägypten exklusiv durch Sun Pyramids Tours.",
  specsTitle: "Technische Spezifikationen",
  specsRows: [
    { label: "Produktmodell", value: "The Eclipse Eyewear Set (HALO Phoenix)" },
    { label: "Rahmenmaterial", value: "Handpoliertes Recycling-Acetat, Federscharniere, optikergeeignet" },
    { label: "Maße & Gewicht", value: "Glas 49 mm · Steg 21 mm · Bügel 142 mm · Rahmen 32 g · Aufsätze je 12 g" },
    { label: "Varianten", value: "Noir (Glanzschwarz) · Tortie (Schildpatt)" },
    { label: "Schutzgläser", value: "Silberner Finsternisfilter (ISO 12312-2:2015) · Polarisiert UV400 · Klarglas" },
  ],
  journeyCardTitle: "Egypt's Solar Legacy — 8-tägige Sonnenfinsternis-Reise",
  journeyCardSubtitle: "Erleben Sie über 6 Minuten Totalität am Karnak-Tempel in Luxor mit unseren Ägyptologen.",
  journeyCardCta: "Mit uns beobachten",
  howToOrderTitle: "So erhalten Sie Ihr Set",
  howToOrderIntro: "USD 230 pro Komplettset (UVP USD 249). Vorbestellung bis 1. Juli 2027.",
  howToOrderSteps: [
    { title: "Menge & Finish wählen", detail: "Senden Sie Anzahl und Wunschfarbe (Noir oder Tortie) per Formular oder WhatsApp." },
    { title: "Flexible Zahlung", detail: "Auf Ihren Reisepreis aufbuchen (bevorzugt) oder bei Ankunft per Karte/Bar bezahlen." },
    { title: "Übergabe & 2-Minuten-Demo", detail: "Ausgabe am 1. Tag im Willkommenspaket inklusive Sicherheitsbriefing durch Ihren Reiseleiter." },
  ],
  preOrderDeadline: "Vorbestellfrist: 1. Juli 2027. Danach Verkauf nur solange der Vorrat reicht.",
  nonBookedTitle: "Sie reisen ohne Sun-Pyramids-Tour?",
  nonBookedDetail: "Kein Problem: Vorauszahlung von USD 230 pro Set und Abholung in unserem Büro in Gizeh oder am 31. Juli / 1. August beim Team in Luxor.",
  orderFormBadge: "Direkte Vorbestellung",
  orderFormTitle: "The Eclipse Eyewear Set reservieren",
  orderFormSubtitle: "Reservieren Sie Finish und Stückzahl direkt über unser Team in Kairo.",
  orderFormPriceLabel: "USD 230",
  orderFormRetailNote: "Komplettset · UVP USD 249",
  orderFormDeadlineNote: "Vorbestellung bis 1. Juli 2027",
  orderFormQuantityLabel: "Anzahl Sets",
  orderFormEstimatedTotalLabel: "Geschätzter Gesamtpreis",
  orderFormGroupTotalSuffix: "USD 2.300+ (Bestätigung per Angebot)",
  orderFormFinishLabel: "Gewünschtes Finish",
  orderFormBookedLabel: "Bereits eine Finsternis-Reise bei Sun Pyramids gebucht?",
  orderFormBookedYes: "Ja — auf Reisebuchung setzen / bei Ankunft zahlen",
  orderFormBookedNo: "Nein — Vorauszahlung & Abholung in Gizeh oder Luxor",
  orderFormNotesLabel: "Anreisedatum, Hotel oder Hinweise",
  orderFormNotesPlaceholder: "z. B. Ankunft in Luxor am 1. August...",
  orderFormSubmit: "Set jetzt reservieren",
  orderFormWhatsappNote: "Schnell per WhatsApp reservieren:",
  phasesTitle: "Die 5 Phasen der Sonnenfinsternis",
  phasesIntro: "Die Augensicherheit hängt von Phase und Standort in Ägypten ab (~11:40 bis ~14:26 Uhr).",
  phases: [
    { phase: "first-contact", title: "1. Beginn der partiellen Phase", safety: "Silberfilter AUF", isTotalityOff: false, detail: "Ab ca. 11:40 Uhr für jeden Blick zur Sonne den silbernen ISO-12312-2-Aufsatz verwenden." },
    { phase: "crescent", title: "2. Annäherung an die Totalität", safety: "Silberfilter AUF", isTotalityOff: false, detail: "Auch bei schwindendem Tageslicht bleibt die schmale Sonnensichel ohne Silberfilter gefährlich." },
    { phase: "totality", title: "3. Totalität (nur Totalitätszone Luxor)", safety: "Filter AB · Nur Totalität", isTotalityOff: true, detail: "Nur innerhalb der Zone (13:02–13:08 Uhr) und nur bei 100 % Bedeckung abnehmen." },
    { phase: "diamond-ring", title: "4. Dritter Kontakt / Diamantring", safety: "Silberfilter AUF", isTotalityOff: false, detail: "Beim ersten Wiederaufblitzen der Sonne sofort den silbernen Magnetfilter wieder aufsetzen." },
    { phase: "fourth-contact", title: "5. Ende der partiellen Phase", safety: "Silberfilter AUF", isTotalityOff: false, detail: "Filter aufbehalten, bis der Mond die Sonnenscheibe vollständig verlässt (~14:26 Uhr)." },
  ],
  timingTitle: "Totalitäts-Zeitplan für Luxor (2. August 2027)",
  timingMilestones: [
    { label: "Beginn der Totalität", time: "13:02" },
    { label: "Maximum der Finsternis", time: "13:05", isPeak: true },
    { label: "Ende der Totalität", time: "13:08" },
  ],
  timingTotalLabel: "Gesamter Finsternisverlauf",
  timingTotalValue: "Etwa 2 Stunden und 46 Minuten.",
  safeTitle: "Sicher vs. Niemals sicher",
  safeHeading: "Sichere Methoden",
  unsafeHeading: "Niemals sicher für den direkten Blick",
  safeItems: ["Silberner Finsternis-Aufsatz gemäß ISO 12312-2:2015", "Geprüfte Sonnenfilter nach ISO 12312-2 von AAS-gelisteten Herstellern", "Indirekte Projektionsverfahren"],
  unsafeItems: ["Polarisierte UV400-Sonnenbrillen oder normale Sonnenbrillen", "Klare Gläser, berußtes Glas oder CDs", "Röntgen- oder belichtete Fotofilme", "Ungefilterte Kameras, Teleobjektive oder Ferngläser"],
  opticsTitle: "Optik- & Kamerasicherheit",
  opticsWarning: "Blicken Sie niemals durch eine ungefilterte Kamera, ein Teleobjektiv, Fernglas oder Teleskop — auch nicht mit aufgesetztem Finsternisfilter.",
  regionsTitle: "Beobachtungsregionen in Ägypten (2. August 2027)",
  regionsIntro: "Nur innerhalb der Totalitätszone wird es vollständig dunkel. Überall sonst bleibt der Silberfilter zu 100 % auf.",
  regionColHeader: "Region in Ägypten",
  eclipseTypeColHeader: "Art der Finsternis",
  glassesRuleColHeader: "Filter-Regel",
  regions: [
    { name: "Luxor & Karnak", type: "Totalitätszone (6m 22s)", glasses: "Filter nur während Totalität AB", isTotalityPath: true },
    { name: "Assuan & südlicher Nil", type: "Tiefe partielle Finsternis", glasses: "Silberfilter zu 100 % AUF", isTotalityPath: false },
    { name: "Kairo & Gizeh", type: "Partiell", glasses: "Silberfilter zu 100 % AUF", isTotalityPath: false },
    { name: "Hurghada & Rotes Meer", type: "Partiell", glasses: "Silberfilter zu 100 % AUF", isTotalityPath: false },
  ],
  toursTitle: "Aktuelle Sonnenfinsternis-Touren 2027",
  toursIntro: "Entdecken Sie aktuelle Rundreisen im August 2027 entlang des Niltals und nach Luxor.",
  toursLink: "Alle Finsternis-Touren ansehen",
  eventLink: "Sonnenfinsternis-Event Ägypten 2027",
  emptyToursHint: "Informieren Sie sich über das Event im August 2027 oder fragen Sie unsere lokalen Experten.",
  faqTitle: "Häufig gestellte Fragen",
  inquiryTitle: "Direkter Kontakt & Reiseberatung",
  inquiryIntro: "Unser Team in Ägypten hilft Ihnen bei Reservierungen, Nilkreuzfahrten und privaten Programmen.",
  safetyFooterTitle: "Wichtiger Sicherheitshinweis zur Sonnenbeobachtung",
  safetyFooterLine:
    "Nur der silberne Finsternis-Aufsatz ist für den Blick in die Sonne bestimmt. Schauen Sie niemals durch die klaren oder polarisierten Gläser oder durch Kameras, Ferngläser oder Teleskope in die Sonne. Nehmen Sie den Filter nur während der Totalität ab und setzen Sie ihn sofort wieder auf, sobald die Sonne wieder erscheint.",
};

const it: SolarEclipseGlassesCopy = {
  fallbackTitle: "Occhiali per eclissi per l'Egitto 2027",
  heroEyebrow: "KARNAK, LUXOR · LUNEDÌ 2 AGOSTO 2027",
  heroLead: "Una sola montatura per il 2 agosto a Karnak, per il sole d'Egitto e per tutti i giorni a casa.",
  heroPrice: "USD 230",
  heroPriceNote: "Set completo 3 lenti · Listino produttore USD 249",
  primaryCta: "Prenota su WhatsApp",
  reserveFormCta: "Prenota il tuo set",
  secondaryCta: "Vedi i tour eclissi",
  heroFacts: [
    { label: "Data dell'eclissi", value: "2 ago 2027 · Karnak" },
    { label: "Totalità massima", value: "6m 22s" },
    { label: "Standard solare", value: "Conforme ISO 12312-2:2015" },
    { label: "Set completo 3 lenti", value: "USD 230 · Preordine entro 1 lug." },
  ],
  cmsTitle: "Guida ufficiale all'osservazione",
  galleryTitle: "Galleria dell'evento",
  showcaseEyebrow: "THE ECLIPSE EYEWEAR SET",
  showcaseTitle: "Una montatura, tre modi di indossarla",
  showcaseIntro:
    "Acetato riciclato lucidato a mano con lenti magnetiche intercambiabili in un secondo.",
  showcaseModes: [
    {
      id: "eclipse",
      title: "Eclipse",
      subtitle: "Filtro argentato magnetico non polarizzato · 12 g",
      badge: "L'UNICA lente per guardare il Sole",
      detail: "Conforme a ISO 12312-2:2015. Trasmette solo 0,00053–0,00055% di luce visibile, <0,00001% UV e <0,03% infrarossi.",
      image: "/images/eclipse-eyewear/mode-eclipse.webp",
      isSafeForSun: true,
    },
    {
      id: "daywear",
      title: "Daywear",
      subtitle: "Lente solare polarizzata UV400 magnetica · 12 g",
      badge: "Solo escursioni · NON per guardare il Sole",
      detail: "Perfetta per le piramidi di Giza e le crociere sul Nilo. Non usare mai per guardare il Sole.",
      image: "/images/eclipse-eyewear/mode-daywear.webp",
      isSafeForSun: false,
    },
    {
      id: "evening",
      title: "Evening",
      subtitle: "Lenti trasparenti anti-luce blu",
      badge: "Predisposta per lenti graduate",
      detail: "Indossa la montatura da 32 g la sera al Cairo e a Luxor, e continua a usarla a casa.",
      image: "/images/eclipse-eyewear/mode-evening.webp",
      isSafeForSun: false,
    },
  ],
  flatlayCaption: "Entrambe le lenti si agganciano magneticamente alla montatura in un secondo.",
  finishesTitle: "Scegli la finitura",
  finishes: [
    { id: "noir", name: "Noir", detail: "Acetato nero lucido rifinito a mano", swatch: "#1a1c20" },
    { id: "tortie", name: "Tortie", detail: "Acetato tartarugato classico", swatch: "#7c471e" },
  ],
  inBoxTitle: "Contenuto della confezione",
  inBoxItems: [
    "Montatura in acetato riciclato con lenti trasparenti anti-luce blu",
    "Lente da sole polarizzata UV400 magnetica (12 g)",
    "Filtro eclissi argentato magnetico (12 g)",
    "Custodia rigida foderata in feltro",
    "Panno in microfibra",
    "Guida all'osservazione e scheda di sicurezza",
  ],
  proofTitle: "Sicurezza testata in laboratorio",
  proofIntro: "Ogni filtro eclissi soddisfa i test radiometrici internazionali prima del tuo arrivo in Egitto.",
  proofStats: [
    { value: "ISO 12312-2:2015", detail: "Il filtro eclissi rispetta lo standard internazionale per l'osservazione solare diretta." },
    { value: "0,00055%", detail: "Luce visibile massima trasmessa dal filtro argentato; <0,00001% UV e <0,03% IR." },
    { value: "Elenco AAS", detail: "Prodotto da un fornitore indicato dall'American Astronomical Society." },
  ],
  orlabNote: "Testato in modo indipendente da ORLAB (UNSW Sydney, accreditato ISO/IEC 17025), rapporti 23203.1 (Tortie) e 23203.2 (Noir). PDF completi disponibili su richiesta.",
  partnerLine: "Partner ufficiale HALO — Coordinato e fornito in Egitto esclusivamente da Sun Pyramids Tours.",
  specsTitle: "Specifiche tecniche",
  specsRows: [
    { label: "Modello", value: "The Eclipse Eyewear Set (HALO Phoenix)" },
    { label: "Montatura", value: "Acetato riciclato lucidato a mano, cerniere a molla, predisposta per lenti da vista" },
    { label: "Dimensioni e Peso", value: "Lente 49 mm · Ponte 21 mm · Asta 142 mm · Montatura 32 g · Filtri 12 g ciascuno" },
    { label: "Finiture", value: "Noir (nero lucido) · Tortie (tartarugato)" },
    { label: "Lenti incluse", value: "Filtro eclissi argentato (ISO 12312-2:2015) · Polarizzata UV400 · Lenti chiare" },
  ],
  journeyCardTitle: "Egypt's Solar Legacy — Viaggio di 8 giorni per l'eclissi",
  journeyCardSubtitle: "Oltre 6 minuti di totalità dal Tempio di Karnak a Luxor con i nostri egittologi.",
  journeyCardCta: "Osserva con noi",
  howToOrderTitle: "Come ricevere il tuo set",
  howToOrderIntro: "USD 230 per il set completo (listino USD 249). Preordini fino al 1° luglio 2027.",
  howToOrderSteps: [
    { title: "Scegli quantità e finitura", detail: "Invia numero di set e finitura (Noir o Tortie) dal modulo o su WhatsApp." },
    { title: "Pagamento flessibile", detail: "Aggiungi USD 230 al saldo del viaggio o paga con carta/contanti all'arrivo in Egitto." },
    { title: "Consegna e demo in Egitto", detail: "Ricevi il set il giorno 1 nel kit di benvenuto con breve dimostrazione della guida." },
  ],
  preOrderDeadline: "Scadenza preordine: 1 luglio 2027. Successivamente vendita fino a esaurimento scorte.",
  nonBookedTitle: "Non viaggi con Sun Pyramids Tours?",
  nonBookedDetail: "Nessun problema: paga USD 230 in anticipo e ritira il set presso il nostro ufficio di Giza o dal team di Luxor il 31 luglio o 1° agosto.",
  orderFormBadge: "Preordine diretto",
  orderFormTitle: "Prenota The Eclipse Eyewear Set",
  orderFormSubtitle: "Indica quantità, finitura e dettagli del viaggio per riservare il tuo set in Egitto.",
  orderFormPriceLabel: "USD 230",
  orderFormRetailNote: "set completo · Listino USD 249",
  orderFormDeadlineNote: "Preordine entro il 1 luglio 2027",
  orderFormQuantityLabel: "Numero di set",
  orderFormEstimatedTotalLabel: "Totale stimato",
  orderFormGroupTotalSuffix: "USD 2.300+ (confermato su richiesta)",
  orderFormFinishLabel: "Finitura preferita",
  orderFormBookedLabel: "Hai già un viaggio eclissi prenotato con Sun Pyramids?",
  orderFormBookedYes: "Sì — aggiungi al saldo viaggio o paga all'arrivo",
  orderFormBookedNo: "No — pagamento anticipato e ritiro a Giza o Luxor",
  orderFormNotesLabel: "Data di arrivo, hotel o note",
  orderFormNotesPlaceholder: "Es. Arrivo a Luxor il 1° agosto...",
  orderFormSubmit: "Prenota il tuo set",
  orderFormWhatsappNote: "Prenotazione rapida su WhatsApp:",
  phasesTitle: "Le 5 fasi dell'eclissi a Karnak",
  phasesIntro: "La sicurezza degli occhi dipende dalla fase esatta (~11:40 – ~14:26) e dalla località in Egitto.",
  phases: [
    { phase: "first-contact", title: "1. Inizio fase parziale", safety: "Filtro argentato SU", isTotalityOff: false, detail: "Applica il filtro argentato conforme ISO 12312-2 dall'inizio della fase parziale (~11:40)." },
    { phase: "crescent", title: "2. Avvicinamento alla totalità", safety: "Filtro argentato SU", isTotalityOff: false, detail: "Anche con luce ridotta, la falce solare resta dannosa senza il filtro argentato." },
    { phase: "totality", title: "3. Totalità (solo fascia di Luxor)", safety: "Senza filtro · Solo totalità", isTotalityOff: true, detail: "Solo dentro la fascia (13:02–13:08) e solo finché il Sole è coperto al 100%." },
    { phase: "diamond-ring", title: "4. Terzo contatto / Anello di diamante", safety: "Filtro argentato SU", isTotalityOff: false, detail: "Appena riappare il primo raggio di luce, rimetti subito il filtro argentato magnetico." },
    { phase: "fourth-contact", title: "5. Fine fase parziale", safety: "Filtro argentato SU", isTotalityOff: false, detail: "Mantieni il filtro argentato fino al termine completo (~14:26)." },
  ],
  timingTitle: "Orario della totalità a Luxor (2 agosto 2027)",
  timingMilestones: [
    { label: "Inizio della totalità", time: "13:02" },
    { label: "Massimo dell'eclissi", time: "13:05", isPeak: true },
    { label: "Fine della totalità", time: "13:08" },
  ],
  timingTotalLabel: "Durata complessiva dell'eclissi",
  timingTotalValue: "Circa 2 ore e 46 minuti.",
  safeTitle: "Sicuro vs Mai sicuro",
  safeHeading: "Metodi sicuri",
  unsafeHeading: "Mai sicuro per guardare il Sole",
  safeItems: ["Filtro argentato conforme ISO 12312-2:2015", "Visori solari conformi ISO 12312-2 da produttori AAS", "Metodi di proiezione indiretta"],
  unsafeItems: ["Lenti polarizzate UV400 o occhiali da sole normali", "Lenti trasparenti, vetro affumicato o CD", "Pellicole radiografiche o fotografiche", "Fotocamera, teleobiettivo o binocolo senza filtro frontale"],
  opticsTitle: "Sicurezza per ottiche e foto",
  opticsWarning: "Non guardare mai attraverso fotocamere, teleobiettivi, binocoli o telescopi, nemmeno con il filtro eclissi indossato.",
  regionsTitle: "Aree di osservazione in Egitto (2 agosto 2027)",
  regionsIntro: "Solo nella fascia di totalità il Sole è oscurato al 100%. Altrove il filtro argentato resta sempre applicato.",
  regionColHeader: "Regione in Egitto",
  eclipseTypeColHeader: "Tipo di eclissi",
  glassesRuleColHeader: "Regola filtro",
  regions: [
    { name: "Luxor e Karnak", type: "Fascia di totalità (6m 22s)", glasses: "Rimozione solo durante la totalità", isTotalityPath: true },
    { name: "Assuan e Nilo meridionale", type: "Parziale profonda", glasses: "Filtro argentato 100% del tempo", isTotalityPath: false },
    { name: "Il Cairo e Giza", type: "Parziale", glasses: "Filtro argentato 100% del tempo", isTotalityPath: false },
    { name: "Hurghada e Mar Rosso", type: "Parziale", glasses: "Filtro argentato 100% del tempo", isTotalityPath: false },
  ],
  toursTitle: "Tour Eclissi Solare 2027 dal vivo",
  toursIntro: "Scopri gli itinerari di agosto 2027 lungo la Valle del Nilo e Luxor.",
  toursLink: "Vedi tutti i tour eclissi",
  eventLink: "Evento Eclissi Solare in Egitto 2027",
  emptyToursHint: "Consulta la pagina dell'evento o richiedi un itinerario personalizzato per Luxor e il Nilo.",
  faqTitle: "Domande frequenti",
  inquiryTitle: "Supporto vendite e viaggi",
  inquiryIntro: "Contatta il nostro team in Egitto per prenotazioni, crociere sul Nilo o viaggi privati.",
  safetyFooterTitle: "Avviso importante per la sicurezza degli occhi",
  safetyFooterLine:
    "Solo il filtro eclissi argentato serve per guardare il Sole. Non guardare mai il Sole attraverso le lenti trasparenti o polarizzate, né attraverso fotocamere, binocoli o telescopi. Rimuovi il filtro solo durante la totalità e rimettilo appena riappare la luce.",
};

const pt: SolarEclipseGlassesCopy = {
  fallbackTitle: "Óculos de eclipse para o Egito 2027",
  heroEyebrow: "KARNAK, LUXOR · SEGUNDA, 2 DE AGOSTO DE 2027",
  heroLead: "Uma armação para 2 de agosto em Karnak, para o sol do Egito e para o dia a dia em casa.",
  heroPrice: "USD 230",
  heroPriceNote: "Kit completo 3 lentes · Varejo fabricante USD 249",
  primaryCta: "Reservar no WhatsApp",
  reserveFormCta: "Reservar seu kit",
  secondaryCta: "Ver passeios do eclipse",
  heroFacts: [
    { label: "Data do eclipse", value: "2 ago 2027 · Karnak" },
    { label: "Totalidade máxima", value: "6m 22s" },
    { label: "Padrão solar", value: "Atende ISO 12312-2:2015" },
    { label: "Kit completo 3 lentes", value: "USD 230 · Pré-venda até 1 jul" },
  ],
  cmsTitle: "Guia oficial de observação",
  galleryTitle: "Galeria do eclipse",
  showcaseEyebrow: "THE ECLIPSE EYEWEAR SET",
  showcaseTitle: "Uma armação, três formas de usar",
  showcaseIntro:
    "Acetato reciclado polido à mão com lentes magnéticas. Troque em um segundo entre o filtro do eclipse, óculos solares polarizados e lentes transparentes.",
  showcaseModes: [
    {
      id: "eclipse",
      title: "Eclipse",
      subtitle: "Filtro prateado magnético não polarizado · 12 g",
      badge: "A ÚNICA lente para olhar o Sol",
      detail: "Atende à norma ISO 12312-2:2015 para observação solar direta. Transmite apenas 0,00053–0,00055% de luz visível, <0,00001% UV e <0,03% infravermelho.",
      image: "/images/eclipse-eyewear/mode-eclipse.webp",
      isSafeForSun: true,
    },
    {
      id: "daywear",
      title: "Dia",
      subtitle: "Lente solar polarizada UV400 magnética · 12 g",
      badge: "Apenas passeios · NÃO usar para olhar o Sol",
      detail: "Para as pirâmides de Gizé, cruzeiro no Nilo e passeios ao ar livre. Nunca olhe para o Sol com esta lente.",
      image: "/images/eclipse-eyewear/mode-daywear.webp",
      isSafeForSun: false,
    },
    {
      id: "evening",
      title: "Noite",
      subtitle: "Lentes transparentes com filtro de luz azul",
      badge: "Aceita lentes de grau na ótica",
      detail: "Use a armação leve de 32 g à noite no Cairo e em Luxor e continue usando em casa.",
      image: "/images/eclipse-eyewear/mode-evening.webp",
      isSafeForSun: false,
    },
  ],
  flatlayCaption: "As duas lentes se encaixam com ímãs manualmente em um segundo.",
  finishesTitle: "Escolha o acabamento",
  finishes: [
    { id: "noir", name: "Noir", detail: "Acetato preto brilhante polido à mão", swatch: "#1a1c20" },
    { id: "tortie", name: "Tortie", detail: "Acetato tartaruga clássico", swatch: "#7c471e" },
  ],
  inBoxTitle: "Conteúdo da caixa",
  inBoxItems: [
    "Armação em acetato reciclado com lentes transparentes de luz azul",
    "Lente solar polarizada UV400 magnética (12 g)",
    "Filtro prateado magnético para eclipse solar (12 g)",
    "Estojo rígido forrado em feltro",
    "Pano de microfibra",
    "Guia de observação e cartão de segurança",
  ],
  proofTitle: "Segurança comprovada em laboratório",
  proofIntro: "Cada filtro de eclipse passa por rigorosos ensaios internacionais antes de chegar ao Egito.",
  proofStats: [
    { value: "ISO 12312-2:2015", detail: "O filtro prateado atende ao padrão internacional para observação solar direta." },
    { value: "0,00055%", detail: "Máximo de luz visível transmitida; <0,00001% UV e <0,03% infravermelho." },
    { value: "Lista AAS", detail: "Produzido por fabricante listado pela American Astronomical Society." },
  ],
  orlabNote: "Testado de forma independente pelo ORLAB (UNSW Sydney, acreditado ISO/IEC 17025), relatórios 23203.1 (Tortie) e 23203.2 (Noir). Relatórios completos em PDF sob solicitação.",
  partnerLine: "Parceiro oficial HALO — Coordenado e fornecido no Egito exclusivamente pela Sun Pyramids Tours.",
  specsTitle: "Especificações técnicas",
  specsRows: [
    { label: "Modelo", value: "The Eclipse Eyewear Set (HALO Phoenix)" },
    { label: "Armação", value: "Acetato reciclado polido à mão, dobradiças com mola, aceita grau" },
    { label: "Medidas e Peso", value: "Lente 49 mm · Ponte 21 mm · Haste 142 mm · Armação 32 g · Filtros 12 g cada" },
    { label: "Acabamentos", value: "Noir (preto brilho) · Tortie (tartaruga)" },
    { label: "Lentes incluídas", value: "Filtro eclipse prateado (ISO 12312-2:2015) · Polarizada UV400 · Lente clara" },
  ],
  journeyCardTitle: "Egypt's Solar Legacy — Roteiro de 8 dias para o eclipse",
  journeyCardSubtitle: "Assista a mais de 6 minutos de totalidade em Karnak com nossos guias egiptólogos.",
  journeyCardCta: "Assista conosco",
  howToOrderTitle: "Como garantir seu kit",
  howToOrderIntro: "USD 230 por kit completo (varejo USD 249). Pré-venda até 1º de julho de 2027.",
  howToOrderSteps: [
    { title: "Escolha quantidade e acabamento", detail: "Informe quantidade e acabamento (Noir ou Tortie) no formulário ou WhatsApp." },
    { title: "Pagamento flexível", detail: "Adicione USD 230 ao saldo da viagem ou pague por cartão/dinheiro na chegada." },
    { title: "Entrega e demonstração no Egito", detail: "Receba no kit de boas-vindas do dia 1 com orientação prática em Karnak." },
  ],
  preOrderDeadline: "Prazo de pré-venda: 1 de julho de 2027. Após essa data, conforme disponibilidade em estoque.",
  nonBookedTitle: "Não viaja com a Sun Pyramids Tours?",
  nonBookedDetail: "Você não precisa ter passeio conosco: pague USD 230 antecipadamente e retire no escritório de Gizé ou com nossa equipe em Luxor em 31 de julho ou 1º de agosto.",
  orderFormBadge: "Pré-reserva oficial",
  orderFormTitle: "Reservar The Eclipse Eyewear Set",
  orderFormSubtitle: "Reserve sua quantidade e acabamento diretamente com nossa equipe no Cairo.",
  orderFormPriceLabel: "USD 230",
  orderFormRetailNote: "kit completo · Varejo USD 249",
  orderFormDeadlineNote: "Pré-venda até 1 de julho de 2027",
  orderFormQuantityLabel: "Quantidade de kits",
  orderFormEstimatedTotalLabel: "Total estimado",
  orderFormGroupTotalSuffix: "USD 2.300+ (confirmado na cotação)",
  orderFormFinishLabel: "Acabamento desejado",
  orderFormBookedLabel: "Já tem viagem do eclipse reservada com a Sun Pyramids?",
  orderFormBookedYes: "Sim — adicionar à reserva ou pagar na chegada",
  orderFormBookedNo: "Não — pagamento antecipado e retirada em Gizé ou Luxor",
  orderFormNotesLabel: "Data de chegada, hotel ou observações",
  orderFormNotesPlaceholder: "Ex. Chegada em Luxor em 1º de agosto...",
  orderFormSubmit: "Reservar seu kit",
  orderFormWhatsappNote: "Reservar agora via WhatsApp:",
  phasesTitle: "As 5 fases de observação em Karnak",
  phasesIntro: "A proteção ocular depende da fase exata (~11:40 às ~14:26) e da região no Egito.",
  phases: [
    { phase: "first-contact", title: "1. Início do eclipse parcial", safety: "Filtro prateado COLOCADO", isTotalityOff: false, detail: "Encaixe o filtro prateado ISO 12312-2 desde o início (~11:40)." },
    { phase: "crescent", title: "2. Aproximação da totalidade", safety: "Filtro prateado COLOCADO", isTotalityOff: false, detail: "Mesmo com redução da luz, o crescente solar exige o filtro prateado." },
    { phase: "totality", title: "3. Totalidade (apenas faixa de Luxor)", safety: "Sem filtro · Só totalidade", isTotalityOff: true, detail: "Somente na faixa de totalidade (13:02–13:08) e enquanto o Sol estiver 100% encoberto." },
    { phase: "diamond-ring", title: "4. Terceiro contato / Anel de diamante", safety: "Filtro prateado COLOCADO", isTotalityOff: false, detail: "Ao menor retorno de brilho solar, recoloque o filtro prateado imediatamente." },
    { phase: "fourth-contact", title: "5. Fim do eclipse parcial", safety: "Filtro prateado COLOCADO", isTotalityOff: false, detail: "Mantenha o filtro prateado até o disco solar ficar totalmente livre (~14:26)." },
  ],
  timingTitle: "Horário da totalidade em Luxor (2 de agosto de 2027)",
  timingMilestones: [
    { label: "Início da totalidade", time: "13:02" },
    { label: "Máximo do eclipse", time: "13:05", isPeak: true },
    { label: "Fim da totalidade", time: "13:08" },
  ],
  timingTotalLabel: "Duração total do eclipse",
  timingTotalValue: "Aproximadamente 2 horas e 46 minutos.",
  safeTitle: "Seguro vs. Nunca seguro",
  safeHeading: "Métodos seguros",
  unsafeHeading: "Nunca seguro para olhar ao Sol",
  safeItems: ["Filtro prateado em conformidade com ISO 12312-2:2015", "Visores solares ISO 12312-2 de fabricantes listados AAS", "Projeção indireta"],
  unsafeItems: ["Lente polarizada UV400 ou óculos escuros comuns", "Lentes transparentes, vidro esfumaçado ou CDs", "Radiografias ou filmes fotográficos", "Câmera, teleobjetiva ou binóculos sem filtro frontal"],
  opticsTitle: "Segurança em óptica e fotografia",
  opticsWarning: "Nunca olhe através de câmeras, teleobjetivas, binóculos ou telescópios — nem mesmo usando o filtro prateado.",
  regionsTitle: "Regiões de observação no Egito (2 de agosto de 2027)",
  regionsIntro: "Somente a faixa de totalidade terá escuridão total. No restante do Egito o filtro prateado fica 100% do tempo.",
  regionColHeader: "Região no Egito",
  eclipseTypeColHeader: "Tipo de eclipse",
  glassesRuleColHeader: "Regra do filtro",
  regions: [
    { name: "Luxor e Karnak", type: "Faixa de totalidade (6m 22s)", glasses: "Retirar apenas na totalidade", isTotalityPath: true },
    { name: "Assuã e Sul do Nilo", type: "Parcial profundo", glasses: "Filtro prateado 100% do tempo", isTotalityPath: false },
    { name: "Cairo e Gizé", type: "Parcial", glasses: "Filtro prateado 100% do tempo", isTotalityPath: false },
    { name: "Hurghada e Mar Vermelho", type: "Parcial", glasses: "Filtro prateado 100% do tempo", isTotalityPath: false },
  ],
  toursTitle: "Passeios do Eclipse Solar 2027",
  toursIntro: "Confira roteiros disponíveis em agosto de 2027 pelo Vale do Nilo e Luxor.",
  toursLink: "Ver todos os passeios",
  eventLink: "Evento Eclipse Solar no Egito 2027",
  emptyToursHint: "Veja a página do evento de agosto de 2027 ou solicite um roteiro personalizado.",
  faqTitle: "Perguntas frequentes",
  inquiryTitle: "Atendimento de vendas e viagens",
  inquiryIntro: "Fale com nossa equipe local no Egito para reservas de kits ou roteiros privados.",
  safetyFooterTitle: "Aviso importante de segurança solar",
  safetyFooterLine:
    "Somente o filtro prateado de eclipse serve para olhar diretamente para o Sol. Nunca olhe para o Sol pelas lentes transparentes ou polarizadas, nem por câmeras, binóculos ou telescópios. Remova o filtro apenas durante a totalidade e recoloque-o assim que a luz retornar.",
};

const es: SolarEclipseGlassesCopy = {
  fallbackTitle: "Gafas de eclipse para Egipto 2027",
  heroEyebrow: "KARNAK, LUXOR · LUNES 2 DE AGOSTO DE 2027",
  heroLead: "Una montura para el 2 de agosto en Karnak, para el sol de Egipto y para usar en casa.",
  heroPrice: "USD 230",
  heroPriceNote: "Set completo 3 lentes · Precio fabricante USD 249",
  primaryCta: "Reservar por WhatsApp",
  reserveFormCta: "Reservar tu set",
  secondaryCta: "Ver tours del eclipse",
  heroFacts: [
    { label: "Fecha del eclipse", value: "2 ago 2027 · Karnak" },
    { label: "Totalidad máxima", value: "6m 22s" },
    { label: "Estándar solar", value: "Cumple ISO 12312-2:2015" },
    { label: "Set completo 3 lentes", value: "USD 230 · Preventa hasta 1 jul" },
  ],
  cmsTitle: "Guía oficial de observación",
  galleryTitle: "Galería del eclipse",
  showcaseEyebrow: "THE ECLIPSE EYEWEAR SET",
  showcaseTitle: "Una montura, tres formas de llevarla",
  showcaseIntro:
    "Acetato reciclado pulido a mano con lentes magnéticas intercambiables al instante para el eclipse de Karnak, el día en Egipto y las noches de regreso.",
  showcaseModes: [
    {
      id: "eclipse",
      title: "Eclipse",
      subtitle: "Filtro plateado magnético no polarizado · 12 g",
      badge: "La ÚNICA lente para mirar al Sol",
      detail: "Cumple ISO 12312-2:2015 para observación solar directa. Transmite solo 0,00053–0,00055 % de luz visible, <0,00001 % UV y <0,03 % infrarrojos.",
      image: "/images/eclipse-eyewear/mode-eclipse.webp",
      isSafeForSun: true,
    },
    {
      id: "daywear",
      title: "Día",
      subtitle: "Lente solar polarizada UV400 magnética · 12 g",
      badge: "Solo turismo · NO apta para mirar al Sol",
      detail: "Pensada para las pirámides de Guiza y el Nilo bajo el sol egipcio. Nunca mires al Sol con esta lente.",
      image: "/images/eclipse-eyewear/mode-daywear.webp",
      isSafeForSun: false,
    },
    {
      id: "evening",
      title: "Noche",
      subtitle: "Lentes transparentes con filtro de luz azul",
      badge: "Apta para graduación óptica",
      detail: "Lleva la montura ligera de 32 g por la noche en El Cairo o Luxor y sigue usándola en casa.",
      image: "/images/eclipse-eyewear/mode-evening.webp",
      isSafeForSun: false,
    },
  ],
  flatlayCaption: "Ambos filtros se acoplan magnéticamente a mano en un segundo.",
  finishesTitle: "Elige tu acabado",
  finishes: [
    { id: "noir", name: "Noir", detail: "Acetato negro brillante pulido a mano", swatch: "#1a1c20" },
    { id: "tortie", name: "Tortie", detail: "Acetato carey clásico", swatch: "#7c471e" },
  ],
  inBoxTitle: "Qué incluye la caja",
  inBoxItems: [
    "Montura de acetato reciclado con lentes transparentes anti-luz azul",
    "Filtro solar polarizado UV400 magnético (12 g)",
    "Filtro plateado magnético para eclipse solar (12 g)",
    "Estuche rígido forrado en fieltro",
    "Gamuza de microfibra",
    "Guía de observación y tarjeta de seguridad",
  ],
  proofTitle: "Seguridad probada en laboratorio",
  proofIntro: "Cada filtro de eclipse supera ensayos radiométricos internacionales antes de su entrega en Egipto.",
  proofStats: [
    { value: "ISO 12312-2:2015", detail: "El filtro plateado cumple la norma internacional para observación solar directa." },
    { value: "0,00055 %", detail: "Transmisión máxima de luz visible; <0,00001 % UV y <0,03 % infrarrojos." },
    { value: "Listado AAS", detail: "Fabricado por un proveedor incluido en la lista de la American Astronomical Society." },
  ],
  orlabNote: "Probado de forma independiente por ORLAB (UNSW Sydney, acreditado ISO/IEC 17025), informes 23203.1 (Tortie) y 23203.2 (Noir). Informes PDF completos disponibles bajo petición.",
  partnerLine: "Socio oficial de HALO — Coordinado y entregado en Egipto en exclusiva por Sun Pyramids Tours.",
  specsTitle: "Especificaciones técnicas",
  specsRows: [
    { label: "Modelo", value: "The Eclipse Eyewear Set (HALO Phoenix)" },
    { label: "Montura", value: "Acetato reciclado pulido a mano, bisagras de resorte, apta para graduación" },
    { label: "Medidas y Peso", value: "Lente 49 mm · Puente 21 mm · Varilla 142 mm · Montura 32 g · Filtros 12 g c/u" },
    { label: "Acabados", value: "Noir (negro brillante) · Tortie (carey)" },
    { label: "Lentes incluidas", value: "Filtro eclipse plateado (ISO 12312-2:2015) · Polarizada UV400 · Lentes claras" },
  ],
  journeyCardTitle: "Egypt's Solar Legacy — Viaje de 8 días para el eclipse",
  journeyCardSubtitle: "Observa más de 6 minutos de totalidad desde el Templo de Karnak junto a nuestros egiptólogos.",
  journeyCardCta: "Míralo con nosotros",
  howToOrderTitle: "Cómo conseguir tu set",
  howToOrderIntro: "USD 230 por set completo (precio fabricante USD 249). Preventa hasta el 1 de julio de 2027.",
  howToOrderSteps: [
    { title: "Elige cantidad y acabado", detail: "Envía el número de sets y acabado (Noir o Tortie) mediante el formulario o WhatsApp." },
    { title: "Pago flexible", detail: "Añade USD 230 al saldo de tu viaje o paga con tarjeta o efectivo al llegar a Egipto." },
    { title: "Entrega y demostración", detail: "Recíbelo el día 1 en tu kit de bienvenida con demostración práctica en Karnak." },
  ],
  preOrderDeadline: "Fecha límite de preventa: 1 de julio de 2027. Después, venta hasta agotar existencias.",
  nonBookedTitle: "¿Viajas con otra agencia en Egipto?",
  nonBookedDetail: "También puedes comprarlo sin reservar tour: abona USD 230 por adelantado y recógelo en nuestra oficina de Guiza o con nuestro equipo en Luxor el 31 de julio o 1 de agosto.",
  orderFormBadge: "Preventa oficial",
  orderFormTitle: "Reservar The Eclipse Eyewear Set",
  orderFormSubtitle: "Indica cantidad y acabado para coordinar tu entrega directamente con nuestro equipo en El Cairo.",
  orderFormPriceLabel: "USD 230",
  orderFormRetailNote: "set completo · PVP USD 249",
  orderFormDeadlineNote: "Preventa antes del 1 de julio de 2027",
  orderFormQuantityLabel: "Número de sets",
  orderFormEstimatedTotalLabel: "Total estimado",
  orderFormGroupTotalSuffix: "USD 2.300+ (confirmación por presupuesto)",
  orderFormFinishLabel: "Acabado preferido",
  orderFormBookedLabel: "¿Tienes un viaje del eclipse reservado con Sun Pyramids?",
  orderFormBookedYes: "Sí — añadir al viaje o pagar al llegar",
  orderFormBookedNo: "No — pago anticipado y recogida en Guiza o Luxor",
  orderFormNotesLabel: "Fecha de llegada, hotel o notas",
  orderFormNotesPlaceholder: "Ej. Llegada a Luxor el 1 de agosto...",
  orderFormSubmit: "Reservar tu set",
  orderFormWhatsappNote: "Reservar por WhatsApp al instante:",
  phasesTitle: "Las 5 fases en Karnak",
  phasesIntro: "La protección visual depende de la fase exacta (~11:40 a ~14:26) y de tu ubicación en Egipto.",
  phases: [
    { phase: "first-contact", title: "1. Inicio del eclipse parcial", safety: "Filtro plateado PUESTO", isTotalityOff: false, detail: "Coloca el filtro plateado ISO 12312-2 desde el primer contacto (~11:40)." },
    { phase: "crescent", title: "2. Acercándose a la totalidad", safety: "Filtro plateado PUESTO", isTotalityOff: false, detail: "Aunque baje la luz, la luz solar restante daña la vista sin el filtro plateado." },
    { phase: "totality", title: "3. Totalidad (solo franja de Luxor)", safety: "Sin filtro · Solo totalidad", isTotalityOff: true, detail: "Solo dentro de la franja (13:02–13:08) y mientras el Sol esté cubierto al 100 %." },
    { phase: "diamond-ring", title: "4. Tercer contacto / Anillo de diamante", safety: "Filtro plateado PUESTO", isTotalityOff: false, detail: "En cuanto reaparezca el primer destello solar, vuelve a colocar el filtro plateado de inmediato." },
    { phase: "fourth-contact", title: "5. Fin del eclipse parcial", safety: "Filtro plateado PUESTO", isTotalityOff: false, detail: "Mantén el filtro plateado puesto hasta que termine el eclipse (~14:26)." },
  ],
  timingTitle: "Horario de la totalidad en Luxor (2 de agosto de 2027)",
  timingMilestones: [
    { label: "Inicio de la totalidad", time: "13:02" },
    { label: "Máximo del eclipse", time: "13:05", isPeak: true },
    { label: "Fin de la totalidad", time: "13:08" },
  ],
  timingTotalLabel: "Duración total del eclipse",
  timingTotalValue: "Aproximadamente 2 horas y 46 minutos.",
  safeTitle: "Seguro vs. Nunca seguro",
  safeHeading: "Métodos seguros",
  unsafeHeading: "Nunca seguro para mirar al Sol",
  safeItems: ["Filtro plateado conforme a ISO 12312-2:2015", "Visores solares ISO 12312-2 de fabricantes listados AAS", "Proyección indirecta"],
  unsafeItems: ["Lente polarizada UV400 o gafas de sol normales", "Lentes claras, vidrio ahumado o CD", "Radiografías o película fotográfica", "Cámara, teleobjetivo o prismáticos sin filtro frontal"],
  opticsTitle: "Seguridad óptica y fotografía",
  opticsWarning: "Nunca mires a través de cámaras, teleobjetivos, prismáticos o telescopios, ni siquiera llevando el filtro plateado.",
  regionsTitle: "Regiones de observación en Egipto (2 de agosto de 2027)",
  regionsIntro: "Solo la franja de totalidad tendrá oscuridad total. En el resto de Egipto el filtro plateado permanece puesto al 100 %.",
  regionColHeader: "Región en Egipto",
  eclipseTypeColHeader: "Tipo de eclipse",
  glassesRuleColHeader: "Norma del filtro",
  regions: [
    { name: "Luxor y Karnak", type: "Franja de totalidad (6m 22s)", glasses: "Retirar solo durante la totalidad", isTotalityPath: true },
    { name: "Asuán y Sur del Nilo", type: "Parcial profundo", glasses: "Filtro plateado 100 % del tiempo", isTotalityPath: false },
    { name: "El Cairo y Guiza", type: "Parcial", glasses: "Filtro plateado 100 % del tiempo", isTotalityPath: false },
    { name: "Hurghada y Mar Rojo", type: "Parcial", glasses: "Filtro plateado 100 % del tiempo", isTotalityPath: false },
  ],
  toursTitle: "Tours en vivo Eclipse Solar 2027",
  toursIntro: "Explora itinerarios de agosto de 2027 por el Valle del Nilo y la franja de totalidad en Luxor.",
  toursLink: "Ver todos los tours del eclipse",
  eventLink: "Evento Eclipse Solar en Egipto 2027",
  emptyToursHint: "Consulta la página del evento de agosto de 2027 o solicita un itinerario a medida.",
  faqTitle: "Preguntas frecuentes",
  inquiryTitle: "Atención de ventas y viajes",
  inquiryIntro: "Habla con nuestro equipo en Egipto para reservas de sets o cruceros privados.",
  safetyFooterTitle: "Aviso importante de seguridad solar",
  safetyFooterLine:
    "Solo el filtro plateado para eclipses sirve para mirar directamente al Sol. Nunca mires al Sol a través de las lentes transparentes ni polarizadas, ni mediante cámaras, prismáticos o telescopios. Retira el filtro únicamente durante la totalidad y vuelve a colocarlo en cuanto reaparezca la luz.",
};

const zh: SolarEclipseGlassesCopy = {
  fallbackTitle: "2027年埃及日全食观测眼镜套装",
  heroEyebrow: "卢克索卡尔纳克神庙 · 2027年8月2日（星期一）",
  heroLead: "一副镜架，兼顾 8 月 2 日卡尔纳克日全食观测、埃及日常防晒与回国日常佩戴。",
  heroPrice: "USD 230",
  heroPriceNote: "全套三副镜片 · 厂商零售价 USD 249",
  primaryCta: "通过 WhatsApp 预订",
  reserveFormCta: "立即预订套装",
  secondaryCta: "查看日食行程",
  heroFacts: [
    { label: "日全食日期与地点", value: "2027年8月2日 · 卡尔纳克" },
    { label: "最长全食时长", value: "6分22秒" },
    { label: "光学标准", value: "符合 ISO 12312-2:2015" },
    { label: "完整三镜片套装", value: "USD 230 · 7月1日前预订" },
  ],
  cmsTitle: "官方观测指南",
  galleryTitle: "日食观测图库",
  showcaseEyebrow: "THE ECLIPSE EYEWEAR SET",
  showcaseTitle: "一副镜架，三种佩戴方式",
  showcaseIntro: "手工抛光再生板材镜架搭配磁吸前片，一秒切换卡尔纳克日食观测、埃及户外防晒与晚间室内佩戴。",
  showcaseModes: [
    {
      id: "eclipse",
      title: "日食模式",
      subtitle: "银色反射非偏振磁吸滤镜 · 12 g",
      badge: "唯一可用于直视太阳的镜片",
      detail: "符合 ISO 12312-2:2015 直视太阳国际安全标准；独立实测可见光透过率仅 0.00053–0.00055%，紫外线 <0.00001%，红外线 <0.03%。",
      image: "/images/eclipse-eyewear/mode-eclipse.webp",
      isSafeForSun: true,
    },
    {
      id: "daywear",
      title: "日间防晒",
      subtitle: "偏光 UV400 太阳镜磁吸前片 · 12 g",
      badge: "仅限日常观光 · 严禁用于看太阳",
      detail: "适用于吉萨金字塔、尼罗河游船及白天户外游览。绝不可佩戴太阳镜前片直视太阳。",
      image: "/images/eclipse-eyewear/mode-daywear.webp",
      isSafeForSun: false,
    },
    {
      id: "evening",
      title: "晚间与日常",
      subtitle: "透明防蓝光基础镜片",
      badge: "支持自行配制近视或远视镜片",
      detail: "32 g 轻盈镜架适合开罗与卢克索晚宴佩戴，回国后也可由验光师换装近视镜片继续使用。",
      image: "/images/eclipse-eyewear/mode-evening.webp",
      isSafeForSun: false,
    },
  ],
  flatlayCaption: "两款磁吸前片均可在 1 秒内手动吸附固定于主镜架。",
  finishesTitle: "选择镜架配色",
  finishes: [
    { id: "noir", name: "Noir 亮黑", detail: "手工抛光亮面黑色再生板材", swatch: "#1a1c20" },
    { id: "tortie", name: "Tortie 玳瑁", detail: "经典琥珀玳瑁纹理板材", swatch: "#7c471e" },
  ],
  inBoxTitle: "包装清单",
  inBoxItems: [
    "手工抛光再生板材镜架（含透明防蓝光基础镜片）",
    "磁吸偏光 UV400 太阳镜前片（12 g）",
    "磁吸银色日食滤光前片（12 g）",
    "毛毡内衬硬质便携保护盒",
    "超细纤维擦镜布",
    "日食观测指南与安全须知卡",
  ],
  proofTitle: "经独立实验室检测的安全保障",
  proofIntro: "每片日食滤镜均按照国际日食观测光学标准经过独立实测检验。",
  proofStats: [
    { value: "ISO 12312-2:2015", detail: "银色日食滤镜符合直视太阳观测的 2015 国际标准。" },
    { value: "0.00055%", detail: "可见光最大透过率，有效阻隔 <0.00001% UV 与 <0.03% 红外辐射。" },
    { value: "AAS 名录厂商", detail: "由列入美国天文学会（AAS）安全日食观测供应商名录的厂商制造。" },
  ],
  orlabNote: "由悉尼新南威尔士大学光学与辐射计量实验室 ORLAB（获 ISO/IEC 17025 认可）独立检测，报告编号 23203.1（Tortie）与 23203.2（Noir），可按需提供完整 PDF 报告。",
  partnerLine: "HALO 官方合作伙伴 — 由 Sun Pyramids Tours 在埃及独家统筹销售与交付。",
  specsTitle: "产品规格参数",
  specsRows: [
    { label: "产品型号", value: "The Eclipse Eyewear Set (HALO Phoenix)" },
    { label: "镜架材质", value: "手工抛光再生板材、弹簧铰链、可配处方镜片" },
    { label: "尺寸与重量", value: "镜宽 49 mm · 鼻梁 21 mm · 镜腿 142 mm · 镜架 32 g · 前片每枚 12 g" },
    { label: "配色选择", value: "Noir（亮黑）· Tortie（玳瑁）" },
    { label: "随附镜片", value: "银色日食滤光片（ISO 12312-2:2015）· 偏光 UV400 前片 · 透明防蓝光镜片" },
  ],
  journeyCardTitle: "埃及太阳传奇 — 8天日全食深度之旅",
  journeyCardSubtitle: "与 Sun Pyramids 埃及学专家同行，在卢克索卡尔纳克神庙见证逾 6 分钟全食奇观。",
  journeyCardCta: "随团同行观赏",
  howToOrderTitle: "预订与埃及交付流程",
  howToOrderIntro: "每套 USD 230（厂商零售价 USD 249），2027年7月1日截止预订。",
  howToOrderSteps: [
    { title: "选择套数与配色", detail: "通过表单或 WhatsApp 告知所需套数及 Noir / Tortie 配色。" },
    { title: "灵活付款方式", detail: "已订团客人可并入团费余额或抵埃后刷卡/现金支付；未跟团客人预先全额支付即可。" },
    { title: "埃及交付与现场教学", detail: "抵埃首日迎宾礼包交付，导游提供 2 分钟拆装演示及卡尔纳克现场安全简报。" },
  ],
  preOrderDeadline: "预订截止日期：2027年7月1日；此后仅按剩余库存先到先得供应。",
  nonBookedTitle: "未预订 Sun Pyramids 行程也可单独购买",
  nonBookedDetail: "无需预订我们的旅游团：提前付款（USD 230/套），凭订单号于7月31日或8月1日在吉萨办公室或卢克索现场团队自取。",
  orderFormBadge: "官方预订咨询",
  orderFormTitle: "预订 The Eclipse Eyewear Set",
  orderFormSubtitle: "选择套数与配色，由我们开罗当地团队为您锁定库存。",
  orderFormPriceLabel: "USD 230",
  orderFormRetailNote: "全套价格 · 厂商零售 USD 249",
  orderFormDeadlineNote: "2027年7月1日前接受预订",
  orderFormQuantityLabel: "预订套数",
  orderFormEstimatedTotalLabel: "预估总额",
  orderFormGroupTotalSuffix: "USD 2,300+（确认后报价）",
  orderFormFinishLabel: "选择镜架配色",
  orderFormBookedLabel: "您是否已预订 Sun Pyramids 日食行程？",
  orderFormBookedYes: "是 — 并入行程余额或抵埃付款",
  orderFormBookedNo: "否 — 预付后于吉萨或卢克索自取",
  orderFormNotesLabel: "抵达日期、酒店或交付备注",
  orderFormNotesPlaceholder: "例如：8月1日抵达卢克索...",
  orderFormSubmit: "立即预订套装",
  orderFormWhatsappNote: "也可通过 WhatsApp 直接联系预订：",
  phasesTitle: "卡尔纳克日全食五阶段安全指南",
  phasesIntro: "请根据具体食相时间（约 11:40 至 14:26）与所在埃及城市严格佩戴银色滤镜。",
  phases: [
    { phase: "first-contact", title: "1. 初亏（偏食开始）", safety: "佩戴银色滤镜", isTotalityOff: false, detail: "约 11:40 起，直视太阳的每一刻都必须吸上符合 ISO 12312-2:2015 的银色前片。" },
    { phase: "crescent", title: "2. 接近全食", safety: "佩戴银色滤镜", isTotalityOff: false, detail: "即使光线变暗，残留日面依然危险，不可取下银色滤镜。" },
    { phase: "totality", title: "3. 全食（仅限卢克索全食带）", safety: "仅全食阶段可摘下", isTotalityOff: true, detail: "仅限全食带内（卡尔纳克约 13:02–13:08）且太阳 100% 被遮挡时可摘下银色滤镜。" },
    { phase: "diamond-ring", title: "4. 生光 / 钻石环", safety: "佩戴银色滤镜", isTotalityOff: false, detail: "太阳边缘重新闪现强光的瞬间，务必立即吸回银色滤镜。" },
    { phase: "fourth-contact", title: "5. 复圆（偏食结束）", safety: "佩戴银色滤镜", isTotalityOff: false, detail: "保持佩戴银色滤镜直至月球完全离开日面（约 14:26）。" },
  ],
  timingTitle: "卢克索全食时间表（2027年8月2日）",
  timingMilestones: [
    { label: "全食开始", time: "13:02" },
    { label: "食甚（最大食）", time: "13:05", isPeak: true },
    { label: "全食结束", time: "13:08" },
  ],
  timingTotalLabel: "整个日食过程",
  timingTotalValue: "全程约 2 小时 46 分钟。",
  safeTitle: "安全与禁止方式对比",
  safeHeading: "安全观测方式",
  unsafeHeading: "严禁直接用于看太阳",
  safeItems: ["符合 ISO 12312-2:2015 标准的银色日食滤镜", "来自 AAS 名录厂商且符合 ISO 12312-2 的观测镜", "小孔成像等间接投影法"],
  unsafeItems: ["偏光 UV400 太阳镜前片或任何普通墨镜", "透明镜片、烟熏玻璃或光盘", "曝光底片或 X 光片", "未加装前置太阳滤光片的相机、长焦或望远镜"],
  opticsTitle: "光学器材与摄影安全",
  opticsWarning: "即使佩戴日食滤镜，也绝不可透过未装专用前置滤光片的相机、手机长焦、双筒望远镜或天文望远镜直视太阳。",
  regionsTitle: "2027年8月2日埃及各地观测指引",
  regionsIntro: "仅全食带内可见全黑全食；埃及其余地区全程均为偏食，必须 100% 佩戴银色滤镜。",
  regionColHeader: "埃及地区",
  eclipseTypeColHeader: "日食类型",
  glassesRuleColHeader: "滤镜佩戴规则",
  regions: [
    { name: "卢克索与卡尔纳克", type: "全食带（6分22秒）", glasses: "仅全食期间可摘下", isTotalityPath: true },
    { name: "阿斯旺与南尼罗河谷", type: "大食分偏食", glasses: "100% 全程佩戴银色滤镜", isTotalityPath: false },
    { name: "开罗与吉萨", type: "日偏食", glasses: "100% 全程佩戴银色滤镜", isTotalityPath: false },
    { name: "赫尔格达与红海", type: "日偏食", glasses: "100% 全程佩戴银色滤镜", isTotalityPath: false },
  ],
  toursTitle: "2027年埃及日全食精选行程",
  toursIntro: "探索2027年8月穿越尼罗河谷与卢克索全食带的实时行程。",
  toursLink: "查看全部日食行程",
  eventLink: "2027 埃及日全食专题活动",
  emptyToursHint: "浏览2027年日全食专题页面或联系当地团队定制卢克索尼罗河行程。",
  faqTitle: "常见问题",
  inquiryTitle: "直连销售与旅行支持",
  inquiryIntro: "联系我们埃及当地团队咨询眼镜预订、尼罗河游轮或私人定制。",
  safetyFooterTitle: "重要太阳观测安全声明",
  safetyFooterLine:
    "只有银色日食滤光前片可用于直视太阳。切勿透过透明镜片或偏光太阳镜片，或透过相机、双筒望远镜及天文望远镜直视太阳。仅在全食阶段摘下滤镜，阳光重现瞬间必须立即戴回。",
};

export const solarEclipseGlassesCopy: Record<Locale, SolarEclipseGlassesCopy> = {
  en,
  fr,
  de,
  it,
  pt,
  es,
  zh,
};
