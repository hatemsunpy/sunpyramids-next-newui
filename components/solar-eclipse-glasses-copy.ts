import type { Locale } from "@/types/api";

export type EclipsePhaseKey = "first-contact" | "crescent" | "totality" | "diamond-ring" | "fourth-contact";
export type EclipseSalesOptionId = "solo" | "family" | "bulk";

export type SolarEclipseGlassesCopy = {
  fallbackTitle: string;
  heroEyebrow: string;
  heroLead: string;
  primaryCta: string;
  secondaryCta: string;
  heroFacts: ReadonlyArray<{ label: string; value: string }>;
  cmsTitle: string;
  galleryTitle: string;
  salesTitle: string;
  salesIntro: string;
  salesOptionCta: string;
  salesOptions: ReadonlyArray<{
    id: EclipseSalesOptionId;
    title: string;
    audience: string;
    description: string;
    highlights: ReadonlyArray<string>;
  }>;
  howToOrderTitle: string;
  howToOrderIntro: string;
  howToOrderSteps: ReadonlyArray<{ title: string; detail: string }>;
  orderFormBadge: string;
  orderFormTitle: string;
  orderFormSubtitle: string;
  orderFormQuantityLabel: string;
  orderFormQuantities: ReadonlyArray<string>;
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
  isoTitle: string;
  isoIntro: string;
  isoSteps: ReadonlyArray<string>;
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
};

