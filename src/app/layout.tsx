import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "next-themes";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "NAGALA Education", template: "%s | NAGALA Education" },
  description: "Belajar lebih terarah bersama NAGALA Education. Latihan, evaluasi, dan tumbuh bersama.",
  applicationName: "NAGALA Education",
  icons: {
    icon: [{ url: "https://imgur.com/y9vt6v8.png", type: "image/png" }],
    apple: [{ url: "https://imgur.com/y9vt6v8.png", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "NAGALA" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#151515" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
