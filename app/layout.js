import "./globals.css";

export const metadata = {
  title: "KosBite Syariah | Katering Harian Halal & Jujur Porsinya",
  description:
    "Katering Harian Halal, Hangat, dan Jujur Porsinya untuk Mahasiswa Indekos sekitar FBE UII & Seturan, Yogyakarta.",
  manifest: "/manifest.json",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#059669",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-slate-100 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
