/**
 * Native Sharkord v0.0.33 client entry (SDK 2) — sharkord-stream-with-friends.
 *
 * Exports `components` for all slots, bound to server actions (swf:state /
 * swf:start / swf:stop). Uses the shared Sharkord Plugin UI-Kit (teal brand)
 * for a look & feel identical to the other plugins. Slot keys use the v2
 * PluginSlot enum values; `executePluginAction` takes the pluginId.
 */

import { useEffect, useState, type FocusEvent, type ReactNode } from "react";
import { PluginSlot, type TPluginComponentsMapBySlotId } from "@sharkord/plugin-sdk";
import { Badge, Button, Card, IconButton, Panel, List, StatusDot, tokens } from "../ui/kit";
import { callAction } from "../ui/kit/store";

const ICON = "📹";

type StreamInfo = { userId: string; viewerCount: number };
type SwfState = { count: number; streams: StreamInfo[]; own: boolean };
const EMPTY: SwfState = { count: 0, streams: [], own: false };

function useStreams(pollMs = 4000): [SwfState, () => void] {
  const [state, setState] = useState<SwfState>(EMPTY);
  const refresh = () => {
    void callAction<SwfState>("swf:state").then((s) => s && setState({ ...EMPTY, ...s }));
  };
  useEffect(() => {
    refresh();
    const id = setInterval(refresh, pollMs);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return [state, refresh];
}

/** Auto-dismiss delay for the RTMP banner (ms). */
const RTMP_BANNER_TTL = 10000;

/** Inline banner that surfaces the RTMP URL as a copyable field (replaces window.prompt). */
function RtmpBanner({ url, onClose }: { url: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(url).then(() => setCopied(true));
    }
  };
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: tokens.gap,
        flexWrap: "wrap",
        marginTop: "8px",
        padding: "10px 12px",
        background: tokens.accentTint,
        border: `1px solid ${tokens.accentBorder}`,
        borderRadius: tokens.radiusCard,
        fontSize: tokens.fontSm,
        color: tokens.text,
      }}
    >
      <StatusDot color={tokens.live} pulse />
      <span>Stream ready — paste into OBS (Settings → Stream → Custom):</span>
      <input
        readOnly
        value={url}
        onFocus={(e: FocusEvent<HTMLInputElement>) => e.currentTarget.select()}
        style={{
          flex: "1 1 220px",
          minWidth: "180px",
          padding: "6px 8px",
          background: tokens.surface,
          border: `1px solid ${tokens.border}`,
          borderRadius: tokens.radiusButton,
          color: tokens.text,
          fontFamily: "monospace",
          fontSize: tokens.fontSm,
        }}
      />
      <Button variant="primary" onClick={copy}>{copied ? "Copied" : "Copy"}</Button>
      <IconButton icon="✕" title="Dismiss" onClick={onClose} />
    </div>
  );
}

/** Starts a stream and manages the auto-dismissing RTMP banner state. */
function useGoLive(after: () => void): { goLive: () => Promise<void>; banner: ReactNode } {
  const [rtmpUrl, setRtmpUrl] = useState<string | null>(null);
  const goLive = async () => {
    const res = await callAction<{ rtmpUrl?: string; error?: string }>("swf:start");
    if (res?.rtmpUrl) setRtmpUrl(res.rtmpUrl);
    after();
  };
  useEffect(() => {
    if (rtmpUrl == null) return;
    const id = setTimeout(() => setRtmpUrl(null), RTMP_BANNER_TTL);
    return () => clearTimeout(id);
  }, [rtmpUrl]);
  const banner = rtmpUrl != null ? <RtmpBanner url={rtmpUrl} onClose={() => setRtmpUrl(null)} /> : null;
  return { goLive, banner };
}

/** TOPBAR_RIGHT — live stream count. */
function StreamStatusBadge() {
  const [s] = useStreams();
  if (s.count === 0) return <Badge icon={ICON} tone="muted">No streams</Badge>;
  const viewers = s.streams.reduce((n, x) => n + x.viewerCount, 0);
  return (
    <Badge icon={ICON} tone="live">
      {s.count} live · {viewers} viewer{viewers === 1 ? "" : "s"}
    </Badge>
  );
}

/** CHAT_ACTIONS — start a stream. */
function GoLiveButton() {
  const [, refresh] = useStreams(10000);
  const { goLive, banner } = useGoLive(refresh);
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "stretch" }}>
      <IconButton icon={ICON} title="Go live — start a stream (OBS RTMP)" onClick={() => void goLive()} />
      {banner}
    </span>
  );
}

/** HOME_SCREEN — active streams overview. */
function ActiveStreamsCard() {
  const [s] = useStreams(5000);
  return (
    <Card title="Stream With Friends" icon={ICON}>
      {s.count > 0 ? (
        <List items={s.streams.map((x) => (
          <span style={{ display: "flex", alignItems: "center", gap: tokens.gap }}>
            <StatusDot color={tokens.live} pulse /> User {x.userId} · {x.viewerCount} viewer{x.viewerCount === 1 ? "" : "s"}
          </span>
        ))} />
      ) : (
        <p style={{ margin: 0, fontSize: tokens.fontSm, color: tokens.textMuted }}>
          No active streams. Use <code>/stream-start</code> or the 📹 button to go live.
        </p>
      )}
    </Card>
  );
}

/** FULL_SCREEN — stream manager. */
function StreamPanel() {
  const [s, refresh] = useStreams(4000);
  const { goLive, banner } = useGoLive(refresh);
  return (
    <Panel title="Stream With Friends" icon={ICON}>
      <Card title={`Active Streams (${s.count})`}>
        <List
          items={s.streams.map((x) => (
            <span style={{ display: "flex", alignItems: "center", gap: tokens.gap }}>
              <StatusDot color={tokens.live} pulse /> User {x.userId} · {x.viewerCount} viewers
            </span>
          ))}
          empty="Nobody is streaming yet."
        />
      </Card>
      <Card title="Controls">
        <span style={{ display: "flex", gap: "8px" }}>
          <Button variant="primary" onClick={() => void goLive()}>Go Live</Button>
          {s.own && (
            <Button variant="danger" onClick={() => void callAction("swf:stop").then(refresh)}>Stop My Stream</Button>
          )}
        </span>
        {banner}
        <p style={{ margin: "10px 0 0 0", fontSize: tokens.fontSm, color: tokens.textFaint }}>
          HLS in-app viewer coming soon — for now streams play via the voice channel.
        </p>
      </Card>
    </Panel>
  );
}

export const components: TPluginComponentsMapBySlotId = {
  [PluginSlot.TOPBAR_RIGHT]: [StreamStatusBadge],
  [PluginSlot.HOME_SCREEN]: [ActiveStreamsCard],
  [PluginSlot.CHAT_ACTIONS]: [GoLiveButton],
  [PluginSlot.FULL_SCREEN]: [StreamPanel],
};
