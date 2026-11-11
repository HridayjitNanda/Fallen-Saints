import { EB_Garamond, Familjen_Grotesk } from "next/font/google";
import "../pieces-4/catalogue.css";
import "../pieces-4/[slug]/product.css";
import "./_edition/studio.css";

const serif = EB_Garamond({ variable: "--catalogue-serif", subsets:["latin"], style:["normal","italic"] });
const sans = Familjen_Grotesk({ variable: "--catalogue-sans", subsets:["latin"] });
export default function PiecesLayout({children}: {children: React.ReactNode}) {
  return <div className={serif.variable + " " + sans.variable}>{children}</div>;
}
