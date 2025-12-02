import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { tokenize } from "./tokenizer.ts";
import { parse } from "./parser.ts";
import { getPassword } from "./get-password.ts";

function getExampleInput() {
  const inputUrl = new URL(
    path.join("fixture", "example_input.txt"),
    import.meta.url,
  );
  return fs.readFileSync(inputUrl, "utf-8");
}

function getFullInput() {
  const inputUrl = new URL(
    path.join("fixture", "full_input.txt"),
    import.meta.url,
  );
  return fs.readFileSync(inputUrl, "utf-8");
}

test("should tokenize the first input line of example input", () => {
  const result = tokenize(getExampleInput());
  assert.equal(result[0], "L");
  assert.equal(result[1], "68");
});

test("should parse first token of example input", () => {
  const tokens = tokenize(getExampleInput());
  const rotations = parse(tokens);
  assert.equal(rotations[0]?.direction, "L");
  assert.equal(rotations[0]?.distance, 68);
});

test("should return password for example input", () => {
  const tokens = tokenize(getExampleInput());
  const rotations = parse(tokens);
  const { password } = getPassword(rotations);
  assert.equal(password, 3);
});

test("should return password for full input", () => {
  const tokens = tokenize(getFullInput());
  const rotations = parse(tokens);
  const { password } = getPassword(rotations);
  assert.equal(password, 964);
});

test("should return high security password for example input", () => {
  const tokens = tokenize(getExampleInput());
  const rotations = parse(tokens);
  const { passwordHighSecurity } = getPassword(rotations);
  assert.equal(passwordHighSecurity, 6);
});

test("should return high security password for full input", () => {
  const tokens = tokenize(getFullInput());
  const rotations = parse(tokens);
  const { passwordHighSecurity } = getPassword(rotations);
  assert.equal(passwordHighSecurity, 5872);
});
