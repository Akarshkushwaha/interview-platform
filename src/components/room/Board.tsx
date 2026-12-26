"use client";

import {
  CaptureUpdateAction,
  convertToExcalidrawElements,
  Excalidraw,
  FONT_FAMILY,
  getSceneVersion,
  reconcileElements,
  restoreElements,
} from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import type { ExcalidrawElement, OrderedExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { RemoteExcalidrawElement } from "@excalidraw/excalidraw/data/reconcile";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import { useMutation, useQuery } from "convex/react";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Loading } from "@/components/shell/States";
import type { Scope } from "@/hooks/useSharedDoc";
import { type Block, type PartShape, partSize } from "@/constants/parts";
import { cleanShape } from "@/lib/shapes";
import { errorMessage } from "@/lib/utils";
import { api } from "../../../convex/_generated/api";
import { PartsPanel } from "./PartsPanel";

declare global {
  interface Window {
    EXCALIDRAW_ASSET_PATH?: string;
  }
}
if (typeof window !== "undefined") window.EXCALIDRAW_ASSET_PATH = "/excalidraw/";

const FLUSH_MS = 180;

/** The parts nearly every design needs. The rest are in the panel. */
const QUICK: { label: string; shape: PartShape; column: number }[] = [
  { label: "Client", shape: "rectangle", column: -1 },
  { label: "Load balancer", shape: "diamond", column: 0 },
  { label: "Service", shape: "rectangle", column: 0 },
  { label: "Cache", shape: "ellipse", column: 1 },
  { label: "Queue", shape: "rectangle", column: 0 },
  { label: "Database", shape: "ellipse", column: 1 },
  { label: "CDN", shape: "ellipse", column: -1 },
];

// Room for the widest part, plus an arrow.
const [BLOCK_X, BLOCK_Y] = [330, 160];

type Skeletons = NonNullable<Parameters<typeof convertToExcalidrawElements>[0]>;

const partSkeleton = (label: string, shape: PartShape, x: number, y: number, id?: string): Skeletons[number] => {
  const { w, h } = partSize(label, shape);
  return {
    type: shape,
    id,
    x,
    y,
    width: w,
    height: h,
    roughness: 0,
    label: { text: label, fontSize: 18, fontFamily: FONT_FAMILY.Nunito },
  };
};

/** A block's parts and arrows, with its top left corner at 0,0. */
function blockSkeletons(block: Block): { w: number; h: number; draw: (x: number, y: number) => Skeletons } {
  const boxes = block.parts.map((p) => {
    const { w, h } = partSize(p.label, p.shape);
    // Centred in its grid cell, so rows and columns line up whatever the sizes.
    return { ...p, w, h, x: p.col * BLOCK_X + (BLOCK_X - w) / 2, y: p.row * BLOCK_Y + (BLOCK_Y - h) / 2 };
  });
  const draw = (x: number, y: number) => [
    ...boxes.map((b, i) => partSkeleton(b.label, b.shape, x + b.x, y + b.y, `part-${i}`)),
    ...block.links.map(([from, to]): Skeletons[number] => {
      const [a, b] = [boxes[from], boxes[to]];
      const across = a.col !== b.col;
      const side = Math.sign(across ? b.col - a.col : b.row - a.row);
      // From the middle of the side facing the other part, to the middle of its facing side.
      const edge = (box: typeof a, facing: number) => ({
        x: box.x + box.w / 2 + (across ? facing * (box.w / 2 + 4) : 0),
        y: box.y + box.h / 2 + (across ? 0 : facing * (box.h / 2 + 4)),
      });
      const [start, end] = [edge(a, side), edge(b, -side)];
      return {
        type: "arrow",
        x: x + start.x,
        y: y + start.y,
        width: Math.abs(end.x - start.x),
        height: Math.abs(end.y - start.y),
        points: [
          [0, 0],
          [end.x - start.x, end.y - start.y],
        ] as never,
        roughness: 0,
        start: { id: `part-${from}` },
        end: { id: `part-${to}` },
      };
    }),
  ];
  return {
    w: (Math.max(...boxes.map((b) => b.col)) + 1) * BLOCK_X,
    h: (Math.max(...boxes.map((b) => b.row)) + 1) * BLOCK_Y,
    draw,
  };
}

/** Back to front, the way Excalidraw itself orders shapes. */
function byStacking(a: ExcalidrawElement, b: ExcalidrawElement) {
  const [x, y] = [a.index ?? "", b.index ?? ""];
  if (x !== y) return x < y ? -1 : 1;
  return a.id < b.id ? -1 : 1;
}

