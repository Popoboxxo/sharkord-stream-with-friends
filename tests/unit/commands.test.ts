import { describe, it, expect, beforeEach } from "bun:test";
import { onLoad } from "../../src/server/index";
import { createMockPluginContext, mockInvoker, type MockPluginContext } from "../helpers/mock-plugin-context";
import { clearAllTokens } from "../../src/services/token-service";
import { clearAllStreams } from "../../src/services/stream-manager";

// SDK 2 (Sharkord v0.0.33): command handlers are registered under `executes`,
// not `execute`; the invoker carries `currentVoiceChannelId` and a numeric userId.
describe("commands", () => {
  let mock: MockPluginContext;

  beforeEach(async () => {
    clearAllTokens();
    clearAllStreams();
    mock = createMockPluginContext();
    await onLoad(mock.ctx);
  });

  describe("stream-start", () => {
    it("should reject when user is not in a voice channel", async () => {
      const cmd = mock.commands.get("stream-start")!;
      const result = await cmd.executes(mockInvoker({ currentVoiceChannelId: undefined }), undefined);
      expect(result).toContain("must be in a voice channel");
    });

    it("should return RTMP URL when user is in a voice channel", async () => {
      const cmd = mock.commands.get("stream-start")!;
      const result = await cmd.executes(mockInvoker({ currentVoiceChannelId: 1 }), undefined);
      expect(result).toContain("rtmp://");
      expect(result).toContain("Stream started");
    });
  });

  describe("stream-stop", () => {
    it("should reject when user has no active stream", async () => {
      const cmd = mock.commands.get("stream-stop")!;
      const result = await cmd.executes(mockInvoker(), undefined);
      expect(result).toContain("don't have an active stream");
    });

    it("should stop an active stream", async () => {
      const startCmd = mock.commands.get("stream-start")!;
      await startCmd.executes(mockInvoker({ currentVoiceChannelId: 1 }), undefined);

      const stopCmd = mock.commands.get("stream-stop")!;
      const result = await stopCmd.executes(mockInvoker(), undefined);
      expect(result).toContain("Stream stopped");
    });
  });

  describe("stream-info", () => {
    it("should reject when user is not in a voice channel", async () => {
      const cmd = mock.commands.get("stream-info")!;
      const result = await cmd.executes(mockInvoker({ currentVoiceChannelId: undefined }), undefined);
      expect(result).toContain("must be in a voice channel");
    });

    it("should show active streams", async () => {
      const startCmd = mock.commands.get("stream-start")!;
      await startCmd.executes(mockInvoker({ currentVoiceChannelId: 1 }), undefined);

      const infoCmd = mock.commands.get("stream-info")!;
      const result = await infoCmd.executes(mockInvoker({ userId: 2, currentVoiceChannelId: 1 }), undefined);
      expect(result).toContain("Active streams");
      expect(result).toContain("1");
    });
  });
});
