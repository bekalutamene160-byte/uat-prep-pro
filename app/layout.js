import Providers from "@/components/Providers";
import Navbar from "@/components/Navbar";
import TelegramContact from "@/components/TelegramContact";
import "./globals.css";

export const metadata = {
  title: "UAT Prep Pro",
  description: "Entrance exam practice for AAU and AASTU/ASTU applicants in Ethiopia.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full scroll-smooth" data-scroll-behavior="smooth">
      <body className="min-h-full bg-slate-950 text-slate-100 antialiased selection:bg-purple-600 selection:text-white font-sans flex flex-col relative overflow-x-hidden">
        <Providers>
          
          <Navbar />
          
          <main className="flex-1 w-full relative z-10">
            {children}
          </main>
          
          {/* Renders as an interactive, highly visible side-dock across all platform routes */}
          <TelegramContact />
          
        </Providers>
      </body>
    </html>
  );
}