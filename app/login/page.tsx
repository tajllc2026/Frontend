"use client";

import React from "react";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/providers/auth-provider";
import { authApi } from "@/lib/api";
import { toast } from "sonner";
import {
  Eye,
  EyeOff,
  ArrowLeft,
  Lock,
  Mail,
  Shield,
  Users,
  Building2,
  CheckCircle2,
} from "lucide-react";

const features = [
  { icon: Users, text: "Manage 500+ workers across UAE" },
  { icon: Building2, text: "Track company assignments" },
  { icon: Shield, text: "Secure payment management" },
];

export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, isLoading, user } = useAuth();

  // If user is already authenticated (e.g. navigating to /login directly), redirect away
  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      const hasOverview = user.role === "ADMIN" || (user.Permissions || []).includes("COMPANY_OVERVIEW");
      router.replace(hasOverview ? "/dashboard" : "/dashboard/welcome");
    }
  }, [isLoading, isAuthenticated, user, router]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const [shakePassword, setShakePassword] = useState(false);

  const loginMutation = useMutation({
    mutationFn: () => authApi.login({ email, password }),
    onSuccess: (response) => {
      login(response.data.user, response.data.accessToken, response.data.refreshToken);
      toast.success(`Welcome back, ${response.data.user.name}!`);
      const hasOverview = response.data.user.role === "ADMIN" || (response.data.user.Permissions || []).includes("COMPANY_OVERVIEW");
      router.replace(hasOverview ? "/dashboard" : "/dashboard/welcome");
    },
    onError: () => {
      toast.error("Invalid email or password. Please try again.");
      setPassword("");
      setShakePassword(true);
      setTimeout(() => setShakePassword(false), 600);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate();
  };

  return (
    <div className="min-h-screen lg:min-h-screen flex ">
      {/* Left panel - Premium Brand Showcase */}
      <div className="hidden lg:flex lg:w-[45%] bg-primary relative items-center justify-center overflow-hidden ">
        {/* Animated background elements */}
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
            {features.map((feature, i) => (
              <motion.div
                key={feature.text}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + i * 0.1, duration: 0.5 }}
                className="flex items-center gap-3"
              >
                <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-primary-foreground/10 border border-primary-foreground/10">
                  <feature.icon className="h-4 w-4 text-secondary" />
                </div>
                <p className="text-sm text-primary-foreground/70">
                  {feature.text}
                </p>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-12 pt-8 border-t border-primary-foreground/10"
          >
            <p className="text-xs text-primary-foreground/40">
              Workforce management portal for administrators and employees.
              Licensed under the Department of Economic Development, Dubai.
            </p>
          </motion.div>
        </motion.div>
      </div>

      {/* Right panel - Login form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8 bg-background relative ">
        

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md relative"
        >
          <div className="mb-10">


            <Link
              href="/"
              className="inline-flex items-center gap-2 text-base md:text-sm text-gray-500 md:text-muted-foreground hover:text-foreground transition-colors mb-10 group"
              >
              <motion.span whileHover={{ x: -3 }} className="inline-flex">
                <ArrowLeft className="h-4 w-4" />
              </motion.span>
              Back to Home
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
                  <Lock className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-foreground">
                    Welcome Back
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Sign in to access your portal
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          <motion.form
            onSubmit={handleSubmit}
            className="flex flex-col gap-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="email" className="text-foreground text-sm font-medium">
                Email Address
              </Label>
              <div
                className={`relative rounded-xl transition-all duration-300 ${
                  focused === "email"
                    ? "ring-2 ring-primary/20"
                    : ""
                }`}
              >
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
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
            </div>

            <div className="flex flex-col gap-2">
              <Label
                htmlFor="password"
                className="text-foreground text-sm font-medium"
              >
                Password
              </Label>
              <motion.div
                animate={
                  shakePassword
                    ? { x: [0, -10, 10, -10, 10, -5, 5, 0] }
                    : { x: 0 }
                }
                transition={{ duration: 0.5, ease: "easeInOut" }}
                className={`relative rounded-xl transition-all duration-300 ${
                  focused === "password"
                    ? "ring-2 ring-primary/20"
                    : shakePassword
                    ? "ring-2 ring-destructive/40"
                    : ""
                }`}
              >
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocused("password")}
                  onBlur={() => setFocused(null)}
                  required
                  className="h-12 pl-10 pr-10 rounded-xl border-border"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={showPassword ? "hide" : "show"}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.15 }}
                      className="block"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </motion.span>
                  </AnimatePresence>
                </button>
              </motion.div>
            </div>

            <div className="flex justify-end -mt-1">
              <Link
                href="/forgot-password"
                className="text-sm text-primary hover:text-primary/80 transition-colors font-medium"
              >
                Forgot Password?
              </Link>
            </div>

            <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
              <Button
                type="submit"
                size="lg"
                disabled={loginMutation.isPending}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-12 rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25 transition-all duration-300 mt-2"
              >
                <AnimatePresence mode="wait">
                  {loginMutation.isPending ? (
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
                      Signing in...
                    </motion.span>
                  ) : (
                    <motion.span
                      key="submit"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      Sign In
                    </motion.span>
                  )}
                </AnimatePresence>
              </Button>
            </motion.div>
          </motion.form>
        </motion.div>
      </div>
    </div>
  );
}
