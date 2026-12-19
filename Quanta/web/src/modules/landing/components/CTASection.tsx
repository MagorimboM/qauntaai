/*
 * ctaSection.tsx
 * What it does: a full-width site photo, darkened from the left, with the closing message and a Register button.
 * What it's for: the last call to action before the footer.
 */

import { Link } from "react-router";
import siteImage from "@/assets/quanta-site.png";
import SectionHead from "./SectionHead";
import Photo from "./Photo";
import { Arrow } from "./LandingIcon";
import { band, goldButton, wrap } from "./landingStyles";

export default function CTASection() {
  return (
    <section className={`${band} bg-[#181818]`}>
      <Photo src={siteImage} alt="" fallback="" className="absolute inset-0 -z-20 h-full w-full object-[60%_center]" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#151515]/90 via-[#151515]/60 to-[#151515]/30" />
      <div className={wrap}>
        <SectionHead
          label="08 / EARLY ACCESS"
          title="Stop doing the maths twice."
          copy="Join the builders and estimators shaping the next generation of takeoff."
        />
        <div className="mt-8">
          <Link to="/register" className={goldButton}>
            REGISTER <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}
