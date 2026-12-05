import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { on, once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";

const port = process.env.SMOKE_PORT ?? "3210";
const origin = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, [
  "node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", port,
], {
  env: { ...process.env, ZOHO_SMTP_PASSWORD: "" },
  stdio: ["ignore", "pipe", "inherit"],
});
const closed = once(server, "exit");

try {
  const startup = AbortSignal.timeout(15_000);
  let output = "";
  for await (const [chunk] of on(server.stdout, "data", { signal: startup })) {
    output += chunk;
    if (output.includes("Ready in")) break;
  }

  const root = await fetch(origin, { redirect: "manual" });
  assert.equal(root.status, 308);
  assert.equal(root.headers.get("location"), "/about");

  for (const page of ["about", "experience", "contact"]) {
    const response = await fetch(`${origin}/${page}`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.equal(response.headers.get("x-frame-options"), "DENY");
    assert.equal(response.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
    assert.match(response.headers.get("content-security-policy") ?? "", /frame-ancestors 'none'/);
    assert.match(response.headers.get("content-security-policy") ?? "", /form-action 'self'/);
    const html = await response.text();
    assert.ok(html.includes(`href="https://parkerparkerparker.com/${page}"`));
    assert.match(html, /<details[^>]*class="mobile-menu"/);
    if (page === "contact") {
      assert.match(html, /<form[^>]*method="POST"/i);
      assert.ok(html.includes("mailto:me@parkerparkerparker.com"));
    }
  }

  const robots = await fetch(`${origin}/robots.txt`);
  assert.equal(robots.status, 200);
  assert.match(await robots.text(), /Sitemap: https:\/\/parkerparkerparker\.com\/sitemap\.xml/);
  const sitemap = await fetch(`${origin}/sitemap.xml`);
  assert.equal(sitemap.status, 200);
  assert.match(await sitemap.text(), /<loc>https:\/\/parkerparkerparker\.com\/contact<\/loc>/);

  const post = (body) => fetch(`${origin}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });

  assert.equal((await post("{")).status, 400);
  assert.equal((await post(JSON.stringify({ email: "incomplete", message: "Smoke test" }))).status, 400);
  assert.equal((await post(JSON.stringify({ email: "test@example.invalid", message: " ".repeat(65_536) }))).status, 413);
  assert.equal((await post(JSON.stringify({ website: "honeypot" }))).status, 200);
  assert.equal((await post(JSON.stringify({ email: "test@example.invalid", message: "Smoke test" }))).status, 503);
  console.log("Site smoke checks passed.");
} finally {
  server.kill();
  await Promise.race([closed, delay(2_000, undefined, { ref: false })]);
}
