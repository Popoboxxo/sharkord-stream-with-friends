# sharkord-stream-with-friends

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
