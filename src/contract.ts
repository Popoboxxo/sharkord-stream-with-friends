/**
 * sharkord-stream-with-friends — Vertrag zwischen Server und Client.
 *
 * Plugin-eigen (kein SDK-Typ): beschreibt, welche Commands und Actions das
 * Plugin registriert. Der Server liest ihn ueber `PluginContext<TStreamContract>`,
 * der Client ueber den Host-Store (`executePluginAction`).
 *
 * SDK 2 (Sharkord v0.0.33): `ctx.commands.register`/`ctx.actions.register` sind
 * contract-gebunden — `name` MUSS ein Key des jeweiligen Contracts sein, sonst
 * kompiliert der Aufruf nicht. Payload und Response leiten sich aus dem Key ab.
 * Ohne Payload ist `payload: void` richtig: der Host ruft die Action dann ohne
 * zweites Argument auf.
 */

/** Actions des Contracts (Name -> Payload/Response). */
export type StreamActions = {
  "swf:state": {
    payload: void;
    response: {
      channelId: number | null;
      count: number;
      streams: { userId: string; viewerCount: number }[];
      own: boolean;
    };
  };
  "swf:start": { payload: void; response: { rtmpUrl?: string; error?: string } };
  "swf:stop": { payload: void; response: { stopped?: boolean; error?: string } };
};

/** Commands des Contracts (Name -> Args/Response). */
export type StreamCommands = {
  "stream-start": { args: void; response: string };
  "stream-stop": { args: void; response: string };
  "stream-info": { args: void; response: string };
};

/** Der Contract des Plugins. */
export type TStreamContract = {
  actions: StreamActions;
  commands: StreamCommands;
};

/** Response-Typen fuer den Client (abgeleitet, nie doppelt gepflegt). */
export type SwfStateResponse = StreamActions["swf:state"]["response"];
export type SwfStartResponse = StreamActions["swf:start"]["response"];
export type SwfStopResponse = StreamActions["swf:stop"]["response"];

export type PluginActions = TStreamContract["actions"];
export type PluginCommands = TStreamContract["commands"];
