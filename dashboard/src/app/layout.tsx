import type { Metadata } from "next";
import "./globals.css";
import DashboardLayout from "@/components/Layout";

export const metadata: Metadata = {
  title: "日本草木研究所 — 戦略ダッシュボード",
  description: "事業構造の可視化と経営判断のための戦略ダッシュボード",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>
        <DashboardLayout>{children}</DashboardLayout>
      </body>
    </html>
  );
}
