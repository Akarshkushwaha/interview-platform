import { useMutation, useQuery } from "convex/react";
import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import * as Y from "yjs";
import { errorMessage } from "@/lib/utils";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

export type Scope = { interviewId: Id<"interviews"> } | { assignmentId: Id<"assignments"> } | { practice: true };

const REMOTE = "remote";
const FLUSH_MS = 120;

export type SaveState = "loading" | "saved" | "saving" | "failed";

/**
 * A text document both people can edit at once. Yjs merges the edits; Convex stores and delivers
 * them. Mount with a `key` per document, because one instance belongs to one document.
 */
export function useSharedDoc(scope: Scope, name: string, editable: boolean) {
  const doc = useMemo(() => new Y.Doc(), []);
  const text = useMemo(() => doc.getText("text"), [doc]);
  const [ready, setReady] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("loading");
  const appliedSnapshot = useRef(-1);
  // Callers may pass a fresh object each render; the ids inside never change for one mount.
  const [fixedScope] = useState(scope);

  const openDoc = useMutation(api.workspace.openDoc);
  const pushDoc = useMutation(api.workspace.pushDoc);
  const pulled = useQuery(api.workspace.pullDoc, { scope: fixedScope, name });

  useEffect(() => {
    if (editable) openDoc({ scope: fixedScope, name }).catch((e) => toast.error(errorMessage(e)));
  }, [editable, openDoc, fixedScope, name]);

  useEffect(() => {
    if (!pulled) return;
    Y.transact(
      doc,
      () => {
        const parts = [...pulled.updates];
        if (pulled.snapshotSeq !== appliedSnapshot.current) {
          parts.unshift(pulled.snapshot);
          appliedSnapshot.current = pulled.snapshotSeq;
        }
        for (const part of parts) {
          try {
            Y.applyUpdate(doc, new Uint8Array(part), REMOTE);
          } catch (error) {
            console.error("An edit could not be read", error);
          }
        }
      },
      REMOTE
    );
    if (!ready) {
      setReady(true);
      setSaveState("saved");
    }
  }, [pulled, doc, ready]);

  useEffect(() => {
    if (!editable) return;
    let queue: Uint8Array[] = [];
    let timer: ReturnType<typeof setTimeout> | undefined;
    let sending = false;
    // After a refusal the server lacks an edit that later ones build on, so send everything again.
    let resend = false;

    const flush = async () => {
      timer = undefined;
      if (sending || queue.length === 0) return;
      const batch = resend ? Y.encodeStateAsUpdate(doc) : Y.mergeUpdates(queue);
      queue = [];
      sending = true;
      try {
        await pushDoc({ scope: fixedScope, name, update: batch.slice().buffer as ArrayBuffer });
        resend = false;
        if (queue.length === 0) setSaveState("saved");
      } catch (error) {
        resend = true;
        setSaveState("failed");
        toast.error(errorMessage(error, "Your last change was not saved."), { id: "doc-save" });
      } finally {
        sending = false;
        if (queue.length > 0) void flush();
      }
    };

    const onUpdate = (update: Uint8Array, origin: unknown) => {
      if (origin === REMOTE) return;
      queue.push(update);
      setSaveState("saving");
      timer ??= setTimeout(flush, FLUSH_MS);
    };
    const warn = (event: BeforeUnloadEvent) => {
      if (queue.length > 0 || sending) event.preventDefault();
    };

    doc.on("update", onUpdate);
    window.addEventListener("beforeunload", warn);
    return () => {
      doc.off("update", onUpdate);
      window.removeEventListener("beforeunload", warn);
      clearTimeout(timer);
      void flush();
    };
  }, [doc, editable, pushDoc, fixedScope, name]);

  return { doc, text, ready, missing: pulled === null, saveState };
}
