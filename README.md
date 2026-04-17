# GeoGuessr Steam UA Spoofer

Chromium extension that spoofs the `User-Agent` header for all requests to `geoguessr.com`, making the browser appear as the GeoGuessr Steam/Electron client.

## Why

The GeoGuessr Steam version uses a custom Electron-based user agent. This extension replicates that UA so the site treats your browser session the same way.

## Injected User-Agent

```
Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) geoguessr-steam-edition/1.0.0 Chrome/146.0.7680.188 Electron/41.2.1 Safari/537.36
```

## Installation

1. Open `chrome://extensions` (or `brave://extensions`, `edge://extensions`)
2. Enable **Developer mode**
3. Click **Load unpacked** and select this folder

## Usage

Click the extension icon to open the popup and toggle the spoofer on or off. The state persists across browser sessions.

## Files

```
manifest.json   — Manifest V3 config
background.js   — Service worker, manages declarativeNetRequest rules
popup.html/js   — Toggle UI
icons/          — Active (green) and inactive (grey) icons
```

## Permissions used

| Permission | Reason |
|---|---|
| `declarativeNetRequest` | Modify request headers |
| `storage` | Persist toggle state |
| `host_permissions: *.geoguessr.com` | Scope rule to GeoGuessr only |
