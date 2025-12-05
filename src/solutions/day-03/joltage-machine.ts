import {
  createActor,
  type MachineDefinition,
} from "../../lib/state-machine.ts";

// States

const CONSUME = "consume";
const CYCLING_QUEUE = "cycling_queue";
const DONE = "done";

// Events
const BATTERY_CONSUMED = "battery_consumed";
const QUEUE_CYCLE_DONE = "queue_cycle_done";
const MAX_JOLTAGE_REACHED = "max_joltage_reached";
const EOF = "eof";

const joltageMachine: MachineDefinition = {
  initialState: CONSUME,

  states: {
    [CONSUME]: {
      on: {
        [BATTERY_CONSUMED]: CYCLING_QUEUE,
        [MAX_JOLTAGE_REACHED]: DONE,
        [EOF]: DONE,
      },
    },

    [CYCLING_QUEUE]: {
      on: {
        [QUEUE_CYCLE_DONE]: CONSUME,
      },
    },

    [DONE]: {
      final: true,
    },
  },
};

type JoltageMachineContext = {
  batteries: Array<string>;
  currBattery: number;
  digits: Array<number>;
};

export function getJoltageForBank(bank: string, qSize = 2): number {
  const joltageActor = createActor(joltageMachine);
  const batteries = bank.split("");

  const context: JoltageMachineContext = {
    batteries: bank.split(""),
    currBattery: Number.parseInt(batteries[0], 10),
    digits: Array(qSize).fill(-1),
  };

  const formatResult = () =>
    Number(
      context.digits.reduce((digitStr, digit) => `${digitStr}${digit}`, ""),
    );

  const actions: Record<string, () => void> = {
    [CONSUME]: () => {
      if (context.batteries.length === 0) {
        return joltageActor.send(EOF);
      }

      context.currBattery = Number.parseInt(context.batteries[0], 10);
      context.batteries = context.batteries.slice(1);

      joltageActor.send(BATTERY_CONSUMED);
    },

    [CYCLING_QUEUE]: () => {
      context.digits.forEach((digit, idx, currDigits) => {
        const nextDigit = currDigits[idx + 1];

        if (nextDigit && nextDigit > digit) {
          currDigits[idx] = nextDigit;
          currDigits[idx + 1] = -1;
        }

        if (!nextDigit && context.currBattery > digit) {
          currDigits[idx] = context.currBattery;
        }
      });

      joltageActor.send(QUEUE_CYCLE_DONE);
    },
  };

  while (!joltageActor.done) {
    actions[joltageActor.state]();
  }

  return formatResult();
}
