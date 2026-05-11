const normalizeUrl = (value) => {
  if (!value) return "";
  return value.endsWith("/") ? value.slice(0, -1) : value;
};

const toBool = (value, fallback = false) => {
  if (value === undefined) return fallback;
  return value === "true";
};

const normalizeAdSlot = (value) => {
  if (typeof value !== "string") return "";
  return value.trim();
};

const env = process.env;

module.exports = {
  title: "DevByHwang Blog Template",
  tagline: "fork-ready Eleventy blog",
  description: "A fork-ready Eleventy blog template with posts, categories, and optional playground demos.",
  author: "Your Name",
  url: normalizeUrl(env.SITE_URL || "http://localhost:8080"),
  email: "",
  socials: {
    github: "",
    website: "",
    youtube: "",
    x: "",
  },
  features: {
    playground: true,
    ads: false,
  },
  categories: [
    { key: "notes", name: "Notes" },
    { key: "projects", name: "Projects" },
    { key: "ideas", name: "Ideas" },
  ],
  googleAds: {
    client: env.GOOGLE_ADS_CLIENT || "",
    enable: toBool(env.GOOGLE_ADS_ENABLE, false),
    defaultSlot: normalizeAdSlot(env.GOOGLE_ADS_SLOT_DEFAULT || ""),
    playgroundBottomSlot: normalizeAdSlot(env.GOOGLE_ADS_PLAYGROUND_BOTTOM_SLOT || ""),
  },
};
