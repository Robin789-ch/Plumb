# DrawShapes

A [tldraw](https://github.com/tldraw/tldraw) whiteboard that turns hand-drawn strokes into clean, editable tldraw shapes, using the [Desert Ant Shapes](https://github.com/Desert-Ant-Labs/desert-ant-core/blob/main/docs/models/shapes.md) model on your device. Boards are listed in a sidebar (Ctrl+\\) and saved on your machine.

## Install

Download the installer for your system from the [Releases](../../releases) page:

| System | File | Launch from a terminal |
|---|---|---|
| Windows | `DrawShapes_x.y.z_x64-setup.exe` | `start drawshapes` (or Win+R, `drawshapes`) |
| macOS | `DrawShapes_x.y.z_aarch64.dmg` (Apple silicon) or `_x64.dmg` (Intel) | `open -a DrawShapes` |
| Linux | `.deb`, `.rpm` or `.AppImage` | `drawshapes` (deb and rpm) |

The installers are not code-signed. Windows SmartScreen asks you to confirm with "More info", then "Run anyway". On macOS, right-click the app and choose Open the first time.

The app needs an internet connection: it loads the shape model and tldraw's fonts and icons from the web.

## Develop

Needs Node 20+ and, for the desktop app, [Rust and the Tauri prerequisites](https://tauri.app/start/prerequisites/).

```sh
npm install
npm run dev          # the app in your browser, at http://localhost:5173
npm run tauri dev    # the desktop app, reloading as you edit
npm run tauri build  # installers for this system, in src-tauri/target/release/bundle
```

## Release

Push a version tag. GitHub Actions builds the macOS, Linux and Windows installers and attaches them to a draft release.

```sh
git tag v0.1.0
git push origin v0.1.0
```

Update the version in `package.json`, `src-tauri/tauri.conf.json` and `src-tauri/Cargo.toml` before tagging.

## Licenses

tldraw needs a [license key](https://tldraw.dev/pricing) for production use; without one it shows a "Get a license" notice. Desert Ant Shapes needs an API key from [platform.desertant.com](https://platform.desertant.com) in production and is under the Desert Ant Labs Source-Available License.
