<p align="center">
  <img src="src-tauri/app-icon.svg" width="112" alt="Plumb logo: a plumb bob drawn in one line">
</p>

<h1 align="center">Plumb</h1>

<p align="center">
  A whiteboard that straightens your sketches.<br>
  Draw a rough box, circle or arrow, and Plumb turns it into a clean shape you can still move, resize and edit.
</p>

<p align="center">
  <a href="https://github.com/Robin789-ch/Plumb/releases/latest">Download</a> ·
  <a href="#develop">Develop</a> ·
  <a href="#licenses">Licenses</a>
</p>

![Plumb with three boards in the sidebar and a diagram of clean rectangles, a circle and a triangle](docs/screenshot.png)

## Features

- **Rough strokes become clean shapes.** Rectangles, circles, ellipses, triangles, diamonds, pentagons, hexagons, stars, hearts, clouds, lines, curves, arrows, crosses, brackets and zigzags. Each one is a native [tldraw](https://tldraw.dev) shape: select it, drag its handles, restyle it.
- **Your angle is kept.** A shape drawn at a slant stays at that slant, and every shape gets a rotation handle.
- **S-curves stay curves.** Wavy lines and arrows become splines with handles you can drag.
- **Boards in a sidebar.** Create, rename, switch and delete boards from a Notion-style sidebar. Ctrl+\\ (⌘+\\ on Mac) shows or hides it. Ctrl+Z brings back a deleted board.
- **Everything stays on your machine.** Boards are saved locally, and shape recognition runs on your device. Nothing you draw is uploaded.
- **The whole of tldraw.** Text, sticky notes, images, the arrow and shape tools, export, dark mode, and the rest of tldraw's editor.

To keep a stroke exactly as drawn, turn off the **Shape detection** switch in the top-right corner.

## Install

Download the installer for your system from the [latest release](https://github.com/Robin789-ch/Plumb/releases/latest).

| System | File | Open from a terminal |
|---|---|---|
| Windows 10 and 11 | `Plumb_x.y.z_x64-setup.exe` | `start plumb`, or Win+R then `plumb` |
| macOS, Apple silicon | `Plumb_x.y.z_aarch64.dmg` | `open -a Plumb` |
| macOS, Intel | `Plumb_x.y.z_x64.dmg` | `open -a Plumb` |
| Linux | `.deb`, `.rpm` or `.AppImage` | `plumb` (deb and rpm) |

The installers aren't code-signed yet, so your system asks you to confirm the first time:

- **Windows:** in the SmartScreen dialog, click **More info**, then **Run anyway**.
- **macOS:** right-click Plumb in Applications and choose **Open**.

Plumb needs an internet connection to load the shape model and tldraw's fonts and icons.

### Where your boards live

Plumb saves boards in its own data folder. Uninstalling the app leaves them in place.

| System | Folder |
|---|---|
| Windows | `%LOCALAPPDATA%\io.drawshapes.app` |
| macOS | `~/Library/WebKit/io.drawshapes.app` |
| Linux | `~/.local/share/io.drawshapes.app` |

## Develop

You need [Node.js](https://nodejs.org) 20 or later. For the desktop app you also need [Rust and the Tauri prerequisites](https://tauri.app/start/prerequisites/) for your system.

```sh
npm install
npm run dev          # Plumb in your browser, at http://localhost:5173
npm run tauri dev    # the desktop app, reloading as you edit
npm run tauri build  # installers for this system, in src-tauri/target/release/bundle
```

| Path | What it holds |
|---|---|
| [src/App.tsx](src/App.tsx) | The editor and the detection loop: each finished stroke goes to the model and is replaced by its shapes |
| [src/toTldraw.ts](src/toTldraw.ts) | Turns the model's output into tldraw shapes |
| [src/SplineArrow.tsx](src/SplineArrow.tsx), [src/Zigzag.tsx](src/Zigzag.tsx) | Shapes tldraw doesn't have: spline arrows and stretchable zigzags |
| [src/RotateHandle.ts](src/RotateHandle.ts) | Shows the rotation handle on every selected shape |
| [src/Sidebar.tsx](src/Sidebar.tsx) | The boards sidebar |
| [src-tauri/](src-tauri) | The desktop app: window, icons and installer settings |

## Release

Push a version tag. GitHub Actions builds the installers for Windows, macOS and Linux and attaches them to a draft release for you to review and publish.

1. Set the same version in `package.json`, `src-tauri/tauri.conf.json` and `src-tauri/Cargo.toml`, and commit.
2. Tag and push:

   ```sh
   git tag v0.2.0
   git push origin v0.2.0
   ```

Public releases count as production use for tldraw and Desert Ant Shapes (see [Licenses](#licenses)). Add the two production keys as repository secrets, under **Settings → Secrets and variables → Actions**:

| Secret | Where to get it |
|---|---|
| `TLDRAW_LICENSE_KEY` | [tldraw.dev](https://tldraw.dev/pricing): a trial, hobby or commercial license |
| `DESERT_ANT_API_KEY` | A free account at [platform.desertant.com](https://platform.desertant.com) |

For a local production build, set `VITE_TLDRAW_LICENSE_KEY` and `VITE_DESERT_ANT_API_KEY` in your environment instead. Builds without the keys still work, and tldraw then shows a "Get a license" notice.

## Privacy

Your drawings and boards never leave your device. When the production key is set, Desert Ant's SDK sends a license check to Desert Ant Labs: a random install ID, the app identifier, the model and SDK versions, the platform and the API key. It sends nothing you draw. See [Desert Ant's terms](https://license.desertant.com/terms), section 8.

## Licenses

Plumb's own code is under the [MIT License](LICENSE): use it, change it, ship it or sell it, for any purpose.

Plumb is built on two source-available projects, whose terms still apply to anyone who builds or ships it:

- **[tldraw](https://github.com/tldraw/tldraw)**, under the [tldraw license](licenses/tldraw-LICENSE.md). It's free in development, and production use needs a license key from [tldraw](https://tldraw.dev/pricing).
- **[Desert Ant Shapes](https://github.com/Desert-Ant-Labs/desert-ant-core/blob/main/docs/models/shapes.md)**, the shape-recognition model, under the [Desert Ant Labs Source-Available License](https://license.desertant.com). Development is free. Production use needs an API key from a free account, which covers 100,000 devices a month. The app credits Desert Ant Labs at the bottom of the sidebar, as its license requires.

[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) lists every third-party component and its license, including the datasets the model was trained on. The installers ship with these notices.

Plumb is an independent project, not affiliated with or endorsed by tldraw or Desert Ant Labs.
