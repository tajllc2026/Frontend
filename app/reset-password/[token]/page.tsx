"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authApi } from "@/lib/api";
import { toast } from "sonner";
import {
  ArrowLeft,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  KeyRound,
} from "lucide-react";

export default function ResetPasswordPage() {
  const params = useParams();
  const token = params.token as string;

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // Password strength indicators
  const passwordChecks = {
    minLength: newPassword.length >= 8,
    hasUpper: /[A-Z]/.test(newPassword),
    hasLower: /[a-z]/.test(newPassword),
    hasNumber: /[0-9]/.test(newPassword),
    hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(newPassword),
  };

  const strengthScore = Object.values(passwordChecks).filter(Boolean).length;

  const getStrengthLabel = () => {
    if (strengthScore <= 1) return { label: "Weak", color: "bg-red-500" };
    if (strengthScore <= 2) return { label: "Fair", color: "bg-orange-500" };
    if (strengthScore <= 3) return { label: "Good", color: "bg-amber-500" };
    if (strengthScore <= 4) return { label: "Strong", color: "bg-emerald-500" };
    return { label: "Excellent", color: "bg-emerald-600" };
  };

  const passwordsMatch =
    confirmPassword.length > 0 && newPassword === confirmPassword;
  const passwordsMismatch =
    confirmPassword.length > 0 && newPassword !== confirmPassword;

  const resetMutation = useMutation({
    mutationFn: () => authApi.resetPassword(token, newPassword),
    onSuccess: () => {
      setIsSuccess(true);
      toast.success("Password reset successfully!");
    },
    onError: () => {
      toast.error(
        "Failed to reset password. The link may have expired. Please request a new one."
      );
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    if (strengthScore < 3) {
      toast.error("Please use a stronger password.");
      return;
    }
    resetMutation.mutate();
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel - Brand Showcase */}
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
                <ShieldCheck className="h-4 w-4 text-secondary" />
              </div>
              <p className="text-sm text-primary-foreground/70">
                Create a strong, unique password
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-primary-foreground/10 border border-primary-foreground/10">
                <Lock className="h-4 w-4 text-secondary" />
              </div>
              <p className="text-sm text-primary-foreground/70">
                Your account security is our priority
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
              Use a combination of uppercase, lowercase, numbers, and special
              characters for maximum security.
            </p>
          </motion.div>
        </motion.div>
      </div>

      {/* Right panel - Reset Password form */}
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
                    Reset Password
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Create a new password for your account
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          <AnimatePresence mode="wait">
            {!isSuccess ? (
              <motion.form
                key="form"
                onSubmit={handleSubmit}
                className="flex flex-col gap-5"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                {/* New Password */}
                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="new-password"
                    className="text-foreground text-sm font-medium"
                  >
                    New Password
                  </Label>
                  <div
                    className={`relative rounded-xl transition-all duration-300 ${
                      focused === "new"
                        ? "ring-2 ring-primary/20"
                        : ""
                    }`}
                  >
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="new-password"
                      type={showNewPassword ? "text" : "password"}
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      onFocus={() => setFocused("new")}
                      onBlur={() => setFocused(null)}
                      required
                      className="h-12 pl-10 pr-10 rounded-xl border-border"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={
                        showNewPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showNewPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {/* Password Strength Bar */}
                  {newPassword.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="flex flex-col gap-2 mt-1"
                    >
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <motion.div
                              key={i}
                              className={`flex-1 rounded-full transition-colors duration-300 ${
                                i <= strengthScore
                                  ? getStrengthLabel().color
                                  : "bg-muted"
                              }`}
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: i <= strengthScore ? 1 : 0 }}
                              transition={{ delay: i * 0.05, duration: 0.2 }}
                            />
                          ))}
                        </div>
                        <span
                          className={`text-xs font-medium ${
                            strengthScore <= 1
                              ? "text-red-500"
                              : strengthScore <= 2
                              ? "text-orange-500"
                              : strengthScore <= 3
                              ? "text-amber-500"
                              : "text-emerald-500"
                          }`}
                        >
                          {getStrengthLabel().label}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-1">
                        {[
                          {
                            check: passwordChecks.minLength,
                            text: "8+ characters",
                          },
                          {
                            check: passwordChecks.hasUpper,
                            text: "Uppercase",
                          },
                          {
                            check: passwordChecks.hasLower,
                            text: "Lowercase",
                          },
                          {
                            check: passwordChecks.hasNumber,
                            text: "Number",
                          },
                          {
                            check: passwordChecks.hasSpecial,
                            text: "Special char",
                          },
                        ].map((item) => (
                          <div
                            key={item.text}
                            className={`flex items-center gap-1.5 text-xs transition-colors ${
                              item.check
                                ? "text-emerald-600"
                                : "text-muted-foreground"
                            }`}
                          >
                            <CheckCircle2
                              className={`h-3 w-3 ${
                                item.check ? "opacity-100" : "opacity-30"
                              }`}
                            />
                            {item.text}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="confirm-password"
                    className="text-foreground text-sm font-medium"
                  >
                    Confirm Password
                  </Label>
                  <div
                    className={`relative rounded-xl transition-all duration-300 ${
                      focused === "confirm"
                        ? "ring-2 ring-primary/20"
                        : passwordsMismatch
                        ? "ring-2 ring-destructive/40"
                        : passwordsMatch
                        ? "ring-2 ring-emerald-500/30"
                        : ""
                    }`}
                  >
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      onFocus={() => setFocused("confirm")}
                      onBlur={() => setFocused(null)}
                      required
                      className="h-12 pl-10 pr-10 rounded-xl border-border"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {passwordsMismatch && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-xs text-destructive mt-0.5"
                    >
                      Passwords do not match
                    </motion.p>
                  )}
                  {passwordsMatch && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-xs text-emerald-600 mt-0.5 flex items-center gap-1"
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      Passwords match
                    </motion.p>
                  )}
                </div>

                <motion.div
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  <Button
                    type="submit"
                    size="lg"
                    disabled={
                      resetMutation.isPending ||
                      !passwordsMatch ||
                      strengthScore < 3
                    }
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-12 rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25 transition-all duration-300 mt-2 disabled:opacity-50"
                  >
                    <AnimatePresence mode="wait">
                      {resetMutation.isPending ? (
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
                          Resetting...
                        </motion.span>
                      ) : (
                        <motion.span
                          key="submit"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex items-center gap-2"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Reset Password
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
                    Password Reset Successful
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
                    Your password has been changed successfully. You can now sign
                    in with your new password.
                  </p>
                </div>

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full max-w-xs mt-2"
                >
                  <Link href="/login">
                    <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-12 rounded-xl shadow-lg shadow-primary/20">
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Go to Login
                    </Button>
                  </Link>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
