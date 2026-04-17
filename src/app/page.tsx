"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Activity,
  TrendingDown,
  Shield,
  BarChart3,
  Users,
  Lightbulb,
  ArrowRight,
  CheckCircle,
  GraduationCap,
} from "lucide-react";
import { motion } from "framer-motion";


// Animation variants
const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background relative overflow-x-hidden">
      {/* Navigation */}
      <nav className="border-b border-border/40 backdrop-blur-md bg-background/80 fixed top-0 w-full z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary shadow-lg shadow-primary/20">
                <Activity className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-semibold text-lg tracking-tight">
                ChurnGuard
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/auth/login">
                <Button variant="ghost" className="hover:bg-primary/5">
                  Sign in
                </Button>
              </Link>
              <Link href="/auth/sign-up">
                <Button className="shadow-lg shadow-primary/20">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center pt-16 overflow-hidden bg-slate-50">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-background z-10" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 w-full">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                New: Advanced Risk Analysis Engine
              </div>
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-balance mb-6 text-foreground">
                Predict Customer Exit.{" "}
                <span className="text-primary block sm:inline">
                  Ensure Success.
                </span>
              </h1>
              <p className="mt-6 text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto text-pretty">
                ChurnGuard identifies at-risk customers before they churn. Analyze engagement,
                usage patterns, and support interactions to improve customer retention.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link href="/auth/sign-up" className="w-full sm:w-auto">
                <Button size="lg" className="w-full gap-2 h-12 text-base shadow-xl shadow-primary/20 hover:scale-105 transition-transform duration-200">
                  Start Free Trial
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.8 }}
              className="mt-6 text-sm text-muted-foreground"
            >
              14-day free trial. No credit card required.
            </motion.p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 border-y border-border/50 bg-muted/20 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {[
              { value: "40%", label: "Exit Reduction" },
              { value: "500+", label: "Institutions Trust Us" },
              { value: "2M+", label: "Customers Analyzed" },
              { value: "98%", label: "Prediction Accuracy" },
            ].map((stat) => (
              <motion.div
                key={stat.label}
                variants={fadeInUp}
                className="text-center group hover:bg-background/50 p-4 rounded-xl transition-colors duration-300"
              >
                <p className="text-4xl lg:text-5xl font-bold text-primary tracking-tight mb-2 group-hover:scale-110 transition-transform duration-300">
                  {stat.value}
                </p>
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 lg:py-32 relative">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-3xl -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl lg:text-5xl font-bold tracking-tight mb-6">
              Stop <span className="text-primary">Customer Churn</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Advanced tools to predict and prevent churn across your entire customer base,
              powered by our intelligent behavioral engine.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: TrendingDown,
                title: "Churn Prediction",
                description:
                  "AI-powered risk scoring analyzes customer behavior patterns to predict churn before it happens.",
              },
              {
                icon: BarChart3,
                title: "Engagement Insights",
                description:
                  "Track session frequency, tool adoption, and support interactions in real-time.",
              },
              {
                icon: Shield,
                title: "Retention Guard",
                description:
                  "Instant alerts when a high-value customer shows signs of dissatisfaction or reduced activity.",
              },
              {
                icon: Lightbulb,
                title: "Smart Recommendations",
                description:
                  "Get actionable retention strategies tailored to each customer's specific situation.",
              },
              {
                icon: Users,
                title: "Customer Management",
                description:
                  "Organize and track all your customers with comprehensive profiles and history.",
              },
              {
                icon: Activity,
                title: "Real-time Dashboard",
                description:
                  "Monitor your entire customer base health with intuitive visualizations and alerts.",
              },
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="p-8 rounded-2xl border border-border bg-card hover:bg-accent/5 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary mb-6 ring-1 ring-primary/20">
                  <feature.icon className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 lg:py-32 bg-muted/30 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl lg:text-4xl font-bold">How It Works</h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Get started in minutes with our simple 3-step process
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-12">
            {[
              {
                step: "1",
                title: "Add Your Customers",
                description:
                  "Import your customer data or add them manually. We'll start analyzing their behavior immediately.",
              },
              {
                step: "2",
                title: "Monitor & Analyze",
                description:
                  "Our AI analyzes engagement patterns, support interactions, and feature usage to calculate churn risk.",
              },
              {
                step: "3",
                title: "Take Action",
                description:
                  "Receive personalized retention recommendations and take proactive steps to keep your customers.",
              },
            ].map((step, index) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.2 }}
                className="text-center relative"
              >
                <div className="relative mb-6 mx-auto w-20 h-20">
                  <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping opacity-20" />
                  <div className="relative flex h-full w-full items-center justify-center rounded-full bg-primary text-primary-foreground text-3xl font-bold shadow-lg">
                    {step.step}
                  </div>
                </div>
                <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
                {index < 2 && (
                  <div className="hidden md:block absolute top-10 right-0 left-1/2 translate-x-[60%] w-[60%] border-t-2 border-dashed border-border -z-10" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-3xl lg:text-4xl font-bold mb-6">
                Why Businesses Choose <span className="text-primary">ChurnGuard</span>
              </h2>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Our platform combines advanced analytics with actionable
                insights to help you retain more customers and grow your
                business. We don't just predict the future; we help you change it.
              </p>
              <ul className="space-y-4">
                {[
                  "Reduce customer churn by up to 40%",
                  "Identify at-risk customers early",
                  "Personalized retention strategies",
                  "Real-time monitoring and alerts",
                  "Easy integration with your workflow",
                ].map((benefit, index) => (
                  <motion.li
                    key={benefit}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/30 transition-colors"
                  >
                    <div className="rounded-full bg-primary/10 p-1">
                      <CheckCircle className="h-5 w-5 text-primary shrink-0" />
                    </div>
                    <span className="font-medium">{benefit}</span>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-10">
                <Link href="/auth/sign-up">
                  <Button size="lg" className="gap-2 shadow-lg shadow-primary/20">
                    Get Started Free
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="bg-muted/30 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10" />
              <div className="space-y-6">
                <div className="flex items-center justify-between p-6 bg-card/80 backdrop-blur-sm rounded-xl border border-border/50 shadow-sm transition-transform hover:scale-105 duration-300">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
                      <TrendingDown className="h-6 w-6 text-destructive" />
                    </div>
                    <div>
                      <p className="font-semibold text-lg">High Risk Alert</p>
                      <p className="text-sm text-muted-foreground">
                        3 customers need attention
                      </p>
                    </div>
                  </div>
                  <span className="text-destructive font-bold text-xl">78%</span>
                </div>
                <div className="flex items-center justify-between p-6 bg-card/80 backdrop-blur-sm rounded-xl border border-border/50 shadow-sm transition-transform hover:scale-105 duration-300 delay-100">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-chart-2/10 flex items-center justify-center">
                      <Shield className="h-6 w-6 text-chart-2" />
                    </div>
                    <div>
                      <p className="font-semibold text-lg">Retention Rate</p>
                      <p className="text-sm text-muted-foreground">
                        Last 30 days
                      </p>
                    </div>
                  </div>
                  <span className="text-chart-2 font-bold text-xl">94%</span>
                </div>
                <div className="flex items-center justify-between p-6 bg-card/80 backdrop-blur-sm rounded-xl border border-border/50 shadow-sm transition-transform hover:scale-105 duration-300 delay-200">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <Lightbulb className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-lg">Actions Suggested</p>
                      <p className="text-sm text-muted-foreground">
                        Based on analysis
                      </p>
                    </div>
                  </div>
                  <span className="text-primary font-bold text-xl">12</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-primary z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-primary to-blue-600" />
          {/* Abstract Pattern */}
          <svg className="absolute w-full h-full opacity-10" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M0 40L40 0H20L0 20M40 40V20L20 40" stroke="white" strokeWidth="2" fill="none" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl lg:text-5xl font-bold text-primary-foreground mb-6">
              Ready to Reduce Customer Churn?
            </h2>
            <p className="text-xl text-primary-foreground/90 mb-10 max-w-2xl mx-auto leading-relaxed">
              Join 500+ businesses using ChurnGuard to protect their revenue and
              build lasting customer relationships.
            </p>
            <Link href="/auth/sign-up">
              <Button
                size="lg"
                variant="secondary"
                className="h-14 px-8 text-lg gap-3 shadow-2xl hover:shadow-white/20 hover:scale-105 transition-all duration-300"
              >
                Start Your Free Trial
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <Activity className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-xl">ChurnGuard</span>
            </div>
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} ChurnGuard. Built for businesses that care about retention.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
