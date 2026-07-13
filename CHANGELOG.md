# Changelog

All notable changes to this project will be documented in this file.

## [0.3.0] - 2026-07-13

### Added
- RTMP URL banner in client UI (RtmpBanner component, auto-dismiss 10s, copyable field) replacing window.prompt()

### Changed
- Migrated all commands to SDK v0.0.22 API (execute/string return instead of executes/{text})
- Removed withCommandCompat() shim from server/index.ts

### Fixed
- viewerCount was always 0 — incrementViewer() now called after stream start
- Removed dead PluginSettings interface (rtmpPort, rtmpPath, maxViewersPerStream)
- Added jsx compiler option to tsconfig.json for clean lint
