import { test } from "node:test";
import assert from "node:assert/strict";
import { createMachine, createActor } from "./state-machine.ts";

function createStopLightMachine() {
  return createMachine({
    initialState: "green",
    states: {
      green: {
        on: {
          change: "yellow",
        },
      },

      red: {
        on: {
          change: "green",
        },
      },

      yellow: {
        on: {
          change: "red",
        },
      },
    },
  });
}

function createStopLightActor() {
  return createActor(createStopLightMachine());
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

test("subscription should receive initial state", (_, done) => {
  const stoplightActor = createStopLightActor();

  stoplightActor.subscribe((state) => {
    if (state === "green") {
      done();
    }
  });
});

test("subscription should receive updated state", (_, done) => {
  const stoplightActor = createStopLightActor();

  stoplightActor.subscribe((state) => {
    if (state === "yellow") {
      done();
    }
  });

  stoplightActor.send("change");
});

test("should cycle through all lights", async () => {
  const stoplightActor = createStopLightActor();

  const waitForRed = () =>
    new Promise((resolve) => {
      stoplightActor.subscribe((state) => {
        if (state !== "red") {
          stoplightActor.send("change");
        } else {
          resolve(state);
        }
      });
    });

  const finalState = await waitForRed();

  assert.equal(finalState, "red");
});
