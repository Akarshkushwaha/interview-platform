// Bundles Monaco with the app instead of loading it from a CDN. Import only in the browser.
import { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor";

self.MonacoEnvironment = {
  getWorker(_id, label) {
    if (label === "typescript" || label === "javascript") {
      return new Worker(new URL("monaco-editor/esm/vs/language/typescript/ts.worker.js", import.meta.url), {
        type: "module",
      });
    }
    return new Worker(new URL("monaco-editor/esm/vs/editor/editor.worker.js", import.meta.url), { type: "module" });
  },
};

monaco.editor.defineTheme("sheet-dark", {
  base: "vs-dark",
  inherit: true,
  rules: [
    { token: "comment", foreground: "7D9C98" },
    { token: "keyword", foreground: "FF8368" },
    { token: "string", foreground: "7FC8A0" },
    { token: "number", foreground: "F2B134" },
    { token: "type", foreground: "8FC7E8" },
  ],
  colors: {
    "editor.background": "#0E2A2F",
    "editor.foreground": "#E6EDE4",
    "editorLineNumber.foreground": "#5E807F",
    "editorLineNumber.activeForeground": "#E6EDE4",
    "editor.lineHighlightBackground": "#12323888",
    "editor.lineHighlightBorder": "#00000000",
    "editor.selectionBackground": "#2F6068",
    "editorCursor.foreground": "#F0492E",
    "editorWidget.background": "#123238",
    "editorIndentGuide.background1": "#1F474E",
    "editorBracketHighlight.foreground1": "#F2B134",
    "editorBracketHighlight.foreground2": "#7FC8A0",
    "editorBracketHighlight.foreground3": "#8FC7E8",
  },
});
monaco.editor.defineTheme("sheet-light", {
  base: "vs",
  inherit: true,
  rules: [
    { token: "comment", foreground: "5B7573" },
    { token: "keyword", foreground: "AD2A13" },
    { token: "string", foreground: "1F6644" },
    { token: "number", foreground: "7A5200" },
    { token: "type", foreground: "1D5A7A" },
  ],
  colors: {
    "editor.background": "#F1F5EF",
    "editor.foreground": "#0E2A2F",
    "editorLineNumber.foreground": "#6C8683",
    "editor.lineHighlightBackground": "#E6EDE4",
    "editor.lineHighlightBorder": "#00000000",
    "editor.selectionBackground": "#C5D8CF",
    "editorCursor.foreground": "#F0492E",
    "editorWidget.background": "#E6EDE4",
    "editorBracketHighlight.foreground1": "#7A5200",
    "editorBracketHighlight.foreground2": "#1F6644",
    "editorBracketHighlight.foreground3": "#1D5A7A",
  },
});

loader.config({ monaco });

// Closing an editor cancels whatever it was still working out, and Monaco leaves that cancellation
// unhandled. It is not a failure. Anything else is still reported.
window.addEventListener("unhandledrejection", (event) => {
  const { name, message } = (event.reason ?? {}) as Partial<Error>;
  if (name === "Canceled" && message === "Canceled") event.preventDefault();
});
