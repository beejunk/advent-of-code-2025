import type { Diagram } from "./parser.ts";

type AccessibleRollsTracker = {
  diagram: Diagram;
  rollsToCleanUp: Array<[number, number]>;
  sum: number;
};

const ADJ_POINTS = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
] as const;

function isAccessible(diagram: Diagram, x: number, y: number) {
  const adjacentRolls = ADJ_POINTS.reduce((rolls, pt) => {
    const currSymbol = diagram[pt[1] + y]?.[pt[0] + x];

    if (currSymbol === "@") {
      rolls.push(currSymbol);
    }

    return rolls;
  }, [] as Array<string>);

  return adjacentRolls.length < 4;
}

function sumRow(
  diagram: Diagram,
  row: Array<string>,
  y: number,
): AccessibleRollsTracker {
  const rollsToCleanUp: Array<[number, number]> = [];

  const sum = row.reduce((rowSum, symbol, x) => {
    if (symbol === "@" && isAccessible(diagram, x, y)) {
      rollsToCleanUp.push([x, y]);
      return rowSum + 1;
    }

    return rowSum;
  }, 0);

  return {
    diagram,
    rollsToCleanUp,
    sum,
  };
}

export function sumAccessibleRolls(incomingDiagram: Diagram) {
  const tracker: AccessibleRollsTracker = {
    diagram: structuredClone(incomingDiagram),
    rollsToCleanUp: [],
    sum: 0,
  };

  tracker.diagram.forEach((row, y) => {
    const { sum, rollsToCleanUp } = sumRow(tracker.diagram, row, y);

    tracker.sum += sum;
    tracker.rollsToCleanUp.push(...rollsToCleanUp);
  });

  tracker.rollsToCleanUp.forEach(([x, y]) => {
    tracker.diagram[y][x] = ".";
  });

  return tracker;
}

export function sumAccessibleRollsOverTime(
  diagram: Diagram,
): AccessibleRollsTracker {
  let tracker: AccessibleRollsTracker = {
    diagram,
    rollsToCleanUp: [],
    sum: 0,
  };

  while (true) {
    const nextTracker = sumAccessibleRolls(tracker.diagram);

    if (!nextTracker.sum) {
      break;
    }

    nextTracker.sum += tracker.sum;
    tracker = nextTracker;
  }

  return tracker;
}
