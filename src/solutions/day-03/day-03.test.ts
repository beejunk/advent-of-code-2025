import { test, describe } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import fs from "node:fs";
import { parse } from "./parse.ts";
import { sumJoltage } from "./joltage-utils.ts";
import { getJoltageForBank } from "./joltage-machine.ts";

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

describe("parse()", () => {
  test("should parse the input", () => {
    const parsedInput = parse(getExampleInput());
    const expected = [
      "987654321111111",
      "811111111111119",
      "234234234234278",
      "818181911112111",
    ];

    assert.deepEqual(parsedInput, expected);
  });
});

describe("getJoltage()", () => {
  test("should return the joltage for the battery bank", () => {
    // assert.equal(getJoltageForBank("811111111111119"), 89);
    assert.equal(getJoltageForBank("987654321111111"), 98);
  });
});

describe("sumJoltage() part one", () => {
  test("should return sum of all joltages for example input", () => {
    const joltage = sumJoltage(parse(getExampleInput()));

    assert.equal(joltage, 357);
  });

  test("should return sum of all joltages for full input", () => {
    const joltage = sumJoltage(parse(getFullInput()));

    assert.equal(joltage, 17694);
  });
});

describe("sumJoltage() part two", () => {
  test("should return sum of all joltages for example input", () => {
    const joltage = sumJoltage(parse(getExampleInput()), 12);

    assert.equal(joltage, 3121910778619);
  });

  test("should return sum of all joltages for full input", () => {
    const joltage = sumJoltage(parse(getFullInput()), 12);

    assert.equal(joltage, 175659236361660);
  });
});
