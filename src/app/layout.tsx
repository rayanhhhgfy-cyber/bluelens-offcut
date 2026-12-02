import type { Metadata } from "next";
import { Archivo, JetBrains_Mono, Rubik } from "next/font/google";
import "./globals.css";

// Archivo is variable on two axes: weight (100–900) and width (62–125).
// The width axis must be requested explicitly; most of this site's type
// effects are movements along it.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

// Rubik carries all Arabic copy. Archivo stays the Latin display face
// (hero "BLUE LENS", the 3D helix text, kinetic type).
const rubik = Rubik({
  subsets: ["arabic", "latin"],
  variable: "--font-rubik",
  display: "swap",
});

export const metadata: Metadata = {
  title: "بلولنس إنترناشونال | وكالة تسويق في الكويت منذ 2018",
  description:
    "وكالة تسويق تبني لعلامتك خططاً مخصصة توصلك لجمهورك الصحيح وتحقق نتائج ملموسة. نسوّق مشروعك بعقلية صاحب شركة.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${archivo.variable} ${mono.variable} ${rubik.variable}`}>
      <body>{children}</body>
    </html>
  );
}
