import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { project } from "@/lib/project";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-line">
      <div className="mx-auto max-w-[1280px] px-4 md:px-6 py-12 grid gap-10 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <h3 className="text-[20px] uppercase text-navy-deep mb-4">Trident Lake Park</h3>
          <p className="flex gap-3 text-[14px] mb-3">
            <MapPin size={18} className="text-green shrink-0 mt-1" />
            <span>
              {project.address.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </span>
          </p>
          <p className="flex gap-3 text-[14px] mb-2">
            <Phone size={18} className="text-green shrink-0 mt-0.5" /> {project.phone}
          </p>
          <p className="flex gap-3 text-[14px]">
            <Mail size={18} className="text-green shrink-0 mt-0.5" /> {project.email}
          </p>
        </div>
        <div>
          <h3 className="text-[20px] uppercase text-navy-deep mb-4">Explore</h3>
          <ul className="space-y-2 text-[14px]">
            {[
              ["/#overview", "Overview"],
              ["/#highlights", "Key Highlights"],
              ["/#location", "Location Advantages"],
              ["/#gallery", "Gallery"],
              ["/inventory", "Book Online"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="hover:text-green transition-colors">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-[20px] uppercase text-navy-deep mb-4">RERA</h3>
          <p className="text-[13px] leading-relaxed text-muted">
            {project.rera.project}
            <br />
            HRERA Registration No. {project.rera.number}
            <br />
            Developer: {project.rera.developer}
          </p>
        </div>
      </div>
      <div className="bg-navy text-white/85 text-[12px]">
        <div className="mx-auto max-w-[1280px] px-4 md:px-6 py-4 flex flex-col md:flex-row gap-2 justify-between">
          <span>© Trident Realty, 2026. All Rights Reserved.</span>
          <span>Demo prototype. Inventory, prices and payments shown here are for demonstration only.</span>
        </div>
      </div>
    </footer>
  );
}
