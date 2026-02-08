import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { UserSetup } from "./components/Auth/UserSetup";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Folderly Translate",
  description: "Localization management made simple",
  icons: {
    icon: "/Icon.png",
    shortcut: "/Icon.png",
    apple: "/Icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`
          font-sans
          antialiased ${inter.variable}
        `}
      >
        <ThemeProvider>
          <AuthProvider>
            <UserSetup>{children}</UserSetup>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
