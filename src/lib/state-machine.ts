import { effect, signal } from "@preact/signals-core";

type StateNode<State, Event extends string> = {
  on?: Record<Event, State>;
  final?: boolean;
};

type MachineDefinition<State extends string, Event extends string> = {
  initialState: State;
  states: Record<State, StateNode<State, Event>>;
};

type StateMachine<State extends string, Event extends string> = {
  definition: MachineDefinition<State, Event>;
  state: State;
};

type MachineListener<State> = (state: State) => void;

export function createMachine<State extends string, Event extends string>(
  definition: MachineDefinition<State, Event>,
): StateMachine<State, Event> {
  const state = signal<State>(definition.initialState);

  return {
    definition,

    get state() {
      return state.value;
    },

    set state(nextState: State) {
      state.value = nextState;
    },
  };
}

export function createActor<State extends string, Event extends string>(
  machine: StateMachine<State, Event>,
) {
  const listeners: Map<MachineListener<State>, () => void> = new Map();

  return {
    send(event: Event) {
      const currNode = machine.definition.states[machine.state];
      const nextState = currNode.on?.[event];

      if (nextState) {
        machine.state = nextState;
      }
    },

    get state() {
      return machine.state;
    },

    subscribe(listener: (s: State) => void) {
      const unsubscribe = effect(() => {
        listener(machine.state);
      });

      listeners.set(listener, unsubscribe);
    },
  };
}
