import { describe, it, expect } from "bun:test";
import { onLoad, onUnload } from "../../src/server/index";
import { createMockPluginContext } from "../helpers/mock-plugin-context";
import pkg from "../../package.json" with { type: "json" };

describe("sharkord-stream-with-friends (native v0.0.22 entry)", () => {
  it("should export onLoad and onUnload functions", () => {
    expect(typeof onLoad).toBe("function");
    expect(typeof onUnload).toBe("function");
  });

  it("should register the chat commands on load", async () => {
    const registered = new Set<string>();
    const ctx = createMockPluginContext();
    ctx.commands.register = (def: { name: string }) => {
      registered.add(def.name);
    };

    await onLoad(ctx);

    expect(registered.has("stream-start")).toBe(true);
    expect(registered.has("stream-stop")).toBe(true);
    expect(registered.has("stream-info")).toBe(true);
  });

  it("should clean up without throwing on unload", () => {
    const ctx = createMockPluginContext();
    expect(() => onUnload(ctx)).not.toThrow();
  });

  it("should source VERSION from package.json", async () => {
    const { VERSION } = await import("../../src/utils/constants");
    expect(VERSION).toBe(pkg.version);
  });
});
