// The one list of pages on the site. The menu, the mobile dock, the URLs, the
// search-box commands and the search-engine pages (scripts/seo) all read it.
// To add a page: add an entry here and create its file in src/pages/.
// To remove a page: delete its entry here and its file.

const STATEMENT =
    "Dorus Kleijne maakt onverstaanbaar, intellectueel, eclectisch en interdisciplinair werk. Doormiddel van sci-fi ontstaan ruizige ervaringen, die inherent queer zijn.";
const TAGLINE = "Sci-fi als taal. Queer als basishouding.";
const PRIVACY_DESCRIPTION =
    "Privacyverklaring & colofon van sisyfuz.com. Géén trackers, géén cookies van derden: alleen het minimum aan technische data.";

// Each entry:
//   key          the URL ("/work") and the word you type in the search box
//   title        browser tab and search-engine title
//   description  search-engine and social-card text
//   load         the page file to show (downloaded when the page is opened)
//   inMenu       true = link in the top menu
//   inDock       true = link in the bottom dock on phones
//   aliases      extra URLs that show the same page
// The order here is the order in the menu, the dock and the sitemap.
export const SECTIONS = [
    {
        // Shown at "/". It has no `load`: the home page is part of the first
        // download (see src/layout/SiteLayout.jsx) so it appears at once.
        key: "home",
        title: "sisyfuz — Dorus Kleijne",
        description: STATEMENT,
    },
    {
        key: "work",
        title: "Work — sisyfuz",
        description: `Werk van Dorus Kleijne (sisyfuz). ${TAGLINE}`,
        load: () => import("./pages/WorkPage.jsx"),
        inMenu: true,
        inDock: true,
    },
    {
        key: "archive",
        title: "Archive — sisyfuz",
        description: "Archief van alle projecten van Dorus Kleijne (sisyfuz).",
        load: () => import("./pages/ArchivePage.jsx"),
        inMenu: true,
        inDock: true,
    },
    {
        key: "about",
        title: "About — sisyfuz",
        description: `${STATEMENT} ${TAGLINE}`,
        load: () => import("./pages/AboutPage.jsx"),
        inMenu: true,
        inDock: true,
    },
    {
        key: "contact",
        title: "Contact — sisyfuz",
        description: "Voor vragen, samenwerkingen, residenties of dramaturgie: info@sisyfuz.com.",
        load: () => import("./pages/ContactPage.jsx"),
        inMenu: true,
        inDock: true,
    },
    {
        key: "press",
        title: "Press — sisyfuz",
        description: "\"Ik noem mezelf sisyfuz, omdat ik blijf proberen als Sisyphos.\" Pogingenteller: registreer een poging.",
        load: () => import("./pages/PressPage.jsx"),
        inMenu: true,
    },
    {
        key: "privacy", // linked from the footer
        title: "Privacy & Colofon — sisyfuz",
        description: PRIVACY_DESCRIPTION,
        load: () => import("./pages/PrivacyPage.jsx"),
        aliases: ["legal"],
    },
];
