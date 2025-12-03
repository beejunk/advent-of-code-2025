import { effect, signal } from "@preact/signals-core";
import {
  createActor,
  type MachineDefinition,
} from "../../lib/state-machine.ts";
import { isInt } from "../../lib/utils.ts";

// States

const CONSUME = "consume";
const PROCESS_NUMERIC = "process_numeric";
const PROCESS_COMMA = "process_comma";
const PROCESS_HYPHEN = "process_hypen";
const DONE = "done";

// Events

const NUMERIC_CONSUMED = "numeric_consumed";
const HYPHEN_CONSUMED = "hyphen_consumed";
const COMMA_CONSUMED = "newline_consumed";
const CHAR_PROCESSED = "char_processed";
const EOF = "eof";

const tokenizeMachine: MachineDefinition = {
  initialState: CONSUME,

  states: {
    [CONSUME]: {
      on: {
        [NUMERIC_CONSUMED]: PROCESS_NUMERIC,
        [HYPHEN_CONSUMED]: PROCESS_HYPHEN,
        [COMMA_CONSUMED]: PROCESS_COMMA,
        [EOF]: DONE,
      },
    },

    [PROCESS_NUMERIC]: {
      on: {
        [CHAR_PROCESSED]: CONSUME,
      },
    },

    [PROCESS_HYPHEN]: {
      on: {
        [CHAR_PROCESSED]: CONSUME,
      },
    },

    [PROCESS_COMMA]: {
      on: {
        [CHAR_PROCESSED]: CONSUME,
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
  [/-/, HYPHEN_CONSUMED],
  [/[0-9]/, NUMERIC_CONSUMED],
  [/,/, COMMA_CONSUMED],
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

    [PROCESS_NUMERIC]: () => {
      const nextChar = context.input[0];

      if (!isInt(nextChar)) {
        context.tokens.push(context.currToken);
        context.currToken = "";
      }

      tokenActor.send(CHAR_PROCESSED);
    },

    [PROCESS_HYPHEN]: () => {
      context.tokens.push(context.currToken);
      context.currToken = "";
      tokenActor.send(CHAR_PROCESSED);
    },

    [PROCESS_COMMA]: () => {
      context.tokens.push(context.currToken);
      context.currToken = "";
      tokenActor.send(CHAR_PROCESSED);
    },
  };

  while (!tokenActor.done) {
    actions[tokenActor.state]();
  }

  return context.tokens;
}
