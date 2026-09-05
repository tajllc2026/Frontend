"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { Mail, Phone, MapPin, MessageCircle } from "lucide-react";

const services = [
  "HVAC Installation & Maintenance",
  "Electromechanical Works",
  "Plumbing & Sanitary",
  "Floor & Wall Tiling",
  "Carpentry & Flooring",
  "False Ceiling Installation",
];

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Our Services" },
  { href: "/contact", label: "Contact Us" },
  { href: "/login", label: "Portal Login" },
];

export function Footer() {
  return (
    <footer className="bg-foreground text-background">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <Image
                src="/logo2.avif"
                alt="TRTS Logo"
                width={44}
                height={30}
                style={{ width: "auto", height: "auto" }}
                className="rounded-md"
                unoptimized
              />
              <div>
                <p className="font-bold text-sm tracking-wide text-background">
                  TAJ AL RAWNAQ
                </p>
                <p className="text-xs text-background/60">
                  Technical Services LLC
                </p>
              </div>
            </div>
            <p className="text-sm text-background/60 leading-relaxed mb-4">
              Premium workforce management and technical services provider based
              in Dubai, UAE. Delivering excellence in MEP solutions since 2025.
            </p>
            {/* <a
              href="https://wa.me/8804815924"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#25D366]/20 text-[#25D366] text-sm font-medium hover:bg-[#25D366]/30 transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Us
            </a> */}
          </div>

          {/* Services */}
          <div>
          <h3 className="font-semibold text-sm mb-4 text-background">
            Our Services
          </h3>
          <ul className="flex flex-col gap-2">
            {services.map((service) => {
              // Converts "Plumbing & Sanitary" to "plumbing-sanitary"
              const serviceId = service
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-") // Replaces spaces and & with hyphens
                .replace(/(^-|-$)/g, "");    // Removes leading/trailing hyphens just in case
              
              return (
                <li key={service}>
                  <Link
                    href={`/services#${serviceId}`}
                    className="text-sm text-background/60 hover:text-background transition-colors"
                  >
                    {service}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-sm mb-4 text-background">
              Quick Links
            </h3>
            <ul className="flex flex-col gap-2">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-background/60 hover:text-background transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-semibold text-sm mb-4 text-background">
              Contact
            </h3>
            <div className="flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-secondary mt-0.5 shrink-0" />
                <p className="text-sm text-background/60">
                 Office Building, Onyx, Nog-06-184 Al Khabeesi, P.O. Box No. 1919233, Dubai, UAE
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-secondary shrink-0" />
                <p className="text-sm text-background/60">(Dubai) +971-589045386

                               <br></br>   

              (Dubai) +971-542744413</p>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-secondary shrink-0" />
                <p className="text-sm text-background/60">tajllc2025@gmail.com</p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-background/10 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-background/40 text-center">
            copyright &copy; {new Date().getFullYear()} Taj Al Rawnaq Technical Services LLC. All
            rights reserved.
          </p>
          <p className="text-xs text-background/40">
             Developed by <Link href="https://code2-bro.vercel.app/" target="_blank" rel="noopener noreferrer" className="text-secondary hover:text-white transition-colors">Code2Brothers</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
