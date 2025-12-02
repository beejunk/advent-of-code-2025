import { effect, signal } from "@preact/signals-core";
import {
  createActor,
  type MachineDefinition,
} from "../../lib/state-machine.ts";
import { parseInt } from "../../lib/utils.ts";

// States

const CONSUME = "consume";
const PARSE = "parse";
const DONE = "done";

// Events

const TOKEN_CONSUMED = "token_consumed";
const TOKEN_PARSED = "token_parsed";
const EOF = "eof";

const parsingMachine: MachineDefinition = {
  initialState: CONSUME,

  states: {
    [CONSUME]: {
      on: {
        [TOKEN_CONSUMED]: PARSE,
        [EOF]: DONE,
      },
    },

    [PARSE]: {
      on: {
        [TOKEN_PARSED]: CONSUME,
      },
    },

    [DONE]: {
      final: true,
    },
  },
};

function isDirection(token: string): token is "L" | "R" {
  return token === "L" || token === "R";
}

export type Rotation = {
  direction: "L" | "R";
  distance: number;
};

type ParserContext = {
  currToken: string;
  currRotation: Rotation;
  tokens: Array<string>;
  rotations: Array<Rotation>;
};

export function parse(tokens: Array<string>): Array<Rotation> {
  const parsingActor = createActor(parsingMachine);

  const context: ParserContext = {
    tokens,
    currToken: "",
    currRotation: {
      direction: "L",
      distance: 0,
    },
    rotations: [],
  };

  const actions: Record<string, () => void> = {
    [CONSUME]: () => {
      if (context.tokens.length === 0) {
        return parsingActor.send(EOF);
      }

      const nextToken = context.tokens[0];
      context.tokens = context.tokens.slice(1);
      context.currToken = nextToken;

      parsingActor.send(TOKEN_CONSUMED);
    },

    [PARSE]: () => {
      if (isDirection(context.currToken)) {
        context.currRotation.direction = context.currToken;
      } else {
        const distance = parseInt(context.currToken);
        context.currRotation.distance = distance;
        context.rotations.push(structuredClone(context.currRotation));
      }

      parsingActor.send(TOKEN_PARSED);
    },
  };

  while (!parsingActor.done) {
    actions[parsingActor.state]();
  }

  return context.rotations;
}
