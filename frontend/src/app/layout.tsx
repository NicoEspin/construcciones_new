import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MUROS - Control de Gastos",
  description: "Sistema interno de control de gastos por obra y generales.",
  icons: {
    icon: [
      { url: "/favIcon.png", sizes: "512x512", type: "image/png" },
      { url: "/favIcon.png", sizes: "32x32", type: "image/png" },
      { url: "/favIcon.png", sizes: "16x16", type: "image/png" }
    ],
    apple: [
      { url: "/favIcon.png", sizes: "180x180", type: "image/png" }
    ],
    shortcut: "/favIcon.png"
  }
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#ffffff" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="MUROS" />
        <link rel="icon" href="/favIcon.png" type="image/png" sizes="any" />
        <link rel="icon" href="/favIcon.png" type="image/png" sizes="512x512" />
        <link rel="icon" href="/favIcon.png" type="image/png" sizes="192x192" />
        <link rel="apple-touch-icon" href="/favIcon.png" />
        <style dangerouslySetInnerHTML={{__html: `
          @font-face {
            font-family: 'Satoshi';
            font-style: normal;
            font-weight: 300;
            src: local('Satoshi Light'), local('Satoshi-Light');
            font-display: swap;
          }
          @font-face {
            font-family: 'Satoshi';
            font-style: normal;
            font-weight: 400;
            src: local('Satoshi Regular'), local('Satoshi-Regular');
            font-display: swap;
          }
          @font-face {
            font-family: 'Satoshi';
            font-style: normal;
            font-weight: 500;
            src: local('Satoshi Medium'), local('Satoshi-Medium');
            font-display: swap;
          }
          @font-face {
            font-family: 'Satoshi';
            font-style: normal;
            font-weight: 700;
            src: local('Satoshi Bold'), local('Satoshi-Bold');
            font-display: swap;
          }
          @font-face {
            font-family: 'Satoshi';
            font-style: normal;
            font-weight: 900;
            src: local('Satoshi Black'), local('Satoshi-Black');
            font-display: swap;
          }
          body {
            font-family: 'Satoshi', system-ui, -apple-system, sans-serif;
          }
        `}} />
      </head>
      <body>{children}</body>
    </html>
  );
}


