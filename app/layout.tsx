import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });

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
  return <html lang="en" className={geist.className}><body>{children}</body></html>;
}
