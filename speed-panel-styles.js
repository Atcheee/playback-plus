(() => {
  "use strict";

  const style = new CSSStyleSheet();
  style.replaceSync(`
    .playback-plus-speed-panel {
      position: fixed;
      z-index: 2147483646;
      width: 390px;
      max-width: calc(100vw - 24px);
      max-height: calc(100vh - 24px);
      overflow: auto;
      border-radius: 14px;
      background: rgba(20, 20, 20, 0.94);
      backdrop-filter: blur(12px);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.35);
      color: #f1f1f1;
      font: 13px/1.4 Roboto, Arial, sans-serif;
      text-align: left;
      cursor: auto;
      user-select: none;
      box-sizing: border-box;
    }

    .playback-plus-speed-panel[hidden],
    .playback-plus-speed-panel [hidden] {
      display: none !important;
    }

    .playback-plus-speed-panel * { box-sizing: border-box; }

    .playback-plus-speed-panel button {
      appearance: none;
      border: 0;
      padding: 0;
      color: inherit;
      font: inherit;
      cursor: pointer;
    }

    .playback-plus-speed-panel button:focus-visible,
    .playback-plus-speed-panel input:focus-visible {
      outline: 2px solid #fff;
      outline-offset: 3px;
    }

    .playback-plus-speed-header {
      display: flex;
      align-items: center;
      gap: 12px;
      height: 56px;
      padding: 11px 16px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.18);
    }

    .playback-plus-speed-panel .playback-plus-speed-back {
      display: grid;
      place-items: center;
      flex: 0 0 32px;
      width: 32px;
      height: 32px;
      background: transparent;
      border-radius: 50%;
    }

    .playback-plus-speed-back svg { display: block; pointer-events: none; }
    .playback-plus-speed-title { margin: 0; font: 600 14px/20px Roboto, Arial, sans-serif; }

    .playback-plus-speed-body { padding: 18px 16px 22px; }

    .playback-plus-speed-value {
      display: block;
      margin: 2px 0 18px;
      text-align: center;
      font-size: 22px;
      font-weight: 600;
    }

    .playback-plus-speed-slider-row {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .playback-plus-speed-panel .playback-plus-speed-adjust {
      flex: 0 0 32px;
      height: 32px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.14);
      font-size: 23px;
      font-weight: 600;
    }

    .playback-plus-speed-panel input[type="range"] {
      flex: 1;
      min-width: 0;
      height: 4px;
      margin: 0;
      appearance: none;
      border-radius: 4px;
      background: #aaa;
      accent-color: #fff;
      cursor: pointer;
    }

    .playback-plus-speed-panel input[type="range"]::-webkit-slider-thumb {
      appearance: none;
      width: 16px;
      height: 16px;
      border: none;
      border-radius: 50%;
      background: #fff;
    }

    .playback-plus-speed-panel input[type="range"]::-moz-range-thumb {
      width: 16px;
      height: 16px;
      border: none;
      border-radius: 50%;
      background: #fff;
    }

    .playback-plus-speed-presets {
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 8px;
      margin-top: 24px;
    }

    .playback-plus-speed-presets button {
      height: 32px;
      border-radius: 18px;
      background: rgba(255, 255, 255, 0.1);
      font-weight: 600;
    }

    .playback-plus-speed-presets button[aria-pressed="true"] { background: rgba(255, 255, 255, 0.28); }
    .playback-plus-speed-panel button:hover { background-color: rgba(255, 255, 255, 0.24); }
    .playback-plus-speed-panel button:disabled { opacity: 0.35; cursor: default; }
    .playback-plus-speed-error { margin: 14px 0 0; color: #ffc9b8; font-size: 12px; }

    .playback-plus-speed-panel[popover] {
      inset: auto;
      margin: 0;
      border: 0;
      padding: 0;
      pointer-events: auto;
    }
  `);

  globalThis.PlaybackPlusSpeedPanelStyle = style;
})();
