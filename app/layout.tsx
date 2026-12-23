import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta-sans",
});

export const metadata: Metadata = {
  title: "Anshu Chaudhary | Front-end Developer",
  description: "The portfolio of Anshu Chaudhary, a front-end developer building thoughtful, responsive web experiences.",
  openGraph: {
    title: "Anshu Chaudhary | Front-end Developer",
    description: "Thoughtful, responsive web experiences built with care.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={plusJakartaSans.variable} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
