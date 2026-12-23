/**
 * Decides which board shapes are safe to store and draw. The server and the browser both use it,
 * because shapes are written by other people. Embeds and images are left out on purpose: an
 * embedded page can run scripts in the other person's browser.
 */
const TYPES = new Set(["rectangle", "diamond", "ellipse", "arrow", "line", "freedraw", "text", "frame"]);
const WITH_POINTS = new Set(["arrow", "line", "freedraw"]);
const LIMIT = 1_000_000;

const isNumber = (value: unknown) => typeof value === "number" && Number.isFinite(value) && Math.abs(value) <= LIMIT;
const isString = (value: unknown) => typeof value === "string";
const isObject = (value: unknown) => typeof value === "object" && value !== null && !Array.isArray(value);
const isCount = (value: unknown) => Number.isSafeInteger(value) && (value as number) >= 0;

const REQUIRED = { x: isNumber, y: isNumber, width: isNumber, height: isNumber };
const OPTIONAL: Record<string, (value: unknown) => boolean> = {
  angle: isNumber, strokeWidth: isNumber, roughness: isNumber, opacity: isNumber,
  fontSize: isNumber, fontFamily: isNumber, lineHeight: isNumber,
  seed: isCount, updated: isCount,
  strokeColor: isString, backgroundColor: isString, fillStyle: isString, strokeStyle: isString,
  textAlign: isString, verticalAlign: isString, text: isString, originalText: isString,
  name: isString, link: isString, containerId: isString, frameId: isString,
  startArrowhead: isString, endArrowhead: isString,
  index: (value) => typeof value === "string" && /^[A-Za-z0-9]{1,200}$/.test(value),
  isDeleted: (value) => typeof value === "boolean",
  locked: (value) => typeof value === "boolean",
  roundness: isObject, startBinding: isObject, endBinding: isObject,
  groupIds: (value) => Array.isArray(value) && value.every(isString),
  pressures: (value) => Array.isArray(value) && value.every(isNumber),
  boundElements: (value) =>
    Array.isArray(value) && value.every((b) => isObject(b) && isString(b.id) && isString(b.type)),
};

export type Shape = Record<string, unknown> & { id: string; type: string; version: number; versionNonce: number };

/** The shape without anything a board does not need, or null when it is malformed. */
export function cleanShape(raw: unknown): Shape | null {
  if (!isObject(raw)) return null;
  const { customData: _dropped, ...shape } = raw as Record<string, unknown>;
  if (!isString(shape.id) || !isString(shape.type) || !TYPES.has(shape.type as string)) return null;
  if (!isCount(shape.version) || !isCount(shape.versionNonce)) return null;
  for (const [key, valid] of Object.entries(REQUIRED)) if (!valid(shape[key])) return null;
  for (const [key, valid] of Object.entries(OPTIONAL)) {
    if (shape[key] !== undefined && shape[key] !== null && !valid(shape[key])) return null;
  }
  if (shape.type === "text" && !isString(shape.text)) return null;
  if (WITH_POINTS.has(shape.type as string)) {
    const { points } = shape;
    if (!Array.isArray(points) || !points.every((p) => Array.isArray(p) && isNumber(p[0]) && isNumber(p[1]))) return null;
  }
  return shape as Shape;
}
