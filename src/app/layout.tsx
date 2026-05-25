import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MiMo Code Review — Multi-Agent PR Analysis",
  description:
    "AI-powered code review using 3 parallel agents (Security, Logic, Quality) running on Xiaomi MiMo V2.5 Pro. Analyze PRs for vulnerabilities, logic errors, and code quality.",
  keywords: [
    "code review",
    "AI",
    "multi-agent",
    "Xiaomi MiMo",
    "PR analysis",
    "security",
    "GitHub",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
