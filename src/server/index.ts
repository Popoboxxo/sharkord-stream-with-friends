/**
 * Native Sharkord v0.0.22 server entry — sharkord-stream-with-friends.
 *
 * Named onLoad/onUnload, enables the UI feature, registers the existing chat
 * commands (translated from the 0.0.16 `executes`/`{text}` shape to v0.0.22
 * `execute`/string) and exposes server actions consumed by the client UI.
 */

import { registerStreamStartCommand } from "../commands/stream-start";
import { registerStreamStopCommand } from "../commands/stream-stop";
import { registerStreamInfoCommand } from "../commands/stream-info";
import { clearAllTokens, generateToken, getUserToken, revokeToken } from "../services/token-service";
import {
  clearAllStreams,
  getActiveStreams,
  getUserStream,
  startStream,
  stopStream,
} from "../services/stream-manager";
import { PLUGIN_NAME, VERSION, RTMP_PORT, RTMP_PATH } from "../utils/constants";

type Invoker = { userId: number; currentVoiceChannelId?: number };

/** Translate 0.0.16-style commands ({executes, return {text}}) to v0.0.22. */
function withCommandCompat(ctx: any) {
  const register = ctx.commands.register.bind(ctx.commands);
  return {
    ...ctx,
    commands: {
      ...ctx.commands,
      register(cmd: any) {
        const handler = cmd.execute ?? cmd.executes;
        register({
          name: cmd.name,
          description: cmd.description,
          args: cmd.args,
          async execute(invoker: Invoker, args: unknown) {
            const r = await handler(invoker, args);
            if (r && typeof r === "object" && typeof r.text === "string") return r.text;
            if (typeof r === "string") return r;
            return r == null ? "" : String(r);
          },
        });
      },
    },
  };
}

export async function onLoad(ctx: any): Promise<void> {
  const serverIp = process.env.RTMP_HOST || "127.0.0.1";
  ctx.log(`${PLUGIN_NAME} v${VERSION} initializing`);

  const compat = withCommandCompat(ctx);
  registerStreamStartCommand(compat, serverIp);
  registerStreamStopCommand(compat);
  registerStreamInfoCommand(compat);

  ctx.ui?.enable?.();

  ctx.actions?.register?.({
    name: "swf:state",
    description: "List active streams in the caller's voice channel.",
    async execute(invoker: Invoker) {
      const ch = invoker.currentVoiceChannelId;
      if (ch == null) return { channelId: null, count: 0, streams: [], own: false };
      const streams = getActiveStreams(String(ch));
      return {
        channelId: ch,
        count: streams.length,
        streams: streams.map((s) => ({ userId: s.userId, viewerCount: s.viewerCount })),
        own: getUserStream(String(invoker.userId)) != null,
      };
    },
  });

  ctx.actions?.register?.({
    name: "swf:start",
    description: "Start a stream and return the OBS RTMP URL.",
    async execute(invoker: Invoker) {
      const ch = invoker.currentVoiceChannelId;
      if (ch == null) return { error: "not_in_voice" };
      const userId = String(invoker.userId);
      const token = getUserToken(userId)?.token ?? generateToken(userId, String(ch));
      startStream(userId, String(ch), token);
      return { rtmpUrl: `rtmp://${serverIp}:${RTMP_PORT}${RTMP_PATH}/${token}` };
    },
  });

  ctx.actions?.register?.({
    name: "swf:stop",
    description: "Stop the caller's active stream.",
    async execute(invoker: Invoker) {
      const userId = String(invoker.userId);
      if (!getUserStream(userId)) return { error: "no_stream" };
      stopStream(userId);
      revokeToken(userId);
      return { stopped: true };
    },
  });

  ctx.log(`${PLUGIN_NAME} commands + actions registered`);
}

export function onUnload(ctx: any): void {
  clearAllTokens();
  clearAllStreams();
  ctx.log(`${PLUGIN_NAME} cleaned up`);
}
