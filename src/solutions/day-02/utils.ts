import type { ProductRange } from "./parser.ts";
import { isInvalidIdAdvanced } from "./invalid-products.ts";

// Part One

export function isInvalidId(id: number) {
  const idStr = String(id);

  if (idStr.length % 2) {
    // Cannot be valid if ID does not have even digits.
    return false;
  }

  const leftStr = idStr.slice(0, idStr.length / 2);
  const rightStr = idStr.slice(idStr.length / 2);

  if (leftStr === rightStr) {
    return true;
  }

  return false;
}

export function getInvalidIds(range: ProductRange) {
  const invalidIds: Array<number> = [];

  for (let id = range.start; id <= range.end; id++) {
    if (isInvalidId(id)) {
      invalidIds.push(id);
    }
  }

  return invalidIds;
}

function sumInvalidIds(range: ProductRange) {
  const invalidIds = getInvalidIds(range);

  return invalidIds.reduce((sum, id) => sum + id, 0);
}

export function sumAllInvalidIds(ranges: Array<ProductRange>) {
  return ranges.reduce((sum, range) => sum + sumInvalidIds(range), 0);
}

// Part two

export function getInvalidIdsAdvanced(range: ProductRange) {
  const invalidIds: Array<number> = [];

  for (let id = range.start; id <= range.end; id++) {
    if (isInvalidIdAdvanced(id)) {
      invalidIds.push(id);
    }
  }

  return invalidIds;
}

function sumInvalidIdsAdvanced(range: ProductRange) {
  const invalidIds = getInvalidIdsAdvanced(range);

  return invalidIds.reduce((sum, id) => sum + id, 0);
}

export function sumAllInvalidIdsAdvanced(ranges: Array<ProductRange>) {
  return ranges.reduce((sum, range) => sum + sumInvalidIdsAdvanced(range), 0);
}
