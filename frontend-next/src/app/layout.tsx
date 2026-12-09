import type { Metadata, Viewport } from "next";
import { Playfair_Display, Libre_Baskerville, IBM_Plex_Mono, UnifrakturMaguntia } from "next/font/google";
import { AuthProvider } from "@/features/auth/AuthProvider";
// Estilos globais, do mais genérico ao mais específico (responsive.css fica por último)
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/layout.css";
import "@/styles/components.css";
import "@/styles/frontpage.css";
import "@/styles/chat.css";
import "@/styles/feed.css";
import "@/styles/games.css";
import "@/styles/subscription.css";
import "@/styles/responsive.css";

const display = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  style: ["normal", "italic"],
});

const body = Libre_Baskerville({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const blackletter = UnifrakturMaguntia({
  variable: "--font-blackletter",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: {
    default: "The Daily Bugle",
    template: "%s · The Daily Bugle",
  },
  description: "Jornal digital com notícias em tempo real, chatbot Redator-Chefe e jogos diários.",
};

export const viewport: Viewport = {
  themeColor: "#f3ead6",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${display.variable} ${body.variable} ${mono.variable} ${blackletter.variable}`}>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
