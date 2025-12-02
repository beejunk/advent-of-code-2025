import { effect, signal } from "@preact/signals-core";
import {
  createActor,
  type MachineDefinition,
} from "../../lib/state-machine.ts";
import { isInt } from "../../lib/utils.ts";

// States

const CONSUME = "consume";
const PROCESS_ALPHA = "process_alpha";
const PROCESS_NUMERIC = "process_numeric";
const PROCESS_NEWLINE = "process_newline";
const DONE = "done";

// Events

const ALPHA_CONSUMED = "alpha_consumed";
const NUMERIC_CONSUMED = "numeric_consumed";
const NEWLINE_CONSUMED = "newline_consumed";
const PROCESSED = "processed";
const EOF = "eof";

const tokenizeMachine: MachineDefinition = {
  initialState: CONSUME,

  states: {
    [CONSUME]: {
      on: {
        [ALPHA_CONSUMED]: PROCESS_ALPHA,
        [NUMERIC_CONSUMED]: PROCESS_NUMERIC,
        [NEWLINE_CONSUMED]: PROCESS_NEWLINE,
        [EOF]: DONE,
      },
    },

    [PROCESS_ALPHA]: {
      on: {
        [PROCESSED]: CONSUME,
      },
    },

    [PROCESS_NUMERIC]: {
      on: {
        [PROCESSED]: CONSUME,
      },
    },

    [PROCESS_NEWLINE]: {
      on: {
        [PROCESSED]: CONSUME,
      },
    },

    [DONE]: {
      final: true,
    },
  },
};

type TokenizerContext = {
  currToken: string;
  input: string;
  tokens: Array<string>;
};

const eventMap = new Map<RegExp, string>([
  [/[LR]/, ALPHA_CONSUMED],
  [/[0-9]/, NUMERIC_CONSUMED],
  [/\s/, NEWLINE_CONSUMED],
]);

function getEventForChar(char: string) {
  for (const [re, event] of eventMap.entries()) {
    if (re.test(char)) {
      return event;
    }
  }

  throw new Error(`Invalid character input ${char}`);
}

export function tokenize(inputStr: string): Array<string> {
  const tokenActor = createActor(tokenizeMachine);

  const context: TokenizerContext = {
    tokens: [],
    input: inputStr,
    currToken: "",
  };

  const actions: Record<string, () => void> = {
    [CONSUME]: () => {
      if (context.input.length === 0) {
        return tokenActor.send(EOF);
      }

      const nextChar = context.input[0];
      context.input = context.input.slice(1);
      context.currToken = `${context.currToken}${nextChar}`;

      tokenActor.send(getEventForChar(context.currToken));
    },

    [PROCESS_ALPHA]: () => {
      context.tokens.push(context.currToken);
      context.currToken = "";
      tokenActor.send(PROCESSED);
    },

    [PROCESS_NUMERIC]: () => {
      const nextChar = context.input[0];

      if (!isInt(nextChar)) {
        context.tokens.push(context.currToken);
        context.currToken = "";
      }

      tokenActor.send(PROCESSED);
    },

    [PROCESS_NEWLINE]: () => {
      context.currToken = "";
      tokenActor.send(PROCESSED);
    },
  };

  while (!tokenActor.done) {
    actions[tokenActor.state]();
  }

  return context.tokens;
}
