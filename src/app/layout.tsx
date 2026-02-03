import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "HabitCity - Your Habits Shape Your City",
  description: "A calm, gamified habit-building platform where real-world habits directly shape a living virtual city. AI-driven motivation adaptation.",
  keywords: ["habits", "gamification", "motivation", "productivity", "wellness"],
  authors: [{ name: "HabitCity" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-mono antialiased">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
