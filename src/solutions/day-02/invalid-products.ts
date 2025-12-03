import {
  createActor,
  type MachineDefinition,
} from "../../lib/state-machine.ts";
import { type ProductRange } from "./parser.ts";
import { chunk } from "lodash-es";

// States

const CONSUME = "consume";
const CHECK_PATTERN = "left_rotation";
const DONE = "done";

// Events
const PATTERN_CHECK_COMPLETE = "pattern_check_complete";
const ID_CHAR_CONSUMED = "id_char_consumed";
const EOF = "eof";

const productIdMachine: MachineDefinition = {
  initialState: CONSUME,
  states: {
    [CONSUME]: {
      on: {
        [ID_CHAR_CONSUMED]: CHECK_PATTERN,
        [EOF]: DONE,
      },
    },

    [CHECK_PATTERN]: {
      on: {
        [PATTERN_CHECK_COMPLETE]: CONSUME,
      },
    },

    [DONE]: {
      final: true,
    },
  },
};

type ProductIdMachineContext = {
  currId: string;
  originalId: string;
  invalid: boolean;
  pattern: string;
};

export function isInvalidIdAdvanced(productId: number): boolean {
  const productIdActor = createActor(productIdMachine);
  const context: ProductIdMachineContext = {
    currId: String(productId),
    originalId: String(productId),
    invalid: false,
    pattern: "",
  };

  const actions: Record<string, () => void> = {
    [CONSUME]: () => {
      if (context.currId.length === 0) {
        return productIdActor.send(EOF);
      }

      context.pattern = `${context.pattern}${context.currId[0]}`;
      context.currId = context.currId.slice(1);

      if (context.pattern === context.originalId) {
        return productIdActor.send(EOF);
      }

      productIdActor.send(ID_CHAR_CONSUMED);
    },

    [CHECK_PATTERN]: () => {
      const charChunks = chunk(
        context.originalId.split(""),
        context.pattern.length,
      );

      const isInvalid = charChunks.every(
        (chunk) => chunk.join("") === context.pattern,
      );

      if (isInvalid) {
        context.invalid = true;
      }

      productIdActor.send(PATTERN_CHECK_COMPLETE);
    },
  };

  while (!productIdActor.done) {
    actions[productIdActor.state]();
  }

  return context.invalid;
}
