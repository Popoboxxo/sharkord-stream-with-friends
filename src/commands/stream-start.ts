import { PluginContext } from "@sharkord/plugin-sdk";
import { InvokerContext } from "../types";
import { generateToken, getUserToken } from "../services/token-service";
import { startStream, incrementViewer } from "../services/stream-manager";
import { RTMP_PORT, RTMP_PATH } from "../utils/constants";

export function registerStreamStartCommand(ctx: PluginContext, serverIp: string): void {
  ctx.commands.register({
    name: "stream-start",
    description: "Start a stream in the current voice channel.",
    args: [],
    async execute(invokerCtx: InvokerContext, _args: unknown): Promise<string> {
      const userId = String(invokerCtx.userId);
      const channelId = invokerCtx.currentVoiceChannelId;

      if (channelId == null) {
        ctx.log(`User ${userId} tried to start stream without being in a voice channel`);
        return "You must be in a voice channel to start a stream.";
      }

      const channelIdStr = String(channelId);
      const existingToken = getUserToken(userId);
      const token = existingToken ? existingToken.token : generateToken(userId, channelIdStr);

      startStream(userId, channelIdStr, token);
      incrementViewer(userId);

      const rtmpUrl = `rtmp://${serverIp}:${RTMP_PORT}${RTMP_PATH}/${token}`;
      ctx.log(`Stream started by ${userId} in channel ${channelIdStr}`);

      return `🔴 Stream started!\n\nRTMP URL: \`${rtmpUrl}\`\n\nPaste this URL into OBS (Settings → Stream → Custom).`;
    },
  });
}
