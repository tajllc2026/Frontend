"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ArrowRight, Building2, Users, Shield, Star } from "lucide-react";
import { Variants } from "motion/react";

const containerVariants:Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

const itemVariants:Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -30]);

  return (
    <section ref={sectionRef} className="relative overflow-hidden bg-background">
      {/* Animated background pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20" />
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/3 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-secondary/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

      <div className="relative max-w-7xl mx-auto px-6 py-12 lg:py-14">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left content */}
          <motion.div
            style={{ y: textY }}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            // CHANGE: Added flex-col, items-center (mobile), lg:items-start (desktop), text-center (mobile), lg:text-left (desktop)
            className="flex flex-col items-center lg:items-start text-center lg:text-left"
          >
            <motion.div
              variants={itemVariants}
              className="lg:inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 border border-primary/10 text-xs font-medium text-primary mb-6 hidden "
            >
              <Shield className="h-3.5 w-3.5" />
              Licensed & Registered in Dubai, UAE
              <span className="h-1 w-1 rounded-full bg-primary/40" />
              <span className="text-primary/60">Since 2025</span>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.1] text-balance"
            >
              Workforce
              <br />
              <span className="text-primary relative">
                Management
              </span>
              <br />
              Redefined
            </motion.h1>

            <motion.p
              variants={itemVariants}
              // CHANGE: Added mx-auto (mobile center) and lg:mx-0 (desktop left alignment)
              className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-lg mx-auto lg:mx-0"
            >
              Taj Al Rawnaq Technical Services LLC provides skilled professionals to
              leading companies across the UAE, specializing in MEP, HVAC,
              plumbing, and interior solutions.
            </motion.p>

            <motion.div 
              variants={itemVariants} 
              // CHANGE: Added justify-center (mobile) and lg:justify-start (desktop)
              className="mt-8 flex flex-wrap justify-center lg:justify-start gap-4 w-full"
            >
              <Link href="/contact">
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Button
                    size="lg"
                    className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 transition-shadow hover:shadow-xl hover:shadow-primary/25"
                  >
                    Contact Us
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </motion.div>
              </Link>
              <Link href="/services">
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-border text-foreground hover:bg-muted hover:text-gray-600 bg-transparent"
                  >
                    Our Services
                  </Button>
                </motion.div>
              </Link>
            </motion.div>

            {/* Quick Stats */}
            <motion.div 
              variants={itemVariants} 
              // CHANGE: Added justify-center for stats as well on mobile
              className="mt-12 flex flex-wrap justify-center lg:justify-start gap-8"
            >
              {[
                { icon: Users, value: "500+", label: "Skilled Workers" },
                { icon: Building2, value: "50+", label: "Client Companies" },
                { icon: Star, value: "9+", label: "Service Categories" },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  className="flex items-center gap-3 text-left" // Forced text-left here so individual stats look neat
                  whileHover={{ y: -2 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-secondary/10 border border-secondary/10">
                    <stat.icon className="h-5 w-5 text-secondary" />
                  </div>
                  <div>
                    <p className="text-xl font-bold text-foreground">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right - Image showcase */}
          <motion.div
            style={{ y: imageY }}
            initial={{ opacity: 0, scale: 0.9, x: 40 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="hidden lg:block relative"
          >
            <div className="relative">
              {/* Decorative floating elements */}
              {/* <motion.div
                className="absolute -top-6 -left-6 h-20 w-20 bg-secondary/10 rounded-2xl border border-secondary/20 z-10 flex items-center justify-center"
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              >
                <Building2 className="h-8 w-8 text-secondary" />
              </motion.div>
              <motion.div
                className="absolute -bottom-4 -right-4 h-16 w-16 bg-primary/10 rounded-xl border border-primary/20 z-10 flex items-center justify-center"
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              >
                <Users className="h-7 w-7 text-primary" />
              </motion.div> */}

              <div 
                className="
                  relative rounded-2xl overflow-hidden shadow-2xl shadow-foreground/5 border border-border 
                  hidden md:block 
                  w-full h-[480px] 
                  bg-none md:bg-[url('/hero-workers.avif')] 
                  bg-cover bg-center
                "
              >
                {/* REMOVED: The <Image /> component is gone. 
                    The image is now handled by the className above. */}

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/40 via-transparent to-transparent" />

                {/* Bottom Content Card */}
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <div className="flex items-center gap-3 bg-background/90 backdrop-blur-md rounded-xl p-4 border border-border">
                    <Image
                      src="/logo2.avif"
                      alt="TRTS Logo"
                      width={40}
                      height={40}
                      className="rounded-md"
                    />
                    <div>
                      <p className="text-sm font-bold text-primary">TAJ AL RAWNAQ</p>
                      <p className="text-xs text-muted-foreground">
                        Technical Services LLC
                      </p>
                    </div>
                    <div className="ml-auto flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted text-xs text-muted-foreground">
                      <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                      Active
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}