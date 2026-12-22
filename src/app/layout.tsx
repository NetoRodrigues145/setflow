import "./globals.css";
import type { ReactNode } from "react";

export const metadata = { title: "SetFlow", description: "Cifras e repertórios musicais" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
