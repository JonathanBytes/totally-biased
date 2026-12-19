import { IBM_Plex_Mono, Inter_Tight, Yeseva_One } from "next/font/google";

// Styles one small label, so only the regular weight, and not preloaded on
// every page.
export const ibm = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-ibm",
  preload: false,
});
export const yeseva = Yeseva_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-yeseva-one",
  display: "swap",
});
export const inter = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter",
});
