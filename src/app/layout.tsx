import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata, Viewport } from "next";
import { Archivo, Martian_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";
import ConvexClientProvider from "@/components/providers/ConvexClientProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });
const martian = Martian_Mono({ subsets: ["latin"], variable: "--font-martian" });

export const metadata: Metadata = {
  title: { default: "CodeSync", template: "%s · CodeSync" },
  description:
    "Technical interviews in one room: a shared code editor, a system design board, video, and take-home assignments.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#E6EDE4" },
    { media: "(prefers-color-scheme: dark)", color: "#0E2A2F" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      signInFallbackRedirectUrl="/home"
      signUpFallbackRedirectUrl="/home"
      afterSignOutUrl="/"
      appearance={{
        variables: {
          colorPrimary: "#F0492E",
          colorTextOnPrimaryBackground: "#08191C",
          colorBackground: "#F1F5EF",
          colorText: "#0E2A2F",
          colorTextSecondary: "#45605F",
          colorInputBackground: "#FFFFFF",
          colorInputText: "#0E2A2F",
          borderRadius: "0",
          fontFamily: "var(--font-archivo), sans-serif",
        },
        elements: { cardBox: { boxShadow: "none", border: "1px solid #6C8683" } },
      }}
    >
      <html lang="en" suppressHydrationWarning className={`${archivo.variable} ${martian.variable}`}>
        <body>
          <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
            <ConvexClientProvider>{children}</ConvexClientProvider>
            <Toaster
              position="bottom-center"
              containerClassName="notices"
              toastOptions={{
                style: {
                  background: "rgb(var(--ink))",
                  color: "rgb(var(--sheet))",
                  borderRadius: 0,
                  fontWeight: 500,
                },
                success: { iconTheme: { primary: "rgb(var(--moss-on-ink))", secondary: "rgb(var(--ink))" } },
                error: { iconTheme: { primary: "#F0492E", secondary: "rgb(var(--ink))" } },
              }}
            />
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
