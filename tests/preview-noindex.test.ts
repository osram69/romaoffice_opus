import test from "node:test";
import assert from "node:assert/strict";
import nextConfig from "../next.config";

// Copies of the site on another host (temporary Hostinger address, preview) must stay out of Google.
test("next.config headers(): every host but romaofficesharing.it is noindex", async () => {
  const rules = await nextConfig.headers!();
  const rule = rules.find(r => r.missing?.some(m => m.type === "host"));
  assert.ok(rule);
  assert.equal(rule.source, "/:path*");
  assert.deepEqual(rule.headers, [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]);
  const host = new RegExp(`^${rule.missing![0].value}$`);
  for (const live of ["www.romaofficesharing.it", "romaofficesharing.it"]) assert.match(live, host);
  for (const other of ["preview.hostingersite.com", "www-romaofficesharing.it", "romaofficesharing.it.example.com", "localhost"]) assert.doesNotMatch(other, host);
});
