import { LEVELS } from "@/game/levels";
import { LANGS, LANGUAGES, pathIn } from "@/i18n/languages";
import type { textIn } from "@/i18n/text";
import { SITE_NAME, SITE_UPDATED, SITE_URL } from "./site";

/** Facts about the game for search engines and AI assistants: https://schema.org */
type Text = ReturnType<typeof textIn>;
const at = (path: string) => `${SITE_URL}${path}`;
const graph = (...items: object[]) => ({ "@context": "https://schema.org", "@graph": items });
const publisher = { "@type": "Organization", "@id": "https://cabon.in/#organization", name: "Cabon", url: "https://cabon.in" };

/** The path to a page below the front page. */
const breadcrumb = (lang: Text["lang"], ...pages: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [[SITE_NAME, "/"] as const, ...pages].map(([name, path], n) => ({ "@type": "ListItem", position: n + 1, name, item: at(pathIn(lang, path)) })),
});

export const homeJsonLd = ({ lang, pages, ride, place }: Text, hasOnline: boolean) => {
  const home = at(pathIn(lang, "/"));
  return graph(
    publisher,
    { "@type": "WebSite", "@id": at("/#website"), url: at("/"), name: SITE_NAME, description: pages.description, inLanguage: LANGS.map((l) => LANGUAGES[l].tag), publisher: { "@id": publisher["@id"] } },
    {
      "@type": ["VideoGame", "WebApplication"],
      "@id": at("/#game"),
      name: SITE_NAME,
      url: home,
      description: pages.description,
      image: at(`/${lang}/opengraph-image`),
      genre: ["Memory game", "Observation game", "Puzzle"],
      applicationCategory: "GameApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      gamePlatform: "Web browser",
      playMode: hasOnline ? ["SinglePlayer", "MultiPlayer"] : ["SinglePlayer"],
      numberOfPlayers: { "@type": "QuantitativeValue", minValue: 1, maxValue: hasOnline ? 5 : 1 },
      inLanguage: LANGS.map((l) => LANGUAGES[l].tag),
      isAccessibleForFree: true,
      dateModified: SITE_UPDATED,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@id": publisher["@id"] },
      hasPart: LEVELS.map((level) => ({ "@type": "WebPage", name: `${ride(level)}: ${place(level)}`, url: at(pathIn(lang, `/ride/${level.vehicle}`)) })),
    },
    { "@type": "FAQPage", "@id": `${home}#questions`, inLanguage: LANGUAGES[lang].tag, mainEntity: pages.faq.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) },
  );
};

export const howToJsonLd = ({ lang, t, pages }: Text) =>
  graph(breadcrumb(lang, [t.howToPlay, "/how-to-play"]), {
    "@type": "HowTo",
    name: `${SITE_NAME}: ${t.howToPlay}`,
    inLanguage: LANGUAGES[lang].tag,
    totalTime: "PT1M",
    step: pages.howSteps.map(([name, text], n) => ({ "@type": "HowToStep", position: n + 1, name, text })),
  });

export const pageJsonLd = ({ lang }: Text, ...pages: [name: string, path: string][]) => graph(breadcrumb(lang, ...pages));
