// Types only, for the editor and `tsc -p jsconfig.json`. Browsers never load this file.
// The js/*.js files are plain <script> tags sharing one global scope
// (jsconfig "moduleDetection": "legacy"); their `module.exports` line is for the Node tests.
declare var module: { exports: unknown } | undefined;
declare function require(id: string): any;

declare var Catalog: typeof import('./catalog.js');
declare var Guides: typeof import('./guides.js');
declare var Haptics: typeof import('./haptics.js');
declare var Pathways: typeof import('./pathways.js');
declare var SavedPaths: typeof import('./saved.js');
declare var Tools: typeof import('./tools.js');

// The Google Cast sender SDK, loaded only on TVs (js/cast-sender.js).
declare var cast: any;
declare var chrome: any;

// Browser features not yet in TypeScript's DOM types.
interface Navigator {
  connection?: { saveData?: boolean };
  standalone?: boolean;
}
interface Window {
  __onGCastApiAvailable?: (ok: boolean) => void;
  AWCast?: unknown;
}
