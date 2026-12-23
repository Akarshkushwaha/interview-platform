// Excalidraw loads its drawing fonts at runtime. Serving them from this site avoids a third-party
// CDN, which the content security policy blocks anyway.
import { cp, rm } from "node:fs/promises";

const to = "public/excalidraw/fonts";
await rm(to, { recursive: true, force: true });
await cp("node_modules/@excalidraw/excalidraw/dist/prod/fonts", to, { recursive: true });
