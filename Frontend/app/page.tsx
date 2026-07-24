"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { api } from "@/services/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Footer } from "@/components/layout/Footer";
import { ShieldCheck, Target, TrendingUp, Sparkles, MessageSquare, Building2, User } from "lucide-react";

const leadFormSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(100, "Must be under 100 characters"),
  lastName: z.string().max(100, "Must be under 100 characters").optional().or(z.literal("")),
  email: z.string().email("Please enter a valid email address").max(150, "Must be under 150 characters"),
  phone: z.string().max(20, "Must be under 20 characters").optional().or(z.literal("")),
  company: z.string().max(150, "Must be under 150 characters").optional().or(z.literal("")),
  message: z.string().optional().or(z.literal("")),
});

type LeadFormValues = z.infer<typeof leadFormSchema>;

export default function LandingPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      company: "",
      message: "",
    },
  });

  const onSubmit = async (data: LeadFormValues) => {
    setIsSubmitting(true);
    try {
      // Clean up empty optional values before sending
      const payload = {
        firstName: data.firstName.trim(),
        lastName: data.lastName?.trim() || null,
        email: data.email.trim().toLowerCase(),
        phone: data.phone?.trim() || null,
        company: data.company?.trim() || null,
        message: data.message?.trim() || null,
      };

      await api.post("/api/leads", payload);
      toast.success("Lead submitted successfully! Our team will contact you soon.");
      reset();
    } catch (error: any) {
      console.error(error);
      const msg = error.response?.data?.message || "Failed to submit lead. Please try again.";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Header / Nav */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white font-bold">
              L
            </div>
            <span className="font-bold text-slate-900">LeadFlow CRM</span>
          </div>
          <div>
            <a
              href="/login"
              className="inline-flex h-9 items-center justify-center rounded-md bg-brand-600 px-4 text-sm font-medium text-white shadow hover:bg-brand-700 transition-colors cursor-pointer"
            >
              Sign In to Portal
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-white py-16 md:py-24 border-b border-slate-200">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
            <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
              <div className="space-y-6">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-brand-700">
                  <Sparkles className="h-3.5 w-3.5" /> Introducing LeadFlow CRM
                </span>
                <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl md:text-6xl">
                  Scale your sales pipeline with <span className="text-brand-600">precision</span>
                </h1>
                <p className="text-lg text-slate-600 max-w-lg leading-relaxed">
                  Streamline sales pipelines, assign leads instantly, and track client interactions in one consolidated, professional dashboard.
                </p>
                <div className="flex flex-wrap gap-4 pt-2">
                  <a
                    href="#lead-capture"
                    className="inline-flex h-11 items-center justify-center rounded-md bg-brand-600 px-6 font-medium text-white shadow hover:bg-brand-700 transition-colors cursor-pointer"
                  >
                    Get Started
                  </a>
                  <a
                    href="#about"
                    className="inline-flex h-11 items-center justify-center rounded-md border border-slate-200 bg-white px-6 font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Learn More
                  </a>
                </div>
              </div>
              <div className="hidden lg:block relative">
                <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-500 opacity-20 blur-lg"></div>
                <div className="relative rounded-xl border border-slate-200 bg-slate-50 p-6 shadow-xl">
                  <div className="flex items-center gap-2 border-b border-slate-200 pb-4 mb-4">
                    <div className="h-3 w-3 rounded-full bg-red-400"></div>
                    <div className="h-3 w-3 rounded-full bg-yellow-400"></div>
                    <div className="h-3 w-3 rounded-full bg-green-400"></div>
                    <div className="h-4 w-40 rounded bg-slate-200 ml-4"></div>
                  </div>
                  <div className="space-y-3">
                    <div className="h-8 rounded bg-white shadow-sm border border-slate-100 flex items-center px-3 justify-between">
                      <div className="h-2.5 w-24 rounded bg-slate-200"></div>
                      <div className="h-4 w-12 rounded bg-green-100 text-[10px] text-green-700 font-semibold flex items-center justify-center">Won</div>
                    </div>
                    <div className="h-8 rounded bg-white shadow-sm border border-slate-100 flex items-center px-3 justify-between">
                      <div className="h-2.5 w-28 rounded bg-slate-200"></div>
                      <div className="h-4 w-16 rounded bg-blue-100 text-[10px] text-blue-700 font-semibold flex items-center justify-center">Contacted</div>
                    </div>
                    <div className="h-8 rounded bg-white shadow-sm border border-slate-100 flex items-center px-3 justify-between">
                      <div className="h-2.5 w-32 rounded bg-slate-200"></div>
                      <div className="h-4 w-12 rounded bg-yellow-100 text-[10px] text-yellow-700 font-semibold flex items-center justify-center">New</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="py-16 md:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
            <div className="text-center space-y-3 mb-16">
              <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">Engineered for Success</h2>
              <p className="text-slate-600 max-w-2xl mx-auto">
                Modern tools to organize, track, and close your sales prospects efficiently.
              </p>
            </div>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-brand-600">
                  <Target className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">Lead Capture Pipeline</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Deploy interactive lead forms on your public sites to automatically funnel new prospects directly into the CRM database.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-brand-600">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">Role-Based Access</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Keep workflows organized by routing permissions: Admins control lead assignments and settings, while Members manage their queues.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-brand-600">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">Interactive Activity Timelines</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Log status transitions, notes, and tasks chronologically, providing teams with details on every interaction.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Lead Capture Form Section */}
        <section id="lead-capture" className="bg-slate-100 py-16 md:py-24 border-t border-slate-200">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-xl">
            <Card className="shadow-lg border-slate-200">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl font-bold">Request a Consultation</CardTitle>
                <CardDescription>
                  Fill out the form below and an account representative will contact you.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="firstName">First Name *</Label>
                      <div className="relative">
                        <Input
                          id="firstName"
                          placeholder="John"
                          error={!!errors.firstName}
                          {...register("firstName")}
                        />
                      </div>
                      {errors.firstName && (
                        <p className="text-xs text-destructive">{errors.firstName.message}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        placeholder="Doe"
                        error={!!errors.lastName}
                        {...register("lastName")}
                      />
                      {errors.lastName && (
                        <p className="text-xs text-destructive">{errors.lastName.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="john.doe@example.com"
                      error={!!errors.email}
                      {...register("email")}
                    />
                    {errors.email && (
                      <p className="text-xs text-destructive">{errors.email.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      error={!!errors.phone}
                      {...register("phone")}
                    />
                    {errors.phone && (
                      <p className="text-xs text-destructive">{errors.phone.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="company">Company</Label>
                    <div className="relative">
                      <Input
                        id="company"
                        placeholder="Acme Corp"
                        error={!!errors.company}
                        {...register("company")}
                      />
                    </div>
                    {errors.company && (
                      <p className="text-xs text-destructive">{errors.company.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="message">Message / Details</Label>
                    <textarea
                      id="message"
                      rows={4}
                      placeholder="Tell us about your requirements..."
                      className="flex w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                      {...register("message")}
                    />
                    {errors.message && (
                      <p className="text-xs text-destructive">{errors.message.message}</p>
                    )}
                  </div>

                  <Button type="submit" className="w-full cursor-pointer font-semibold" isLoading={isSubmitting}>
                    Submit Request
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
