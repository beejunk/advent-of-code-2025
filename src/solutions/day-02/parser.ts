import { effect, signal } from "@preact/signals-core";
import {
  createActor,
  type MachineDefinition,
} from "../../lib/state-machine.ts";
import { isInt, parseInt } from "../../lib/utils.ts";

// States

const CONSUME = "consume";
const PARSE_START = "parse_start";
const PARSE_END = "parse_end";
const DONE = "done";

// Events

const START_INT_CONSUMED = "start_int_consumed";
const START_INT_PARSED = "start_int_parsed";
const END_INT_CONSUMED = "end_int_consumed";
const END_INT_PARSED = "end_int_parsed";
const SKIP = "SKIP";
const EOF = "eof";

const parsingMachine: MachineDefinition = {
  initialState: CONSUME,

  states: {
    [CONSUME]: {
      on: {
        [START_INT_CONSUMED]: PARSE_START,
        [END_INT_CONSUMED]: PARSE_END,
        [SKIP]: CONSUME,
        [EOF]: DONE,
      },
    },

    [PARSE_START]: {
      on: {
        [START_INT_PARSED]: CONSUME,
      },
    },

    [PARSE_END]: {
      on: {
        [END_INT_PARSED]: CONSUME,
      },
    },

    [DONE]: {
      final: true,
    },
  },
};

export type ProductRange = {
  start: number;
  end: number;
};

type ParserContext = {
  currToken: string;
  currRange: ProductRange;
  ranges: Array<ProductRange>;
  tokens: Array<string>;
};

export function parse(tokens: Array<string>): Array<ProductRange> {
  const parsingActor = createActor(parsingMachine);

  const context: ParserContext = {
    currRange: {
      start: 0,
      end: 0,
    },
    currToken: "",
    ranges: [],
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

      if (isInt(context.currToken) && context.tokens[0] === "-") {
        parsingActor.send(START_INT_CONSUMED);
      } else if (isInt(context.currToken)) {
        parsingActor.send(END_INT_CONSUMED);
      } else {
        parsingActor.send(SKIP);
      }
    },

    [PARSE_START]: () => {
      context.currRange.start = parseInt(context.currToken);
      parsingActor.send(START_INT_PARSED);
    },

    [PARSE_END]: () => {
      context.currRange.end = parseInt(context.currToken);
      context.ranges.push(structuredClone(context.currRange));
      parsingActor.send(END_INT_PARSED);
    },
  };

  while (!parsingActor.done) {
    actions[parsingActor.state]();
  }

  return context.ranges;
}
