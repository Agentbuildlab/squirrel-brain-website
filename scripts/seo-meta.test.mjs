// Locks the Dec 17, 2026 audit fixes: title <= 65, meta description <= 160,
// /mcp-docs canonical + social tags + JSON-LD, one terms H1, no pre-launch
// waitlist wording, and inbound links for the five previously orphaned URLs.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { marked } from "marked";
import test from "node:test";

const TITLE_MAX = 65;
const DESC_MAX = 160;
const chars = (value) => [...value].length;

function read(path) {
  return readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
}

test("landing titles and descriptions stay within search limits", () => {
  const landing = read("lib/landing-pages.ts");
  const blocks = [...landing.matchAll(/title: "([^"]+)",\n\s+description:\n\s+"([^"]+)",/g)];
  assert.equal(blocks.length, 18);
  for (const [, title, description] of blocks) {
    assert.ok(chars(title) <= TITLE_MAX, `${chars(title)} title: ${title}`);
    assert.ok(chars(description) <= DESC_MAX, `${chars(description)} description: ${description}`);
  }
});

test("page titles and meta descriptions stay within search limits", () => {
  const cases = [
    ["app/page.tsx", /absolute:\s*"([^"]+)"/, /description:\n\s+"([^"]+)"/],
    ["app/mcp/page.tsx", /absolute:\s*"([^"]+)"/, /description:\n\s+"([^"]+)"/],
    ["app/ai-agent-calendar/page.tsx", /const TITLE = "([^"]+)"/, /const DESCRIPTION =\n\s+"([^"]+)"/],
    ["app/demos/page.tsx", null, /description:\n\s+"([^"]+)"/],
    ["app/family/page.tsx", null, /description:\n\s+"([^"]+)"/],
    ["app/knowledge/page.tsx", /const TITLE = "([^"]+)"/, /const DESCRIPTION =\n\s+"([^"]+)"/],
    ["app/skills/page.tsx", null, /description:\n\s+"([^"]+)"/],
    ["app/squirrel-brain-vs-reminder-call-apps/page.tsx", /absolute:\s*"([^"]+)"/, /description:\n\s+"([^"]+)"/],
    ["lib/config.ts", null, /SITE_DESCRIPTION =\n\s+"([^"]+)"/],
    ["public/mcp-docs/index.html", /<title>([^<]+)<\/title>/, /<meta name="description" content="([^"]+)"/],
  ];
  for (const [path, titleRe, descRe] of cases) {
    const source = read(path);
    if (titleRe) {
      const title = source.match(titleRe)?.[1];
      assert.ok(title, `${path} title`);
      assert.ok(chars(title) <= TITLE_MAX, `${path} title ${chars(title)}: ${title}`);
    }
    const description = source.match(descRe)?.[1];
    assert.ok(description, `${path} description`);
    assert.ok(chars(description) <= DESC_MAX, `${path} description ${chars(description)}: ${description}`);
  }

  const answerTitles = [
    "AI Agent Events and Alarms on iPhone | Squirrel Brain",
    "Calendar AI Agents Can Update | Squirrel Brain",
    "Give an AI Assistant Calendar API Access | Squirrel Brain",
    `${read("app/calendar-mcp-server/page.tsx").match(/const H1 = "([^"]+)"/)[1]} | Squirrel Brain`,
  ];
  for (const title of answerTitles) {
    assert.ok(chars(title) <= TITLE_MAX, `${chars(title)} ${title}`);
  }
});

test("mcp-docs has a self-canonical, social tags, and valid JSON-LD", () => {
  const html = read("public/mcp-docs/index.html");
  assert.match(html, /<link rel="canonical" href="https:\/\/squirrelbrainapp.com\/mcp-docs" \/>/);
  for (const property of ["og:title", "og:description", "og:url", "og:type", "og:image"]) {
    assert.match(html, new RegExp(`property="${property}"`));
  }
  for (const name of ["twitter:card", "twitter:title", "twitter:description", "twitter:image"]) {
    assert.match(html, new RegExp(`name="${name}"`));
  }
  const raw = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(raw, "json-ld script");
  const data = JSON.parse(raw[1]);
  assert.equal(data["@context"], "https://schema.org");
  const types = data["@graph"].map((node) => node["@type"]);
  assert.deepEqual(types, ["WebPage", "TechArticle"]);
  assert.equal(data["@graph"][0].url, "https://squirrelbrainapp.com/mcp-docs");
});

test("terms have one H1 and legal copy drops the pre-launch waitlist", () => {
  for (const file of ["privacy-policy-final.md", "terms-of-use-final.md"]) {
    const source = read(`legal/${file}`);
    assert.equal(source, read(`public/legal/${file}`), `${file} copies differ`);
    assert.doesNotMatch(source, /waitlist/i);
    assert.doesNotMatch(source, /pre-launch/i);
    assert.match(source, /\$14\.99/);
    assert.match(source, /1-week free trial/);
  }
  const terms = read("legal/terms-of-use-final.md");
  const html = marked.parse(terms, { gfm: true, async: false });
  const h1 = [...html.matchAll(/<h1\b[^>]*>[\s\S]*?<\/h1>/g)].map((match) => match[0].replace(/<[^>]+>/g, "").trim());
  assert.deepEqual(h1, ["Terms of Use"]);
});

test("sitemap lastmod is 2026-12-17 for pages this audit updated", () => {
  const sitemap = read("app/sitemap.ts");
  assert.match(sitemap, /const UPDATED = "2026-12-17"/);
  for (const path of [
    'path: ""',
    'path: "/mcp"',
    'path: "/family"',
    'path: "/mcp-docs"',
    'path: "/legal/terms-of-use"',
    'path: "/legal/privacy-policy"',
    'path: "/ai-agent-calendar"',
    'path: "/calendar-ai-agents-can-update"',
  ]) {
    const row = sitemap.split("\n").find((line) => line.includes(path));
    assert.ok(row, path);
    assert.match(row, /lastModified: UPDATED/, path);
  }
});

test("orphan sitemap pages have an inbound link from a linked page", () => {
  const calendar = read("app/ai-agent-calendar/page.tsx");
  for (const href of [
    "/calendar-ai-agents-can-update",
    "/calendar-mcp-server",
    "/give-ai-assistant-calendar-access-api-key",
    "/ai-agent-schedule-reminders-iphone",
  ]) {
    assert.match(calendar, new RegExp(`href="${href}"`));
  }
  assert.match(read("app/family/page.tsx"), /href="\/reminder-app-for-parents"/);
});
