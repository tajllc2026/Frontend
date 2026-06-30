"use client";

import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Variants } from "motion/react";
import {
  Wind,
  Zap,
  Droplets,
  Grid3X3,
  Hammer,
  Paintbrush,
  LayoutGrid,
  Wrench,
  ClipboardList,
  ArrowRight,
  MessageCircle,
  CheckCircle2,
} from "lucide-react";

const services = [
  {
    id: "hvac-installation-maintenance", // Matches your navigation link
    icon: Wind,
    title: "HVAC Systems",
    code: "#453001",
    description:
      "Air-conditioning, ventilation & air filtration systems installation and maintenance.",
    details: [
      "Central AC installation",
      "Duct fabrication & fitting",
      "Ventilation system design",
      "Preventive maintenance",
      "Air filtration solutions",
    ],
    image: "/services/hvac.avif",
  },
  {
    id: "electromechanical-works", // Matches your navigation link
    icon: Zap,
    title: "Electromechanical",
    code: "#453005",
    description:
      "Complete electromechanical equipment installation and maintenance services.",
    details: [
      "Electrical panel installation",
      "Motor & pump systems",
      "Control system wiring",
      "Equipment commissioning",
      "Preventive maintenance",
    ],
    image: "/services/electromechanical.avif",
  },
  {
    id: "plumbing-sanitary", // Matches your navigation link
    icon: Droplets,
    title: "Plumbing & Sanitary",
    code: "#453013",
    description:
      "Professional plumbing and sanitary installation for commercial and residential projects.",
    details: [
      "Water supply systems",
      "Drainage & sewage",
      "Fixture installation",
      "Hot water systems",
      "Leak detection & repair",
    ],
    image: "/services/plumbing.avif",
  },
  {
    id: "floor-wall-tiling", // Matches your navigation link
    icon: Grid3X3,
    title: "Floor & Wall Tiling",
    code: "#454003",
    description:
      "Expert floor and wall tiling works with precision and quality finishing.",
    details: [
      "Ceramic & porcelain tiling",
      "Marble & granite work",
      "Mosaic patterns",
      "Waterproofing",
      "Grout & sealant application",
    ],
    image: "/services/tiling.avif",
  },
  {
    id: "carpentry-flooring", // Matches your navigation link
    icon: Hammer,
    title: "Carpentry & Wood Flooring",
    code: "#454005",
    description:
      "Skilled carpentry and wood flooring works for premium interiors.",
    details: [
      "Custom cabinetry",
      "Hardwood flooring",
      "Door & window frames",
      "Parquet installation",
      "Furniture assembly",
    ],
    image: "/services/carpentry.avif",
  },
  {
    id: "engraving-ornamentation",
    icon: Paintbrush,
    title: "Engraving & Ornamentation",
    code: "#454010",
    description:
      "Artistic engraving and ornamentation works for distinctive designs.",
    details: [
      "Decorative engraving",
      "Ornamental plasterwork",
      "Custom mouldings",
      "Architectural details",
      "Restoration work",
    ],
    image: "/services/engraving.avif",
  },
  {
    id: "false-ceiling-installation", // Matches your navigation link
    icon: LayoutGrid,
    title: "False Ceiling & Partitions",
    code: "#454012",
    description:
      "False ceiling and light partition installation for modern spaces.",
    details: [
      "Gypsum board ceilings",
      "Mineral fibre tiles",
      "Drywall partitions",
      "Acoustic solutions",
      "LED integration",
    ],
    image: "/services/ceiling.avif",
  },
  {
    id: "sanitary-pipes-repairing",
    icon: Wrench,
    title: "Sanitary & Pipes Repairing",
    code: "#454016",
    description:
      "Comprehensive sanitary installation and pipe repairing services.",
    details: [
      "Pipe replacement",
      "Joint repair & sealing",
      "Pressure testing",
      "Corrosion treatment",
      "Emergency repairs",
    ],
    image: "/services/pipes.avif",
  },
  {
    id: "plaster-works",
    icon: ClipboardList,
    title: "Plaster Works",
    code: "#454019",
    description:
      "Professional plastering services for smooth, lasting wall finishes.",
    details: [
      "Interior plastering",
      "External rendering",
      "Skim coating",
      "Decorative textures",
      "Repair & patching",
    ],
    image: "/services/plaster.avif",
  },
];

