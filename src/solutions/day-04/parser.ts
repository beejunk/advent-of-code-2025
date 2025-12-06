import { effect, signal } from "@preact/signals-core";
import {
  createActor,
  type MachineDefinition,
} from "../../lib/state-machine.ts";
import { isInt, parseInt } from "../../lib/utils.ts";

// States

const CONSUME = "consume";
const SYMBOL = "symbol";
const NEW_LINE = "new_line";
const DONE = "done";

// Events

const START_SYMBOL = "start_symbol";
const END_SYMBOL = "end_symbol";
const START_NEW_LINE = "start_new_line";
const END_NEW_LINE = "end_new_line";
const EOF = "eof";

const parsingMachine: MachineDefinition = {
  initialState: CONSUME,

  states: {
    [CONSUME]: {
      on: {
        [START_SYMBOL]: SYMBOL,
        [START_NEW_LINE]: NEW_LINE,
        [EOF]: DONE,
      },
    },

    [SYMBOL]: {
      on: {
        [END_SYMBOL]: CONSUME,
      },
    },

    [NEW_LINE]: {
      on: {
        [END_NEW_LINE]: CONSUME,
      },
    },

    [DONE]: {
      final: true,
    },
  },
};

export type Diagram = Array<Array<string>>;

type ParserContext = {
  currToken: string;
  diagram: Diagram;
  tokens: Array<string>;
};

const eventMap = new Map([
  [/[.@]/, START_SYMBOL],
  [/\s/, START_NEW_LINE],
]);

function getEventForToken(token: string) {
  for (const [re, event] of eventMap) {
    if (re.test(token)) {
      return event;
    }
  }

  throw new Error(`Invalid token ${token}`);
}

export function parse(tokens: Array<string>): Diagram {
  const parsingActor = createActor(parsingMachine);

  const context: ParserContext = {
    currToken: ".",
    diagram: [[]],
    tokens,
  };

  const actions: Record<string, () => void> = {
    [CONSUME]: () => {
      if (context.tokens.length === 0) {
        return parsingActor.send(EOF);
      }

      const nextToken = context.tokens[0];
      context.tokens = context.tokens.slice(1);
      context.currToken = nextToken;

      parsingActor.send(getEventForToken(nextToken));
    },

    [SYMBOL]: () => {
      const { currToken, diagram } = context;
      const row = diagram[diagram.length - 1];
      row.push(currToken);

      parsingActor.send(END_SYMBOL);
    },

    [NEW_LINE]: () => {
      context.diagram.push([]);
      parsingActor.send(END_NEW_LINE);
    },
  };

  while (!parsingActor.done) {
    actions[parsingActor.state]();
  }

  return context.diagram;
}
