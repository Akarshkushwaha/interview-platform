"use client";

import Editor from "@monaco-editor/react";
import type { editor } from "monaco-editor";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { MonacoBinding } from "y-monaco";
import { applyAwarenessUpdate, Awareness, encodeAwarenessUpdate, removeAwarenessStates } from "y-protocols/awareness";
import type { LanguageId } from "@/constants";
import { colorFor, type Peer } from "@/hooks/usePresence";
import { type SaveState, type Scope, useSharedDoc } from "@/hooks/useSharedDoc";
import { Loading } from "@/components/shell/States";
import "./monaco";

interface Props {
  scope: Scope;
  /** Document name. Mount with this as the React key too. */
  name: string;
  language: LanguageId;
  editable: boolean;
  me?: { id: string; name: string };
  peers?: Peer[];
  publish?: (doc: string | undefined, awareness?: Uint8Array) => void;
  /** Hands the parent a way to read the current text, and to replace it. */
  onReader?: (read: () => string, write: (value: string) => void) => void;
  onSaveState?: (state: SaveState) => void;
  /** What to call it, when it is not the main editor. */
  label?: string;
  placeholder?: string;
}

const NO_PEERS: Peer[] = [];

/** Names come from other people, so they are escaped before they go into a style sheet. */
const cssText = (value: string) => value.replace(/[^\p{L}\p{N} .'-]/gu, "").replace(/'/g, "\\'").slice(0, 40);

export default function SharedEditor(props: Props) {
  const { scope, name, language, editable, me, peers = NO_PEERS, publish, onReader, onSaveState, label, placeholder } = props;
  const { doc, text, ready, missing, saveState } = useSharedDoc(scope, name, editable);
  const notepad = language === "notepad";
  const { resolvedTheme } = useTheme();
  const [instance, setInstance] = useState<editor.IStandaloneCodeEditor | null>(null);
  const [awareness, setAwareness] = useState<Awareness | null>(null);
  // Typing before the text is tied to the editor would be lost, so the editor stays shut until then.
  const [bound, setBound] = useState(false);
  const known = useRef(new Map<string, number[]>());

  useEffect(() => {
    const write = (value: string) =>
      doc.transact(() => {
        text.delete(0, text.length);
        text.insert(0, value);
      });
    onReader?.(() => text.toString(), write);
  }, [onReader, doc, text]);
  useEffect(() => onSaveState?.(saveState), [onSaveState, saveState]);

  useEffect(() => {
    const created = new Awareness(doc);
    setAwareness(created);
    return () => created.destroy();
  }, [doc]);

  // Send my cursor
  const myId = me?.id;
  const myName = me?.name;
  useEffect(() => {
    if (!awareness || !publish || !myId) return;
    awareness.setLocalStateField("user", { name: myName, color: colorFor(myId) });
    const onChange = (_: unknown, origin: unknown) => {
      if (origin !== "remote") publish(name, encodeAwarenessUpdate(awareness, [doc.clientID]));
    };
    awareness.on("update", onChange);
    publish(name, encodeAwarenessUpdate(awareness, [doc.clientID]));
    return () => {
      awareness.off("update", onChange);
      publish(undefined);
    };
  }, [awareness, publish, name, doc, myId, myName]);

  // Show theirs
  useEffect(() => {
    if (!awareness) return;
    const here = new Set<string>();
    for (const peer of peers) {
      if (peer.doc !== name || !peer.awareness) continue;
      here.add(peer.session);
      const before = new Set(awareness.getStates().keys());
      try {
        applyAwarenessUpdate(awareness, new Uint8Array(peer.awareness), "remote");
      } catch {
        continue; // An unreadable cursor only costs that person their cursor.
      }
      const added = [...awareness.getStates().keys()].filter((id) => !before.has(id));
      if (added.length) known.current.set(peer.session, [...(known.current.get(peer.session) ?? []), ...added]);
    }
    for (const [session, ids] of known.current) {
      if (here.has(session)) continue;
      removeAwarenessStates(awareness, ids, "remote");
      known.current.delete(session);
    }
  }, [awareness, peers, name]);

  // Label each remote cursor with its owner's name and colour
  const [labels, setLabels] = useState("");
  useEffect(() => {
    if (!awareness) return;
    const refresh = () => {
      let css = "";
      for (const [id, state] of awareness.getStates()) {
        if (id === doc.clientID || !state.user) continue;
        const color = /^#[0-9A-Fa-f]{6}$/.test(state.user.color) ? state.user.color : "#F2B134";
        css += `.yRemoteSelection-${id}{background-color:${color}}.yRemoteSelectionHead-${id}{border-color:${color}}.yRemoteSelectionHead-${id}::after{background:${color};content:'${cssText(String(state.user.name))}'}`;
      }
      setLabels(css);
    };
    awareness.on("change", refresh);
    refresh();
    return () => awareness.off("change", refresh);
  }, [awareness, doc]);

  // Tie the text to the editor
  useEffect(() => {
    const model = instance?.getModel();
    if (!instance || !model || !awareness || !ready) return;
    const binding = new MonacoBinding(text, model, new Set([instance]), awareness);
    instance.updateOptions({ readOnly: !editable });
    setBound(true);
    return () => {
      setBound(false);
      binding.destroy();
    };
  }, [instance, awareness, ready, text, editable]);

  if (missing && !editable) {
    return <p className="p-6 text-muted-foreground">{placeholder ?? "Nothing was written here."}</p>;
  }

  return (
    <div className="relative h-full" data-testid={label ? "question" : "editor"} data-ready={bound}>
      <style>{labels}</style>
      {!bound && (
        <div className="absolute inset-0 z-10 bg-background">
          <Loading label="Opening the editor" />
        </div>
      )}
      <Editor
        height="100%"
        path={`${Object.values(scope)[0]}/${name}`}
        language={notepad ? "plaintext" : language}
        theme={resolvedTheme === "light" ? "sheet-light" : "sheet-dark"}
        loading={<Loading label="Opening the editor" />}
        onMount={setInstance}
        options={{
          readOnly: !editable || !bound,
          minimap: { enabled: false },
          fontSize: 14,
          lineHeight: 1.65,
          fontFamily: "var(--font-martian), monospace",
          fontLigatures: false,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          padding: { top: 18, bottom: 18 },
          wordWrap: "on",
          tabSize: ["python", "java", "cpp"].includes(language) ? 4 : 2,
          fixedOverflowWidgets: true,
          // A plain page: no line numbers, no code font, no guessing the next word.
          ...(notepad && {
            lineNumbers: "off",
            folding: false,
            renderLineHighlight: "none",
            occurrencesHighlight: "off",
            bracketPairColorization: { enabled: false },
            quickSuggestions: false,
            wordBasedSuggestions: "off",
            fontFamily: "var(--font-archivo), sans-serif",
            fontSize: 16,
            placeholder: placeholder ?? "Write anything here. It saves as you type.",
          }),
          ariaLabel: notepad
            ? `${label ?? "Notepad"}. Press Control M to let Tab move focus.`
            : "Code editor. Press Control M to let Tab move focus.",
        }}
      />
    </div>
  );
}
