import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/unbounded";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-mono/400.css";
import "lenis/dist/lenis.css";
import "./globals.css";
import { getSettings } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const title = `${s.name} · ${s.role}`;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s · ${s.name}` },
    description: s.intro,
    openGraph: { type: "website", siteName: s.name, title, description: s.intro },
    twitter: { card: "summary_large_image", title, description: s.intro },
  };
}

export const viewport: Viewport = {
  themeColor: "#0b0e1a",
  width: "device-width",
  initialScale: 1,
  // No viewportFit "cover": with it, iPhone Safari changes the top safe area as its toolbar collapses, and the sticky header bounced
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Runs before paint: sets the theme (no wrong-theme flash) and plays the intro once per browser session */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var d=document.documentElement;d.dataset.theme=localStorage.getItem("theme")||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");if(!sessionStorage.getItem("intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){sessionStorage.setItem("intro","1");d.dataset.intro="play";setTimeout(function(){d.dataset.intro="done"},2400);setTimeout(function(){delete d.dataset.intro},4000)}}catch(e){}`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