const restore = (elements: ExcalidrawElement[]) =>
  restoreElements(elements, null, { refreshDimensions: false, repairBindings: false });

function parse(rows: string[]): ExcalidrawElement[] {
  const elements: ExcalidrawElement[] = [];
  for (const row of rows) {
    try {
      const shape = cleanShape(JSON.parse(row)) as ExcalidrawElement | null;
      if (shape && restore([shape]).length > 0) elements.push(shape);
    } catch {
      // One damaged shape should not take the whole board down.
    }
  }
  // The server returns shapes in no useful order, and the repair below renumbers them in the order
  // given. Unsorted, a filled shape could end up in front of its own label.
  elements.sort(byStacking);
  // Repairs missing fields and cleans links before anything is drawn.
  try {
    return restore(elements);
  } catch {
    // Stacking marks that contradict each other. The order is already right, so start them afresh.
    return restore(elements.map((e) => ({ ...e, index: null })));
  }
}

/** The nearest grid cell to the middle of the view that nothing is standing in. */
function freeSpot(
  elements: readonly ExcalidrawElement[],
  centre: { x: number; y: number },
  part: { w: number; h: number; column: number }
) {
  const [stepX, stepY] = [240, 150];
  // Each kind of part leans to its own column, so two people adding at once rarely collide.
  const cells = [0, 1, -1, 2, -2].flatMap((row) => [0, 1, -1, 2, -2].map((col) => ({ row, col: col + part.column })));
  cells.sort((a, b) => Math.abs(a.row) + Math.abs(a.col - part.column) - Math.abs(b.row) - Math.abs(b.col - part.column));
  for (const { row, col } of cells) {
    const x = centre.x + col * stepX - part.w / 2;
    const y = centre.y + row * stepY - part.h / 2;
    const taken = elements.some(
      (e) => x < e.x + e.width + 20 && x + part.w + 20 > e.x && y < e.y + e.height + 20 && y + part.h + 20 > e.y
    );
    if (!taken) return { x, y };
  }
  // Full around here, so go to the right of everything.
  return { x: Math.max(...elements.map((e) => e.x + e.width)) + 60, y: centre.y - part.h / 2 };
}

