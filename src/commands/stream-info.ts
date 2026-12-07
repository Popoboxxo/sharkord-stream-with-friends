import type { PluginContext, TInvokerContext } from "@sharkord/plugin-sdk";
import type { StreamCommands, TStreamContract } from "../contract";
import { getStreamInfo } from "../services/stream-manager";

/** Registriert `/stream-info`. SDK 2: Handler heisst `executes`. */
export function registerStreamInfoCommand(ctx: PluginContext<TStreamContract>): void {
  ctx.commands.register({
    name: "stream-info",
    description: "Show active streams in the current channel.",
    args: [],
    async executes(invoker: TInvokerContext, _args: StreamCommands["stream-info"]["args"]): Promise<string> {
      const channelId = invoker.currentVoiceChannelId;

      if (channelId == null) {
        return "You must be in a voice channel to view stream info.";
      }

      return getStreamInfo(String(channelId));
    },
  });
}