const en: SolarEclipseGlassesCopy = {
  fallbackTitle: "Eclipse Glasses for Egypt 2027",
  heroEyebrow: "August 2, 2027 · Total Solar Eclipse in Egypt",
  heroLead:
    "Reserve certified ISO 12312-2 solar eclipse glasses for your August 2, 2027 journey across Luxor, Aswan, and Cairo—coordinated directly with our local Egypt team.",
  primaryCta: "Order Eclipse Glasses",
  secondaryCta: "View Eclipse Tours",
  heroFacts: [
    { label: "Total Eclipse Date", value: "2 Aug 2027" },
    { label: "Certified Standard", value: "ISO 12312-2" },
    { label: "Peak Totality in Luxor", value: "6m 22s" },
    { label: "Egypt Delivery Hubs", value: "Cairo · Luxor · Aswan" },
  ],
  cmsTitle: "Official Eclipse Viewing Brief",
  galleryTitle: "Eclipse Viewing Gallery",
  salesTitle: "Order Options for Travelers, Families & Groups",
  salesIntro:
    "Select the pack size that matches your travel party. Our Cairo team confirms current availability, pricing, and Egypt handover details directly with you.",
  salesOptionCta: "Request This Pack",
  salesOptions: [
    {
      id: "solo",
      title: "Solo & Couple Packs",
      audience: "1–4 pairs · Independent Travelers",
      description: "Certified ISO 12312-2 solar viewing glasses for solo travelers and couples joining Luxor or Nile Valley eclipse viewing.",
      highlights: [
        "Fits comfortably over prescription glasses",
        "Inspectable ISO 12312-2 manufacturer imprint",
        "Coordinated hotel or tour handover in Egypt",
      ],
    },
    {
      id: "family",
      title: "Family & Small Group Packs",
      audience: "5–15 pairs · Families & Private Parties",
      description: "Multi-pair packs sized for families and private tour groups watching together along the Nile or in Cairo.",
      highlights: [
        "Extra pairs for children and backup spares",
        "Compatible with private Sun Pyramids itineraries",
        "Single delivery or guide handover on arrival",
      ],
    },
    {
      id: "bulk",
      title: "Bulk, Cruise & Event Orders",
      audience: "16–50+ pairs · Agencies & Astronomy Clubs",
      description: "Bulk quantities tailored for Nile cruise charters, astronomy groups, photographers, and tour operators.",
      highlights: [
        "Flexible group quantities for 16 to 50+ guests",
        "Dedicated Cairo coordination before August 2027",
        "Direct Luxor, Aswan, or Cairo logistics support",
      ],
    },
  ],
  howToOrderTitle: "How Ordering & Coordination in Egypt Works",
  howToOrderIntro: "Reserve your ISO 12312-2 eyewear ahead of the August 2027 peak travel window in three clear steps.",
  howToOrderSteps: [
    {
      title: "Choose Quantity & City",
      detail: "Submit the order inquiry form with your pack size, email, phone number, and Egypt arrival city or cruise dates.",
    },
    {
      title: "Receive Availability & Quote",
      detail: "Our Cairo operations team confirms stock availability, unit pricing, and logistics options for your requested quantity.",
    },
    {
      title: "Coordinate Pickup or Delivery",
      detail: "Arrange handover at your Cairo, Luxor, or Aswan hotel, Nile cruise check-in, or alongside your booked eclipse tour.",
    },
  ],
  orderFormBadge: "Direct Sales Inquiry",
  orderFormTitle: "Order ISO 12312-2 Eclipse Glasses",
  orderFormSubtitle: "Send your pack size and Egypt travel details to receive availability and a direct quote from our local team.",
  orderFormQuantityLabel: "Pack Size / Quantity",
  orderFormQuantities: [
    "1–4 pairs (Solo / Couple)",
    "5–15 pairs (Family / Small Group)",
    "16–50 pairs (Group / Cruise)",
    "50+ pairs (Bulk / Agency)",
  ],
  orderFormNotesLabel: "City, Hotel or Delivery Notes",
  orderFormNotesPlaceholder: "e.g. Arriving in Luxor on Aug 1, staying near Karnak...",
  orderFormSubmit: "Request Quote & Availability",
  orderFormWhatsappNote: "Need immediate group or agency coordination?",
  phasesTitle: "5-Stage Eclipse Viewing Guide",
  phasesIntro:
    "Eye safety depends on the exact phase of the eclipse and your location in Egypt. Follow this sequence from first contact to final contact.",
  phases: [
    {
      phase: "first-contact",
      title: "1. Partial Eclipse Begins",
      safety: "Glasses ON",
      isTotalityOff: false,
      detail: "The Moon first touches the edge of the Sun. Keep ISO 12312-2 eclipse glasses on for every glimpse of the Sun.",
    },
    {
      phase: "crescent",
      title: "2. Approaching Totality",
      safety: "Glasses ON",
      isTotalityOff: false,
      detail: "As the Sun narrows into a thin crescent, daylight dims—but the uncovered solar disc remains bright enough to damage eyes.",
    },
    {
      phase: "totality",
      title: "3. Totality (Luxor Path Only)",
      safety: "Glasses OFF · Totality Only",
      isTotalityOff: true,
      detail: "Only inside the path of totality and only while the Sun is 100% covered may you view the corona naked-eye. Outside the path, glasses stay ON 100% of the time.",
    },
    {
      phase: "diamond-ring",
      title: "4. Third Contact / Diamond Ring",
      safety: "Glasses ON",
      isTotalityOff: false,
      detail: "The instant the first brilliant bead of sunlight reappears at the Moon's edge, put your eclipse glasses back on immediately.",
    },
    {
      phase: "fourth-contact",
      title: "5. Partial Eclipse Ends",
      safety: "Glasses ON",
      isTotalityOff: false,
      detail: "Keep eclipse glasses on throughout the closing partial phases until the Moon completely clears the solar disc.",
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
  isoTitle: "ISO 12312-2 Verification Checklist",
  isoIntro:
    "Verify your solar viewers before travel day and inspect them again before stepping outside into the Upper Egypt sun.",
  isoSteps: [
    "Confirm the ISO 12312-2 standard mark and manufacturer name and address are printed clearly on the frame.",
    "Inspect both filter lenses against a bright lamp for pinholes, scratches, creases, or separation from the frame.",
    "Run an indoor dark-test: wearing the glasses indoors, ordinary room lights should be invisible; only intense bulbs or the Sun appear.",
    "Check fit over prescription eyewear and supervise children continuously so glasses stay securely in place.",
  ],
  safeTitle: "Safe vs. Never Safe",
  safeHeading: "Safe Viewing Methods",
  unsafeHeading: "Never Safe for Direct Viewing",
  safeItems: [
    "Certified ISO 12312-2 eclipse glasses",
    "Handheld solar viewers meeting ISO 12312-2",
    "Indirect pinhole or optical projection",
  ],
  unsafeItems: [
    "Regular or polarized sunglasses",
    "Smoked glass, tinted plastic, or CDs",
    "Exposed photographic or X-ray film",
    "Unfiltered camera, phone telephoto, or binoculars",
  ],
  opticsTitle: "Optics & Photography Safety",
  opticsWarning:
    "Never look through an unfiltered camera, smartphone telephoto lens, binoculars, or telescope—even while wearing eclipse glasses. Concentrated sunlight can burn through the filter and injure your eyes. Use a certified front-mounted solar filter on the lens.",
  regionsTitle: "Egypt Viewing Regions on August 2, 2027",
  regionsIntro:
    "Only locations inside the path of totality experience total darkness. Travelers elsewhere in Egypt will see a partial eclipse and must keep glasses on continuously.",
  regionColHeader: "Region in Egypt",
  eclipseTypeColHeader: "Eclipse Experience",
  glassesRuleColHeader: "Glasses Guidance",
  regions: [
    {
      name: "Luxor & Karnak",
      type: "Path of Totality (6m 22s)",
      glasses: "Glasses OFF during totality only",
      isTotalityPath: true,
    },
    {
      name: "Aswan & Southern Nile",
      type: "Deep Partial",
      glasses: "Glasses ON 100% of the time",
      isTotalityPath: false,
    },
    {
      name: "Cairo & Giza",
      type: "Partial",
      glasses: "Glasses ON 100% of the time",
      isTotalityPath: false,
    },
    {
      name: "Hurghada & Red Sea",
      type: "Partial",
      glasses: "Glasses ON 100% of the time",
      isTotalityPath: false,
    },
  ],
  toursTitle: "Live Solar Eclipse 2027 Tours",
  toursIntro: "Explore verified August 2027 Egypt itineraries along the Nile Valley and Luxor path of totality.",
  toursLink: "View all eclipse tours",
  eventLink: "Solar Eclipse Event in Egypt 2027",
  emptyToursHint: "Explore the 2027 Solar Eclipse event schedule or request a custom Luxor and Nile itinerary with our local team.",
  faqTitle: "Frequently Asked Questions",
  inquiryTitle: "Direct Sales & Travel Support",
  inquiryIntro: "Speak directly with our local Egypt team for eyewear availability, Nile cruises, or private arrangements.",
};

const fr: SolarEclipseGlassesCopy = {
  fallbackTitle: "Lunettes d'éclipse pour l'Égypte 2027",
  heroEyebrow: "2 août 2027 · Éclipse solaire totale en Égypte",
  heroLead:
    "Réservez vos lunettes d'éclipse certifiées ISO 12312-2 pour votre voyage du 2 août 2027 à Louxor, Assouan ou au Caire avec notre équipe locale en Égypte.",
  primaryCta: "Commander des lunettes",
  secondaryCta: "Voir les circuits éclipse",
  heroFacts: [
    { label: "Date de l'éclipse totale", value: "2 août 2027" },
    { label: "Norme certifiée", value: "ISO 12312-2" },
    { label: "Totalité maximale à Louxor", value: "6m 22s" },
    { label: "Points de remise en Égypte", value: "Le Caire · Louxor · Assouan" },
  ],
  cmsTitle: "Guide officiel d'observation",
  galleryTitle: "Galerie d'observation",
  salesTitle: "Options de commande pour voyageurs, familles et groupes",
  salesIntro:
    "Choisissez la quantité adaptée à votre groupe. Notre équipe du Caire vous confirme la disponibilité, le tarif et la remise sur place.",
  salesOptionCta: "Demander ce pack",
  salesOptions: [
    {
      id: "solo",
      title: "Packs Solo & Couple",
      audience: "1–4 paires · Voyageurs individuels",
      description: "Lunettes solaires certifiées ISO 12312-2 pour voyageurs individuels et couples à Louxor ou sur le Nil.",
      highlights: [
        "Port confortable par-dessus des lunettes de vue",
        "Marquage ISO 12312-2 du fabricant vérifiable",
        "Remise coordonnée à l'hôtel ou lors du circuit",
      ],
    },
    {
      id: "family",
      title: "Packs Famille & Petit Groupe",
      audience: "5–15 paires · Familles & voyages privés",
      description: "Lots multi-paires pensés pour les familles et petits groupes observant l'éclipse ensemble en Égypte.",
      highlights: [
        "Paires supplémentaires pour enfants et rechange",
        "Adapté aux itinéraires privés Sun Pyramids",
        "Remise groupée à l'arrivée ou par le guide",
      ],
    },
    {
      id: "bulk",
      title: "Commandes Groupes, Croisières & Agences",
      audience: "16–50+ paires · Agences & clubs d'astronomie",
      description: "Quantités en volume pour croisières sur le Nil, clubs d'astronomie, photographes et tour-opérateurs.",
      highlights: [
        "Quantités flexibles de 16 à plus de 50 participants",
        "Coordination dédiée au Caire avant août 2027",
        "Support logistique à Louxor, Assouan ou au Caire",
      ],
    },
  ],
  howToOrderTitle: "Comment commander et recevoir vos lunettes en Égypte",
  howToOrderIntro: "Réservez vos lunettes ISO 12312-2 avant la forte affluence d'août 2027 en trois étapes simples.",
  howToOrderSteps: [
    { title: "Choisissez quantité et ville", detail: "Envoyez le formulaire avec la quantité souhaitée, votre e-mail, téléphone et ville d'arrivée en Égypte." },
    { title: "Recevez disponibilité et devis", detail: "Notre équipe au Caire confirme le stock, le tarif unitaire et les modalités de remise." },
    { title: "Organisez le retrait ou la livraison", detail: "Planifiez la remise à votre hôtel au Caire, à Louxor ou Assouan, sur votre croisière ou lors de votre circuit." },
  ],
  orderFormBadge: "Demande d'achat directe",
  orderFormTitle: "Commander des lunettes ISO 12312-2",
  orderFormSubtitle: "Indiquez la quantité souhaitée et votre ville en Égypte pour recevoir disponibilité et devis direct.",
  orderFormQuantityLabel: "Format / Quantité",
  orderFormQuantities: [
    "1–4 paires (Solo / Couple)",
    "5–15 paires (Famille / Petit groupe)",
    "16–50 paires (Groupe / Croisière)",
    "50+ paires (Volume / Agence)",
  ],
  orderFormNotesLabel: "Ville, hôtel ou précisions de livraison",
  orderFormNotesPlaceholder: "Ex. Arrivée à Louxor le 1er août, hôtel près de Karnak...",
  orderFormSubmit: "Demander devis et disponibilité",
  orderFormWhatsappNote: "Besoin d'une coordination rapide pour un groupe ?",
  phasesTitle: "Les 5 phases de l'éclipse",
  phasesIntro:
    "La protection des yeux dépend de la phase exacte de l'éclipse et de votre emplacement en Égypte. Suivez ces cinq étapes du premier au dernier contact.",
  phases: [
    { phase: "first-contact", title: "1. Début de l'éclipse partielle", safety: "Lunettes PORTÉES", isTotalityOff: false, detail: "La Lune commence à mordre le disque solaire. Gardez vos lunettes ISO 12312-2 pour toute observation directe." },
    { phase: "crescent", title: "2. Approche de la totalité", safety: "Lunettes PORTÉES", isTotalityOff: false, detail: "Le Soleil devient un fin croissant et la lumière baisse, mais la portion visible reste dangereuse pour la rétine." },
    { phase: "totality", title: "3. Totalité (bande de Louxor uniquement)", safety: "Sans lunettes · Totalité uniquement", isTotalityOff: true, detail: "Uniquement dans la bande de totalité et lorsque le Soleil est entièrement masqué. Hors de cette zone, gardez les lunettes 100 % du temps." },
    { phase: "diamond-ring", title: "4. Troisième contact / Bague de diamant", safety: "Lunettes PORTÉES", isTotalityOff: false, detail: "Dès que le premier éclat de lumière réapparaît, remettez immédiatement vos lunettes d'éclipse." },
    { phase: "fourth-contact", title: "5. Fin de l'éclipse partielle", safety: "Lunettes PORTÉES", isTotalityOff: false, detail: "Conservez vos lunettes durant toute la phase de sortie jusqu'à ce que la Lune quitte le Soleil." },
  ],
  timingTitle: "Calendrier de la totalité à Louxor (2 août 2027)",
  timingMilestones: [
    { label: "Début de la totalité", time: "13:02" },
    { label: "Maximum de l'éclipse", time: "13:05", isPeak: true },
    { label: "Fin de la totalité", time: "13:08" },
  ],
  timingTotalLabel: "Durée totale de l'éclipse",
  timingTotalValue: "Environ 2 heures et 46 minutes.",
  isoTitle: "Liste de contrôle ISO 12312-2",
  isoIntro: "Vérifiez la certification et l'état physique de vos lunettes avant le départ puis juste avant l'observation.",
  isoSteps: [
    "Vérifiez la mention ISO 12312-2 ainsi que le nom et l'adresse du fabricant sur la monture.",
    "Examinez chaque filtre devant une lampe vive pour détecter rayures, micro-trous, plis ou décollement.",
    "Test en intérieur : à travers les lunettes, l'éclairage ambiant doit rester invisible ; seules les sources très intenses apparaissent.",
    "Assurez un bon ajustement (y compris par-dessus des lunettes de vue) et surveillez les enfants en permanence.",
  ],
  safeTitle: "Méthodes sûres et à éviter",
  safeHeading: "Méthodes sûres",
  unsafeHeading: "Jamais sûr pour observer le Soleil",
  safeItems: ["Lunettes d'éclipse certifiées ISO 12312-2", "Visionneuses solaires conformes ISO 12312-2", "Méthodes de projection indirecte"],
  unsafeItems: ["Lunettes de soleil ordinaires ou polarisées", "Verre fumé, plastique teinté ou CD", "Films radiographiques ou photographiques exposés", "Appareil photo, téléobjectif, jumelles ou télescope sans filtre"],
  opticsTitle: "Sécurité optique et photo",
  opticsWarning: "Ne regardez jamais dans un appareil photo, un téléobjectif de téléphone, des jumelles ou un télescope sans filtre solaire fixé à l'avant de l'objectif, même avec des lunettes d'éclipse.",
  regionsTitle: "Zones d'observation en Égypte le 2 août 2027",
  regionsIntro: "Seule la bande de totalité connaît l'obscurité complète. Ailleurs en Égypte, l'éclipse reste partielle et exige le port continu des lunettes.",
  regionColHeader: "Région en Égypte",
  eclipseTypeColHeader: "Type d'éclipse",
  glassesRuleColHeader: "Règle pour les lunettes",
  regions: [
    { name: "Louxor & Karnak", type: "Bande de totalité (6m 22s)", glasses: "Retrait uniquement pendant la totalité", isTotalityPath: true },
    { name: "Assouan & Sud du Nil", type: "Partielle profonde", glasses: "Lunettes portées 100 % du temps", isTotalityPath: false },
    { name: "Le Caire & Gizeh", type: "Partielle", glasses: "Lunettes portées 100 % du temps", isTotalityPath: false },
    { name: "Hurghada & Mer Rouge", type: "Partielle", glasses: "Lunettes portées 100 % du temps", isTotalityPath: false },
  ],
  toursTitle: "Circuits Éclipse Solaire 2027 en direct",
  toursIntro: "Découvrez nos itinéraires d'août 2027 dans la vallée du Nil et la zone de totalité à Louxor.",
  toursLink: "Voir tous les circuits éclipse",
  eventLink: "Événement Éclipse Solaire en Égypte 2027",
  emptyToursHint: "Consultez la page de l'événement Éclipse 2027 ou demandez un itinéraire sur mesure à notre équipe locale.",
  faqTitle: "Questions fréquentes",
  inquiryTitle: "Support direct et voyages",
  inquiryIntro: "Contactez notre équipe locale en Égypte pour vos commandes de lunettes, croisières sur le Nil ou demandes privées.",
};

const de: SolarEclipseGlassesCopy = {
  fallbackTitle: "Sonnenfinsternis-Brillen für Ägypten 2027",
  heroEyebrow: "2. August 2027 · Totale Sonnenfinsternis in Ägypten",
  heroLead:
    "Reservieren Sie zertifizierte ISO-12312-2-Sonnenfinsternis-Brillen für Ihre Reise am 2. August 2027 nach Luxor, Assuan oder Kairo direkt über unser Team vor Ort.",
  primaryCta: "Finsternis-Brillen bestellen",
  secondaryCta: "Finsternis-Touren ansehen",
  heroFacts: [
    { label: "Datum der Finsternis", value: "2. Aug. 2027" },
    { label: "Zertifizierte Norm", value: "ISO 12312-2" },
    { label: "Maximale Totalität in Luxor", value: "6m 22s" },
    { label: "Übergabeorte in Ägypten", value: "Kairo · Luxor · Assuan" },
  ],
  cmsTitle: "Offizielle Beobachtungshinweise",
  galleryTitle: "Bildergalerie",
  salesTitle: "Bestelloptionen für Reisende, Familien & Gruppen",
  salesIntro: "Wählen Sie das passende Paket. Unser Team in Kairo bestätigt Verfügbarkeit, Preis und Übergabe in Ägypten direkt mit Ihnen.",
  salesOptionCta: "Paket anfragen",
  salesOptions: [
    {
      id: "solo",
      title: "Einzel- & Paar-Pakete",
      audience: "1–4 Brillen · Individualreisende",
      description: "Zertifizierte ISO-12312-2-Schutzbrillen für Alleinreisende und Paare in Luxor oder entlang des Nils.",
      highlights: ["Bequem über Korrekturbrillen tragbar", "Klare ISO-12312-2-Herstellerkennzeichnung", "Übergabe im Hotel oder bei Tourbeginn"],
    },
    {
      id: "family",
      title: "Familien- & Kleingruppen-Pakete",
      audience: "5–15 Brillen · Familien & private Gruppen",
      description: "Mehrstück-Pakete für Familien und private Reisegruppen entlang des Niltals.",
      highlights: ["Reservebrillen für Kinder und Begleiter", "Passend zu privaten Sun-Pyramids-Routen", "Sammelübergabe bei Ankunft in Ägypten"],
    },
    {
      id: "bulk",
      title: "Groß-, Kreuzfahrt- & Agenturbestellungen",
      audience: "16–50+ Brillen · Reisebüros & Astro-Gruppen",
      description: "Großmengen für Nilkreuzfahrt-Gruppen, Astronomie-Clubs, Fotografen und Veranstalter.",
      highlights: ["Flexible Mengen von 16 bis über 50 Stück", "Direkte Kairo-Koordination vor August 2027", "Logistik für Luxor, Assuan und Kairo"],
    },
  ],
  howToOrderTitle: "So funktioniert Bestellung & Übergabe in Ägypten",
  howToOrderIntro: "Sichern Sie Ihre ISO-12312-2-Brillen rechtzeitig vor dem 2. August 2027 in drei klaren Schritten.",
  howToOrderSteps: [
    { title: "Menge & Zielort wählen", detail: "Senden Sie das Bestellformular mit Paketgröße, E-Mail, Telefonnummer und Ankunftsort in Ägypten." },
    { title: "Verfügbarkeit & Angebot erhalten", detail: "Unser Team in Kairo prüft den Bestand und nennt Ihnen Stückpreis sowie Übergabeoptionen." },
    { title: "Abholung oder Lieferung abstimmen", detail: "Vereinbaren Sie die Übergabe in Ihrem Hotel in Kairo, Luxor oder Assuan bzw. auf Ihrem Nilschiff." },
  ],
  orderFormBadge: "Direkte Bestellanfrage",
  orderFormTitle: "ISO-12312-2-Brillen anfragen",
  orderFormSubtitle: "Teilen Sie uns Ihre benötigte Stückzahl und Reisedaten mit – wir senden Ihnen Verfügbarkeit und Angebot.",
  orderFormQuantityLabel: "Paketgröße / Menge",
  orderFormQuantities: [
    "1–4 Stück (Einzel / Paar)",
    "5–15 Stück (Familie / Kleingruppe)",
    "16–50 Stück (Gruppe / Kreuzfahrt)",
    "50+ Stück (Großmenge / Agentur)",
  ],
  orderFormNotesLabel: "Stadt, Hotel oder Lieferhinweise",
  orderFormNotesPlaceholder: "z. B. Ankunft in Luxor am 1. August, Hotel nahe Karnak...",
  orderFormSubmit: "Angebot & Verfügbarkeit anfordern",
  orderFormWhatsappNote: "Schnelle Abstimmung für Gruppen oder Agenturen?",
  phasesTitle: "Die 5 Phasen der Sonnenfinsternis",
  phasesIntro: "Die richtige Augensicherheit hängt von der jeweiligen Phase und Ihrem Standort in Ägypten ab.",
  phases: [
    { phase: "first-contact", title: "1. Beginn der partiellen Phase", safety: "Brille AUF", isTotalityOff: false, detail: "Der Mond berührt erstmals den Sonnenrand. Tragen Sie bei jedem Blick eine ISO-12312-2-Brille." },
    { phase: "crescent", title: "2. Annäherung an die Totalität", safety: "Brille AUF", isTotalityOff: false, detail: "Die Sonne schrumpft zu einer schmalen Sichel, doch das verbleibende Licht bleibt gefährlich für die Augen." },
    { phase: "totality", title: "3. Totalität (nur Totalitätszone Luxor)", safety: "Brille AB · Nur Totalität", isTotalityOff: true, detail: "Nur in der Totalitätszone und nur solange die Sonne zu 100 % bedeckt ist. Außerhalb der Zone bleibt die Brille durchgehend AUF." },
    { phase: "diamond-ring", title: "4. Dritter Kontakt / Diamantring", safety: "Brille AUF", isTotalityOff: false, detail: "Sobald der erste helle Sonnenstrahl wieder aufblitzt, setzen Sie die Brille sofort wieder auf." },
    { phase: "fourth-contact", title: "5. Ende der partiellen Phase", safety: "Brille AUF", isTotalityOff: false, detail: "Behalten Sie die Schutzbrille auf, bis der Mond die Sonnenscheibe vollständig verlassen hat." },
  ],
  timingTitle: "Totalitäts-Zeitplan für Luxor (2. August 2027)",
  timingMilestones: [
    { label: "Beginn der Totalität", time: "13:02" },
    { label: "Maximum der Finsternis", time: "13:05", isPeak: true },
    { label: "Ende der Totalität", time: "13:08" },
  ],
  timingTotalLabel: "Gesamter Finsternisverlauf",
  timingTotalValue: "Etwa 2 Stunden und 46 Minuten.",
  isoTitle: "ISO-12312-2-Prüfliste",
  isoIntro: "Überprüfen Sie Ihre Sonnenfinsternis-Brille vor der Abreise und unmittelbar vor der Beobachtung.",
  isoSteps: [
    "Prüfen Sie die Kennzeichnung ISO 12312-2 sowie Herstellername und Adresse auf dem Rahmen.",
    "Kontrollieren Sie die Filterfolie gegen eine helle Lampe auf Kratzer, Löcher oder Knicke.",
    "Dunkeltest im Innenraum: Durch die Brille sollten normale Zimmerlampen nicht sichtbar sein.",
    "Achten Sie auf sicheren Sitz (auch über Korrekturbrillen) und beaufsichtigen Sie Kinder durchgehend.",
  ],
  safeTitle: "Sicher vs. Niemals sicher",
  safeHeading: "Sichere Methoden",
  unsafeHeading: "Niemals sicher für den direkten Blick",
  safeItems: ["Zertifizierte ISO-12312-2-Finsternisbrillen", "Geprüfte Sonnenfilter nach ISO 12312-2", "Indirekte Projektionsverfahren"],
  unsafeItems: ["Normale oder polarisierte Sonnenbrillen", "Berußtes Glas, dunkle Folie oder CDs", "Röntgen- oder belichtete Fotofilme", "Ungefilterte Kameras, Teleobjektive oder Ferngläser"],
  opticsTitle: "Optik- & Kamerasicherheit",
  opticsWarning: "Blicken Sie niemals durch eine ungefilterte Kamera, ein Smartphone-Teleobjektiv, ein Fernglas oder ein Teleskop – auch nicht mit aufgesetzter Finsternisbrille. Verwenden Sie stets einen Front-Sonnenfilter.",
  regionsTitle: "Beobachtungsregionen in Ägypten (2. August 2027)",
  regionsIntro: "Nur innerhalb der Totalitätszone wird die Sonne vollständig bedeckt. In allen anderen Regionen Ägyptens bleibt die Brille dauerhaft auf.",
  regionColHeader: "Region in Ägypten",
  eclipseTypeColHeader: "Art der Finsternis",
  glassesRuleColHeader: "Brillen-Regel",
  regions: [
    { name: "Luxor & Karnak", type: "Totalitätszone (6m 22s)", glasses: "Brille nur während Totalität AB", isTotalityPath: true },
    { name: "Assuan & südlicher Nil", type: "Tiefe partielle Finsternis", glasses: "Brille zu 100 % AUF", isTotalityPath: false },
    { name: "Kairo & Gizeh", type: "Partiell", glasses: "Brille zu 100 % AUF", isTotalityPath: false },
    { name: "Hurghada & Rotes Meer", type: "Partiell", glasses: "Brille zu 100 % AUF", isTotalityPath: false },
  ],
  toursTitle: "Aktuelle Sonnenfinsternis-Touren 2027",
  toursIntro: "Entdecken Sie aktuelle Rundreisen im August 2027 entlang des Niltals und nach Luxor.",
  toursLink: "Alle Finsternis-Touren ansehen",
  eventLink: "Sonnenfinsternis-Event Ägypten 2027",
  emptyToursHint: "Informieren Sie sich über das Event im August 2027 oder fragen Sie unsere lokalen Experten nach einer individuellen Reise.",
  faqTitle: "Häufig gestellte Fragen",
  inquiryTitle: "Direkter Kontakt & Reiseberatung",
  inquiryIntro: "Unser Team in Ägypten hilft Ihnen bei Brillen-Bestellungen, Nilkreuzfahrten und privaten Programmen.",
};

const it: SolarEclipseGlassesCopy = {
  fallbackTitle: "Occhiali per eclissi per l'Egitto 2027",
  heroEyebrow: "2 agosto 2027 · Eclissi solare totale in Egitto",
  heroLead:
    "Prenota occhiali certificati ISO 12312-2 per il tuo viaggio del 2 agosto 2027 tra Luxor, Assuan e Il Cairo con il nostro team locale in Egitto.",
  primaryCta: "Ordina occhiali eclissi",
  secondaryCta: "Vedi tour eclissi",
  heroFacts: [
    { label: "Data dell'eclissi totale", value: "2 ago 2027" },
    { label: "Standard certificato", value: "ISO 12312-2" },
    { label: "Totalità massima a Luxor", value: "6m 22s" },
    { label: "Punti di consegna", value: "Il Cairo · Luxor · Assuan" },
  ],
  cmsTitle: "Guida ufficiale all'osservazione",
  galleryTitle: "Galleria dell'evento",
  salesTitle: "Opzioni d'ordine per viaggiatori, famiglie e gruppi",
  salesIntro: "Scegli il formato adatto al tuo viaggio. Il nostro team del Cairo conferma disponibilità, quotazione e consegna in Egitto.",
  salesOptionCta: "Richiedi questo pacchetto",
  salesOptions: [
    {
      id: "solo",
      title: "Pacchetti Solo & Coppia",
      audience: "1–4 paia · Viaggiatori individuali",
      description: "Occhiali certificati ISO 12312-2 per viaggiatori singoli e coppie a Luxor o lungo il Nilo.",
      highlights: ["Indossabili sopra gli occhiali da vista", "Marchio ISO 12312-2 verificabile", "Consegna coordinata in hotel o in tour"],
    },
    {
      id: "family",
      title: "Pacchetti Famiglia & Piccoli Gruppi",
      audience: "5–15 paia · Famiglie e gruppi privati",
      description: "Confezioni multiple per famiglie e piccoli gruppi privati in viaggio in Egitto.",
      highlights: ["Paia extra per bambini e scorta", "Abbinabili ai tour privati Sun Pyramids", "Consegna unica all'arrivo"],
    },
    {
      id: "bulk",
      title: "Ordini Gruppi, Crociere & Agenzie",
      audience: "16–50+ paia · Agenzie e club astronomici",
      description: "Quantità dedicate per crociere sul Nilo, gruppi astronomici, fotografi e operatori.",
      highlights: ["Quantità flessibili da 16 a 50+ ospiti", "Coordinamento diretto al Cairo prima di agosto 2027", "Supporto logistico a Luxor, Assuan e Il Cairo"],
    },
  ],
  howToOrderTitle: "Come ordinare e ricevere gli occhiali in Egitto",
  howToOrderIntro: "Prenota i tuoi occhiali ISO 12312-2 prima di agosto 2027 in tre semplici passaggi.",
  howToOrderSteps: [
    { title: "Scegli quantità e città", detail: "Invia il modulo indicando formato, email, telefono e città di arrivo in Egitto." },
    { title: "Ricevi disponibilità e preventivo", detail: "Il nostro team al Cairo conferma disponibilità, prezzo unitario e opzioni di consegna." },
    { title: "Coordina ritiro o consegna", detail: "Organizza la consegna in hotel al Cairo, Luxor o Assuan, oppure a bordo della crociera." },
  ],
  orderFormBadge: "Richiesta di acquisto diretta",
  orderFormTitle: "Ordina occhiali ISO 12312-2",
  orderFormSubtitle: "Indica quantità e programma di viaggio in Egitto per ricevere disponibilità e preventivo.",
  orderFormQuantityLabel: "Formato / Quantità",
  orderFormQuantities: [
    "1–4 paia (Solo / Coppia)",
    "5–15 paia (Famiglia / Piccolo gruppo)",
    "16–50 paia (Gruppo / Crociera)",
    "50+ paia (Stock / Agenzia)",
  ],
  orderFormNotesLabel: "Città, hotel o note di consegna",
  orderFormNotesPlaceholder: "Es. Arrivo a Luxor il 1° agosto, hotel vicino a Karnak...",
  orderFormSubmit: "Richiedi preventivo e disponibilità",
  orderFormWhatsappNote: "Serve coordinamento rapido per gruppi?",
  phasesTitle: "Le 5 fasi dell'eclissi",
  phasesIntro: "La sicurezza degli occhi dipende dalla fase dell'eclissi e dalla località in Egitto in cui ti trovi.",
  phases: [
    { phase: "first-contact", title: "1. Inizio fase parziale", safety: "Occhiali INDOSSATI", isTotalityOff: false, detail: "La Luna tocca il bordo del Sole. Indossa occhiali ISO 12312-2 per ogni osservazione." },
    { phase: "crescent", title: "2. Avvicinamento alla totalità", safety: "Occhiali INDOSSATI", isTotalityOff: false, detail: "Il Sole diventa una falce sottile, ma la luce residua può comunque danneggiare la vista." },
    { phase: "totality", title: "3. Totalità (solo fascia di Luxor)", safety: "Senza occhiali · Solo totalità", isTotalityOff: true, detail: "Solo dentro la fascia di totalità e solo finché il Sole è coperto al 100%. Fuori dalla fascia, occhiali sempre INDOSSATI." },
    { phase: "diamond-ring", title: "4. Terzo contatto / Anello di diamante", safety: "Occhiali INDOSSATI", isTotalityOff: false, detail: "Appena riappare il primo raggio di luce solare, rimetti subito gli occhiali." },
    { phase: "fourth-contact", title: "5. Fine fase parziale", safety: "Occhiali INDOSSATI", isTotalityOff: false, detail: "Mantieni gli occhiali fino al termine completo del passaggio lunare." },
  ],
  timingTitle: "Orario della totalità a Luxor (2 agosto 2027)",
  timingMilestones: [
    { label: "Inizio della totalità", time: "13:02" },
    { label: "Massimo dell'eclissi", time: "13:05", isPeak: true },
    { label: "Fine della totalità", time: "13:08" },
  ],
  timingTotalLabel: "Durata complessiva dell'eclissi",
  timingTotalValue: "Circa 2 ore e 46 minuti.",
  isoTitle: "Lista di verifica ISO 12312-2",
  isoIntro: "Controlla certificazione e integrità delle lenti prima del viaggio e prima dell'osservazione.",
  isoSteps: [
    "Verifica la dicitura ISO 12312-2 e il nome e indirizzo del produttore sulla montatura.",
    "Controlla le lenti controluce per escludere fori, graffi, pieghe o scollamenti.",
    "Test al chiuso: con gli occhiali indossati, le normali luci della stanza non devono vedersi.",
    "Assicurati che aderiscano bene (anche sopra gli occhiali da vista) e sorveglia sempre i bambini.",
  ],
  safeTitle: "Sicuro vs Mai sicuro",
  safeHeading: "Metodi sicuri",
  unsafeHeading: "Mai sicuro per guardare il Sole",
  safeItems: ["Occhiali per eclissi certificati ISO 12312-2", "Visori solari conformi ISO 12312-2", "Metodi di proiezione indiretta"],
  unsafeItems: ["Occhiali da sole normali o polarizzati", "Vetro affumicato o CD", "Pellicole radiografiche o fotografiche", "Fotocamera, teleobiettivo o binocolo senza filtro"],
  opticsTitle: "Sicurezza per ottiche e foto",
  opticsWarning: "Non guardare mai attraverso fotocamere, teleobiettivi, binocoli o telescopi senza filtro solare frontale, nemmeno indossando gli occhiali per eclissi.",
  regionsTitle: "Aree di osservazione in Egitto (2 agosto 2027)",
  regionsIntro: "Solo nella fascia di totalità il Sole è completamente oscurato. Nel resto dell'Egitto gli occhiali restano sempre indossati.",
  regionColHeader: "Regione in Egitto",
  eclipseTypeColHeader: "Tipo di eclissi",
  glassesRuleColHeader: "Regola occhiali",
  regions: [
    { name: "Luxor e Karnak", type: "Fascia di totalità (6m 22s)", glasses: "Rimozione solo durante la totalità", isTotalityPath: true },
    { name: "Assuan e Nilo meridionale", type: "Parziale profonda", glasses: "Occhiali sempre INDOSSATI", isTotalityPath: false },
    { name: "Il Cairo e Giza", type: "Parziale", glasses: "Occhiali sempre INDOSSATI", isTotalityPath: false },
    { name: "Hurghada e Mar Rosso", type: "Parziale", glasses: "Occhiali sempre INDOSSATI", isTotalityPath: false },
  ],
  toursTitle: "Tour Eclissi Solare 2027 dal vivo",
  toursIntro: "Scopri gli itinerari di agosto 2027 lungo la Valle del Nilo e Luxor.",
  toursLink: "Vedi tutti i tour eclissi",
  eventLink: "Evento Eclissi Solare in Egitto 2027",
  emptyToursHint: "Consulta la pagina dell'evento o richiedi un itinerario personalizzato per Luxor e il Nilo.",
  faqTitle: "Domande frequenti",
  inquiryTitle: "Supporto vendite e viaggi",
  inquiryIntro: "Contatta il nostro team in Egitto per disponibilità occhiali, crociere sul Nilo o viaggi privati.",
};

const pt: SolarEclipseGlassesCopy = {
  fallbackTitle: "Óculos de eclipse para o Egito 2027",
  heroEyebrow: "2 de agosto de 2027 · Eclipse solar total no Egito",
  heroLead:
    "Reserve óculos certificados ISO 12312-2 para sua viagem de 2 de agosto de 2027 em Luxor, Assuã ou Cairo com nossa equipe local no Egito.",
  primaryCta: "Pedir óculos de eclipse",
  secondaryCta: "Ver passeios do eclipse",
  heroFacts: [
    { label: "Data do eclipse total", value: "2 ago 2027" },
    { label: "Norma certificada", value: "ISO 12312-2" },
    { label: "Totalidade máxima em Luxor", value: "6m 22s" },
    { label: "Pontos de entrega", value: "Cairo · Luxor · Assuã" },
  ],
  cmsTitle: "Guia oficial de observação",
  galleryTitle: "Galeria do eclipse",
  salesTitle: "Opções de pedido para viajantes, famílias e grupos",
  salesIntro: "Escolha o pacote ideal para seu grupo. Nossa equipe no Cairo confirma disponibilidade, valores e entrega no Egito.",
  salesOptionCta: "Solicitar este pacote",
  salesOptions: [
    {
      id: "solo",
      title: "Pacotes Individual & Casal",
      audience: "1–4 pares · Viajantes independentes",
      description: "Óculos solares ISO 12312-2 para viajantes solo e casais em Luxor ou no Vale do Nilo.",
      highlights: ["Encaixe confortável sobre óculos de grau", "Marcação ISO 12312-2 verificável", "Entrega coordenada no hotel ou passeio"],
    },
    {
      id: "family",
      title: "Pacotes Família & Pequeno Grupo",
      audience: "5–15 pares · Famílias e grupos privados",
      description: "Kits com múltiplos pares para famílias e grupos privativos no Egito.",
      highlights: ["Pares extras para crianças e reserva", "Compatível com roteiros privativos", "Entrega única na chegada ao Egito"],
    },
    {
      id: "bulk",
      title: "Pedidos em Volume, Cruzeiros & Agências",
      audience: "16–50+ pares · Agências e clubes",
      description: "Volumes sob medida para cruzeiros no Nilo, grupos de astronomia, fotógrafos e operadoras.",
      highlights: ["Quantidades flexíveis de 16 a 50+ unidades", "Coordenação direta no Cairo antes de agosto de 2027", "Suporte logístico em Luxor, Assuã e Cairo"],
    },
  ],
  howToOrderTitle: "Como funciona o pedido e entrega no Egito",
  howToOrderIntro: "Garanta seus óculos ISO 12312-2 antes de agosto de 2027 em três etapas.",
  howToOrderSteps: [
    { title: "Escolha quantidade e cidade", detail: "Envie o formulário com o pacote desejado, e-mail, telefone e cidade de chegada." },
    { title: "Receba disponibilidade e cotação", detail: "Nossa equipe no Cairo confirma estoque, valor unitário e opções de entrega." },
    { title: "Combine retirada ou entrega", detail: "Agende a entrega no seu hotel no Cairo, Luxor ou Assuã, ou no embarque do cruzeiro." },
  ],
  orderFormBadge: "Solicitação direta de venda",
  orderFormTitle: "Pedir óculos ISO 12312-2",
  orderFormSubtitle: "Informe a quantidade desejada e seus dados de viagem para receber disponibilidade e cotação.",
  orderFormQuantityLabel: "Tamanho do pacote / Quantidade",
  orderFormQuantities: [
    "1–4 pares (Individual / Casal)",
    "5–15 pares (Família / Pequeno grupo)",
    "16–50 pares (Grupo / Cruzeiro)",
    "50+ pares (Atacado / Agência)",
  ],
  orderFormNotesLabel: "Cidade, hotel ou notas de entrega",
  orderFormNotesPlaceholder: "Ex. Chegada em Luxor em 1º de agosto, hotel perto de Karnak...",
  orderFormSubmit: "Solicitar cotação e disponibilidade",
  orderFormWhatsappNote: "Precisa de atendimento imediato para grupos?",
  phasesTitle: "As 5 fases de observação",
  phasesIntro: "A proteção ocular depende da fase exata do eclipse e da cidade do Egito onde você estiver.",
  phases: [
    { phase: "first-contact", title: "1. Início do eclipse parcial", safety: "Óculos COLOCADOS", isTotalityOff: false, detail: "A Lua toca a borda do Sol. Mantenha os óculos ISO 12312-2 em qualquer observação." },
    { phase: "crescent", title: "2. Aproximação da totalidade", safety: "Óculos COLOCADOS", isTotalityOff: false, detail: "O Sol vira um fino crescente, mas a luz restante ainda pode causar danos oculares." },
    { phase: "totality", title: "3. Totalidade (apenas faixa de Luxor)", safety: "Sem óculos · Só totalidade", isTotalityOff: true, detail: "Somente na faixa de totalidade e enquanto o Sol estiver 100% encoberto. Fora dela, use óculos 100% do tempo." },
    { phase: "diamond-ring", title: "4. Terceiro contato / Anel de diamante", safety: "Óculos COLOCADOS", isTotalityOff: false, detail: "No instante em que o primeiro brilho solar reaparecer, recoloque os óculos imediatamente." },
    { phase: "fourth-contact", title: "5. Fim do eclipse parcial", safety: "Óculos COLOCADOS", isTotalityOff: false, detail: "Mantenha os óculos até a Lua deixar completamente o disco solar." },
  ],
  timingTitle: "Horário da totalidade em Luxor (2 de agosto de 2027)",
  timingMilestones: [
    { label: "Início da totalidade", time: "13:02" },
    { label: "Máximo do eclipse", time: "13:05", isPeak: true },
    { label: "Fim da totalidade", time: "13:08" },
  ],
  timingTotalLabel: "Duração total do eclipse",
  timingTotalValue: "Aproximadamente 2 horas e 46 minutos.",
  isoTitle: "Lista de verificação ISO 12312-2",
  isoIntro: "Verifique a certificação e o estado das lentes antes da viagem e antes da observação.",
  isoSteps: [
    "Confirme a marca ISO 12312-2 e o nome e endereço do fabricante impressos na armação.",
    "Inspecione as lentes contra uma lâmpada forte em busca de furos, riscos, vincos ou descolamento.",
    "Teste interno: usando os óculos dentro de casa, luzes comuns não devem ficar visíveis.",
    "Garanta bom ajuste (inclusive sobre óculos de grau) e supervisione crianças o tempo todo.",
  ],
  safeTitle: "Seguro vs. Nunca seguro",
  safeHeading: "Métodos seguros",
  unsafeHeading: "Nunca seguro para olhar ao Sol",
  safeItems: ["Óculos de eclipse certificados ISO 12312-2", "Visores solares ISO 12312-2", "Projeção indireta"],
  unsafeItems: ["Óculos escuros comuns ou polarizados", "Vidro esfumaçado ou CDs", "Radiografias ou filmes fotográficos", "Câmera, teleobjetiva ou binóculos sem filtro"],
  opticsTitle: "Segurança em óptica e fotografia",
  opticsWarning: "Nunca olhe através de câmeras, teleobjetivas de celular, binóculos ou telescópios sem filtro solar frontal — mesmo usando óculos de eclipse.",
  regionsTitle: "Regiões de observação no Egito (2 de agosto de 2027)",
  regionsIntro: "Somente a faixa de totalidade terá escuridão total. Nas demais cidades do Egito, os óculos permanecem o tempo todo.",
  regionColHeader: "Região no Egito",
  eclipseTypeColHeader: "Tipo de eclipse",
  glassesRuleColHeader: "Regra dos óculos",
  regions: [
    { name: "Luxor e Karnak", type: "Faixa de totalidade (6m 22s)", glasses: "Retirar apenas na totalidade", isTotalityPath: true },
    { name: "Assuã e Sul do Nilo", type: "Parcial profundo", glasses: "Óculos 100% do tempo", isTotalityPath: false },
    { name: "Cairo e Gizé", type: "Parcial", glasses: "Óculos 100% do tempo", isTotalityPath: false },
    { name: "Hurghada e Mar Vermelho", type: "Parcial", glasses: "Óculos 100% do tempo", isTotalityPath: false },
  ],
  toursTitle: "Passeios do Eclipse Solar 2027",
  toursIntro: "Confira roteiros disponíveis em agosto de 2027 pelo Vale do Nilo e Luxor.",
  toursLink: "Ver todos os passeios",
  eventLink: "Evento Eclipse Solar no Egito 2027",
  emptyToursHint: "Veja a página do evento de agosto de 2027 ou solicite um roteiro personalizado.",
  faqTitle: "Perguntas frequentes",
  inquiryTitle: "Atendimento de vendas e viagens",
  inquiryIntro: "Fale com nossa equipe local no Egito para pedidos de óculos, cruzeiros no Nilo ou roteiros privados.",
};

const es: SolarEclipseGlassesCopy = {
  fallbackTitle: "Gafas de eclipse para Egipto 2027",
  heroEyebrow: "2 de agosto de 2027 · Eclipse solar total en Egipto",
  heroLead:
    "Reserva gafas certificadas ISO 12312-2 para tu viaje del 2 de agosto de 2027 en Luxor, Asuán o El Cairo directamente con nuestro equipo local.",
  primaryCta: "Pedir gafas de eclipse",
  secondaryCta: "Ver tours del eclipse",
  heroFacts: [
    { label: "Fecha del eclipse total", value: "2 ago 2027" },
    { label: "Norma certificada", value: "ISO 12312-2" },
    { label: "Totalidad máxima en Luxor", value: "6m 22s" },
    { label: "Puntos de entrega", value: "El Cairo · Luxor · Asuán" },
  ],
  cmsTitle: "Guía oficial de observación",
  galleryTitle: "Galería del eclipse",
  salesTitle: "Opciones de pedido para viajeros, familias y grupos",
  salesIntro: "Elige el paquete adecuado para tu viaje. Nuestro equipo en El Cairo confirma disponibilidad, precio y entrega en Egipto.",
  salesOptionCta: "Solicitar este paquete",
  salesOptions: [
    {
      id: "solo",
      title: "Packs Individual & Pareja",
      audience: "1–4 pares · Viajeros independientes",
      description: "Gafas solares ISO 12312-2 para viajeros solos y parejas en Luxor o el Valle del Nilo.",
      highlights: ["Cómodas sobre gafas graduadas", "Sello ISO 12312-2 verificable", "Entrega coordinada en hotel o tour"],
    },
    {
      id: "family",
      title: "Packs Familia & Grupo Pequeño",
      audience: "5–15 pares · Familias y grupos privados",
      description: "Paquetes múltiples para familias y grupos privados que viajan juntos por Egipto.",
      highlights: ["Pares extra para niños y repuesto", "Compatibles con itinerarios privados", "Entrega unificada a la llegada"],
    },
    {
      id: "bulk",
      title: "Pedidos al por Mayor, Cruceros & Agencias",
      audience: "16–50+ pares · Agencias y clubes",
      description: "Volúmenes especiales para cruceros por el Nilo, clubes de astronomía, fotógrafos y agencias.",
      highlights: ["Cantidades flexibles de 16 a 50+ unidades", "Coordinación directa en El Cairo antes de agosto de 2027", "Logística en Luxor, Asuán o El Cairo"],
    },
  ],
  howToOrderTitle: "Cómo pedir y recibir tus gafas en Egipto",
  howToOrderIntro: "Reserva tus gafas ISO 12312-2 antes de agosto de 2027 en tres pasos claros.",
  howToOrderSteps: [
    { title: "Elige cantidad y ciudad", detail: "Envía el formulario con el tamaño del pack, correo, teléfono y ciudad de llegada en Egipto." },
    { title: "Recibe disponibilidad y presupuesto", detail: "Nuestro equipo en El Cairo confirma existencias, precio por unidad y opciones de entrega." },
    { title: "Coordina recogida o entrega", detail: "Acuerda la entrega en tu hotel de El Cairo, Luxor o Asuán, o en tu crucero por el Nilo." },
  ],
  orderFormBadge: "Solicitud de compra directa",
  orderFormTitle: "Pedir gafas ISO 12312-2",
  orderFormSubtitle: "Indica la cantidad necesaria y tu ruta por Egipto para recibir disponibilidad y cotización directa.",
  orderFormQuantityLabel: "Formato / Cantidad",
  orderFormQuantities: [
    "1–4 pares (Individual / Pareja)",
    "5–15 pares (Familia / Grupo pequeño)",
    "16–50 pares (Grupo / Crucero)",
    "50+ pares (Volumen / Agencia)",
  ],
  orderFormNotesLabel: "Ciudad, hotel o notas de entrega",
  orderFormNotesPlaceholder: "Ej. Llegada a Luxor el 1 de agosto, hotel cerca de Karnak...",
  orderFormSubmit: "Solicitar cotización y disponibilidad",
  orderFormWhatsappNote: "¿Necesitas coordinación rápida para grupos?",
  phasesTitle: "Las 5 fases de observación",
  phasesIntro: "La protección ocular depende de la fase exacta del eclipse y del lugar de Egipto en el que te encuentres.",
  phases: [
    { phase: "first-contact", title: "1. Inicio del eclipse parcial", safety: "Gafas PUESTAS", isTotalityOff: false, detail: "La Luna toca el borde del Sol. Mantén las gafas ISO 12312-2 en todo momento." },
    { phase: "crescent", title: "2. Acercándose a la totalidad", safety: "Gafas PUESTAS", isTotalityOff: false, detail: "El Sol se reduce a un fino creciente, pero la luz restante sigue siendo peligrosa para la vista." },
    { phase: "totality", title: "3. Totalidad (solo franja de Luxor)", safety: "Sin gafas · Solo totalidad", isTotalityOff: true, detail: "Solo dentro de la franja de totalidad y mientras el Sol esté cubierto al 100%. Fuera de la franja, gafas PUESTAS el 100% del tiempo." },
    { phase: "diamond-ring", title: "4. Tercer contacto / Anillo de diamante", safety: "Gafas PUESTAS", isTotalityOff: false, detail: "En cuanto reaparezca el primer destello solar, vuelve a ponerte las gafas de inmediato." },
    { phase: "fourth-contact", title: "5. Fin del eclipse parcial", safety: "Gafas PUESTAS", isTotalityOff: false, detail: "Conserva las gafas hasta que la Luna abandone por completo el disco solar." },
  ],
  timingTitle: "Horario de la totalidad en Luxor (2 de agosto de 2027)",
  timingMilestones: [
    { label: "Inicio de la totalidad", time: "13:02" },
    { label: "Máximo del eclipse", time: "13:05", isPeak: true },
    { label: "Fin de la totalidad", time: "13:08" },
  ],
  timingTotalLabel: "Duración total del eclipse",
  timingTotalValue: "Aproximadamente 2 horas y 46 minutos.",
  isoTitle: "Lista de verificación ISO 12312-2",
  isoIntro: "Comprueba la certificación y el estado físico de tus gafas antes de viajar y antes de observar.",
  isoSteps: [
    "Verifica la marca ISO 12312-2 y el nombre y dirección del fabricante impresos en la montura.",
    "Revisa los filtros frente a una luz intensa para descartar microagujeros, arañazos o pliegues.",
    "Prueba en interiores: con las gafas puestas no debes ver luces domésticas normales.",
    "Comprueba el ajuste (incluso sobre gafas graduadas) y supervisa a los niños en todo momento.",
  ],
  safeTitle: "Seguro vs. Nunca seguro",
  safeHeading: "Métodos seguros",
  unsafeHeading: "Nunca seguro para mirar al Sol",
  safeItems: ["Gafas de eclipse certificadas ISO 12312-2", "Visores solares ISO 12312-2", "Métodos de proyección indirecta"],
  unsafeItems: ["Gafas de sol convencionales o polarizadas", "Vidrio ahumado o CD", "Radiografías o película fotográfica", "Cámara, teleobjetivo o prismáticos sin filtro"],
  opticsTitle: "Seguridad óptica y fotografía",
  opticsWarning: "Nunca mires a través de una cámara, teleobjetivo móvil, prismáticos o telescopio sin filtro solar frontal, ni siquiera llevando gafas de eclipse.",
  regionsTitle: "Regiones de observación en Egipto (2 de agosto de 2027)",
  regionsIntro: "Solo la franja de totalidad experimenta oscuridad total. En el resto de Egipto las gafas deben llevarse puestas continuamente.",
  regionColHeader: "Región en Egipto",
  eclipseTypeColHeader: "Tipo de eclipse",
  glassesRuleColHeader: "Norma de gafas",
  regions: [
    { name: "Luxor y Karnak", type: "Franja de totalidad (6m 22s)", glasses: "Retirar solo durante la totalidad", isTotalityPath: true },
    { name: "Asuán y Sur del Nilo", type: "Parcial profundo", glasses: "Gafas puestas 100% del tiempo", isTotalityPath: false },
    { name: "El Cairo y Guiza", type: "Parcial", glasses: "Gafas puestas 100% del tiempo", isTotalityPath: false },
    { name: "Hurghada y Mar Rojo", type: "Parcial", glasses: "Gafas puestas 100% del tiempo", isTotalityPath: false },
  ],
  toursTitle: "Tours en vivo Eclipse Solar 2027",
  toursIntro: "Explora itinerarios de agosto de 2027 por el Valle del Nilo y la franja de totalidad en Luxor.",
  toursLink: "Ver todos los tours del eclipse",
  eventLink: "Evento Eclipse Solar en Egipto 2027",
  emptyToursHint: "Consulta la página del evento de agosto de 2027 o solicita un itinerario a medida a nuestro equipo local.",
  faqTitle: "Preguntas frecuentes",
  inquiryTitle: "Atención de ventas y viajes",
  inquiryIntro: "Habla con nuestro equipo local en Egipto para disponibilidad de gafas, cruceros por el Nilo o grupos privados.",
};

const zh: SolarEclipseGlassesCopy = {
  fallbackTitle: "2027年埃及日食眼镜",
  heroEyebrow: "2027年8月2日 · 埃及日全食",
  heroLead: "为您的2027年8月2日卢克索、阿斯旺与开罗日全食之旅预订符合 ISO 12312-2 标准的认证日食眼镜，由我们埃及当地团队直接协调交付。",
  primaryCta: "订购日食眼镜",
  secondaryCta: "查看日食行程",
  heroFacts: [
    { label: "日全食日期", value: "2027年8月2日" },
    { label: "认证安全标准", value: "ISO 12312-2" },
    { label: "卢克索最长全食", value: "约 6分22秒" },
    { label: "埃及交付城市", value: "开罗 · 卢克索 · 阿斯旺" },
  ],
  cmsTitle: "官方观测指南",
  galleryTitle: "日食观测图库",
  salesTitle: "个人、家庭与团队订购方案",
  salesIntro: "选择符合您出行人数的规格，我们的开罗运营团队将直接为您确认库存、报价及埃及交付方式。",
  salesOptionCta: "咨询此规格",
  salesOptions: [
    {
      id: "solo",
      title: "个人与双人装",
      audience: "1–4副 · 自由行旅客",
      description: "适合前往卢克索或尼罗河谷观赏日全食的独行及双人旅客。",
      highlights: ["可直接佩戴在近视眼镜外侧", "清晰可查的 ISO 12312-2 厂商标识", "支持埃及酒店或行程交接"],
    },
    {
      id: "family",
      title: "家庭与小团装",
      audience: "5–15副 · 家庭与私人小团",
      description: "为家庭出行与私人包团准备的多副装，包含儿童及备用眼镜。",
      highlights: ["含儿童及备用副数配置", "可与 Sun Pyramids 私人行程衔接", "抵达埃及后统一交付"],
    },
    {
      id: "bulk",
      title: "游轮、社团与批量采购",
      audience: "16–50+副 · 旅行社与天文社团",
      description: "面向尼罗河游轮包船、天文观测团、摄影师及旅行社的批量供货方案。",
      highlights: ["支持 16 至 50+ 副灵活起订", "2027年8月前由开罗团队专人对接", "支持卢克索、阿斯旺与开罗当地配送"],
    },
  ],
  howToOrderTitle: "埃及本地订购与交付流程",
  howToOrderIntro: "三步提前锁定2027年8月日全食观测眼镜。",
  howToOrderSteps: [
    { title: "选择数量与城市", detail: "提交订购咨询表单，填写所需规格、邮箱、电话及抵达埃及的城市。" },
    { title: "获取库存与报价", detail: "开罗团队会核实实时库存，并向您发送单价与交付方案。" },
    { title: "确认自取或送达", detail: "安排在开罗、卢克索、阿斯旺酒店、尼罗河游轮登船处或随团交接。" },
  ],
  orderFormBadge: "直连订购咨询",
  orderFormTitle: "订购 ISO 12312-2 日食眼镜",
  orderFormSubtitle: "填写所需数量与埃及行程信息，获取当地团队库存确认与报价。",
  orderFormQuantityLabel: "套装规格 / 数量",
  orderFormQuantities: [
    "1–4副（个人 / 双人）",
    "5–15副（家庭 / 小团）",
    "16–50副（团队 / 游轮）",
    "50+副（批量 / 旅行社）",
  ],
  orderFormNotesLabel: "抵达城市、酒店或交付备注",
  orderFormNotesPlaceholder: "例如：8月1日抵达卢克索，入住卡尔纳克附近酒店...",
  orderFormSubmit: "获取报价与库存确认",
  orderFormWhatsappNote: "需要团队或批量采购即时对接？",
  phasesTitle: "日食五阶段佩戴指南",
  phasesIntro: "科学护眼取决于当前所处的日食阶段以及您在埃及的观测位置。请严格按以下五个阶段执行。",
  phases: [
    { phase: "first-contact", title: "1. 初亏（偏食开始）", safety: "全程佩戴眼镜", isTotalityOff: false, detail: "月球边缘开始遮挡太阳。任何直视太阳的时刻都必须佩戴 ISO 12312-2 日食眼镜。" },
    { phase: "crescent", title: "2. 接近全食", safety: "全程佩戴眼镜", isTotalityOff: false, detail: "太阳缩窄为弯月状，环境亮度明显下降，但未遮蔽的日面依然足以灼伤视网膜。" },
    { phase: "totality", title: "3. 食甚 / 全食（仅限卢克索全食带）", safety: "仅全食阶段可摘下", isTotalityOff: true, detail: "仅限全食带内且太阳被 100% 完全遮挡期间可肉眼观赏日冕。全食带以外地区必须 100% 全程佩戴眼镜。" },
    { phase: "diamond-ring", title: "4. 生光 / 钻石环", safety: "立即戴回眼镜", isTotalityOff: false, detail: "一旦太阳边缘重新出现第一道强光，请立即戴回日食眼镜。" },
    { phase: "fourth-contact", title: "5. 复圆（偏食结束）", safety: "全程佩戴眼镜", isTotalityOff: false, detail: "在剩余偏食阶段保持佩戴日食眼镜，直到月球完全离开太阳圆面。" },
  ],
  timingTitle: "卢克索全食时间表（2027年8月2日）",
  timingMilestones: [
    { label: "全食开始", time: "13:02" },
    { label: "食甚（最大食）", time: "13:05", isPeak: true },
    { label: "全食结束", time: "13:08" },
  ],
  timingTotalLabel: "整个日食过程",
  timingTotalValue: "全程约 2 小时 46 分钟。",
  isoTitle: "ISO 12312-2 检验清单",
  isoIntro: "出发前及当天观测前，请逐项检查日食眼镜的认证标识与镜片完好度。",
  isoSteps: [
    "确认镜框上清晰印有 ISO 12312-2 标准标识以及生产商名称与地址。",
    "在强光灯下检查两片滤光膜，确认无针孔、划痕、折痕或脱胶。",
    "室内暗光测试：佩戴后应看不到普通室内灯光，仅极强光源可见。",
    "确保贴合面部（可外罩于近视镜外），并全程看护儿童佩戴。",
  ],
  safeTitle: "安全与禁止方式对比",
  safeHeading: "安全观测方式",
  unsafeHeading: "严禁直接用于看太阳",
  safeItems: ["符合 ISO 12312-2 标准的日食眼镜", "符合 ISO 12312-2 的手持太阳观测镜", "小孔成像等间接投影法"],
  unsafeItems: ["普通太阳镜或偏光墨镜", "烟熏玻璃、深色塑料或光盘", "曝光底片或 X 光片", "未加装前置滤光片的相机、手机长焦或望远镜"],
  opticsTitle: "光学器材与摄影安全警告",
  opticsWarning: "即使已佩戴日食眼镜，也绝不可透过未加装滤光片的相机、手机长焦镜头、双筒或天文望远镜直视太阳；必须在镜头前端加装专用太阳滤光片。",
  regionsTitle: "2027年8月2日埃及各地观测情况",
  regionsIntro: "仅全食带内可见日全食；埃及其他城市仅能看到日偏食，必须全程佩戴日食眼镜。",
  regionColHeader: "埃及地区",
  eclipseTypeColHeader: "日食类型",
  glassesRuleColHeader: "眼镜佩戴要求",
  regions: [
    { name: "卢克索与卡尔纳克", type: "全食带（约 6分22秒）", glasses: "仅全食阶段可摘下", isTotalityPath: true },
    { name: "阿斯旺与南尼罗河", type: "深度日偏食", glasses: "100% 全程佩戴眼镜", isTotalityPath: false },
    { name: "开罗与吉萨", type: "日偏食", glasses: "100% 全程佩戴眼镜", isTotalityPath: false },
    { name: "赫尔格达与红海", type: "日偏食", glasses: "100% 全程佩戴眼镜", isTotalityPath: false },
  ],
  toursTitle: "2027埃及日食精选行程",
  toursIntro: "浏览2027年8月尼罗河谷与卢克索全食带真实可订行程。",
  toursLink: "查看全部日食行程",
  eventLink: "2027埃及日全食专题活动",
  emptyToursHint: "查看2027年8月日全食活动详情，或联系当地团队定制卢克索与尼罗河行程。",
  faqTitle: "常见问题",
  inquiryTitle: "销售咨询与行程支持",
  inquiryIntro: "联系我们在埃及的本地团队，咨询日食眼镜库存、尼罗河游轮及私人定制服务。",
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
