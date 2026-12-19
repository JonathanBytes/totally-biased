import type { Metadata } from "next";
import { ibm, inter, yeseva } from "./fonts";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import ConvexClientProvider from "@/components/ConvexClientProvider";
import { shadcn } from "@clerk/ui/themes";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Toaster } from "@/components/ui/sonner";
import NavBar from "@/components/NavBar";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { WithContext, WebApplication, Organization } from "schema-dts";

export const metadata: Metadata = {
  metadataBase: new URL("https://rank.jonathanbytes.com"),
  title: "Totally biased",
  description:
    "A subjective sort app to rank by taste, bias, and gut instinct.",
  appleWebApp: {
    title: "Totally biased",
  },
  openGraph: {
    title: "Totally biased",
    description:
      "A subjective sort app to rank by taste, bias, and gut instinct.",
    url: "https://rank.jonathanbytes.com",
    siteName: "Totally biased",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Totally biased",
    description:
      "A subjective sort app to rank by taste, bias, and gut instinct.",
    creator: "@JonathanBytes",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // JSON-LD structured data for the web application
  const webAppSchema: WithContext<WebApplication> = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Totally biased",
    url: "https://rank.jonathanbytes.com",
    description:
      "A subjective sort app to rank by taste, bias, and gut instinct.",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript. Requires HTML5.",
    author: {
      "@type": "Person",
      name: "Jonathan Bytes",
      url: "https://jonathanbytes.com",
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  const organizationSchema: WithContext<Organization> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Jonathan Bytes",
    url: "https://jonathanbytes.com",
    sameAs: ["https://twitter.com/JonathanBytes"],
  };

  return (
    <ClerkProvider appearance={{ theme: shadcn }}>
      <html lang="en" suppressHydrationWarning>
        <body
          className={`${inter.variable} ${ibm.variable} ${yeseva.variable} font-sans antialiased`}
        >
          <JsonLd data={webAppSchema} id="webapp-schema" />
          <JsonLd data={organizationSchema} id="organization-schema" />
          <ConvexClientProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="system"
              enableSystem
              disableTransitionOnChange
            >
              <div className="flex flex-col min-h-dvh">
                <Toaster richColors position="top-right" />
                <header className="flex items-center justify-center w-full">
                  <NavBar />
                </header>
                <main className="flex flex-1 flex-col items-center gap-8 px-4">
                  {children}
                </main>
                {/* Inside the full-height column, so short pages don't scroll */}
                <Footer />
                {/* Grid pattern background */}
                <div
                  aria-hidden="true"
                  className="w-full h-full grid-background z-[-10] fixed top-0 left-0 pointer-events-none"
                />
              </div>
            </ThemeProvider>
          </ConvexClientProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
