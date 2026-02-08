"use client";

import React, { useState } from "react";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { useAuth } from "../../contexts/AuthContext";
import { ArrowRight, Check } from "lucide-react";
import Image from "next/image";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const { sendMagicCode, signInWithMagicCode } = useAuth();

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      console.log("Sending magic code to:", email);
      await sendMagicCode(email);
      console.log("Magic code sent successfully");
      setStep("code");
    } catch (err: any) {
      console.error("Failed to send magic code:", err);
      setError(
        `Failed to send magic code: ${err?.message || "Please try again."}`,
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      await signInWithMagicCode(code, email);
    } catch (err: any) {
      console.error("Sign in error:", err);
      // Show more specific error message
      if (err?.message?.includes("Invalid magic code")) {
        setError(
          "Invalid or expired code. Please try again or request a new code.",
        );
      } else if (err?.message?.includes("email")) {
        setError("Email mismatch. Please use the same email address.");
      } else {
        setError(`Sign in failed: ${err?.message || "Please try again."}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToEmail = () => {
    setStep("email");
    setCode("");
    setError("");
  };

  return (
    <div
      className="
        flex
        min-h-screen
        p-4
        bg-gradient-to-b from-background to-blue-200
        items-center justify-center
      "
    >
      <Card
        className="
          w-full max-w-md
        "
      >
        <CardHeader
          className="
            text-center
          "
        >
          <div
            className="
              flex
              mb-4
              justify-center
            "
          >
            <Image
              src="/Folderly.png"
              alt="Folderly Logo"
              width={80}
              height={80}
              className="
                "
                />
                </div>
                <CardTitle
                className="
                text-center
              "
          >
            Welcome to Folderly Translate
          </CardTitle>
          <CardDescription>
            {step === "email"
              ? "Enter your email to receive a magic sign-in code"
              : "Enter the magic code sent to your email"}
          </CardDescription>
        </CardHeader>
        <CardContent
          className="
            p-0
          "
        >
          {step === "email" ? (
            <form
              onSubmit={handleSendCode}
              className="
                space-y-4
              "
            >
              <div>
                <Input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                />
              </div>
              {error && (
                <div
                  className="
                    p-3
                    text-sm text-red-600
                    bg-red-50
                    rounded-md
                  "
                >
                  {error}
                </div>
              )}
              <Button
                type="submit"
                disabled={isLoading || !email.trim()}
                className="
                  w-full
                "
              >
                {isLoading ? "Sending..." : "Send Magic Code"}
              </Button>
            </form>
          ) : (
            <form
              onSubmit={handleSignIn}
              className="
                space-y-4
              "
            >
              <div>
                <div
                  className="
                    mb-2
                    text-sm text-muted-foreground
                  "
                >
                  Code sent to:{" "}
                  <span
                    className="
                      font-medium
                    "
                  >
                    {email}
                  </span>
                </div>
                <Input
                  type="text"
                  placeholder="Enter your magic code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                  disabled={isLoading}
                  autoFocus
                />
              </div>
              {error && (
                <div
                  className="
                    p-3
                    text-sm text-red-600
                    bg-red-50
                    rounded-md
                  "
                >
                  {error}
                </div>
              )}
              <div
                className="
                  space-y-2
                "
              >
                <Button
                  type="submit"
                  disabled={isLoading || !code.trim()}
                  className="
                    w-full
                  "
                >
                  {isLoading ? "Signing in..." : "Sign in"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleBackToEmail}
                  disabled={isLoading}
                  className="
                    w-full
                  "
                >
                  Back to Email
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
