import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { portfolio } from "../app/portfolio-data.mjs";
const baseline = JSON.parse(
  readFileSync(new URL("./fixtures/portfolio-baseline.json", import.meta.url)),
);
test("all original portfolio data remains exact", () =>
  assert.deepEqual(portfolio, baseline.content));
test("every original public asset and crawler route remains unchanged", () => {
  for (const [path, hash] of Object.entries({
    ...baseline.assets,
    ...baseline.seo,
  })) {
    assert.equal(
      createHash("sha256")
        .update(readFileSync(new URL("../" + path, import.meta.url)))
        .digest("hex"),
      hash,
      path,
    );
  }
});

// Compare semantic SEO values, including JSON-LD, rather than formatting.
test("all original metadata and structured data remain unchanged", () => {
  const source = readFileSync(
    new URL("../app/layout.tsx", import.meta.url),
    "utf8",
  );
  const code = source
    .slice(source.indexOf("const title ="), source.indexOf("export default"))
    .replace("export const metadata: Metadata", "const metadata");
  const actual = Function(code + ";return {profile,metadata};")();
  delete actual.metadata.other; // Additive page-kind hints do not replace any original SEO field.
  assert.deepEqual(JSON.parse(JSON.stringify(actual)), baseline.metadata);
});
