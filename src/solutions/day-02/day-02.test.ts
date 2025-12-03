import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { tokenize } from "./tokenizer.ts";
import { parse, type ProductRange } from "./parser.ts";
import {
  getInvalidIds,
  isInvalidId,
  sumAllInvalidIds,
  sumAllInvalidIdsAdvanced,
} from "../day-02/utils.ts";
import { isInvalidIdAdvanced } from "./invalid-products.ts";

function getExampleInput() {
  const inputUrl = new URL(
    path.join("fixture", "example_input.txt"),
    import.meta.url,
  );
  return fs.readFileSync(inputUrl, "utf-8").trim();
}

function getFullInput() {
  const inputUrl = new URL(
    path.join("fixture", "full_input.txt"),
    import.meta.url,
  );
  return fs.readFileSync(inputUrl, "utf-8").trim();
}

test("should tokenize the first product ID range of example input", () => {
  const result = tokenize(getExampleInput());
  assert.equal(result[0], "11");
  assert.equal(result[1], "-");
  assert.equal(result[2], "22");
});

test("should parse the first product ID range tokens of example input", () => {
  const tokens = tokenize(getExampleInput());
  const ranges = parse(tokens);
  assert.equal(ranges[0]?.start, 11);
  assert.equal(ranges[0]?.end, 22);
});

test("should indicate that the product IDs are invalid", () => {
  assert.equal(isInvalidId(38593859), true);
  assert.equal(isInvalidId(11), true);
  assert.equal(isInvalidId(1111), true);
});

test("should indicate that the product ID is invalid", () => {
  assert.equal(isInvalidId(1255), false);
  assert.equal(isInvalidId(111), false);
});

test("should return invalid IDs withing range", () => {
  const invalidIds = getInvalidIds({ start: 1188511880, end: 1188511890 });

  assert.deepEqual(invalidIds, [1188511885]);
});

test("should sum all invalid IDs for example input", () => {
  const tokens = tokenize(getExampleInput());
  const ranges = parse(tokens);
  const sum = sumAllInvalidIds(ranges);

  assert.equal(sum, 1227775554);
});

test("should sum all invalid IDs for full input", () => {
  const tokens = tokenize(getFullInput());
  const ranges = parse(tokens);
  const sum = sumAllInvalidIds(ranges);

  assert.equal(sum, 56660955519);
});

test("should indicate that the product ID is not invalid using advanced algorithm", () => {
  assert.equal(isInvalidIdAdvanced(1255), false);
});

test("should indicate that the product IDs are invalid using advanced algorithm", () => {
  assert.equal(isInvalidIdAdvanced(38593859), true);
  assert.equal(isInvalidIdAdvanced(11), true);
  assert.equal(isInvalidIdAdvanced(1111), true);
  assert.equal(isInvalidIdAdvanced(222222), true);
  assert.equal(isInvalidIdAdvanced(111), true);
  assert.equal(isInvalidIdAdvanced(2121212121), true);
});

test("should sum all invalid IDs for example input using advanced algorithm", () => {
  const tokens = tokenize(getExampleInput());
  const ranges = parse(tokens);
  const sum = sumAllInvalidIdsAdvanced(ranges);

  assert.equal(sum, 4174379265);
});

test("should sum all invalid IDs for full input using advanced algorithm", () => {
  const tokens = tokenize(getFullInput());
  const ranges = parse(tokens);
  const sum = sumAllInvalidIdsAdvanced(ranges);

  assert.equal(sum, 79183223243);
});
