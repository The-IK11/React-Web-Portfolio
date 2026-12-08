import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import SmoothScrolling from "@/components/SmoothScrolling";
import { SiteSettingsProvider } from "@/components/SiteSettingsProvider";
import CustomCursor from "@/components/CustomCursor";
import AstronautScroll from "@/components/AstronautScroll";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata = {
  title: "MD. Ibrahim Khalil | Flutter Developer",
  description:
    "Portfolio of MD. Ibrahim Khalil (The IK11), a Flutter Developer building cross-platform mobile applications.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} scroll-smooth`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* The App Router root layout applies this stylesheet to every route. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300..700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-zinc-950 font-sans text-zinc-50 antialiased selection:bg-violet-500/30 selection:text-violet-200">
        <SiteSettingsProvider>
          <Navbar />
          <SmoothScrolling>{children}</SmoothScrolling>
          <CustomCursor />
          <AstronautScroll />
        </SiteSettingsProvider>
      </body>
    </html>
  );
}
