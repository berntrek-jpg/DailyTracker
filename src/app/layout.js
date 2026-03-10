import "./globals.css";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Daily Tracker - Expenses, Mileage & Tasks",
  description: "A professional space to track your daily events, expenses, and mileage.",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1",
};

import { QuickEntryProvider } from "@/context/QuickEntryContext";
import QuickEntry from "@/components/QuickEntry";
import GlobalHeader from "@/components/GlobalHeader";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <QuickEntryProvider>
          <div className="container" style={{ paddingBottom: 0 }}>
            <GlobalHeader />
          </div>
          <QuickEntry />
          <main>{children}</main>
        </QuickEntryProvider>
      </body>
    </html>
  );
}
