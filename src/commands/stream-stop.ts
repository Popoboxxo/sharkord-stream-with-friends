import type { PluginContext, TInvokerContext } from "@sharkord/plugin-sdk";
import type { StreamCommands, TStreamContract } from "../contract";
import { revokeToken } from "../services/token-service";
import { stopStream, getUserStream } from "../services/stream-manager";

/** Registriert `/stream-stop`. SDK 2: Handler heisst `executes`. */
export function registerStreamStopCommand(ctx: PluginContext<TStreamContract>): void {
  ctx.commands.register({
    name: "stream-stop",
    description: "Stop your active stream.",
    args: [],
    async executes(invoker: TInvokerContext, _args: StreamCommands["stream-stop"]["args"]): Promise<string> {
      const userId = String(invoker.userId);

      const stream = getUserStream(userId);
      if (!stream) {
        return "You don't have an active stream.";
      }

      stopStream(userId);
      revokeToken(userId);

      ctx.logger.log(`Stream stopped by ${userId}`);
      return "🔴 Stream stopped.";
    },
  });
}
