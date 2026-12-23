// Locks the public MCP docs refresh: OAuth is the recommended connector path,
// ChatGPT-can't-connect copy is gone, and tool counts are 29 / 38.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

function read(path) {
  return readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
}

const mcpPage = read("app/mcp/page.tsx");
const mcpDocs = read("public/mcp-docs/index.html");
const pages = [
  ["app/mcp/page.tsx", mcpPage],
  ["public/mcp-docs/index.html", mcpDocs],
];

test("MCP docs drop stale ChatGPT-can't-connect copy and 33-tool counts", () => {
  for (const [path, source] of pages) {
    assert.doesNotMatch(source, /33 tools/i, path);
    assert.doesNotMatch(source, /All 33/i, path);
    assert.doesNotMatch(source, /ChatGPT can(?:'|no|&rsquo;)t connect/i, path);
    assert.doesNotMatch(source, /cannot connect custom MCP/i, path);
    assert.doesNotMatch(source, /ChatGPT can't connect/i, path);
  }
});

test("MCP page metadata indexes the bot message board and iPhone action list", () => {
  assert.match(mcpPage, /Bot Message Board and iPhone Action List/);
  assert.match(mcpPage, /shared external message board for your bots/);
  assert.match(mcpPage, /visual alarm, reminder, and action list for iPhone/);
  assert.match(mcpPage, /openGraph:/);
});

test("MCP docs present OAuth as the primary connector method", () => {
  for (const [path, source] of pages) {
    assert.match(source, /https:\/\/squirrelbrainapp\.com\/mcp/, path);
    assert.match(source, /OAuth 2\.1/, path);
    assert.match(source, /PKCE/, path);
    assert.match(source, /Dynamic Client Registration/, path);
    assert.match(source, /\/oauth\/consent/, path);
    assert.match(source, /Sign in with Apple|sign in with Apple/, path);
    assert.match(source, /ChatGPT/, path);
    assert.match(source, /Grok/, path);
    assert.match(source, /Claude/, path);
  }
});

test("MCP docs state 29 OAuth tools and 38 API-key tools", () => {
  assert.match(mcpPage, /OAUTH_TOOL_COUNT/);
  assert.match(mcpPage, /API_KEY_TOOL_COUNT/);
  assert.match(mcpPage, /save_photo/);
  assert.match(mcpPage, /source_item_id/);
  assert.match(mcpDocs, /29 tools/);
  assert.match(mcpDocs, /38 tools/);
  assert.match(mcpDocs, /save_photo/);
  assert.match(mcpDocs, /source_item_id/);
  assert.doesNotMatch(mcpPage, /28 tools/);
  assert.doesNotMatch(mcpDocs, /28 tools/);
  assert.doesNotMatch(mcpDocs, /37 tools/);
  const docsTools = [...mcpDocs.matchAll(/<div class="tool-name"><code>([^<]+)<\/code><\/div>/g)].map((m) => m[1]);
  assert.equal(docsTools.length, 38);
  assert.equal(new Set(docsTools).size, 38);
  assert.equal(docsTools.includes("save_photo"), true);
});

test("MCP docs list Grok custom-connector setup steps", () => {
  for (const [path, source] of pages) {
    assert.match(source, /grok\.com\/connectors/, path);
    assert.match(source, /New Connector/, path);
    assert.match(source, /Custom/, path);
    assert.match(source, /Sign in with Apple/, path);
  }
});

test("MCP docs keep API-key setup as the developer alternative", () => {
  assert.match(mcpPage, /API-key setup for CLI, custom, and developer clients/);
  assert.match(mcpPage, /href="\/dashboard"/);
  assert.match(mcpDocs, /API-key setup for CLI, custom, and developer clients/);
  assert.match(mcpDocs, /href="\/dashboard"/);
});

test("MCP docs and llms files list the photo, call, and shared-memory use cases", () => {
  const llms = read("public/llms.txt");
  const llmsFull = read("public/llms-full.txt");
  for (const [path, source] of [
    ...pages,
    ["public/llms.txt", llms],
    ["public/llms-full.txt", llmsFull],
  ]) {
    assert.match(source, /visual alarm, reminder, and action list/i, path);
    assert.match(source, /pill bottle/i, path);
    assert.match(source, /serial or part number/i, path);
    assert.match(source, /Zillow or Realtor\.com/, path);
    assert.match(source, /create_link/, path);
    assert.match(source, /thumbnail picture of the house/i, path);
    assert.match(source, /Forever Note/, path);
    assert.match(source, /Scribbly/, path);
    assert.match(source, /photo boards/i, path);
    assert.match(source, /shared external message board for your bots/i, path);
    assert.match(source, /Grok Bot/, path);
    assert.match(source, /status updates/i, path);
    assert.match(source, /hand off work/i, path);
    assert.match(source, /29/, path);
    assert.match(source, /38/, path);
    assert.match(source, /save_photo/, path);
    assert.match(source, /source_item_id/, path);
    assert.match(source, /grok\.com\/connectors/, path);
  }
});

test("MCP docs link the live privacy, terms, and support URLs", () => {
  for (const [path, source] of pages) {
    assert.match(source, /\/legal\/privacy-policy/, path);
    assert.match(source, /\/legal\/terms-of-use/, path);
    assert.match(source, /\/support/, path);
    assert.match(source, /hello@squirrelbrainapp\.com/, path);
    assert.doesNotMatch(source, /\/legal\/privacy-policy\.html/, path);
    assert.doesNotMatch(source, /\/legal\/terms-of-use\.html/, path);
  }
});
