"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/services/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/Card";
import { Footer } from "@/components/layout/Footer";
import { ArrowLeft } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address").min(1, "Email is required"),
  password: z.string().min(1, "Password is required"),
});

type LoginSchemaValues = z.infer<typeof loginSchema>;

function LoginFormContent() {
  const { login, isAuthenticated } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // If already authenticated, redirect straight to dashboard
    if (isAuthenticated) {
      router.push("/dashboard");
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    // Show session expired notification if redirect from expiry interceptor
    if (searchParams.get("expired") === "true") {
      toast.warning("Your session has expired. Please log in again.");
    }
  }, [searchParams]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginSchemaValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginSchemaValues) => {
    setIsSubmitting(true);
    try {
      const response = await api.post("/api/auth/login", {
        email: data.email.trim(),
        password: data.password,
      });

      const { token, expiresAt, userId, email, role } = response.data;
      
      toast.success("Welcome back! Logged in successfully.");
      login(token, expiresAt, userId, email, role);
    } catch (error: any) {
      console.error(error);
      const message = error.response?.data?.message || "Invalid credentials or network error.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Top Navbar Header */}
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="container mx-auto flex h-16 items-center px-4 sm:px-6 lg:px-8">
          <a
            href="/"
            className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Website
          </a>
        </div>
      </header>

      {/* Centered Login Card */}
      <main className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Card className="shadow-lg border-slate-200">
            <CardHeader className="space-y-1 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600 text-white font-bold text-xl mb-2">
                L
              </div>
              <CardTitle className="text-2xl font-bold tracking-tight">Portal Log In</CardTitle>
              <CardDescription>
                Enter your credentials to access the LeadFlow CRM.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email Address</Label>
                  <div className="relative">
                    <Input
                      id="email"
                      type="email"
                      placeholder="name@example.com"
                      error={!!errors.email}
                      {...register("email")}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-xs text-destructive">{errors.email.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                  </div>
                  <div className="relative">
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      error={!!errors.password}
                      {...register("password")}
                    />
                  </div>
                  {errors.password && (
                    <p className="text-xs text-destructive">{errors.password.message}</p>
                  )}
                </div>

                <Button type="submit" className="w-full cursor-pointer mt-2 font-semibold" isLoading={isSubmitting}>
                  Log In
                </Button>
              </form>
            </CardContent>
            <CardFooter className="flex flex-col gap-2 bg-slate-50 border-t border-slate-100 p-4 rounded-b-lg">
              <div className="text-xs text-slate-500 text-center">
                <span>Default Admin: admin@example.com / Admin@12345</span>
                <br />
                <span>Default Member: member@example.com / Member@12345</span>
              </div>
            </CardFooter>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen w-screen items-center justify-center bg-slate-50">
          <svg className="animate-spin h-8 w-8 text-brand-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
