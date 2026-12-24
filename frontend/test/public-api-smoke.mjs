// An isolated HTTP contract smoke test: no real database, secrets, mail or CMS writes.
// Build and serve Next using a loopback fixture backend and a separate distDir.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import { readFile, writeFile, rm, stat } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

const require = createRequire(import.meta.url);
const next = require.resolve("next/dist/bin/next");
const uid = n => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const image = { id: uid(41), altText: "Fixture image", caption: "Fixture caption", mimeType: "image/png", mediaType: "IMAGE" };
const publishedAt = "2026-01-01T12:00:00.000Z";
const common = { isFeatured: true, updatedAt: publishedAt, publishedAt, featuredMedia: image };
const service = {
  ...common, id: uid(1), slug: "fixture-service", title: "Fixture Published Service",
  shortDescription: "Fixture service summary", description: "<p>Fixture service <strong>description</strong></p><img src=x onerror=alert(1)>",
  seoTitle: "Fixture Service SEO", metaDescription: "Fixture meta description",
  features: [{ title: "Fixture feature", description: "Feature detail" }],
  benefits: [{ title: "Fixture benefit", description: "Benefit detail" }],
  processSteps: [{ title: "Fixture process", description: "Process detail" }],
  technologies: ["Fixture technology"], faqs: [{ question: "Fixture question?", answer: "Fixture answer" }],
};
const extraServices = Array.from({ length: 99 }, (_, index) => ({ ...service, id: uid(index + 100), slug: `fixture-extra-${index}`, title: `Fixture Extra ${index}` }));
const service2 = { ...service, id: uid(2), slug: "fixture-second", title: "Fixture Second Page Service" };
const project = {
  ...common, id: uid(3), slug: "fixture-project", title: "Fixture Project", shortDescription: "Fixture project summary",
  description: "<p>Fixture case study</p>", category: { name: "Fixture category" }, technologies: ["TypeScript"],
  businessChallenge: "Fixture challenge", solution: "Fixture solution", results: "Fixture results",
  clientName: "Fixture client", projectUrl: "https://example.invalid/project", images: [{ id: uid(42), media: image, caption: "Fixture gallery" }],
};
const blog = {
  ...common, id: uid(4), slug: "fixture-blog", title: "Fixture Article", excerpt: "Fixture excerpt",
  authorName: "Fixture Author", category: { name: "Fixture blog category" }, tags: [{ tag: { name: "Fixture Tag" } }],
  content: '<p>Fixture article <strong>body</strong></p><script>alert("bad")</script><a href="javascript:alert(2)">Unsafe link</a>',
};
const testimonial = { id: uid(5), customerName: "Fixture Reviewer", testimonial: "Fixture testimonial", companyName: "Fixture Company", rating: 4, avatarMedia: image };
let empty = false;
let unavailable = false;
let hits = 0;
const redirectPaths = [];
const fixture = createServer((req, res) => {
  hits++;
  const url = new URL(req.url, "http://127.0.0.1");
  const path = url.pathname.replace(/^\/api\/v1/, "");
  const json = (status, result) => {
    res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    res.end(JSON.stringify(result));
  };
  const ok = data => json(200, { success: true, data });
  const missing = () => json(404, { success: false, error: { code: "RESOURCE_NOT_FOUND" } });
  if (unavailable) return json(503, { success: false });
  if (path === "/redirects/resolve") {
    const source = url.searchParams.get("path");
    redirectPaths.push(source);
    if (source === "/fixture-old") return ok({ destinationPath: "/services/fixture-service", statusCode: 301 });
    if (source === "/fixture-temp") return ok({ destinationPath: "/blog", statusCode: 302 });
    if (source === "/fixture-unsafe") return ok({ destinationPath: "//example.invalid", statusCode: 302 });
    if (source === "/fixture-reserved") return ok({ destinationPath: "/%2572eset-password", statusCode: 302 });
    return missing();
  }
  if (path === "/settings/public") return ok({ data: { company_name: "Fixture Company Name", website_title: "Fixture Site",
    default_seo_title: "Fixture Home SEO", contact_email: "fixture@example.invalid", contact_phone: "+12345678901",
    social_links: { linkedin: "https://example.invalid/profile", facebook: "javascript:alert(1)" },
    company_logo_media_id: image.id, ignored_secret: "DO_NOT_RENDER_FIXTURE_SECRET" } });
  const records = { "/services": [service, ...extraServices, service2], "/projects": [project], "/blogs": [blog], "/testimonials": [testimonial] };
  if (records[path]) {
    const page = Number(url.searchParams.get("page") ?? 1), limit = Number(url.searchParams.get("limit") ?? 10);
    // A real two-page collection exercises pagination.
    const data = empty ? [] : records[path].slice((page - 1) * limit, page * limit);
    return json(200, { success: true, data, meta: { page, limit, total: empty ? 0 : records[path].length,
      totalPages: empty ? 0 : Math.ceil(records[path].length / limit) } });
  }
  for (const [prefix, entries] of Object.entries(records)) {
    if (path.startsWith(prefix + "/")) {
      const item = entries.find(row => row.slug && path === prefix + "/" + row.slug);
      return !empty && item ? ok(item) : missing();
    }
  }
  if (path === `/media/${image.id}/content`) {
    res.writeHead(200, { "Content-Type": "image/png", "Cache-Control": "no-store" });
    return res.end(Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j8R8AAAAASUVORK5CYII=", "base64"));
  }
  if (path === "/auth/csrf-token") {
    res.setHeader("Set-Cookie", "fixture_csrf=fixture; HttpOnly; SameSite=Lax; Path=/");
    return ok({ token: "fixture-token" });
  }
  if (path === "/enquiries" && req.method === "POST") {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      const valid = req.headers["x-csrf-token"] === "fixture-token" &&
        req.headers.cookie?.includes("fixture_csrf=fixture") && JSON.parse(body).serviceId === service.id;
      return json(valid ? 201 : 403, valid ? { success: true, data: { id: uid(6) } } : { success: false });
    });
    return;
  }
  return missing();
});

