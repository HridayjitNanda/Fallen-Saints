import { EB_Garamond, Familjen_Grotesk } from "next/font/google";
import { CatalogueShell } from "./shop";
import "./catalogue.css";

const serif = EB_Garamond({ variable: "--catalogue-serif", subsets: ["latin"], style: ["normal", "italic"] });
const sans = Familjen_Grotesk({ variable: "--catalogue-sans", subsets: ["latin"] });

export default function CatalogueLayout({ children }: { children: React.ReactNode }) {
  return <div className={serif.variable + " " + sans.variable}><CatalogueShell>{children}</CatalogueShell></div>;
}