const containerVariants:Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const cardVariants:Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.1, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function ServicesPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-muted/50 py-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20" />
        <div className="max-w-7xl mx-auto px-6 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center"
          >
            <p className="text-sm font-extrabold md:font-bold text-secondary uppercase tracking-widest mb-3 ">
              Our Services
            </p>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground text-balance">
              Premium technical services across multiple disciplines
            </h1>
            <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
              From HVAC installation to plaster works, we provide highly skilled
              professionals for every aspect of MEP and interior finishing.
              Licensed under the Department of Economic Development, Dubai.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="bg-background py-14">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="flex flex-col gap-12"
          >
            {services.map((service, index) => (
              <motion.div
                key={service.code}
                id={service.id} // Added the ID here so the link knows where to scroll
                variants={cardVariants}
                whileHover={{ y: -5, transition: { duration: 0.05 } }}
                // Added 'scroll-mt-24' below to prevent the sticky navbar from covering the top of the card
                className={`scroll-mt-24 group grid lg:grid-cols-2 gap-0 bg-background border border-border rounded-2xl overflow-hidden hover:border-primary/20 hover:shadow-2xl hover:shadow-primary/17 transition-all duration-500 ${
                  index % 2 === 1 ? "lg:direction-rtl" : ""
                }`}
              >
                {/* Image */}
                <div
                  className={`relative h-64 lg:h-auto overflow-hidden ${
                    index % 2 === 1 ? "lg:order-2" : ""
                  }`}
                >
                  <Image
                    src={service.image || "/placeholder.svg"}
                    alt={service.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-foreground/30 to-transparent" />
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-background/90 backdrop-blur-sm border border-border">
                      <service.icon className="h-5 w-5 text-primary" />
                    </div>
                    <span className="text-xs font-mono bg-background/80 backdrop-blur-sm text-muted-foreground px-2.5 py-1 rounded-lg border border-border">
                      {service.code}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-8 lg:p-10 flex flex-col justify-center" dir="ltr">
                  <h3 className="text-2xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed mb-6">
                    {service.description}
                  </p>
                  <ul className="flex flex-col gap-2.5">
                    {service.details.map((detail) => (
                      <li
                        key={detail}
                        className="flex items-center gap-2.5 text-sm text-muted-foreground"
                      >
                        <CheckCircle2 className="h-4 w-4 text-secondary shrink-0" />
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(220_60%_25%_/_0.2)_1px,transparent_1px),linear-gradient(to_bottom,hsl(220_60%_25%_/_0.2)_1px,transparent_1px)] bg-[size:3rem_3rem]" />
        <div className="max-w-4xl mx-auto px-6 text-center relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground text-balance">
              Need skilled workers for your project?
            </h2>
            <p className="mt-4 text-lg text-primary-foreground/70 max-w-2xl mx-auto">
              Get in touch today and let us provide the right professionals for
              your needs.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link href="/contact">
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <Button
                    size="lg"
                    className="bg-background text-foreground hover:bg-background/90 h-12 px-8"
                  >
                    Request a Quote
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </motion.div>
              </Link>
              <a
                href="https://wa.me/+971589045386?text=Hello%2C%20I%20need%20skilled%20workers%20for%20my%20project."
                target="_blank"
                rel="noopener noreferrer"
              >
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10 bg-transparent h-12 px-8"
                  >
                    <MessageCircle className="mr-2 h-4 w-4" />
                    WhatsApp Us
                  </Button>
                </motion.div>
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}