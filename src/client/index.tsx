/**
 * Native Sharkord v0.0.22 client entry — sharkord-stream-with-friends.
 *
 * Exports `components` for all slots, bound to server actions (swf:state /
 * swf:start / swf:stop). Uses the shared Sharkord Plugin UI-Kit (teal brand)
 * for a look & feel identical to the other plugins.
 */

import { useEffect, useState } from "react";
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

async function goLive(after: () => void) {
  const res = await callAction<{ rtmpUrl?: string; error?: string }>("swf:start");
  if (res?.rtmpUrl && typeof window !== "undefined") {
    window.prompt("🔴 Stream ready — paste this into OBS (Settings → Stream → Custom):", res.rtmpUrl);
  }
  after();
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
  return <IconButton icon={ICON} title="Go live — start a stream (OBS RTMP)" onClick={() => goLive(refresh)} />;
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
          <Button variant="primary" onClick={() => goLive(refresh)}>Go Live</Button>
          {s.own && (
            <Button variant="danger" onClick={() => void callAction("swf:stop").then(refresh)}>Stop My Stream</Button>
          )}
        </span>
        <p style={{ margin: "10px 0 0 0", fontSize: tokens.fontSm, color: tokens.textFaint }}>
          HLS in-app viewer coming soon — for now streams play via the voice channel.
        </p>
      </Card>
    </Panel>
  );
}

export const components = {
  topbar_right: [StreamStatusBadge],
  home_screen: [ActiveStreamsCard],
  chat_actions: [GoLiveButton],
  full_screen: [StreamPanel],
};
