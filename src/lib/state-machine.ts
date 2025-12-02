type StateNode = {
  on?: Record<string, string>;
  final?: boolean;
};

export type MachineDefinition = {
  initialState: string;
  states: Record<string, StateNode>;
};

export function createActor(machine: MachineDefinition) {
  const listeners: Set<(state: string) => void> = new Set();
  let state = machine.initialState;

  return {
    get done() {
      const currNode = machine.states[state];

      return currNode.final;
    },

    send(event: string) {
      const currNode = machine.states[state];
      const nextState = currNode.on?.[event];

      if (currNode.final) {
        return;
      }

      if (nextState) {
        state = nextState;
        listeners.forEach((listener) => {
          listener(state);
        });
      } else {
        throw new Error(`Invalid event "${event}" for state "${state}"`);
      }
    },

    start() {
      listeners.forEach((listener) => {
        listener(state);
      });
    },

    get state() {
      return state;
    },

    subscribe(listener: (state: string) => void) {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export type MachineActor = ReturnType<typeof createActor>;
