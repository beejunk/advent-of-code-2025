import { getJoltageForBank } from "./joltage-machine.ts";

export function sumJoltage(banks: Array<string>, qSize: number = 2): number {
  const joltages = banks.map((bank) => getJoltageForBank(bank, qSize));

  return joltages.reduce((total, currJoltage) => currJoltage + total, 0);
}
