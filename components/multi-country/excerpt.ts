import { sanitizeHtml } from "@/lib/sanitize-html";

const punctuationEntities: Record<string, string> = {
  amp: "&", apos: "'", quot: '"', nbsp: " ", lt: "<", gt: ">",
  rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", hellip: "…",
  euro: "€", pound: "£", copy: "©", reg: "®", trade: "™", deg: "°", laquo: "«", raquo: "»", bull: "•",
};

const latinEntities: Record<string, string> = {
  Agrave: "À", agrave: "à", Aacute: "Á", aacute: "á", Acirc: "Â", acirc: "â",
  Atilde: "Ã", atilde: "ã", Auml: "Ä", auml: "ä", Aring: "Å", aring: "å",
  AElig: "Æ", aelig: "æ", Ccedil: "Ç", ccedil: "ç",
  Egrave: "È", egrave: "è", Eacute: "É", eacute: "é", Ecirc: "Ê", ecirc: "ê", Euml: "Ë", euml: "ë",
  Igrave: "Ì", igrave: "ì", Iacute: "Í", iacute: "í", Icirc: "Î", icirc: "î", Iuml: "Ï", iuml: "ï",
  Ntilde: "Ñ", ntilde: "ñ",
  Ograve: "Ò", ograve: "ò", Oacute: "Ó", oacute: "ó", Ocirc: "Ô", ocirc: "ô",
  Otilde: "Õ", otilde: "õ", Ouml: "Ö", ouml: "ö", Oslash: "Ø", oslash: "ø", OElig: "Œ", oelig: "œ",
  Ugrave: "Ù", ugrave: "ù", Uacute: "Ú", uacute: "ú", Ucirc: "Û", ucirc: "û", Uuml: "Ü", uuml: "ü",
  Yacute: "Ý", yacute: "ý", yuml: "ÿ", szlig: "ß",
};

function decodeEntitiesPass(text: string): string {
  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, key: string) => {
    if (!key.startsWith("#")) {
      return latinEntities[key] ?? punctuationEntities[key.toLowerCase()] ?? entity;
    }
    const hex = key[1].toLowerCase() === "x";
    const codePoint = Number.parseInt(key.slice(hex ? 2 : 1), hex ? 16 : 10);
    try { return String.fromCodePoint(codePoint); } catch { return entity; }
  });
}

/** Card previews are text: CMS links must never nest inside the card link. */
export function journeyExcerpt(html: string) {
  let decoded = sanitizeHtml(html).replace(/<[^>]*>/g, " ");
  for (let pass = 0; pass < 2; pass += 1) {
    const next = decodeEntitiesPass(decoded);
    if (next === decoded) break;
    decoded = next;
  }
  return decoded.replace(/\s+/g, " ").trim();
}