const buildDir = ".next-public-smoke";
const configFile = "tsconfig.json";
let nextServer;
let originalConfig;
let originalNextEnv;
let usedBuildDir = false;
async function listen(server) {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  return server.address().port;
}
async function stop(server) {
  if (!server) return;
  if (server.exitCode === null && server.signalCode === null) {
    const done = once(server, "exit");
    server.kill();
    await done;
  }
}
function child(args, env) {
  return spawn(process.execPath, [next, ...args], { env, stdio: "inherit" });
}
function expectSecurityHeaders(response, privatePage = false) {
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  assert.equal(response.headers.get("referrer-policy"), privatePage ? "no-referrer" : "strict-origin-when-cross-origin");
  assert.equal(response.headers.get("permissions-policy"), "camera=(), microphone=(), geolocation=()");
  const policy = response.headers.get("content-security-policy") ?? "";
  for (const directive of ["frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"]) {
    assert.ok(policy.includes(directive), `missing CSP directive: ${directive}`);
  }
  assert.equal(response.headers.get("x-powered-by"), null);
  if (privatePage) {
    assert.match(response.headers.get("cache-control") ?? "", /\bno-store\b/);
    assert.match(response.headers.get("x-robots-tag") ?? "", /noindex/);
  }
}

async function expectPage(base, path, markers) {
  const response = await fetch(base + path, { redirect: "manual", headers: { "User-Agent": "Googlebot" } });
  assert.equal(response.status, 200, path);
  expectSecurityHeaders(response, path === "/admin" || path.startsWith("/admin/") || path === "/reset-password");
  const html = await response.text();
  for (const marker of markers) assert.ok(html.includes(marker), `${path} missing ${marker}`);
  return html;
}

