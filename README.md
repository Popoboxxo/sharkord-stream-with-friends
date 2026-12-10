# sharkord-stream-with-friends

> ## ⚠️ Superseded — use [CastMate](https://github.com/Popoboxxo/sharkord-CastMate)
>
> This plugin never had a media path: it printed an RTMP URL and counted
> viewers, but no picture ever reached the channel. Everything it did better
> than the alternatives — presence-based viewer counting with a peak, role
> restriction with a real join denial, the live ping and the stop summary —
> was ported into **CastMate 0.2.0**, together with `/stream-start`,
> `/stream-stop` and `/stream-info` as aliases.
>
> The repository is archived for history. Do not deploy it.

Stream with Friends plugin for Sharkord. Watch streams together in sync within voice channels.

## Commands

| Command | Arguments | Description |
|---------|-----------|-------------|
| `stream-start` | — | Start a stream in the current voice channel. Returns RTMP URL for OBS streaming. |
| `stream-stop` | — | Stop your active stream and revoke the associated token. |
| `stream-info` | — | Display all active streams in the current voice channel. |

### Usage Examples

**Start streaming:**
```
/stream-start
```
This generates an RTMP URL that you can paste into OBS (Settings → Stream → Custom).

**Stop streaming:**
```
/stream-stop
```

**View active streams:**
```
/stream-info
```
