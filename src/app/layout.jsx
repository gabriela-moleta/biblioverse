import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import styles from "./layout.module.css";
import FavoritesProvider from "./context/FavoritesContext";
import Header from "./components/Header";
import Footer from "./components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Biblioverse",
  description: "Plataforma social para leitores - Biblioverse",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} ${styles.body}`}>
        <FavoritesProvider>
          <Header />
          <main className={styles.mainWrapper}>{children}</main>
          <Footer />
        </FavoritesProvider>
      </body>
    </html>
  );
}