try {
  try { await stat(buildDir); throw new Error("Remove the previous .next-public-smoke test build before running again."); }
  catch (error) { if (error.code !== "ENOENT") throw error; }
  originalConfig = await readFile(configFile);
  try { originalNextEnv = await readFile("next-env.d.ts"); } catch (error) { if (error.code !== "ENOENT") throw error; }
  usedBuildDir = true;
  const backendPort = await listen(fixture);
  const reservation = createServer();
  const frontendPort = await listen(reservation);
  await new Promise((resolve, reject) => reservation.close(error => error ? reject(error) : resolve()));
  const base = `http://127.0.0.1:${frontendPort}`;
  const env = {
    ...process.env, BACKEND_API_ORIGIN: `http://127.0.0.1:${backendPort}`,
    NODE_ENV: "production", PRASA_PUBLIC_SMOKE_BUILD: "true", NEXT_TELEMETRY_DISABLED: "1",
    NEXT_PUBLIC_SITE_URL: base, SITE_INDEXING_ENABLED: "true", NEXT_PUBLIC_ENQUIRIES_ENABLED: "true",
  };
  const build = child(["build"], env);
  const [code] = await once(build, "exit");
  assert.equal(code, 0, "production build");
  assert.equal(hits, 0, "no backend access during production build");
  nextServer = child(["start", "--hostname", "127.0.0.1", "--port", String(frontendPort)], env);
  let ready = false;
  for (let attempt = 0; attempt < 80; attempt++) {
    try { const response = await fetch(base + "/admin/login"); if (response.ok) { ready = true; break; } } catch { /* startup */ }
    await delay(250);
  }
  assert.ok(ready, "Next.js server starts");

  const home = await expectPage(base, "/", ["Fixture Published Service", "Fixture Project", "Fixture testimonial", "Fixture Home SEO", "fixture@example.invalid", image.id]);
  assert.ok(!home.includes("DO_NOT_RENDER_FIXTURE_SECRET"));
  await expectPage(base, "/services", ["Fixture Published Service", "Fixture Second Page Service"]);
  const serviceHtml = await expectPage(base, "/services/fixture-service", ["Fixture Service SEO", "Fixture feature", "Fixture benefit", "Fixture process", "Fixture question?", "<strong>description</strong>"]);
  assert.doesNotMatch(serviceHtml, /<img[^>]*onerror=/i);
  await expectPage(base, "/projects", ["Fixture Project", "Fixture category", "Fixture image"]);
  await expectPage(base, "/projects/fixture-project", ["Fixture challenge", "Fixture solution", "Fixture results", "Fixture gallery", "Fixture client"]);
  await expectPage(base, "/blog", ["Fixture Article", "Fixture blog category"]);
  const article = await expectPage(base, "/blog/fixture-blog", ["Fixture Author", "Fixture Tag", "<strong>body</strong>"]);
  assert.doesNotMatch(article, /<script>alert\("bad"\)<\/script>|href="javascript:/i);
  for (const path of ["/contact", "/get-a-quote"]) await expectPage(base, path, ["Fixture Published Service", "fixture@example.invalid", "Fixture Second Page Service"]);
  const sitemap = await expectPage(base, "/sitemap.xml", ["/services/fixture-service", "/projects/fixture-project", "/blog/fixture-blog"]);
  assert.ok(!sitemap.includes("/admin/"));
  const picture = await fetch(base + "/api/v1/media/" + image.id + "/content");
  assert.equal(picture.status, 200);
  assert.match(picture.headers.get("content-type"), /image\/png/);
  const csrf = await fetch(base + "/api/v1/auth/csrf-token");
  const token = (await csrf.json()).data.token;
  const saved = await fetch(base + "/api/v1/enquiries", { method: "POST", headers: { "Content-Type": "application/json",
    Cookie: csrf.headers.get("set-cookie").split(";")[0], "X-CSRF-Token": token, Origin: base }, body: JSON.stringify({ serviceId: service.id }) });
  assert.equal(saved.status, 201, "same-origin CSRF/enquiry proxy contract");
  for (const [path, status, destination] of [["/fixture-old?secret=discard", 301, "/services/fixture-service"], ["/fixture-temp", 302, "/blog"]]) {
    const response = await fetch(base + path, { redirect: "manual" });
    assert.equal(response.status, status);
    assert.equal(new URL(response.headers.get("location"), base).pathname, destination);
    assert.equal(new URL(response.headers.get("location"), base).search, "");
  }
  assert.ok(redirectPaths.includes("/fixture-old") && !redirectPaths.some(path => path.includes("secret")));
  for (const path of ["/fixture-unsafe", "/fixture-reserved"]) {
    const response = await fetch(base + path, { redirect: "manual" });
    assert.ok(![301, 302, 307, 308].includes(response.status), path);
  }
  const before = redirectPaths.length;
  for (const path of ["/admin/login", "/admin/dashboard", "/admin/forgot-password", "/admin/reset-password", "/reset-password"]) {
    await expectPage(base, path, ["noindex"]);
  }
  assert.equal(redirectPaths.length, before, "admin and recovery routes bypass CMS redirects");
  empty = true;
  const emptyServices = await expectPage(base, "/services", ["Service information is currently"]);
  assert.ok(!emptyServices.includes("Fixture Published Service"));
  const removed = await fetch(base + "/services/fixture-service", { headers: { "User-Agent": "Googlebot" }, redirect: "manual" });
  assert.equal(removed.status, 404, "unpublished detail");
  const after = await expectPage(base, "/sitemap.xml", ["/about"]);
  assert.ok(!after.includes("/services/fixture-service"));
  unavailable = true;
  const failed = await fetch(base + "/services", { headers: { "User-Agent": "Googlebot" }, redirect: "manual" });
  const failedBody = await failed.text();
  assert.ok(failed.status >= 500 || failedBody.includes("Something Went Wrong"), "API failure must not become a successful empty content list");
  console.log("Public API production smoke checks passed (fixture API only).");
} finally {
  await stop(nextServer);
  if (fixture.listening) { fixture.closeAllConnections(); await new Promise(resolve => fixture.close(resolve)); }
  if (usedBuildDir) {
    // Next may add generated type paths during build; restore original bytes.
    await writeFile(configFile, originalConfig);
    if (originalNextEnv) await writeFile("next-env.d.ts", originalNextEnv);
    else await rm("next-env.d.ts", { force: true });
    await rm(buildDir, { recursive: true, force: true });
  }
}
