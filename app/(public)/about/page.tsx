"use client";

import { motion, Variants } from "motion/react";
import Image from "next/image";
import {
  Building2,
  Target,
  Eye,
  Award,
  CheckCircle2,
  Globe,
  Users,
  Briefcase,
} from "lucide-react";

const companyInfo = [
  { label: "Jurisdiction", value: "Dubai" },
  { label: "Country", value: "United Arab Emirates" },
  { label: "License No", value: "1496186" },
  { label: "Registry Number", value: "2585205" },
  { label: "Incorporation Date", value: "28 April 2025" },
  { label: "Paid Share Capital", value: "100,000 AED" },
  {
    label: "Legal Form",
    value: "Limited Liability Company - Single Owner",
  },
];

const values = [
  {
    icon: Award,
    title: "Excellence",
    description:
      "We deliver the highest quality of technical services and workforce solutions.",
  },
  {
    icon: CheckCircle2,
    title: "Reliability",
    description:
      "Our clients trust us for consistent, dependable service delivery every time.",
  },
  {
    icon: Globe,
    title: "Integrity",
    description:
      "Transparent operations with fair treatment of all workers and partners.",
  },
];

const containerVariants:Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants:Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1]  },
  },
};

export default function AboutPage() {
  return (
    <div className="overflow-x-hidden"> {/* Prevent horizontal scroll on mobile */}
      
      {/* Hero Section */}
      <section className="bg-muted/50 py-12 md:py-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20" />
        <div className="max-w-7xl mx-auto px-4 md:px-6 relative"> {/* Reduced px for mobile */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-lg md:text-sm font-extrabold md:font-bold text-secondary uppercase tracking-widest mb-3 md:mb-4"
            >
              About Us
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-3xl sm:text-4xl md:text-6xl font-bold text-foreground text-balance"
            >
              Building the future with skilled professionals
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-4 md:mt-6 text-base md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto"
            >
              Taj Al Rawnaq Technical Services LLC is a Dubai-based workforce
              management company that provides skilled technical professionals to
              leading organizations across the UAE.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Why Choose Us Stats */}
      <section className="bg-background py-10 md:py-16 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
            {[
              { icon: Users, value: "500+", label: "Skilled Workers" },
              { icon: Building2, value: "50+", label: "Client Companies" },
              { icon: Briefcase, value: "9+", label: "Service Categories" },
              { icon: Award, value: "100%", label: "Licensed & Certified" },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="text-center p-4 md:p-6 rounded-2xl bg-muted/50 border border-border hover:border-primary/20 hover:shadow-lg transition-all duration-300"
              >
                <div className="inline-flex items-center justify-center h-10 w-10 md:h-12 md:w-12 rounded-xl bg-primary/5 mb-3">
                  <stat.icon className="h-5 w-5 md:h-6 md:w-6 text-primary" />
                </div>
                <p className="text-2xl md:text-3xl font-bold text-primary">{stat.value}</p>
                <p className="mt-1 text-xs md:text-sm text-muted-foreground">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Company Details - RESPONSIVE CENTERED */}
      <section className="bg-muted/30 py-12 md:py-16 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-[300px] md:w-[500px] h-[300px] md:h-[500px] bg-primary/3 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />

        <div className="max-w-7xl mx-auto px-4 md:px-6 relative">
          <div className="grid lg:grid-cols-2 gap-10 md:gap-16 items-center">
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              // MOBILE: text-center, DESKTOP: text-left
              className="text-center lg:text-left"
            >
              <p className="text-xs md:text-sm font-medium text-secondary uppercase tracking-widest mb-3">
                Company Details
              </p>
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-6 md:mb-8 text-balance">
                Registered & licensed in Dubai
              </h2>
              
              <motion.div
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="bg-background border border-border rounded-2xl overflow-hidden shadow-sm"
              >
                {companyInfo.map((item) => (
                  <motion.div
                    key={item.label}
                    variants={itemVariants}
                    // MOBILE: flex-col (stacked) & items-center (centered)
                    // DESKTOP: flex-row (side-by-side) & items-start (aligned left)
                    className="flex flex-col sm:flex-row items-center sm:items-start gap-2 sm:gap-4 px-6 py-4 border-b border-border last:border-b-0 hover:bg-muted/30 transition-colors"
                  >
                    <span className="text-sm font-medium text-muted-foreground sm:w-40 shrink-0 text-center sm:text-left">
                      {item.label}
                    </span>
                    <span className="text-sm text-foreground font-medium text-center sm:text-left">
                      {item.value}
                    </span>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="flex justify-center"
            >
              <motion.div
                whileHover={{ y: -6, transition: { duration: 0.3 } }}
                className="bg-background border border-border rounded-2xl p-6 md:p-10 shadow-lg shadow-primary/5 w-full max-w-md"
              >
                <div className="flex justify-center">
                  <Image
                    src="/logo2.avif"
                    alt="TRTS Company Logo"
                    width={280}
                    height={191}
                    style={{ width: "auto", height: "auto" }}
                    className="rounded-xl object-contain"
                    unoptimized
                  />
                </div>
                <div className="mt-6 text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Building2 className="h-4 w-4 text-primary" />
                    <p className="text-lg font-bold text-primary">
                      TAJ AL RAWNAQ
                    </p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Technical Services LLC
                  </p>
                  <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted text-xs text-muted-foreground border border-border">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                    Est. 2025 | Dubai, UAE
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-background py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="grid md:grid-cols-2 gap-6 md:gap-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              whileHover={{ y: -4, transition: { duration: 0.3 } }}
              // Already centered flex-col
              className="bg-muted/50 border border-border rounded-2xl p-6 md:p-8 hover:border-primary/20 hover:shadow-lg transition-all duration-300 flex flex-col items-center text-center"
            >
              <div className="flex items-center justify-center h-12 w-12 md:h-14 md:w-14 rounded-xl bg-primary/10 border border-primary/10 mb-5 md:mb-6">
                <Target className="h-6 w-6 md:h-7 md:w-7 text-primary" />
              </div>
              <h3 className="text-lg md:text-xl font-bold text-foreground mb-3">
                Our Mission
              </h3>
              <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                To be the most trusted workforce management partner in the UAE by
                providing skilled, reliable, and professionally managed technical
                teams to our clients, while ensuring fair treatment and growth
                opportunities for every worker.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              whileHover={{ y: -4, transition: { duration: 0.3 } }}
              className="bg-muted/50 border border-border rounded-2xl p-6 md:p-8 hover:border-secondary/20 hover:shadow-lg transition-all duration-300 flex flex-col items-center text-center"
            >
              <div className="flex items-center justify-center h-12 w-12 md:h-14 md:w-14 rounded-xl bg-secondary/10 border border-secondary/10 mb-5 md:mb-6">
                <Eye className="h-6 w-6 md:h-7 md:w-7 text-secondary" />
              </div>
              <h3 className="text-lg md:text-xl font-bold text-foreground mb-3">
                Our Vision
              </h3>
              <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                To become the leading technical staffing and services company in
                the GCC region, recognized for excellence in workforce
                management, operational transparency, and commitment to quality
                in every project we undertake.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-background py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10 md:mb-16"
          >
            <p className="text-xs md:text-lg font-extrabold text-secondary uppercase tracking-widest mb-3">
              Our Values
            </p>
            <h2 className="text-2xl md:text-4xl font-bold text-foreground text-balance">
              What drives us forward
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  delay: index * 0.1,
                  duration: 0.6,
                }}
                whileHover={{ y: -6, transition: { duration: 0.3 } }}
                className="text-center p-6 md:p-8 rounded-2xl bg-muted/50 border border-border hover:border-primary/20 hover:shadow-lg transition-all duration-300 group"
              >
                <div className="inline-flex items-center justify-center h-14 w-14 md:h-16 md:w-16 rounded-2xl bg-primary/5 border border-primary/10 mb-5 group-hover:bg-primary/10 transition-colors">
                  <value.icon className="h-7 w-7 md:h-8 md:w-8 text-primary transition-transform duration-300 group-hover:scale-110" />
                </div>
                <h3 className="font-semibold text-foreground text-lg mb-2 group-hover:text-primary transition-colors">
                  {value.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}