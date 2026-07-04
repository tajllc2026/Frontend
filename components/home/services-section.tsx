"use client";

import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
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
} from "lucide-react";

const services = [
  {
    icon: Wind,
    title: "HVAC Systems",
    description:
      "Air-conditioning, ventilation & air filtration systems installation and maintenance.",
    image: "/services/hvac.avif",
  },
  {
    icon: Zap,
    title: "Electromechanical",
    description:
      "Complete electromechanical equipment installation and maintenance services.",
    image: "/services/electromechanical.avif",
  },
  {
    icon: Droplets,
    title: "Plumbing & Sanitary",
    description:
      "Professional plumbing and sanitary installation for commercial and residential projects.",
    image: "/services/plumbing.avif",
  },
  {
    icon: Grid3X3,
    title: "Floor & Wall Tiling",
    description:
      "Expert floor and wall tiling works with precision and quality finishing.",
    image: "/services/tiling.avif",
  },
  {
    icon: Hammer,
    title: "Carpentry & Flooring",
    description:
      "Skilled carpentry and wood flooring works for premium interiors.",
    image: "/services/carpentry.avif",
  },
  {
    icon: Paintbrush,
    title: "Engraving & Ornamentation",
    description:
      "Artistic engraving and ornamentation works for distinctive designs.",
    image: "/services/engraving.avif",
  },
];

const containerVariants:Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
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

export function ServicesSection() {
  return (
    <section className="bg-muted/30 py-14 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 w-[800px] h-[400px] bg-primary/3 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />

      <div className="max-w-7xl mx-auto px-6 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-sm font-medium text-secondary uppercase tracking-widest mb-3"
          >
            What We Do
          </motion.p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground text-balance">
            Our Services
          </h2>
          <p className="mt-4 text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            We provide skilled technical professionals across a wide range of
            MEP and interior finishing disciplines.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6  "
        >
          {services.map((service) => (
            <motion.div
              key={service.title}
              variants={cardVariants}
              whileHover={{ y: -12, transition: { duration: 0.05 } }}
              className="group bg-background border border-border rounded-2xl overflow-hidden hover:border-primary/20 hover:shadow-2xl hover:shadow-primary/18 transition-all duration-500"
            >
              <div className="relative h-48 overflow-hidden">
                <Image
                  src={service.image || "/placeholder.svg"}
                  alt={service.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 via-foreground/20 to-transparent" />
                <div className="absolute bottom-4 left-4 flex items-center justify-center h-10 w-10 rounded-xl bg-background/90 backdrop-blur-sm border border-border shadow-sm">
                  <service.icon className="h-5 w-5 text-primary" />
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-semibold text-foreground text-lg mb-2 group-hover:text-primary transition-colors">
                  {service.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {service.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <Link href="/services">
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Button
                size="lg"
                variant="outline"
                className="border-primary text-primary hover:bg-primary hover:text-primary-foreground bg-transparent"
              >
                View All Services
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </motion.div>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
