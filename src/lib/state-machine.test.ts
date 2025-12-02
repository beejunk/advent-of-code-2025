import { test } from "node:test";
import assert from "node:assert/strict";
import { createActor, type MachineDefinition } from "./state-machine.ts";

const stopLightMachine: MachineDefinition = {
  initialState: "green",
  states: {
    green: {
      on: {
        change: "yellow",
        disable: "disabled",
      },
    },

    red: {
      on: {
        change: "green",
        disable: "disabled",
      },
    },

    yellow: {
      on: {
        change: "red",
        disable: "disabled",
      },
    },

    disabled: {
      final: true,
    },
  },
};

function createStopLightActor() {
  return createActor(stopLightMachine);
}

test("should have correct initial state", () => {
  const stoplightActor = createStopLightActor();

  assert.equal(stoplightActor.state, "green");
});

test("should change to next light", () => {
  const stoplightActor = createStopLightActor();

  stoplightActor.send("change");

  assert.equal(stoplightActor.state, "yellow");
});

test("should cycle through all lights", async () => {
  const stoplightActor = createStopLightActor();

  while (stoplightActor.state !== "red") {
    stoplightActor.send("change");
  }

  assert.equal(stoplightActor.state, "red");
});

test("should not transition to a new state of in a final state", () => {
  const stoplightActor = createStopLightActor();

  stoplightActor.send("disable");
  stoplightActor.send("change");

  assert.ok(stoplightActor.done);
  assert.equal(stoplightActor.state, "disabled");
});

test("should throw if event is invalid", () => {
  const stoplightActor = createStopLightActor();

  assert.throws(() => {
    stoplightActor.send("invalid_event");
  });
});

test("should subscribe to state changes", (_, done) => {
  const stoplightActor = createStopLightActor();

  stoplightActor.subscribe((state) => {
    assert.equal(state, "yellow");
    done();
  });

  stoplightActor.send("change");
});

test("should unsubscribe from state changes", () => {
  const stoplightActor = createStopLightActor();

  const unsubscribe = stoplightActor.subscribe(() => {
    assert.fail("Subscription callback should not have executed.");
  });

  unsubscribe();

  stoplightActor.send("change");

  assert.equal(stoplightActor.state, "yellow");
});
