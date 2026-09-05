"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authApi } from "@/lib/api";
import { toast } from "sonner";
import { ArrowLeft, Mail, KeyRound, CheckCircle2, Send } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [focused, setFocused] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const forgotMutation = useMutation({
    mutationFn: () => authApi.forgotPassword(email),
    onSuccess: () => {
      setIsSubmitted(true);
      toast.success("Reset link sent! Check your email inbox.");
    },
    onError: () => {
      toast.error("Failed to send reset link. Please check your email and try again.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    forgotMutation.mutate();
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel - Brand Showcase (same as login) */}
      <div className="hidden lg:flex lg:w-[45%] bg-primary relative items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(220_60%_25%_/_0.15)_1px,transparent_1px),linear-gradient(to_bottom,hsl(220_60%_25%_/_0.15)_1px,transparent_1px)] bg-[size:3rem_3rem]" />
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-secondary/10 rounded-full blur-3xl -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-accent/10 rounded-full blur-3xl translate-y-1/2" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 px-12 max-w-md"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="mb-10"
          >
            <div className="inline-flex p-3 rounded-2xl bg-primary-foreground/10 backdrop-blur-sm border border-primary-foreground/10 shadow-2xl">
              <Image
                src="/logo1.avif"
                alt="TRTS Logo"
                width={200}
                height={137}
                style={{ width: "auto", height: "auto" }}
                className="rounded-xl"
                unoptimized
              />
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-3xl font-bold text-primary-foreground mb-2"
          >
            TAJ AL RAWNAQ
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-primary-foreground/60 text-lg mb-10"
          >
            Technical Services LLC
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="flex flex-col gap-4"
          >
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-primary-foreground/10 border border-primary-foreground/10">
                <KeyRound className="h-4 w-4 text-secondary" />
              </div>
              <p className="text-sm text-primary-foreground/70">
                Secure password recovery via email
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-primary-foreground/10 border border-primary-foreground/10">
                <Mail className="h-4 w-4 text-secondary" />
              </div>
              <p className="text-sm text-primary-foreground/70">
                Reset link sent to your registered email
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-12 pt-8 border-t border-primary-foreground/10"
          >
            <p className="text-xs text-primary-foreground/40">
              If you don&apos;t receive an email within a few minutes, check your
              spam folder or contact your system administrator.
            </p>
          </motion.div>
        </motion.div>
      </div>

      {/* Right panel - Forgot Password form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8 bg-background relative">
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md relative"
        >
          <div className="mb-10">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-base md:text-sm text-gray-500 md:text-muted-foreground hover:text-foreground transition-colors mb-10 group"
            >
              <motion.span whileHover={{ x: -3 }} className="inline-flex">
                <ArrowLeft className="h-4 w-4" />
              </motion.span>
              Back to Login
            </Link>

            {/* Mobile brand */}
            <div className="flex items-center gap-3 lg:hidden mb-8">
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
                <p className="font-bold text-sm text-primary">TAJ AL RAWNAQ</p>
                <p className="text-xs text-muted-foreground">
                  Technical Services
                </p>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="flex items-center justify-center h-11 w-11 rounded-xl bg-primary/5 border border-primary/10">
                  <KeyRound className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-foreground">
                    Forgot Password
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Enter your email to receive a reset link
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          <AnimatePresence mode="wait">
            {!isSubmitted ? (
              <motion.form
                key="form"
                onSubmit={handleSubmit}
                className="flex flex-col gap-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="forgot-email"
                    className="text-foreground text-sm font-medium"
                  >
                    Email Address
                  </Label>
                  <div
                    className={`relative rounded-xl transition-all duration-300 ${
                      focused === "email" ? "ring-2 ring-primary/20" : ""
                    }`}
                  >
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="forgot-email"
                      type="email"
                      placeholder="admin@trts.ae"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onFocus={() => setFocused("email")}
                      onBlur={() => setFocused(null)}
                      required
                      className="h-12 pl-10 rounded-xl border-border"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    We&apos;ll send a password reset link to this email address.
                  </p>
                </div>

                <motion.div
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  <Button
                    type="submit"
                    size="lg"
                    disabled={forgotMutation.isPending}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-12 rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25 transition-all duration-300 mt-2"
                  >
                    <AnimatePresence mode="wait">
                      {forgotMutation.isPending ? (
                        <motion.span
                          key="loading"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex items-center gap-2"
                        >
                          <motion.span
                            className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full"
                            animate={{ rotate: 360 }}
                            transition={{
                              repeat: Number.POSITIVE_INFINITY,
                              duration: 0.8,
                              ease: "linear",
                            }}
                          />
                          Sending...
                        </motion.span>
                      ) : (
                        <motion.span
                          key="submit"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex items-center gap-2"
                        >
                          <Send className="h-4 w-4" />
                          Send Reset Link
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </Button>
                </motion.div>
              </motion.form>
            ) : (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center text-center gap-6 py-8"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{
                    delay: 0.2,
                    type: "spring",
                    stiffness: 200,
                    damping: 15,
                  }}
                  className="flex items-center justify-center h-20 w-20 rounded-2xl bg-emerald-50 border border-emerald-100"
                >
                  <CheckCircle2 className="h-10 w-10 text-emerald-500" />
                </motion.div>

                <div>
                  <h3 className="text-xl font-bold text-foreground mb-2">
                    Check Your Email
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
                    We&apos;ve sent a password reset link to{" "}
                    <span className="font-semibold text-foreground">
                      {email}
                    </span>
                    . Click the link in the email to reset your password.
                  </p>
                </div>

                <div className="flex flex-col gap-3 w-full max-w-xs mt-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsSubmitted(false);
                      setEmail("");
                    }}
                    className="rounded-xl h-11"
                  >
                    Try a different email
                  </Button>
                  <Link href="/login">
                    <Button
                      variant="ghost"
                      className="w-full rounded-xl h-11 text-muted-foreground"
                    >
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Back to Login
                    </Button>
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
