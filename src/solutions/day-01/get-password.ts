import {
  createActor,
  type MachineDefinition,
} from "../../lib/state-machine.ts";
import { type Rotation } from "./parser.ts";

// States

const CONSUME = "consume";
const LEFT_ROTATION = "left_rotation";
const RIGHT_ROTATION = "right_rotation";
const DONE = "done";

// Events
const LEFT_ROTATION_CONSUMED = "left_rotation_consumed";
const RIGHT_ROTATION_CONSUMED = "right_rotation_consumed";
const ROTATION_PROCESSED = "rotation_processed";
const EOF = "eof";

const passwordMachine: MachineDefinition = {
  initialState: CONSUME,
  states: {
    [CONSUME]: {
      on: {
        [LEFT_ROTATION_CONSUMED]: LEFT_ROTATION,
        [RIGHT_ROTATION_CONSUMED]: RIGHT_ROTATION,
        [EOF]: DONE,
      },
    },

    [LEFT_ROTATION]: {
      on: {
        [ROTATION_PROCESSED]: CONSUME,
      },
    },

    [RIGHT_ROTATION]: {
      on: {
        [ROTATION_PROCESSED]: CONSUME,
      },
    },

    [DONE]: {
      final: true,
    },
  },
};

type PasswordContext = {
  currRotation: Rotation;
  rotations: Array<Rotation>;
  dialPosition: number;
  password: number;
  passwordHighSecurity: number;
};

export function getPassword(rotations: Array<Rotation>) {
  const passwordActor = createActor(passwordMachine);
  const context: PasswordContext = {
    currRotation: rotations[0],
    dialPosition: 50,
    password: 0,
    passwordHighSecurity: 0,
    rotations,
  };

  const actions: Record<string, () => void> = {
    [CONSUME]: () => {
      if (context.rotations.length === 0) {
        return passwordActor.send(EOF);
      }

      if (context.dialPosition === 0) {
        context.password++;
      }

      context.currRotation = context.rotations[0];
      context.rotations = context.rotations.slice(1);

      if (context.currRotation.direction === "L") {
        passwordActor.send(LEFT_ROTATION_CONSUMED);
      } else {
        passwordActor.send(RIGHT_ROTATION_CONSUMED);
      }
    },

    [LEFT_ROTATION]: () => {
      const offset = context.currRotation.distance % 100;
      let fullRotations = Math.floor(context.currRotation.distance / 100);
      let nextPosition = context.dialPosition - offset;

      if (context.dialPosition && nextPosition <= 0) {
        fullRotations++;
      }

      if (nextPosition < 0) {
        nextPosition = 100 + nextPosition;
      }

      context.passwordHighSecurity += fullRotations;
      context.dialPosition = nextPosition;
      passwordActor.send(ROTATION_PROCESSED);
    },

    [RIGHT_ROTATION]: () => {
      let nextPosition = context.dialPosition + context.currRotation.distance;
      const fullRotations = Math.floor(nextPosition / 100);

      if (nextPosition >= 100) {
        nextPosition = Math.abs(nextPosition) % 100;
      }

      context.passwordHighSecurity += fullRotations;
      context.dialPosition = nextPosition;
      passwordActor.send(ROTATION_PROCESSED);
    },
  };

  while (!passwordActor.done) {
    actions[passwordActor.state]();
  }

  return {
    password: context.password,
    passwordHighSecurity: context.passwordHighSecurity,
  };
}