export default function Board({ scope, board, editable }: { scope: Scope; board: string; editable: boolean }) {
  const [fixedScope] = useState(scope);
  const rows = useQuery(api.workspace.pullBoard, { scope: fixedScope, board });
  const push = useMutation(api.workspace.pushBoard);
  const { resolvedTheme } = useTheme();
  const [excalidraw, setExcalidraw] = useState<ExcalidrawImperativeAPI | null>(null);

  // Version of each shape the server already has, so only real changes are sent.
  const sent = useRef(new Map<string, number>());
  const pending = useRef(new Map<string, ExcalidrawElement>());
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lastScene = useRef(-1);

  const initial = useRef<ExcalidrawElement[] | null>(null);
  if (rows && !initial.current) {
    initial.current = parse(rows);
    for (const e of initial.current) sent.current.set(e.id, e.version);
  }

  const flush = useCallback(async () => {
    timer.current = undefined;
    const batch = [...pending.current.values()].slice(0, 300);
    if (batch.length === 0) return;
    for (const e of batch) pending.current.delete(e.id);
    try {
      await push({
        scope: fixedScope,
        board,
        elements: batch.map((e) => ({
          id: e.id,
          version: e.version,
          versionNonce: e.versionNonce,
          data: JSON.stringify(e),
        })),
      });
    } catch (error) {
      for (const e of batch) sent.current.delete(e.id);
      toast.error(errorMessage(error, "Your last drawing was not saved."), { id: "board-save" });
    }
    if (pending.current.size > 0) timer.current ??= setTimeout(flush, FLUSH_MS);
  }, [push, fixedScope, board]);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      void flush();
    },
    [flush]
  );

  const onChange = useCallback(
    (elements: readonly OrderedExcalidrawElement[]) => {
      if (!editable) return;
      const version = getSceneVersion(elements);
      if (version === lastScene.current) return;
      lastScene.current = version;
      for (const e of elements) {
        if ((sent.current.get(e.id) ?? -1) >= e.version) continue;
        sent.current.set(e.id, e.version);
        pending.current.set(e.id, e);
      }
      if (pending.current.size > 0) timer.current ??= setTimeout(flush, FLUSH_MS);
    },
    [editable, flush]
  );

  useEffect(() => {
    if (!rows || !excalidraw) return;
    const remote = parse(rows);
    const fresh = remote.filter((e) => (sent.current.get(e.id) ?? -1) < e.version);
    if (fresh.length === 0) return;
    for (const e of fresh) sent.current.set(e.id, e.version);
    excalidraw.updateScene({
      elements: reconcileElements(
        excalidraw.getSceneElementsIncludingDeleted() as OrderedExcalidrawElement[],
        remote as unknown as RemoteExcalidrawElement[],
        excalidraw.getAppState()
      ),
      // Undo should only undo your own drawing.
      captureUpdate: CaptureUpdateAction.NEVER,
    });
  }, [rows, excalidraw]);

  const [allParts, setAllParts] = useState(false);
  const place = (part: { w: number; h: number; column: number }, draw: (x: number, y: number) => Skeletons) => {
    if (!excalidraw) return;
    const { scrollX, scrollY, width, height, zoom } = excalidraw.getAppState();
    const centre = { x: width / 2 / zoom.value - scrollX, y: height / 2 / zoom.value - scrollY };
    const spot = freeSpot(excalidraw.getSceneElements(), centre, part);
    const shapes = convertToExcalidrawElements(draw(spot.x, spot.y));
    excalidraw.updateScene({
      elements: [...excalidraw.getSceneElementsIncludingDeleted(), ...shapes],
      // Left unselected, because selecting opens a style panel on top of the drawing.
      captureUpdate: CaptureUpdateAction.IMMEDIATELY,
    });
    const [left, top] = [-scrollX, -scrollY];
    const [right, bottom] = [left + width / zoom.value, top + height / zoom.value];
    if (spot.x < left || spot.y < top || spot.x + part.w > right || spot.y + part.h > bottom) {
      excalidraw.scrollToContent(excalidraw.getSceneElements(), { fitToContent: true });
    }
  };
  const insertPart = (label: string, shape: PartShape, column = 0) =>
    place({ ...partSize(label, shape), column }, (x, y) => [partSkeleton(label, shape, x, y)]);
  const insertBlock = (block: Block) => {
    const { w, h, draw } = blockSkeletons(block);
    place({ w, h, column: 0 }, draw);
  };
  // On a phone the panel covers the board, so it steps aside to show what was added.
  const thenShow = <A extends unknown[]>(add: (...args: A) => void) => (...args: A) => {
    if (window.matchMedia("(max-width: 767px)").matches) setAllParts(false);
    add(...args);
  };

  const options = useMemo(
    () => ({
      canvasActions: { loadScene: false, saveToActiveFile: false, toggleTheme: false, changeViewBackgroundColor: false },
      // Pictures would need file storage, which the shared board does not have.
      tools: { image: false },
    }),
    []
  );

  if (!rows) return <Loading label="Unrolling the board" />;

  return (
    <div className="board flex h-full flex-col" data-testid="board" data-ready={!!excalidraw}>
      {editable && (
        <div className="no-scrollbar flex shrink-0 items-center gap-1.5 overflow-x-auto border-b border-line px-3 py-2">
          <span className="mr-1 whitespace-nowrap text-sm text-muted-foreground">Add a part</span>
          <button
            onClick={() => setAllParts(!allParts)}
            aria-expanded={allParts}
            className="whitespace-nowrap bg-foreground px-2.5 py-1 text-sm font-semibold text-background"
          >
            All parts
          </button>
          {QUICK.map((part) => (
            <button
              key={part.label}
              onClick={() => insertPart(part.label, part.shape, part.column)}
              className="whitespace-nowrap border border-line px-2.5 py-1 text-sm font-semibold hover:bg-secondary"
            >
              {part.label}
            </button>
          ))}
        </div>
      )}
      <div className="relative flex min-h-0 flex-1">
        {editable && allParts && (
          <PartsPanel
            onPart={thenShow((label: string, shape: PartShape) => insertPart(label, shape))}
            onBlock={thenShow(insertBlock)}
            onClose={() => setAllParts(false)}
          />
        )}
        <div className="min-w-0 flex-1">
          <Excalidraw
            excalidrawAPI={setExcalidraw}
            initialData={{
              elements: initial.current ?? [],
              scrollToContent: true,
              // Let the sheet behind show through instead of Excalidraw's own grey.
              appState: { viewBackgroundColor: "transparent", currentItemRoughness: 0, currentItemFontFamily: FONT_FAMILY.Nunito },
            }}
            onChange={onChange}
            theme={resolvedTheme === "light" ? "light" : "dark"}
            viewModeEnabled={!editable}
            isCollaborating={editable}
            validateEmbeddable={false}
            UIOptions={options}
          />
        </div>
      </div>
    </div>
  );
}
