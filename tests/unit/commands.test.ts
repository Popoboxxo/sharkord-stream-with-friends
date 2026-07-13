import { describe, it, expect, beforeEach } from "bun:test";
import { onLoad } from "../../src/server/index";
import { createMockPluginContext } from "../helpers/mock-plugin-context";
import { clearAllTokens } from "../../src/services/token-service";
import { clearAllStreams } from "../../src/services/stream-manager";

// The native v0.0.22 entry wraps command registration via withCommandCompat,
// which translates the 0.0.16 `executes`/`{text}` shape into `execute`/string.
// Captured commands therefore expose `execute` and return a plain string.
type RegisteredCommand = { execute: (invoker: any, args: any) => Promise<string> };

describe("commands", () => {
  let registeredCommands: Map<string, RegisteredCommand>;

  beforeEach(async () => {
    clearAllTokens();
    clearAllStreams();
    registeredCommands = new Map();

    const ctx = createMockPluginContext();
    ctx.commands.register = (def: RegisteredCommand & { name: string }) => {
      registeredCommands.set(def.name, def);
    };

    await onLoad(ctx);
  });

  describe("stream-start", () => {
    it("should reject when user is not in a voice channel", async () => {
      const cmd = registeredCommands.get("stream-start")!;
      const result = await cmd.execute({ userId: "user-1", currentVoiceChannelId: null }, []);
      expect(result).toContain("must be in a voice channel");
    });

    it("should return RTMP URL when user is in a voice channel", async () => {
      const cmd = registeredCommands.get("stream-start")!;
      const result = await cmd.execute({ userId: "user-1", currentVoiceChannelId: "ch-1" }, []);
      expect(result).toContain("rtmp://");
      expect(result).toContain("Stream started");
    });
  });

  describe("stream-stop", () => {
    it("should reject when user has no active stream", async () => {
      const cmd = registeredCommands.get("stream-stop")!;
      const result = await cmd.execute({ userId: "user-1" }, []);
      expect(result).toContain("don't have an active stream");
    });

    it("should stop an active stream", async () => {
      const startCmd = registeredCommands.get("stream-start")!;
      await startCmd.execute({ userId: "user-1", currentVoiceChannelId: "ch-1" }, []);

      const stopCmd = registeredCommands.get("stream-stop")!;
      const result = await stopCmd.execute({ userId: "user-1" }, []);
      expect(result).toContain("Stream stopped");
    });
  });

  describe("stream-info", () => {
    it("should reject when user is not in a voice channel", async () => {
      const cmd = registeredCommands.get("stream-info")!;
      const result = await cmd.execute({ userId: "user-1", currentVoiceChannelId: null }, []);
      expect(result).toContain("must be in a voice channel");
    });

    it("should show active streams", async () => {
      const startCmd = registeredCommands.get("stream-start")!;
      await startCmd.execute({ userId: "user-1", currentVoiceChannelId: "ch-1" }, []);

      const infoCmd = registeredCommands.get("stream-info")!;
      const result = await infoCmd.execute({ userId: "user-2", currentVoiceChannelId: "ch-1" }, []);
      expect(result).toContain("Active streams");
      expect(result).toContain("user-1");
    });
  });
});
