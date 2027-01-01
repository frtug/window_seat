import { LEVELS } from "@/game/levels";
import { FAQ } from "./faq";
import { SITE_DESCRIPTION, SITE_NAME, SITE_UPDATED, SITE_URL } from "./site";

/** Facts about the game for search engines and AI assistants: https://schema.org */
const at = (path: string) => `${SITE_URL}${path}`;
const graph = (...items: object[]) => ({ "@context": "https://schema.org", "@graph": items });
const publisher = { "@type": "Organization", "@id": "https://cabon.in/#organization", name: "Cabon", url: "https://cabon.in" };

/** The path to a page below the front page. */
const breadcrumb = (...pages: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [[SITE_NAME, "/"] as const, ...pages].map(([name, path], n) => ({ "@type": "ListItem", position: n + 1, name, item: at(path) })),
});

export const homeJsonLd = (hasOnline: boolean) =>
  graph(
    publisher,
    { "@type": "WebSite", "@id": at("/#website"), url: at("/"), name: SITE_NAME, description: SITE_DESCRIPTION, inLanguage: "en", publisher: { "@id": publisher["@id"] } },
    {
      "@type": ["VideoGame", "WebApplication"],
      "@id": at("/#game"),
      name: SITE_NAME,
      url: at("/"),
      description: SITE_DESCRIPTION,
      image: at("/opengraph-image"),
      genre: ["Memory game", "Observation game", "Puzzle"],
      applicationCategory: "GameApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      gamePlatform: "Web browser",
      playMode: hasOnline ? ["SinglePlayer", "MultiPlayer"] : ["SinglePlayer"],
      numberOfPlayers: { "@type": "QuantitativeValue", minValue: 1, maxValue: hasOnline ? 5 : 1 },
      inLanguage: "en",
      isAccessibleForFree: true,
      dateModified: SITE_UPDATED,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@id": publisher["@id"] },
      hasPart: LEVELS.map((level) => ({ "@type": "WebPage", name: `${level.name}: ${level.place}`, url: at(`/ride/${level.vehicle}`) })),
    },
    { "@type": "FAQPage", "@id": at("/#questions"), mainEntity: FAQ.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) },
  );

export const howToJsonLd = () =>
  graph(breadcrumb(["How to play", "/how-to-play"]), {
    "@type": "HowTo",
    name: `How to play ${SITE_NAME}`,
    totalTime: "PT1M",
    step: [
      ["Watch", "Sit by the window for 30 seconds while things pass by. Notice what they are and what colour they are."],
      ["Remember", "When the ride ends, the view is gone. All you have is what you noticed."],
      ["Answer", "Say yes or no to each picture: did this thing, in this colour, really pass? About 70% right clears the stage."],
    ].map(([name, text], n) => ({ "@type": "HowToStep", position: n + 1, name, text })),
  });

export const pageJsonLd = (...pages: [name: string, path: string][]) => graph(breadcrumb(...pages));
