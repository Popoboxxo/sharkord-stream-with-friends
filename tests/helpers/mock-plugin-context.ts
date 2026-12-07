import type { PluginContext, TInvokerContext, UnloadPluginContext } from "@sharkord/plugin-sdk";
import type { StreamActions, StreamCommands, TStreamContract } from "../../src/contract";

/**
 * Mock PluginContext for unit tests (SDK 2, Sharkord v0.0.33).
 *
 * Shaped like the real `PluginContext<TStreamContract>`: `logger.*` plus the
 * deprecated `log`/`debug`/`error` aliases, `path` and `dataPath`, `ui`, and
 * contract-bound `commands.register` / `actions.register`. Register calls are
 * collected so tests can invoke the handlers.
 */
export type RegisteredCommand = {
  name: string;
  executes: (invoker: TInvokerContext, args: unknown) => Promise<unknown>;
};

export type RegisteredAction = {
  name: string;
  executes: (invoker: TInvokerContext, payload: unknown) => Promise<unknown>;
};

export type MockPluginContext = {
  ctx: PluginContext<TStreamContract>;
  commands: Map<string, RegisteredCommand>;
  actions: Map<string, RegisteredAction>;
  logged: string[];
};

/** Minimal invoker: the SDK fields the commands read, nothing invented. */
export function mockInvoker(overrides: Partial<TInvokerContext> = {}): TInvokerContext {
  return { userId: 1, source: "chat", locale: "en", ...overrides };
}

export function createMockPluginContext(): MockPluginContext {
  const commands = new Map<string, RegisteredCommand>();
  const actions = new Map<string, RegisteredAction>();
  const logged: string[] = [];

  const log = (...args: unknown[]) => {
    logged.push(args.map(String).join(" "));
  };

  const ctx = {
    path: "/mock/plugin/path",
    dataPath: "/mock/plugin/data",
    pluginId: "sharkord-stream-with-friends",
    logger: { log, debug: log, error: log },
    log,
    debug: log,
    error: log,
    events: {
      on: () => () => {},
      off: () => {},
    },
    commands: {
      register: (definition: RegisteredCommand) => {
        commands.set(definition.name, definition);
      },
    },
    actions: {
      register: (definition: RegisteredAction) => {
        actions.set(definition.name, definition);
      },
    },
    settings: {
      register: async () => ({ get: () => undefined, set: async () => {} }),
    },
    ui: {
      enable: () => {},
      disable: () => {},
    },
    voice: {
      getRouter: () => null,
      createStream: () => null,
      getListenInfo: () => ({ ip: "127.0.0.1", announcedAddress: "127.0.0.1" }),
    },
  } as unknown as PluginContext<TStreamContract>;

  return { ctx, commands, actions, logged };
}

/** onUnload gets the smaller context: no registration namespaces. */
export function mockUnloadContext(): UnloadPluginContext {
  return {
    path: "/mock/plugin/path",
    dataPath: "/mock/plugin/data",
    logger: { log: () => {}, debug: () => {}, error: () => {} },
    log: () => {},
    debug: () => {},
    error: () => {},
    voice: {},
    messages: {},
    storage: {},
    ui: { enable: () => {}, disable: () => {} },
  } as unknown as UnloadPluginContext;
}

export type { StreamActions, StreamCommands };
