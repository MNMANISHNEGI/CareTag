import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import Header from "../components/Header";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });
const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body" });

const title = "CareTag — QR collar tags for community animals";
const description =
  "Make a free QR collar tag for the street dog or cat you feed, so anyone who finds them hurt can reach you.";
// Link previews need a full address.
const site = "https://mnmanishnegi.github.io/CareTag/";
const image = { url: `${site}og.png`, width: 1200, height: 630, alt: title };

export const metadata = {
  title,
  description,
  openGraph: { title, description, url: site, siteName: "CareTag", type: "website", images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image.url] },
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
          <p>
            A free noticeboard. We never sell or buy animals, and we are not an adoption agency.
          </p>
          <p>
            <Link href="/spot">Spot &amp; adopt</Link> · <Link href="/paw-blog">Paw-blog</Link> ·{" "}
            <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link>
          </p>
        </footer>
      </body>
    </html>
  );
}
