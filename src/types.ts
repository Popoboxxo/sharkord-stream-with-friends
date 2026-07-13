export interface Token {
  userId: string;
  channelId: string;
  token: string;
  createdAt: Date;
}

export interface StreamState {
  userId: string;
  channelId: string;
  token: string;
  startedAt: Date;
  viewerCount: number;
}

/**
 * Shape of the invoker context passed to chat command handlers by the
 * Sharkord runtime. The SDK types this as `unknown`; this is the concrete
 * subset the commands rely on.
 */
export interface InvokerContext {
  userId: number;
  currentVoiceChannelId?: number;
}
