import test from "node:test";
import assert from "node:assert/strict";

import { parseSpec } from "../src/parse.ts";
import { cheapest } from "../src/compare.ts";
import { run } from "../src/cli.ts";

test("mixed families are rejected by cheapest", () => {
  const packages = ["500g:2.00", "2l:1.50"].map(parseSpec);
  assert.throws(() => cheapest(packages), /unit families/);
});

test("mixed families still print as separate groups", () => {
  const result = run(["500g:2.00", "2l:1.50"]);
  assert.equal(result.code, 0);
  assert.match(result.output, /# g/);
  assert.match(result.output, /# ml/);
});
