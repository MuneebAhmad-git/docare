import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "DoCare - Your health, all in one place", template: "%s | DoCare" },
  description: "Track workouts, sleep, nutrition, water, activity and health records, with an AI wellness assistant.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en" suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
        __html:
          "try{var d=document.documentElement;if(localStorage.getItem('theme')==='dark')d.classList.add('dark');var t=JSON.parse(localStorage.getItem('docare-theme')||'null');if(t){['accent','bg','vibe'].forEach(function(k){if(typeof t[k]==='string'&&/^[a-z]{2,10}$/.test(t[k]))d.dataset[k]=t[k]})}}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
