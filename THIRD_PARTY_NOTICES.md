# Third-party notices

Plumb's own code is under the [MIT License](LICENSE). Plumb is built on the software below, which keeps its own license. Two of them, tldraw and Desert Ant Shapes, are source-available rather than open source, and their terms apply to anyone who builds or ships Plumb. The installers include this file and the `licenses/` folder.

## tldraw

The canvas, shapes, tools and editor. Version 5.1.1.

- **License:** tldraw license, copyright tldraw, Inc. Full text, verbatim: [licenses/tldraw-LICENSE.md](licenses/tldraw-LICENSE.md).
- **Source:** https://github.com/tldraw/tldraw
- **What it means for Plumb:** free in development. Production use, including a public release, needs a license key from tldraw: a trial, a hobby license or a commercial license (https://tldraw.dev/pricing). Without a key, tldraw shows a "Get a license" notice.

## Desert Ant Shapes

The on-device model that recognizes hand-drawn strokes, and its SDK (`@desert-ant-labs/shapes` and `@desert-ant-labs/core`, version 6.0.1). Powered by Desert Ant Labs.

- **License:** Desert Ant Labs Source-Available License, copyright Desert Ant Labs B.V. Terms: https://license.desertant.com. The SDK's notice, as delivered: [licenses/desert-ant-labs-LICENSE.md](licenses/desert-ant-labs-LICENSE.md).
- **Source:** https://github.com/Desert-Ant-Labs/desert-ant-core. Model weights: https://huggingface.co/desert-ant-labs/shapes (v2.2.0).
- **What it means for Plumb:** free to build, test and publish source. Production builds need an API key from a free account at https://platform.desertant.com, which covers 100,000 monthly licenses for free. The app must credit Desert Ant Labs where users can see it; Plumb does this at the bottom of the boards sidebar.
- **Third-party notices** for the SDK and the model, including its training data: [licenses/desert-ant-labs-THIRD_PARTY_NOTICES.md](licenses/desert-ant-labs-THIRD_PARTY_NOTICES.md). The Shapes model was trained on:
  - Quick, Draw! dataset, Google. CC BY 4.0. https://github.com/googlecreativelab/quickdraw-dataset
  - DIDI: Digital Ink Diagram data, Google. CC BY 4.0. https://github.com/google-research/google-research/tree/master/didi_dataset

## Open-source libraries

| Library | Use in Plumb | License |
|---|---|---|
| [LiteRT.js](https://www.npmjs.com/package/@litertjs/core) (Google) | Runs the Shapes model | Apache 2.0 |
| [Tauri](https://github.com/tauri-apps/tauri) | Desktop app shell and installers | MIT or Apache 2.0 |
| [React](https://github.com/facebook/react) (Meta) | User interface | MIT |
| [Vite](https://github.com/vitejs/vite) | Build tool, not shipped | MIT |

The fonts and icons tldraw loads at runtime come from tldraw's CDN under tldraw's terms. They include IBM Plex (SIL Open Font License 1.1) and Shantell Sans (SIL Open Font License 1.1).
