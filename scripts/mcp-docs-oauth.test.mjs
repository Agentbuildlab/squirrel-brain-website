// Locks the public MCP docs refresh: OAuth is the recommended connector path,
// ChatGPT-can't-connect copy is gone, and tool counts are 28 / 37.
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

test("MCP docs state 28 OAuth tools and 37 API-key tools", () => {
  assert.match(mcpPage, /OAUTH_TOOL_COUNT/);
  assert.match(mcpPage, /API_KEY_TOOL_COUNT/);
  assert.match(mcpDocs, /28 tools/);
  assert.match(mcpDocs, /37 tools/);
  const docsTools = [...mcpDocs.matchAll(/<div class="tool-name"><code>([^<]+)<\/code><\/div>/g)].map((m) => m[1]);
  assert.equal(docsTools.length, 37);
  assert.equal(new Set(docsTools).size, 37);
});

test("MCP docs keep API-key setup as the developer alternative", () => {
  assert.match(mcpPage, /API-key setup for CLI, custom, and developer clients/);
  assert.match(mcpPage, /href="\/dashboard"/);
  assert.match(mcpDocs, /API-key setup for CLI, custom, and developer clients/);
  assert.match(mcpDocs, /href="\/dashboard"/);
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
