import test from "node:test";
import assert from "node:assert/strict";

import { parseSpec, parseAmount, parsePrice, ParseError } from "../src/parse.ts";
import { unitPrice, rank, cheapest, formatUnitPrice } from "../src/compare.ts";
import { run, parseArgs } from "../src/cli.ts";

test("parses grams and kilos into a common base", () => {
  const small = parseSpec("500g:2.49");
  const big = parseSpec("1kg:4.20");
  assert.equal(small.baseUnit, "g");
  assert.equal(small.baseAmount, 500);
  assert.equal(big.baseAmount, 1000);
});

test("accepts comma decimals", () => {
  const pkg = parseSpec("1,5l:3,20");
  assert.equal(pkg.baseAmount, 1500);
  assert.equal(pkg.price, 3.2);
});

test("defaults to item counts when no unit is given", () => {
  const pkg = parseSpec("12:5.00");
  assert.equal(pkg.baseUnit, "each");
  assert.equal(pkg.baseAmount, 12);
});

test("rejects junk input", () => {
  assert.throws(() => parseSpec("500g"), ParseError);
  assert.throws(() => parseSpec("500g:abc"), ParseError);
  assert.throws(() => parseSpec("500furlong:1.00"), ParseError);
  assert.throws(() => parseAmount("0g"), ParseError);
  assert.throws(() => parsePrice("-1"), ParseError);
});

test("unit price is price over base amount", () => {
  const pkg = parseSpec("250g:1.35");
  assert.equal(Number(unitPrice(pkg).toFixed(4)), 0.0054);
});

test("ranks groups from cheapest to priciest", () => {
  const packages = ["500g:2.49", "1kg:4.20", "250g:1.35"].map(parseSpec);
  const groups = rank(packages);
  const grams = groups.get("g") ?? [];
  assert.deepEqual(grams.map((row) => row.pkg.label), ["1kg", "500g", "250g"]);
});

test("cheapest refuses to mix families", () => {
  assert.throws(() => cheapest(["500g:1", "1l:1"].map(parseSpec)), /unit families/);
});

test("formats per hundred grams and per litre", () => {
  assert.equal(formatUnitPrice(0.0042, "g"), "0.42 / 100g");
  assert.equal(formatUnitPrice(0.00375, "ml"), "3.75 / L");
  assert.equal(formatUnitPrice(0.5, "each"), "0.500 / item");
});

test("json mode groups results", () => {
  const result = run(["--json", "500g:2.49", "1kg:4.20"]);
  assert.equal(result.code, 0);
  const payload = JSON.parse(result.output) as Record<string, Array<{ label: string }>>;
  assert.equal(payload.g[0].label, "1kg");
});

test("empty input exits two", () => {
  assert.equal(run([]).code, 2);
});

test("help exits zero", () => {
  const result = run(["--help"]);
  assert.equal(result.code, 0);
  assert.match(result.output, /unitprice/);
});

test("unknown flag exits one", () => {
  assert.equal(run(["--wat", "1kg:2"]).code, 1);
});

test("parseArgs separates flags and specs", () => {
  const args = parseArgs(["--json", "1kg:2.00"]);
  assert.equal(args.json, true);
  assert.deepEqual(args.specs, ["1kg:2.00"]);
});
