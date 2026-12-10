import type { Metadata } from "next";
import "./globals.css";
import { Itim } from "next/font/google";

const itim = Itim({
  weight: "400",
  subsets: ["latin", "thai"],
});

export const metadata: Metadata = {
  title: "Bingo Game@Home",
  description: "เกมบิงโกออนไลน์เล่นกับเพื่อนหรือครอบครัว รองรับตาราง 3x3 ถึง 8x8",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body className={`${itim.className} antialiased bg-[#fff7e8] text-[#3d4252]`}>
        {children}
      </body>
    </html>
  );
}
