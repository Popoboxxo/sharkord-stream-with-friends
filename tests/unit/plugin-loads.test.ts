import { describe, it, expect } from "bun:test";
import { onLoad, onUnload } from "../../src/server/index";
import { createMockPluginContext, mockUnloadContext } from "../helpers/mock-plugin-context";
import pkg from "../../package.json" with { type: "json" };

describe("sharkord-stream-with-friends (SDK 2 / v0.0.33 entry)", () => {
  it("should export onLoad and onUnload functions", () => {
    expect(typeof onLoad).toBe("function");
    expect(typeof onUnload).toBe("function");
  });

  it("should register the chat commands on load", async () => {
    const mock = createMockPluginContext();
    await onLoad(mock.ctx);

    expect(mock.commands.has("stream-start")).toBe(true);
    expect(mock.commands.has("stream-stop")).toBe(true);
    expect(mock.commands.has("stream-info")).toBe(true);
  });

  it("should register the client actions on load", async () => {
    const mock = createMockPluginContext();
    await onLoad(mock.ctx);

    expect(mock.actions.has("swf:state")).toBe(true);
    expect(mock.actions.has("swf:start")).toBe(true);
    expect(mock.actions.has("swf:stop")).toBe(true);
  });

  it("should clean up without throwing on unload", () => {
    expect(() => onUnload(mockUnloadContext())).not.toThrow();
  });

  it("should source VERSION from package.json", async () => {
    const { VERSION } = await import("../../src/utils/constants");
    expect(VERSION).toBe(pkg.version);
  });
});
