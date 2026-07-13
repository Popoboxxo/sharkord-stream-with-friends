import { PluginContext } from "@sharkord/plugin-sdk";
import { InvokerContext } from "../types";
import { revokeToken } from "../services/token-service";
import { stopStream, getUserStream } from "../services/stream-manager";

export function registerStreamStopCommand(ctx: PluginContext): void {
  ctx.commands.register({
    name: "stream-stop",
    description: "Stop your active stream.",
    args: [],
    async execute(invokerCtx: InvokerContext, _args: unknown): Promise<string> {
      const userId = String(invokerCtx.userId);

      const stream = getUserStream(userId);
      if (!stream) {
        return "You don't have an active stream.";
      }

      stopStream(userId);
      revokeToken(userId);

      ctx.log(`Stream stopped by ${userId}`);
      return "🔴 Stream stopped.";
    },
  });
}
