"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Mail, Phone, MapPin, Clock, Send, Loader2 } from "lucide-react";
import { Variants } from "motion/react";
import apiClient from "@/lib/axios";
import axios from "axios";

const contactInfo = [
  {
    icon: MapPin,
    title: "Address",
    details: ["Office Building, Onyx, Nog-06-184 Al Khabeesi, P.O. Box No. 1919233, Dubai, UAE"],
  },
  {
    icon: Phone,
    title: "Phone",
    details: ["(Dubai)+971589045386 ", "(Dubai)+971542744413"],
  },
  {
    icon: Mail,
    title: "Email",
    details: ["tajllc2025@gmail.com"],
  },
  {
    icon: Clock,
    title: "Working Hours",
    details: ["Sat - Thu: 9:00 AM - 6:00 PM", "Fri : closed"],
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    const form = e.target as HTMLFormElement;
    const firstName = (form.querySelector("#firstName") as HTMLInputElement).value.trim();
    const lastName = (form.querySelector("#lastName") as HTMLInputElement).value.trim();
    const email = (form.querySelector("#email") as HTMLInputElement).value.trim();
    const phone = (form.querySelector("#phone") as HTMLInputElement).value.trim();
    const purpose = (form.querySelector("#purpose") as HTMLInputElement).value.trim();
    const message = (form.querySelector("#message") as HTMLTextAreaElement).value.trim();

    try {
      await apiClient.post("/contact/sendEmail", {
        Name: `${firstName} ${lastName}`,
        Email: email,
        Phone: phone,
        Purpose: purpose || undefined,
        message: message,
      });

      toast.success("Message sent successfully! We will get back to you soon.");
      form.reset();
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const msg = error.response?.data?.message || "Failed to send message. Please try again.";
        toast.error(msg);
      } else {
        toast.error("Something went wrong. Please try again later.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-muted/50 py-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20" />
        <div className="max-w-7xl mx-auto px-6 relative ">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto text-center"
          >
            <p className="text-sm font-extrabold md:font-bold text-secondary uppercase tracking-widest mb-3 ">
              Contact
            </p>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground text-balance">
              Get in touch with us
            </h1>
            <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
              Have a question about our services or need skilled workers for
              your project? We are here to help. Reach out and our team will
              respond promptly.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content: Form (Left) & Info (Right) */}
      <section className="bg-background py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-5 gap-12 items-start">

            {/* LEFT SIDE: Contact Form (Takes up 3 columns) */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-3"
            >
              <div className="bg-muted/50 border border-border rounded-2xl p-6 md:p-8">
                <h3 className="text-xl font-bold text-foreground mb-2">
                  Send us a message
                </h3>
                <p className="text-sm text-muted-foreground mb-6">
                  Fill out the form below and we will get back to you within 24
                  hours.
                </p>
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="firstName" className="text-foreground">
                        First Name
                      </Label>
                      <Input
                        id="firstName"
                        placeholder="John"
                        required
                        className="bg-background h-11"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="lastName" className="text-foreground">
                        Last Name
                      </Label>
                      <Input
                        id="lastName"
                        placeholder="Doe"
                        required
                        className="bg-background h-11"
                      />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="email" className="text-foreground">
                        Email
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="john@company.com"
                        required
                        className="bg-background h-11"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="phone" className="text-foreground">
                        Phone
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="+971-XX-XXX-XXXX"
                        className="bg-background h-11"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="purpose" className="text-foreground">
                      Purpose
                    </Label>
                    <Input
                      id="purpose"
                      placeholder="e.g., Hiring workers, Business inquiry, Partnership..."
                      className="bg-background h-11"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="message" className="text-foreground">
                      Message
                    </Label>
                    <Textarea
                      id="message"
                      placeholder="Tell us about your requirements..."
                      rows={5}
                      required
                      className="bg-background resize-none"
                    />
                  </div>
                  <motion.div
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    <Button
                      type="submit"
                      size="lg"
                      disabled={isSubmitting}
                      className="bg-primary text-primary-foreground hover:bg-primary/90 w-full sm:w-auto h-12 px-8"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          Send Message
                          <Send className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </motion.div>
                </form>
              </div>
            </motion.div>

            {/* RIGHT SIDE: Contact Info & Map (Takes up 2 columns) */}
            <div className="lg:col-span-2">
              <motion.div
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="flex flex-col gap-5 sticky top-6"
              >
                {/* Contact Cards */}
                {contactInfo.map((item) => (
                  <motion.div
                    key={item.title}
                    variants={itemVariants}
                    whileHover={{ x: 4, transition: { duration: 0.2 } }}
                    className="flex gap-4 p-5 bg-muted/50 border border-border rounded-xl hover:border-primary/20 hover:shadow-md transition-all duration-300"
                  >
                    <div className="flex items-center justify-center h-11 w-11 rounded-xl bg-primary/5 shrink-0">
                      <item.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground text-sm mb-1">
                        {item.title}
                      </p>
                      {item.details.map((detail) => (
                        <p
                          key={detail}
                          className="text-sm text-muted-foreground"
                        >
                          {detail}
                        </p>
                      ))}
                    </div>
                  </motion.div>
                ))}

                {/* Google Map Embed */}
                <motion.div
                  variants={itemVariants}
                  className="bg-muted aspect-video lg:aspect-square overflow-hidden rounded-2xl border border-border mt-2"
                >
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3429.472657581158!2d55.334250499999996!3d25.270815799999998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e5f5d0023918a0d%3A0xea2df9014eeb9ecf!2sOnyx%20Business%20Offices!5e1!3m2!1sen!2sin!4v1774507883009!5m2!1sen!2sin"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Tajalrawanq Location"
                    className="grayscale hover:grayscale-0 transition-all duration-500"
                  />
                </motion.div>
              </motion.div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}