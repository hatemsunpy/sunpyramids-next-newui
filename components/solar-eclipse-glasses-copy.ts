import type { Locale } from "@/types/api";

export type EclipsePhaseKey = "first-contact" | "crescent" | "totality" | "diamond-ring" | "fourth-contact";

export type SolarEclipseGlassesCopy = {
  fallbackTitle: string;
  heroEyebrow: string;
  heroLead: string;
  primaryCta: string;
  secondaryCta: string;
  heroFacts: ReadonlyArray<{ label: string; value: string }>;
  cmsTitle: string;
  galleryTitle: string;
  phasesTitle: string;
  phasesIntro: string;
  phases: ReadonlyArray<{
    phase: EclipsePhaseKey;
    title: string;
    safety: string;
    isTotalityOff: boolean;
    detail: string;
  }>;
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
  faqIntro: string;
  faqs: ReadonlyArray<{ q: string; a: string }>;
  inquiryTitle: string;
  inquiryIntro: string;
};

const en: SolarEclipseGlassesCopy = {
  fallbackTitle: "Eclipse Glasses for Egypt 2027",
  heroEyebrow: "August 2, 2027 · Total Solar Eclipse in Egypt",
  heroLead:
    "Wear certified ISO 12312-2 eclipse glasses for every partial phase. Only remove them during totality, and only if you are inside the path of totality.",
  primaryCta: "View Eclipse Tours",
  secondaryCta: "Plan Your Trip",
  heroFacts: [
    { label: "Total Eclipse Date", value: "2 Aug 2027" },
    { label: "Required Filter Standard", value: "ISO 12312-2" },
    { label: "Peak Totality in Luxor", value: "~6m 22s" },
    { label: "Best Viewing Path", value: "Luxor & Nile Valley" },
  ],
  cmsTitle: "Official Eclipse Viewing Brief",
  galleryTitle: "Eclipse Viewing Gallery",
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
      type: "Path of Totality (~6m 22s)",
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
  faqIntro: "Practical answers on ISO 12312-2 eyewear, photography, and viewing conditions across Egypt.",
  faqs: [
    {
      q: "What does ISO 12312-2 mean?",
      a: "ISO 12312-2 is the international safety standard specifying optical transmittance limits for filters designed for direct observation of the Sun.",
    },
    {
      q: "Can I wear eclipse glasses over prescription glasses?",
      a: "Yes. Place the eclipse glasses directly over your prescription eyewear so your distance vision stays sharp without removing eye protection.",
    },
    {
      q: "How long do eclipse glasses last?",
      a: "Inspect the filter film before every use. Discard any pair with pinholes, scratches, wrinkles, or tears in the frame or solar film.",
    },
    {
      q: "Are eclipse glasses safe for children?",
      a: "Yes, provided the frame fits their face securely without gaps and an adult supervises them throughout every partial phase.",
    },
    {
      q: "Is it safe to photograph the eclipse with a phone or camera?",
      a: "Never aim an unfiltered telephoto lens, binocular, or telescope at the partial Sun or view through one while wearing eclipse glasses. Attach a dedicated front-mounted solar filter before viewing or shooting partial phases.",
    },
    {
      q: "How do I plan a 2027 Egypt eclipse trip with Sun Pyramids Tours?",
      a: "Browse the live Solar Eclipse 2027 tours or send our Cairo specialists your dates and preferred Nile destinations for a tailored itinerary.",
    },
  ],
  inquiryTitle: "Plan Your August 2027 Eclipse Journey",
  inquiryIntro: "Speak with our local Egypt team for custom Luxor viewing logistics, Nile cruises, or private group arrangements.",
};

