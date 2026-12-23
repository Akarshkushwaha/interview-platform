const isDev = process.env.NODE_ENV !== "production";

/** Clerk's publishable key contains the address of its frontend API. */
function clerkOrigin() {
  const encoded = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.split("_")[2];
  if (!encoded) return "";
  return `https://${Buffer.from(encoded, "base64").toString().replace(/\$$/, "")}`;
}

function convexOrigins() {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  return url ? `${url} ${url.replace(/^http/, "ws")}` : "";
}

const stream =
  "https://*.stream-io-api.com wss://*.stream-io-api.com https://*.stream-io-video.com wss://*.stream-io-video.com https://*.getstream.io wss://*.getstream.io";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' ${isDev ? "'unsafe-eval'" : ""} ${clerkOrigin()} https://challenges.cloudflare.com`,
  "style-src 'self' 'unsafe-inline'",
  // Profile photos only. Allowing any address would let injected content send data out as an image.
  "img-src 'self' data: blob: https://img.clerk.com https://images.clerk.dev",
  // The board's fonts are served from this site. Excalidraw also lists its CDN as a spare for each
  // one, and Chrome logs an error for every spare that is not allowed here.
  "font-src 'self' data: https://esm.sh/@excalidraw/",
  "media-src 'self' blob: https://*.stream-io-cdn.com https://*.getstream.io",
  `connect-src 'self' data: blob: ${isDev ? "ws://localhost:*" : ""} ${clerkOrigin()} https://clerk-telemetry.com ${convexOrigins()} ${stream}`,
  "worker-src 'self' blob:",
  "frame-src 'self' https://challenges.cloudflare.com",
  "frame-ancestors 'self'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
]
  .join("; ")
  .replace(/\s+/g, " ");

// Candidate code runs here. "sandbox" gives the page a throwaway origin even if it is opened
// directly, and connect-src only allows the Python runtime, so code cannot phone home.
const pyodide = "https://cdn.jsdelivr.net/pyodide/";
const sandboxCsp = [
  "sandbox allow-scripts",
  "default-src 'none'",
  `script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob: ${pyodide}`,
  `connect-src ${pyodide}`,
  "worker-src blob:",
  "frame-ancestors 'self'",
].join("; ");

const shared = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/((?!sandbox/).*)",
        headers: [
          ...shared,
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(self), microphone=(self), display-capture=(self), geolocation=(), payment=()",
          },
        ],
      },
      {
        source: "/sandbox/:path*",
        headers: [...shared, { key: "Content-Security-Policy", value: sandboxCsp }],
      },
    ];
  },
};

export default nextConfig;
