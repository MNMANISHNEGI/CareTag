import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import Header from "../components/Header";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });
const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body" });

export const metadata = {
  title: "CareTag — QR collar tags for community animals",
  description:
    "Make a free QR collar tag for the street dog or cat you feed, so anyone who finds them hurt can reach you.",
};

export const viewport = { themeColor: "#0d3b32" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <Header />
        <main>{children}</main>
        <footer className="footer no-print">
          <p>
            <strong>CareTag</strong> · Made for the animals a whole street looks after.
          </p>
        </footer>
      </body>
    </html>
  );
}
