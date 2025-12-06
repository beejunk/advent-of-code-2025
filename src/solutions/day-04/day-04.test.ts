import { test, describe } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import fs from "node:fs";
import { tokenize } from "./tokenizer.ts";
import { parse } from "./parser.ts";
import {
  sumAccessibleRolls,
  sumAccessibleRollsOverTime,
} from "./diagram-utils.ts";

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

describe("tokenize()", () => {
  test("should tokenize first line of input correctly", () => {
    const tokens = tokenize(getExampleInput());
    const firstLine = tokens.slice(0, 11).join("");

    assert.equal(firstLine, "..@@.@@@@.\n");
  });
});

describe("parser", () => {
  test("should parse tokens correctly for example input", () => {
    const tokens = tokenize(getExampleInput());
    const diagram = parse(tokens);

    assert.equal(diagram[0]?.[0], ".");
    assert.equal(diagram[1]?.[1], "@");
  });
});

describe("sumAccessibleRolls()", () => {
  test("should return accessible rolls for example input", () => {
    const tokens = tokenize(getExampleInput());
    const diagram = parse(tokens);
    const { sum } = sumAccessibleRolls(diagram);

    assert.equal(sum, 13);
  });

  test("should return accessible rolls for full input", () => {
    const tokens = tokenize(getFullInput());
    const diagram = parse(tokens);
    const { sum } = sumAccessibleRolls(diagram);

    assert.equal(sum, 1543);
  });
});

describe("sumAccessibleRollsOverTime()", () => {
  test("should return accessible rolls for example input", () => {
    const tokens = tokenize(getExampleInput());
    const diagram = parse(tokens);
    const { sum } = sumAccessibleRollsOverTime(diagram);

    assert.equal(sum, 43);
  });

  test("should return accessible rolls for full input", () => {
    const tokens = tokenize(getFullInput());
    const diagram = parse(tokens);
    const { sum } = sumAccessibleRollsOverTime(diagram);

    assert.equal(sum, 9038);
  });
});
