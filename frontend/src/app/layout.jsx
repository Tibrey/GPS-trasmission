import React from "react";
import "./globals.css";
import { AuthProvider } from "./context/AuthContext";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}

export const metadata = {
  title: "Electrical Line Inventory & GPS Tracking",
  description: "11KV Line Extension – Inventory, Cost & GPS Tracking",
};
