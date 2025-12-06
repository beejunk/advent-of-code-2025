import { effect, signal } from "@preact/signals-core";
import {
  createActor,
  type MachineDefinition,
} from "../../lib/state-machine.ts";
import { isInt } from "../../lib/utils.ts";

// States

const CONSUME = "consume";
const TOKENIZE = "tokenize";
const DONE = "done";

// Events

const START_TOKEN = "start_token";
const END_TOKEN = "end_token";
const EOF = "eof";

const tokenizeMachine: MachineDefinition = {
  initialState: CONSUME,

  states: {
    [CONSUME]: {
      on: {
        [START_TOKEN]: TOKENIZE,
        [EOF]: DONE,
      },
    },

    [TOKENIZE]: {
      on: {
        [END_TOKEN]: CONSUME,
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
      context.currToken = nextChar;

      tokenActor.send(START_TOKEN);
    },

    [TOKENIZE]: () => {
      context.tokens.push(context.currToken);

      tokenActor.send(END_TOKEN);
    },
  };

  while (!tokenActor.done) {
    actions[tokenActor.state]();
  }

  return context.tokens;
}
