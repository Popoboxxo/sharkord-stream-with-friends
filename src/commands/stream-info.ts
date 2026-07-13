import { PluginContext } from "@sharkord/plugin-sdk";
import { InvokerContext } from "../types";
import { getStreamInfo } from "../services/stream-manager";

export function registerStreamInfoCommand(ctx: PluginContext): void {
  ctx.commands.register({
    name: "stream-info",
    description: "Show active streams in the current channel.",
    args: [],
    async execute(invokerCtx: InvokerContext, _args: unknown): Promise<string> {
      const channelId = invokerCtx.currentVoiceChannelId;

      if (channelId == null) {
        return "You must be in a voice channel to view stream info.";
      }

      return getStreamInfo(String(channelId));
    },
  });
}
