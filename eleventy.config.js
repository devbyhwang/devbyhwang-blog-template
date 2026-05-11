const fs = require("fs");
const path = require("path");
const { DateTime } = require("luxon");

const DEFAULT_CATEGORY = "notes";

const loadEnv = () => {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  content.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) return;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  });
};

const slugify = (value) => {
  if (!value) return "";
  return value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9가-힣\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

const normalizePostPath = (value) => {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";
  const withSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withSlash.replace(/\/+/g, "/");
};

const jsonScript = (value) =>
  JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");

const isValidAdSlot = (slot) => {
  if (typeof slot !== "string") return false;
  const normalized = slot.trim();
  return Boolean(normalized && normalized !== "0000000000");
};

const buildInlineAdMarkup = ({ isEnabled, client, slot }) => {
  if (isEnabled) {
    return `\n<div class="ad-shell ad-shell-inline" data-inline-ad-slot="1" aria-label="Advertisement">\n  <ins class="adsbygoogle" style="display:block" data-ad-client="${client}" data-ad-slot="${slot}" data-ad-format="auto" data-full-width-responsive="true"></ins>\n</div>`;
  }

  return `\n<div class="ad-shell ad-shell-inline" data-inline-ad-slot="1" aria-label="Advertisement">\n  <div class="ad-placeholder">Ad placeholder. Configure Google AdSense settings to enable ads.</div>\n</div>`;
};

const injectInlineAds = (html, site, env, options = {}) => {
  if (typeof html !== "string" || !html.includes("</p>")) return html;

  const minParagraphs = Math.max(1, Number(options.minParagraphs || 10));
  const paragraphsPerAd = Math.max(1, Number(options.paragraphsPerAd || 10));
  const maxAds = Math.max(1, Number(options.maxAds || 3));
  const paragraphCount = (html.match(/<\/p>/gi) || []).length;
  if (paragraphCount < minParagraphs) return html;

  const targetAds = Math.min(maxAds, Math.floor(paragraphCount / paragraphsPerAd));
  if (targetAds < 1) return html;

  const positions = [];
  for (let i = 1; i <= targetAds; i += 1) {
    positions.push(Math.floor((i * paragraphCount) / (targetAds + 1)) || 1);
  }

  const defaultSlot = site?.googleAds?.defaultSlot || "";
  const adMarkup = buildInlineAdMarkup({
    isEnabled: Boolean(
      site?.features?.ads &&
        site?.googleAds?.enable &&
        site?.googleAds?.client &&
        env?.isProd &&
        isValidAdSlot(defaultSlot)
    ),
    client: site?.googleAds?.client || "",
    slot: defaultSlot,
  });
  const insertAfter = new Set(positions);

  let paragraphIndex = 0;
  return html.replace(/<\/p>/gi, (match) => {
    paragraphIndex += 1;
    return insertAfter.has(paragraphIndex) ? `${match}${adMarkup}` : match;
  });
};

module.exports = function (eleventyConfig) {
  loadEnv();

  eleventyConfig.addPassthroughCopy({ "src/assets/base-ui.js": "assets/base-ui.js" });
  eleventyConfig.addPassthroughCopy({ "src/assets/ads-init.js": "assets/ads-init.js" });
  eleventyConfig.addPassthroughCopy({ "src/assets/playground-bottom-ad.css": "assets/playground-bottom-ad.css" });
  eleventyConfig.addPassthroughCopy({ "src/assets/playground-bottom-ad.js": "assets/playground-bottom-ad.js" });
  eleventyConfig.addPassthroughCopy({ "src/assets/icons": "assets/icons" });
  eleventyConfig.addPassthroughCopy({ "src/styles": "styles" });
  eleventyConfig.addPassthroughCopy({ "src/demos": "playground" });
  eleventyConfig.addPassthroughCopy({ "src/ads.txt": "ads.txt" });
  eleventyConfig.addWatchTarget("src/styles");
  eleventyConfig.addWatchTarget("src/demos");
  eleventyConfig.ignores.add("src/demos/**");

  eleventyConfig.addFilter("slugify", slugify);
  eleventyConfig.addFilter("readableDate", (dateObj, format = "yyyy.MM.dd") =>
    DateTime.fromJSDate(dateObj, { zone: "utc" }).toFormat(format)
  );
  eleventyConfig.addFilter("isoDate", (dateObj) =>
    DateTime.fromJSDate(dateObj, { zone: "utc" }).toISODate()
  );
  eleventyConfig.addFilter("head", (items, count) =>
    Array.isArray(items) ? items.slice(0, count) : []
  );
  eleventyConfig.addFilter("jsonScript", jsonScript);
  eleventyConfig.addFilter("injectInlineAds", (html, site, env, options = {}) =>
    injectInlineAds(html, site, env, options)
  );

  const getPosts = (collectionApi) =>
    collectionApi
      .getFilteredByGlob("src/posts/**/*.{md,njk}")
      .sort((a, b) => b.date - a.date);

  eleventyConfig.addCollection("posts", getPosts);

  eleventyConfig.addCollection("categoryList", (collectionApi) => {
    const posts = getPosts(collectionApi);
    const configured = require("./src/_data/site").categories || [];
    const grouped = {};
    configured.forEach((category) => {
      grouped[category.key] = [];
    });
    posts.forEach((post) => {
      const key = post.data.category || DEFAULT_CATEGORY;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(post);
    });

    const configuredKeys = configured.map((category) => category.key);
    const extraKeys = Object.keys(grouped).filter((key) => !configuredKeys.includes(key)).sort();
    return [...configuredKeys, ...extraKeys].map((key) => {
      const configuredCategory = configured.find((category) => category.key === key);
      return {
        key,
        name: configuredCategory ? configuredCategory.name : key,
        count: grouped[key] ? grouped[key].length : 0,
      };
    });
  });

  eleventyConfig.addFilter("postsByCategory", (posts, category) => {
    if (!Array.isArray(posts)) return [];
    const categoryKey = typeof category === "string" ? category : category?.key;
    if (!categoryKey) return [];
    return posts.filter((post) => (post.data.category || DEFAULT_CATEGORY) === categoryKey);
  });

  eleventyConfig.addFilter("relatedPosts", (posts, currentUrl, limit = 4) => {
    if (!Array.isArray(posts)) return [];
    const normalizedCurrentUrl = normalizePostPath(currentUrl);
    return posts
      .filter((post) => normalizePostPath(post?.url) !== normalizedCurrentUrl)
      .slice(0, Math.max(0, Number(limit) || 4));
  });

  eleventyConfig.addFilter("sitemapFilter", (items) => {
    if (!Array.isArray(items)) return [];
    return items.filter((item) => {
      if (!item?.url) return false;
      if (item.data?.sitemap === false) return false;
      return item.url !== "/sitemap.xml" && item.url !== "/robots.txt";
    });
  });

  return {
    pathPrefix: process.env.PATH_PREFIX || "/",
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site",
    },
    templateFormats: ["njk", "md", "html"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
    dataTemplateEngine: "njk",
  };
};
