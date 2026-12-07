import type { PluginContext, TInvokerContext } from "@sharkord/plugin-sdk";
import type { StreamCommands, TStreamContract } from "../contract";
import { generateToken, getUserToken } from "../services/token-service";
import { startStream, incrementViewer } from "../services/stream-manager";
import { RTMP_PORT, RTMP_PATH } from "../utils/constants";

/**
 * Registriert `/stream-start`. SDK 2: das Feld heisst `executes`, nicht `execute`;
 * der Invoker traegt nur Nutzer-/Kanal-Bezug (`currentVoiceChannelId`), Logging
 * laeuft ueber die Plugin-ctx aus der onLoad-Closure.
 */
export function registerStreamStartCommand(
  ctx: PluginContext<TStreamContract>,
  serverIp: string,
): void {
  ctx.commands.register({
    name: "stream-start",
    description: "Start a stream in the current voice channel.",
    args: [],
    async executes(invoker: TInvokerContext, _args: StreamCommands["stream-start"]["args"]): Promise<string> {
      const userId = String(invoker.userId);
      const channelId = invoker.currentVoiceChannelId;

      if (channelId == null) {
        ctx.logger.log(`User ${userId} tried to start stream without being in a voice channel`);
        return "You must be in a voice channel to start a stream.";
      }

      const channelIdStr = String(channelId);
      const existingToken = getUserToken(userId);
      const token = existingToken ? existingToken.token : generateToken(userId, channelIdStr);

      startStream(userId, channelIdStr, token);
      incrementViewer(userId);

      const rtmpUrl = `rtmp://${serverIp}:${RTMP_PORT}${RTMP_PATH}/${token}`;
      ctx.logger.log(`Stream started by ${userId} in channel ${channelIdStr}`);

      return `🔴 Stream started!\n\nRTMP URL: \`${rtmpUrl}\`\n\nPaste this URL into OBS (Settings → Stream → Custom).`;
    },
  });
}