const fr: SolarEclipseGlassesCopy = {
  fallbackTitle: "Lunettes d'éclipse pour l'Égypte 2027",
  heroEyebrow: "2 août 2027 · Éclipse solaire totale en Égypte",
  heroLead:
    "Portez des lunettes d'éclipse certifiées ISO 12312-2 pendant chaque phase partielle. Ne les retirez que durant la totalité, et uniquement dans la bande de totalité.",
  primaryCta: "Voir les circuits éclipse",
  secondaryCta: "Organiser votre voyage",
  heroFacts: [
    { label: "Date de l'éclipse totale", value: "2 août 2027" },
    { label: "Norme de filtre requise", value: "ISO 12312-2" },
    { label: "Totalité maximale à Louxor", value: "~6m 22s" },
    { label: "Meilleure zone d'observation", value: "Louxor & vallée du Nil" },
  ],
  cmsTitle: "Guide officiel d'observation",
  galleryTitle: "Galerie d'observation",
  phasesTitle: "Les 5 phases de l'éclipse",
  phasesIntro:
    "La protection des yeux dépend de la phase exacte de l'éclipse et de votre emplacement en Égypte. Suivez ces cinq étapes du premier au dernier contact.",
  phases: [
    {
      phase: "first-contact",
      title: "1. Début de l'éclipse partielle",
      safety: "Lunettes PORTÉES",
      isTotalityOff: false,
      detail: "La Lune commence à mordre le disque solaire. Gardez vos lunettes ISO 12312-2 pour toute observation directe.",
    },
    {
      phase: "crescent",
      title: "2. Approche de la totalité",
      safety: "Lunettes PORTÉES",
      isTotalityOff: false,
      detail: "Le Soleil devient un fin croissant et la lumière baisse, mais la portion visible reste dangereuse pour la rétine.",
    },
    {
      phase: "totality",
      title: "3. Totalité (bande de Louxor uniquement)",
      safety: "Sans lunettes · Totalité uniquement",
      isTotalityOff: true,
      detail: "Uniquement dans la bande de totalité et lorsque le Soleil est entièrement masqué. Hors de cette zone, gardez les lunettes 100 % du temps.",
    },
    {
      phase: "diamond-ring",
      title: "4. Troisième contact / Bague de diamant",
      safety: "Lunettes PORTÉES",
      isTotalityOff: false,
      detail: "Dès que le premier éclat de lumière réapparaît, remettez immédiatement vos lunettes d'éclipse.",
    },
    {
      phase: "fourth-contact",
      title: "5. Fin de l'éclipse partielle",
      safety: "Lunettes PORTÉES",
      isTotalityOff: false,
      detail: "Conservez vos lunettes durant toute la phase de sortie jusqu'à ce que la Lune quitte le Soleil.",
    },
  ],
  isoTitle: "Liste de contrôle ISO 12312-2",
  isoIntro:
    "Vérifiez la certification et l'état physique de vos lunettes avant le départ puis juste avant l'observation.",
  isoSteps: [
    "Vérifiez la mention ISO 12312-2 ainsi que le nom et l'adresse du fabricant sur la monture.",
    "Examinez chaque filtre devant une lampe vive pour détecter rayures, micro-trous, plis ou décollement.",
    "Test en intérieur : à travers les lunettes, l'éclairage ambiant doit rester invisible ; seules les sources très intenses apparaissent.",
    "Assurez un bon ajustement (y compris par-dessus des lunettes de vue) et surveillez les enfants en permanence.",
  ],
  safeTitle: "Méthodes sûres et à éviter",
  safeHeading: "Méthodes sûres",
  unsafeHeading: "Jamais sûr pour observer le Soleil",
  safeItems: [
    "Lunettes d'éclipse certifiées ISO 12312-2",
    "Visionneuses solaires conformes ISO 12312-2",
    "Méthodes de projection indirecte",
  ],
  unsafeItems: [
    "Lunettes de soleil ordinaires ou polarisées",
    "Verre fumé, plastique teinté ou CD",
    "Films radiographiques ou photographiques exposés",
    "Appareil photo, téléobjectif, jumelles ou télescope sans filtre",
  ],
  opticsTitle: "Sécurité optique et photo",
  opticsWarning:
    "Ne regardez jamais dans un appareil photo, un téléobjectif de téléphone, des jumelles ou un télescope sans filtre solaire fixé à l'avant de l'objectif, même avec des lunettes d'éclipse.",
  regionsTitle: "Zones d'observation en Égypte le 2 août 2027",
  regionsIntro:
    "Seule la bande de totalité connaît l'obscurité complète. Ailleurs en Égypte, l'éclipse reste partielle et exige le port continu des lunettes.",
  regionColHeader: "Région en Égypte",
  eclipseTypeColHeader: "Type d'éclipse",
  glassesRuleColHeader: "Règle pour les lunettes",
  regions: [
    { name: "Louxor & Karnak", type: "Bande de totalité (~6m 22s)", glasses: "Retrait uniquement pendant la totalité", isTotalityPath: true },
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
  faqIntro: "Réponses essentielles sur la norme ISO 12312-2, la photographie et l'observation en Égypte.",
  faqs: [
    { q: "Que signifie la norme ISO 12312-2 ?", a: "C'est la norme internationale définissant les exigences de sécurité optique pour l'observation directe du Soleil." },
    { q: "Puis-je porter des lunettes d'éclipse sur mes lunettes de vue ?", a: "Oui, placez les lunettes d'éclipse par-dessus vos verres correcteurs sans les retirer." },
    { q: "Quelle est la durée de vie de lunettes d'éclipse ?", a: "Inspectez le filtre avant chaque usage et jetez toute paire rayée, pliée ou percée." },
    { q: "Les lunettes d'éclipse conviennent-elles aux enfants ?", a: "Oui, avec une monture bien ajustée et sous la surveillance constante d'un adulte." },
    { q: "Peut-on photographier l'éclipse avec un smartphone ?", a: "Uniquement avec un filtre solaire adapté devant l'objectif pour les phases partielles ; ne visez jamais à travers une optique non filtrée." },
    { q: "Comment organiser un voyage éclipse 2027 avec Sun Pyramids Tours ?", a: "Parcourez nos circuits dédiés ou contactez nos conseillers au Caire pour un programme personnalisé." },
  ],
  inquiryTitle: "Préparez votre voyage Éclipse d'août 2027",
  inquiryIntro: "Contactez notre équipe locale en Égypte pour vos transferts à Louxor, croisières sur le Nil ou demandes privées.",
};

const de: SolarEclipseGlassesCopy = {
  fallbackTitle: "Sonnenfinsternis-Brillen für Ägypten 2027",
  heroEyebrow: "2. August 2027 · Totale Sonnenfinsternis in Ägypten",
  heroLead:
    "Tragen Sie während jeder partiellen Phase zertifizierte ISO-12312-2-Brillen. Nehmen Sie sie nur während der Totalität ab – und nur innerhalb der Totalitätszone.",
  primaryCta: "Sonnenfinsternis-Touren ansehen",
  secondaryCta: "Reise planen",
  heroFacts: [
    { label: "Datum der Finsternis", value: "2. Aug. 2027" },
    { label: "Erforderliche Norm", value: "ISO 12312-2" },
    { label: "Maximale Totalität in Luxor", value: "~6m 22s" },
    { label: "Beste Beobachtungszone", value: "Luxor & Niltal" },
  ],
  cmsTitle: "Offizielle Beobachtungshinweise",
  galleryTitle: "Bildergalerie",
  phasesTitle: "Die 5 Phasen der Sonnenfinsternis",
  phasesIntro:
    "Die richtige Augensicherheit hängt von der jeweiligen Phase und Ihrem Standort in Ägypten ab.",
  phases: [
    { phase: "first-contact", title: "1. Beginn der partiellen Phase", safety: "Brille AUF", isTotalityOff: false, detail: "Der Mond berührt erstmals den Sonnenrand. Tragen Sie bei jedem Blick eine ISO-12312-2-Brille." },
    { phase: "crescent", title: "2. Annäherung an die Totalität", safety: "Brille AUF", isTotalityOff: false, detail: "Die Sonne schrumpft zu einer schmalen Sichel, doch das verbleibende Licht bleibt gefährlich für die Augen." },
    { phase: "totality", title: "3. Totalität (nur Totalitätszone Luxor)", safety: "Brille AB · Nur Totalität", isTotalityOff: true, detail: "Nur in der Totalitätszone und nur solange die Sonne zu 100 % bedeckt ist. Außerhalb der Zone bleibt die Brille durchgehend AUF." },
    { phase: "diamond-ring", title: "4. Dritter Kontakt / Diamantring", safety: "Brille AUF", isTotalityOff: false, detail: "Sobald der erste helle Sonnenstrahl wieder aufblitzt, setzen Sie die Brille sofort wieder auf." },
    { phase: "fourth-contact", title: "5. Ende der partiellen Phase", safety: "Brille AUF", isTotalityOff: false, detail: "Behalten Sie die Schutzbrille auf, bis der Mond die Sonnenscheibe vollständig verlassen hat." },
  ],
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
  opticsWarning:
    "Blicken Sie niemals durch eine ungefilterte Kamera, ein Smartphone-Teleobjektiv, ein Fernglas oder ein Teleskop – auch nicht mit aufgesetzter Finsternisbrille. Verwenden Sie stets einen Front-Sonnenfilter.",
  regionsTitle: "Beobachtungsregionen in Ägypten (2. August 2027)",
  regionsIntro: "Nur innerhalb der Totalitätszone wird die Sonne vollständig bedeckt. In allen anderen Regionen Ägyptens bleibt die Brille dauerhaft auf.",
  regionColHeader: "Region in Ägypten",
  eclipseTypeColHeader: "Art der Finsternis",
  glassesRuleColHeader: "Brillen-Regel",
  regions: [
    { name: "Luxor & Karnak", type: "Totalitätszone (~6m 22s)", glasses: "Brille nur während Totalität AB", isTotalityPath: true },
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
  faqIntro: "Wichtige Antworten zu ISO 12312-2, Fotografie und den Regionen in Ägypten.",
  faqs: [
    { q: "Was bedeutet ISO 12312-2?", a: "Es ist die internationale Sicherheitsnorm für Filter zur direkten Beobachtung der Sonne." },
    { q: "Kann ich die Brille über meiner Sehbrille tragen?", a: "Ja, setzen Sie die Finsternisbrille einfach vor Ihre reguläre Sehbrille." },
    { q: "Wie lange sind Finsternisbrillen haltbar?", a: "Prüfen Sie die Folie vor jeder Nutzung; beschädigte oder verkratzte Brillen müssen entsorgt werden." },
    { q: "Sind die Brillen für Kinder geeignet?", a: "Ja, wenn sie passgenau sitzen und Kinder während aller partiellen Phasen beaufsichtigt werden." },
    { q: "Darf man mit dem Smartphone fotografieren?", a: "Nur mit einem geeigneten Front-Sonnenfilter bei partiellen Phasen; nutzen Sie niemals ungefilterte Optiken." },
    { q: "Wie plane ich meine Ägypten-Reise 2027 mit Sun Pyramids Tours?", a: "Wählen Sie eine der aktuellen Touren aus oder senden Sie uns Ihre Wunschdaten für eine maßgeschneiderte Route." },
  ],
  inquiryTitle: "Planen Sie Ihre Reise zur Sonnenfinsternis 2027",
  inquiryIntro: "Unser Team in Ägypten unterstützt Sie bei Logistik in Luxor, Nilkreuzfahrten und privaten Gruppenreisen.",
};

const it: SolarEclipseGlassesCopy = {
  fallbackTitle: "Occhiali per eclissi per l'Egitto 2027",
  heroEyebrow: "2 agosto 2027 · Eclissi solare totale in Egitto",
  heroLead:
    "Indossa occhiali certificati ISO 12312-2 durante ogni fase parziale. Rimuovili solo durante la totalità e solo all'interno della fascia di totalità.",
  primaryCta: "Vedi tour eclissi",
  secondaryCta: "Crea il tuo viaggio",
  heroFacts: [
    { label: "Data dell'eclissi totale", value: "2 ago 2027" },
    { label: "Standard filtro richiesto", value: "ISO 12312-2" },
    { label: "Totalità massima a Luxor", value: "~6m 22s" },
    { label: "Zona migliore", value: "Luxor e Valle del Nilo" },
  ],
  cmsTitle: "Guida ufficiale all'osservazione",
  galleryTitle: "Galleria dell'evento",
  phasesTitle: "Le 5 fasi dell'eclissi",
  phasesIntro:
    "La sicurezza degli occhi dipende dalla fase dell'eclissi e dalla località in Egitto in cui ti trovi.",
  phases: [
    { phase: "first-contact", title: "1. Inizio fase parziale", safety: "Occhiali INDOSSATI", isTotalityOff: false, detail: "La Luna tocca il bordo del Sole. Indossa occhiali ISO 12312-2 per ogni osservazione." },
    { phase: "crescent", title: "2. Avvicinamento alla totalità", safety: "Occhiali INDOSSATI", isTotalityOff: false, detail: "Il Sole diventa una falce sottile, ma la luce residua può comunque danneggiare la vista." },
    { phase: "totality", title: "3. Totalità (solo fascia di Luxor)", safety: "Senza occhiali · Solo totalità", isTotalityOff: true, detail: "Solo dentro la fascia di totalità e solo finché il Sole è coperto al 100%. Fuori dalla fascia, occhiali sempre INDOSSATI." },
    { phase: "diamond-ring", title: "4. Terzo contatto / Anello di diamante", safety: "Occhiali INDOSSATI", isTotalityOff: false, detail: "Appena riappare il primo raggio di luce solare, rimetti subito gli occhiali." },
    { phase: "fourth-contact", title: "5. Fine fase parziale", safety: "Occhiali INDOSSATI", isTotalityOff: false, detail: "Mantieni gli occhiali fino al termine completo del passaggio lunare." },
  ],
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
  opticsWarning:
    "Non guardare mai attraverso fotocamere, teleobiettivi, binocoli o telescopi senza filtro solare frontale, nemmeno indossando gli occhiali per eclissi.",
  regionsTitle: "Aree di osservazione in Egitto (2 agosto 2027)",
  regionsIntro: "Solo nella fascia di totalità il Sole è completamente oscurato. Nel resto dell'Egitto gli occhiali restano sempre indossati.",
  regionColHeader: "Regione in Egitto",
  eclipseTypeColHeader: "Tipo di eclissi",
  glassesRuleColHeader: "Regola occhiali",
  regions: [
    { name: "Luxor e Karnak", type: "Fascia di totalità (~6m 22s)", glasses: "Rimozione solo durante la totalità", isTotalityPath: true },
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
  faqIntro: "Risposte pratiche su standard ISO 12312-2, fotografia e visione in Egitto.",
  faqs: [
    { q: "Cosa significa ISO 12312-2?", a: "È lo standard internazionale di sicurezza ottica per i filtri destinati all'osservazione diretta del Sole." },
    { q: "Posso indossarli sopra gli occhiali da vista?", a: "Sì, appoggiali davanti ai tuoi occhiali da vista senza toglierli." },
    { q: "Quanto durano gli occhiali per eclissi?", a: "Controlla i filtri prima di ogni uso ed elimina qualsiasi paio graffiato, piegato o forato." },
    { q: "Sono sicuri per i bambini?", a: "Sì, se ben aderenti e sempre sotto la supervisione di un adulto." },
    { q: "È sicuro fotografare con il telefono?", a: "Solo con filtro solare frontale per le fasi parziali; mai attraverso ottiche prive di filtro." },
    { q: "Come pianifico il viaggio eclissi 2027 con Sun Pyramids Tours?", a: "Esplora i tour dal vivo o contatta i nostri specialisti locali per un programma su misura." },
  ],
  inquiryTitle: "Organizza il tuo viaggio Eclissi agosto 2027",
  inquiryIntro: "Contatta il nostro team in Egitto per logistica a Luxor, crociere sul Nilo o viaggi privati.",
};

const pt: SolarEclipseGlassesCopy = {
  fallbackTitle: "Óculos de eclipse para o Egito 2027",
  heroEyebrow: "2 de agosto de 2027 · Eclipse solar total no Egito",
  heroLead:
    "Use óculos certificados ISO 12312-2 em todas as fases parciais. Só retire durante a totalidade, e somente se estiver dentro da faixa de totalidade.",
  primaryCta: "Ver passeios do eclipse",
  secondaryCta: "Planejar viagem",
  heroFacts: [
    { label: "Data do eclipse total", value: "2 ago 2027" },
    { label: "Norma de filtro exigida", value: "ISO 12312-2" },
    { label: "Totalidade máxima em Luxor", value: "~6m 22s" },
    { label: "Melhor rota de observação", value: "Luxor e Vale do Nilo" },
  ],
  cmsTitle: "Guia oficial de observação",
  galleryTitle: "Galeria do eclipse",
  phasesTitle: "As 5 fases de observação",
  phasesIntro:
    "A proteção ocular depende da fase exata do eclipse e da cidade do Egito onde você estiver.",
  phases: [
    { phase: "first-contact", title: "1. Início do eclipse parcial", safety: "Óculos COLOCADOS", isTotalityOff: false, detail: "A Lua toca a borda do Sol. Mantenha os óculos ISO 12312-2 em qualquer observação." },
    { phase: "crescent", title: "2. Aproximação da totalidade", safety: "Óculos COLOCADOS", isTotalityOff: false, detail: "O Sol vira um fino crescente, mas a luz restante ainda pode causar danos oculares." },
    { phase: "totality", title: "3. Totalidade (apenas faixa de Luxor)", safety: "Sem óculos · Só totalidade", isTotalityOff: true, detail: "Somente na faixa de totalidade e enquanto o Sol estiver 100% encoberto. Fora dela, use óculos 100% do tempo." },
    { phase: "diamond-ring", title: "4. Terceiro contato / Anel de diamante", safety: "Óculos COLOCADOS", isTotalityOff: false, detail: "No instante em que o primeiro brilho solar reaparecer, recoloque os óculos imediatamente." },
    { phase: "fourth-contact", title: "5. Fim do eclipse parcial", safety: "Óculos COLOCADOS", isTotalityOff: false, detail: "Mantenha os óculos até a Lua deixar completamente o disco solar." },
  ],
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
  opticsWarning:
    "Nunca olhe através de câmeras, teleobjetivas de celular, binóculos ou telescópios sem filtro solar frontal — mesmo usando óculos de eclipse.",
  regionsTitle: "Regiões de observação no Egito (2 de agosto de 2027)",
  regionsIntro: "Somente a faixa de totalidade terá escuridão total. Nas demais cidades do Egito, os óculos permanecem o tempo todo.",
  regionColHeader: "Região no Egito",
  eclipseTypeColHeader: "Tipo de eclipse",
  glassesRuleColHeader: "Regra dos óculos",
  regions: [
    { name: "Luxor e Karnak", type: "Faixa de totalidade (~6m 22s)", glasses: "Retirar apenas na totalidade", isTotalityPath: true },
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
  faqIntro: "Respostas práticas sobre a norma ISO 12312-2, fotografia e observação no Egito.",
  faqs: [
    { q: "O que significa ISO 12312-2?", a: "É o padrão internacional de segurança para filtros destinados à observação direta do Sol." },
    { q: "Posso usar sobre óculos de grau?", a: "Sim, coloque os óculos de eclipse diretamente sobre seus óculos de grau." },
    { q: "Qual é a durabilidade dos óculos?", a: "Inspecione antes de cada uso; descarte qualquer par riscado, amassado ou perfurado." },
    { q: "São seguros para crianças?", a: "Sim, com ajuste firme ao rosto e supervisão constante de um adulto." },
    { q: "Posso fotografar com celular?", a: "Apenas com filtro solar frontal específico para as fases parciais; nunca mire com ópticas sem filtro." },
    { q: "Como planejar minha viagem de 2027 com a Sun Pyramids Tours?", a: "Explore os passeios do eclipse ou fale com nossos especialistas locais no Cairo." },
  ],
  inquiryTitle: "Planeje sua viagem para o Eclipse de agosto de 2027",
  inquiryIntro: "Fale com nossa equipe local no Egito para logística em Luxor, cruzeiros no Nilo ou roteiros privados.",
};

const es: SolarEclipseGlassesCopy = {
  fallbackTitle: "Gafas de eclipse para Egipto 2027",
  heroEyebrow: "2 de agosto de 2027 · Eclipse solar total en Egipto",
  heroLead:
    "Usa gafas certificadas ISO 12312-2 en todas las fases parciales. Retíralas solo durante la totalidad y únicamente dentro de la franja de totalidad.",
  primaryCta: "Ver tours del eclipse",
  secondaryCta: "Organiza tu viaje",
  heroFacts: [
    { label: "Fecha del eclipse total", value: "2 ago 2027" },
    { label: "Norma de filtro exigida", value: "ISO 12312-2" },
    { label: "Totalidad máxima en Luxor", value: "~6m 22s" },
    { label: "Mejor zona de observación", value: "Luxor y Valle del Nilo" },
  ],
  cmsTitle: "Guía oficial de observación",
  galleryTitle: "Galería del eclipse",
  phasesTitle: "Las 5 fases de observación",
  phasesIntro:
    "La protección ocular depende de la fase exacta del eclipse y del lugar de Egipto en el que te encuentres.",
  phases: [
    { phase: "first-contact", title: "1. Inicio del eclipse parcial", safety: "Gafas PUESTAS", isTotalityOff: false, detail: "La Luna toca el borde del Sol. Mantén las gafas ISO 12312-2 en todo momento." },
    { phase: "crescent", title: "2. Acercándose a la totalidad", safety: "Gafas PUESTAS", isTotalityOff: false, detail: "El Sol se reduce a un fino creciente, pero la luz restante sigue siendo peligrosa para la vista." },
    { phase: "totality", title: "3. Totalidad (solo franja de Luxor)", safety: "Sin gafas · Solo totalidad", isTotalityOff: true, detail: "Solo dentro de la franja de totalidad y mientras el Sol esté cubierto al 100%. Fuera de la franja, gafas PUESTAS el 100% del tiempo." },
    { phase: "diamond-ring", title: "4. Tercer contacto / Anillo de diamante", safety: "Gafas PUESTAS", isTotalityOff: false, detail: "En cuanto reaparezca el primer destello solar, vuelve a ponerte las gafas de inmediato." },
    { phase: "fourth-contact", title: "5. Fin del eclipse parcial", safety: "Gafas PUESTAS", isTotalityOff: false, detail: "Conserva las gafas hasta que la Luna abandone por completo el disco solar." },
  ],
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
  opticsWarning:
    "Nunca mires a través de una cámara, teleobjetivo móvil, prismáticos o telescopio sin filtro solar frontal, ni siquiera llevando gafas de eclipse.",
  regionsTitle: "Regiones de observación en Egipto (2 de agosto de 2027)",
  regionsIntro: "Solo la franja de totalidad experimenta oscuridad total. En el resto de Egipto las gafas deben llevarse puestas continuamente.",
  regionColHeader: "Región en Egipto",
  eclipseTypeColHeader: "Tipo de eclipse",
  glassesRuleColHeader: "Norma de gafas",
  regions: [
    { name: "Luxor y Karnak", type: "Franja de totalidad (~6m 22s)", glasses: "Retirar solo durante la totalidad", isTotalityPath: true },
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
  faqIntro: "Respuestas prácticas sobre la norma ISO 12312-2, fotografía y observación en Egipto.",
  faqs: [
    { q: "¿Qué significa ISO 12312-2?", a: "Es la norma internacional que regula la seguridad óptica de las gafas para observar el Sol directamente." },
    { q: "¿Puedo usarlas sobre mis gafas graduadas?", a: "Sí, colócalas delante de tus gafas habituales sin quitarlas." },
    { q: "¿Cuánto duran las gafas de eclipse?", a: "Revísalas antes de cada uso; desecha cualquier par rayado, doblado o perforado." },
    { q: "¿Son seguras para niños?", a: "Sí, siempre que ajusten bien y haya supervisión adulta continua." },
    { q: "¿Es seguro fotografiar con el teléfono?", a: "Solo con un filtro solar frontal adecuado durante las fases parciales; nunca uses ópticas sin filtro." },
    { q: "¿Cómo planifico mi viaje de 2027 con Sun Pyramids Tours?", a: "Explora nuestros tours del eclipse o escribe a nuestros especialistas en El Cairo." },
  ],
  inquiryTitle: "Planifica tu viaje del Eclipse de agosto 2027",
  inquiryIntro: "Habla con nuestro equipo local en Egipto para logística en Luxor, cruceros por el Nilo o grupos privados.",
};

const zh: SolarEclipseGlassesCopy = {
  fallbackTitle: "2027年埃及日食眼镜",
  heroEyebrow: "2027年8月2日 · 埃及日全食",
  heroLead:
    "在所有偏食阶段务必佩戴符合 ISO 12312-2 标准的日食眼镜。仅在全食阶段且位于全食带内时，才可短暂摘下眼镜直接观赏。",
  primaryCta: "查看日食行程",
  secondaryCta: "定制您的行程",
  heroFacts: [
    { label: "日全食日期", value: "2027年8月2日" },
    { label: "认证安全标准", value: "ISO 12312-2" },
    { label: "卢克索最长全食", value: "约 6分22秒" },
    { label: "最佳观测地带", value: "卢克索与尼罗河谷" },
  ],
  cmsTitle: "官方观测指南",
  galleryTitle: "日食观测图库",
  phasesTitle: "日食五阶段佩戴指南",
  phasesIntro: "科学护眼取决于当前所处的日食阶段以及您在埃及的观测位置。请严格按以下五个阶段执行。",
  phases: [
    { phase: "first-contact", title: "1. 初亏（偏食开始）", safety: "全程佩戴眼镜", isTotalityOff: false, detail: "月球边缘开始遮挡太阳。任何直视太阳的时刻都必须佩戴 ISO 12312-2 日食眼镜。" },
    { phase: "crescent", title: "2. 接近全食", safety: "全程佩戴眼镜", isTotalityOff: false, detail: "太阳缩窄为弯月状，环境亮度明显下降，但未遮蔽的日面依然足以灼伤视网膜。" },
    { phase: "totality", title: "3. 食甚 / 全食（仅限卢克索全食带）", safety: "仅全食阶段可摘下", isTotalityOff: true, detail: "仅限全食带内且太阳被 100% 完全遮挡期间可肉眼观赏日冕。全食带以外地区必须 100% 全程佩戴眼镜。" },
    { phase: "diamond-ring", title: "4. 生光 / 钻石环", safety: "立即戴回眼镜", isTotalityOff: false, detail: "一旦太阳边缘重新出现第一道强光，请立即戴回日食眼镜。" },
    { phase: "fourth-contact", title: "5. 复圆（偏食结束）", safety: "全程佩戴眼镜", isTotalityOff: false, detail: "在剩余偏食阶段保持佩戴日食眼镜，直到月球完全离开太阳圆面。" },
  ],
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
  opticsWarning:
    "即使已佩戴日食眼镜，也绝不可透过未加装滤光片的相机、手机长焦镜头、双筒或天文望远镜直视太阳；必须在镜头前端加装专用太阳滤光片。",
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
  faqIntro: "关于 ISO 12312-2 标准、摄影安全及埃及行程规划的实用解答。",
  faqs: [
    { q: "ISO 12312-2 代表什么？", a: "这是针对直接观测太阳所用滤光镜片透光率与安全性的国际标准。" },
    { q: "日食眼镜可以戴在近视眼镜外面吗？", a: "可以，请直接将日食眼镜戴在您的近视或远视眼镜外侧。" },
    { q: "日食眼镜能保存多久？", a: "每次使用前都应检查滤光膜；如有针孔、划痕或折损请立即丢弃。" },
    { q: "儿童可以佩戴日食眼镜吗？", a: "可以，需选择贴合面部的尺寸并在成人全程监护下使用。" },
    { q: "可以用手机或相机拍摄日食吗？", a: "偏食阶段仅可在镜头前端安装专用太阳滤光片后拍摄，切勿透过无滤光光学取景器直视。" },
    { q: "如何通过 Sun Pyramids Tours 规划2027年埃及日食之旅？", a: "浏览日食专题行程，或联系我们的开罗当地顾问定制私人或团队路线。" },
  ],
  inquiryTitle: "规划您的2027年8月日食之旅",
  inquiryIntro: "联系我们在埃及的本地团队，咨询卢克索观测安排、尼罗河游轮及私人定制服务。",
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
