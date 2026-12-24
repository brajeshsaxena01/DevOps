import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { WaterBackdrop } from "@/components/water/WaterBackdrop";
import { profile } from "@/data/profile";
import { siteUrl } from "@/lib/site";
import { themeScript } from "@/lib/themeScript";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", preload: false });

const title = `${profile.name} | ${profile.role}`;
const description =
  "DevOps engineer with 4+ years of experience across AWS, OpenStack, Linux, API gateways, CI/CD and security. Based in Patna, India and available to relocate and join immediately.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: profile.name, type: "profile", locale: "en_IN" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eaf3fb" },
    { media: "(prefers-color-scheme: dark)", color: "#13213c" },
  ],
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  mainEntity: {
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.role,
    url: siteUrl,
    email: `mailto:${profile.email}`,
    telephone: profile.phone,
    address: { "@type": "PostalAddress", addressLocality: "Patna", addressRegion: "Bihar", addressCountry: "IN" },
    worksFor: { "@type": "Organization", name: "Visioapps Technology Pvt Ltd" },
    sameAs: Object.values(profile.links),
    knowsAbout: ["DevOps", "AWS", "OpenStack", "CI/CD", "Linux", "API gateways", "Cloud security"],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${grotesk.variable} ${jetbrains.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <WaterBackdrop />
        <a
          href="#main"
          className="fixed left-4 top-4 z-[60] -translate-y-24 rounded-lg bg-network px-4 py-2 font-medium text-navy focus:translate-y-0"
        >
          Skip to content
        </a>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      </body>
    </html>
  );
}
