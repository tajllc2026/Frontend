"use client";

import { motion } from "motion/react";
import { ClipboardCheck, Users, Building, CreditCard } from "lucide-react";

const steps = [
  {
    icon: ClipboardCheck,
    step: "01",
    title: "Requirement Analysis",
    description:
      "We understand your project needs, workforce requirements, and timelines to create the perfect staffing plan.",
    color: "primary",
  },
  {
    icon: Users,
    step: "02",
    title: "Worker Deployment",
    description:
      "Our skilled professionals are carefully matched and deployed to your project sites across the UAE.",
    color: "secondary",
  },
  {
    icon: Building,
    step: "03",
    title: "On-Site Management",
    description:
      "We ensure quality supervision, compliance, and continuous performance monitoring at your facilities.",
    color: "primary",
  },
  {
    icon: CreditCard,
    step: "04",
    title: "Payment Management",
    description:
      "Transparent payroll processing and invoicing ensures smooth financial operations for all parties.",
    color: "secondary",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

export function HowItWorksSection() {
  return (
    <section className="bg-background py-14 relative overflow-hidden">
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-secondary/3 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

      <div className="max-w-7xl mx-auto px-6 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="text-sm font-medium text-secondary uppercase tracking-widest mb-3">
            Our Process
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground text-balance">
            How It Works
          </h2>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto leading-relaxed">
            A streamlined four-step process to get skilled professionals working
            on your projects.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {steps.map((step, index) => (
            <motion.div
              key={step.step}
              variants={cardVariants}
              whileHover={{ y: -6, transition: { duration: 0.25 } }}
              className="relative text-center group"
            >
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-10 left-[60%] w-[80%] border-t-2 border-dashed border-border" />
              )}
              <div className="relative inline-flex items-center justify-center h-20 w-20 rounded-2xl bg-primary/5 border border-primary/10 mb-6 group-hover:bg-primary/10 group-hover:border-primary/20 transition-all duration-300">
                <step.icon className="h-8 w-8 text-primary transition-transform duration-300 group-hover:scale-110" />
                <motion.span
                  className="absolute -top-2 -right-2 h-7 w-7 rounded-full bg-secondary text-secondary-foreground text-xs font-bold flex items-center justify-center shadow-lg"
                  whileHover={{ scale: 1.2 }}
                >
                  {step.step}
                </motion.span>
              </div>
              <h3 className="font-semibold text-foreground text-lg mb-2 group-hover:text-primary transition-colors">
                {step.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {step.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
