/**
 * Sharkord v0.0.33 server entry (Plugin-SDK 2) — sharkord-stream-with-friends.
 *
 * BENANNTE Exports `onLoad`/`onUnload`; kein Default-Export, keine
 * PluginConfig-Factory. Metadaten (Name, Version, Logo) kommen aus
 * manifest.json. Command-/Action-Handler heissen `executes` (nicht `execute`).
 */

import type {
  PluginContext,
  TInvokerContext,
  UnloadPluginContext,
} from "@sharkord/plugin-sdk";
import type { StreamActions, TStreamContract } from "../contract";
import { registerStreamStartCommand } from "../commands/stream-start";
import { registerStreamStopCommand } from "../commands/stream-stop";
import { registerStreamInfoCommand } from "../commands/stream-info";
import { clearAllTokens, generateToken, getUserToken, revokeToken } from "../services/token-service";
import {
  clearAllStreams,
  getActiveStreams,
  getUserStream,
  incrementViewer,
  startStream,
  stopStream,
} from "../services/stream-manager";
import { PLUGIN_NAME, VERSION, RTMP_PORT, RTMP_PATH } from "../utils/constants";

/** `void`-Payload: der Host ruft die Action ohne zweites Argument auf. */
type EmptyPayload = StreamActions["swf:state"]["payload"];

export async function onLoad(ctx: PluginContext<TStreamContract>): Promise<void> {
  const serverIp = process.env.RTMP_HOST || "127.0.0.1";
  ctx.logger.log(`${PLUGIN_NAME} v${VERSION} initializing`);

  registerStreamStartCommand(ctx, serverIp);
  registerStreamStopCommand(ctx);
  registerStreamInfoCommand(ctx);

  ctx.ui.enable();

  ctx.actions.register({
    name: "swf:state",
    description: "List active streams in the caller's voice channel.",
    async executes(invoker: TInvokerContext, _payload: EmptyPayload) {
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

  ctx.actions.register({
    name: "swf:start",
    description: "Start a stream and return the OBS RTMP URL.",
    async executes(invoker: TInvokerContext, _payload: EmptyPayload) {
      const ch = invoker.currentVoiceChannelId;
      if (ch == null) return { error: "not_in_voice" };
      const userId = String(invoker.userId);
      const token = getUserToken(userId)?.token ?? generateToken(userId, String(ch));
      startStream(userId, String(ch), token);
      incrementViewer(userId);
      return { rtmpUrl: `rtmp://${serverIp}:${RTMP_PORT}${RTMP_PATH}/${token}` };
    },
  });

  ctx.actions.register({
    name: "swf:stop",
    description: "Stop the caller's active stream.",
    async executes(invoker: TInvokerContext, _payload: EmptyPayload) {
      const userId = String(invoker.userId);
      if (!getUserStream(userId)) return { error: "no_stream" };
      stopStream(userId);
      revokeToken(userId);
      return { stopped: true };
    },
  });

  ctx.logger.log(`${PLUGIN_NAME} commands + actions registered`);
}

export function onUnload(ctx: UnloadPluginContext): void {
  clearAllTokens();
  clearAllStreams();
  ctx.logger.log(`${PLUGIN_NAME} cleaned up`);
}
