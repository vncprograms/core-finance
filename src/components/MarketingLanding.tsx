"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { 
  Shield, CreditCard, BarChart3, Target, CheckCircle,
  ArrowRight, Lock, Zap, TrendingUp,
  Award, Play, ChevronDown, Sparkles, Rocket
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { AnimatedShaderBackground } from "@/components/ui/animated-shader-background";
import { CoreLogo } from "./CoreLogo";
import { SEOStructuredData } from "./SEOStructuredData";
import { SEOFAQSection } from "./SEOFAQSection";

function ConstellationBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    let animationId: number;
    let stars: Array<{
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      opacity: number;
      twinkleSpeed: number;
    }> = [];
    
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    const createStars = () => {
      stars = [];
      const numStars = Math.floor((canvas.width * canvas.height) / 12000);
      for (let i = 0; i < numStars; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 1.5 + 0.5,
          speedX: (Math.random() - 0.5) * 0.1,
          speedY: (Math.random() - 0.5) * 0.1,
          opacity: Math.random() * 0.3 + 0.2,
          twinkleSpeed: Math.random() * 0.02 + 0.01,
        });
      }
    };
    
    let time = 0;
    
    const animate = () => {
      time += 0.01;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      stars.forEach((star, i) => {
        star.x += star.speedX;
        star.y += star.speedY;
        
        if (star.x < 0) star.x = canvas.width;
        if (star.x > canvas.width) star.x = 0;
        if (star.y < 0) star.y = canvas.height;
        if (star.y > canvas.height) star.y = 0;
        
        const twinkle = Math.sin(time * star.twinkleSpeed * 100) * 0.3 + 0.7;
        const currentOpacity = star.opacity * twinkle;
        
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${currentOpacity})`;
        ctx.fill();
        
        stars.slice(i + 1).forEach((other) => {
          const dx = star.x - other.x;
          const dy = star.y - other.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 80) {
            ctx.beginPath();
            ctx.moveTo(star.x, star.y);
            ctx.lineTo(other.x, other.y);
            ctx.strokeStyle = `rgba(147, 197, 253, ${0.08 * (1 - distance / 80)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });
      
      animationId = requestAnimationFrame(animate);
    };
    
    resize();
    createStars();
    animate();
    
    window.addEventListener('resize', () => {
      resize();
      createStars();
    });
    
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, []);
  
  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-5"
      style={{ background: 'transparent', pointerEvents: 'none' }}
    />
  );
}

function FloatingOrbs() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {}
      <div className="absolute top-[10%] left-[5%] w-[600px] h-[600px] bg-blue-500/20 rounded-full blur-[150px] animate-pulse" />
      <div className="absolute top-[40%] right-[10%] w-[500px] h-[500px] bg-violet-500/20 rounded-full blur-[130px] animate-pulse" style={{ animationDelay: '-2s' }} />
      <div className="absolute bottom-[15%] left-[30%] w-[450px] h-[450px] bg-cyan-500/15 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '-4s' }} />
      <div className="absolute top-[60%] left-[60%] w-[400px] h-[400px] bg-indigo-500/15 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '-6s' }} />
      
      {}
      <div className="absolute top-[20%] right-[20%] w-[300px] h-[300px] border border-blue-400/20 rounded-full animate-spin" style={{ animationDuration: '20s' }} />
      <div className="absolute top-[20%] right-[20%] w-[350px] h-[350px] border border-violet-400/10 rounded-full animate-spin" style={{ animationDuration: '25s', animationDirection: 'reverse' }} />
      
      {}
      <motion.div
        className="absolute top-[25%] left-[15%] w-4 h-4 bg-blue-400 rounded-full blur-sm"
        animate={{
          y: [0, -50, 0],
          x: [0, 30, 0],
          scale: [1, 1.5, 1],
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      <motion.div
        className="absolute top-[45%] right-[25%] w-3 h-3 bg-violet-400 rounded-full blur-sm"
        animate={{
          y: [0, 40, 0],
          x: [0, -20, 0],
          scale: [1, 1.3, 1],
          opacity: [0.4, 0.9, 0.4],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1
        }}
      />
      <motion.div
        className="absolute bottom-[35%] left-[40%] w-5 h-5 bg-cyan-400 rounded-full blur-sm"
        animate={{
          y: [0, -30, 0],
          x: [0, 40, 0],
          scale: [1, 1.4, 1],
          opacity: [0.3, 0.8, 0.3],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 2
        }}
      />
      <motion.div
        className="absolute top-[70%] right-[40%] w-2 h-2 bg-indigo-400 rounded-full blur-sm"
        animate={{
          y: [0, -60, 0],
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 0.5
        }}
      />
      
      {}
      <motion.div
        className="absolute top-[15%] right-[15%] w-16 h-16 border-2 border-blue-400/30 rounded-full shadow-[0_0_30px_rgba(59,130,246,0.3)]"
        animate={{
          y: [0, -40, 0],
          rotate: [0, 180, 360],
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "linear"
        }}
      />
      <motion.div
        className="absolute top-[55%] left-[8%] w-10 h-10 border-2 border-violet-400/30 rotate-45 shadow-[0_0_25px_rgba(139,92,246,0.3)]"
        animate={{
          y: [0, 30, 0],
          rotate: [45, 225, 405],
          scale: [1, 1.15, 1],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "linear"
        }}
      />
      <motion.div
        className="absolute bottom-[25%] right-[20%] w-14 h-14 border-2 border-cyan-400/30 rounded-lg shadow-[0_0_25px_rgba(6,182,212,0.3)]"
        animate={{
          y: [0, -35, 0],
          scale: [1, 1.2, 1],
          rotate: [0, 90, 0],
        }}
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: "linear"
        }}
      />
      
      {}
      <motion.div
        className="absolute top-[5%] left-0 w-40 h-0.5"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(59,130,246,0.8), rgba(147,197,253,0.4), transparent)',
          boxShadow: '0 0 20px rgba(59,130,246,0.5)',
        }}
        animate={{
          x: ['-100%', '100vw'],
          opacity: [0, 1, 0],
        }}
        transition={{
          duration: 2.5,
          repeat: Infinity,
          repeatDelay: 6,
          ease: "linear"
        }}
      />
      <motion.div
        className="absolute top-[35%] right-0 w-32 h-0.5"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.8), rgba(196,181,253,0.4), transparent)',
          boxShadow: '0 0 20px rgba(139,92,246,0.5)',
        }}
        animate={{
          x: ['100vw', '-100%'],
          opacity: [0, 1, 0],
        }}
        transition={{
          duration: 2.5,
          repeat: Infinity,
          repeatDelay: 8,
          delay: 3,
          ease: "linear"
        }}
      />
      <motion.div
        className="absolute top-[65%] left-0 w-28 h-0.5"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(6,182,212,0.8), rgba(103,232,249,0.4), transparent)',
          boxShadow: '0 0 20px rgba(6,182,212,0.5)',
        }}
        animate={{
          x: ['-100%', '100vw'],
          opacity: [0, 1, 0],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          repeatDelay: 10,
          delay: 5,
          ease: "linear"
        }}
      />
      
      {}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-500/[0.02] to-violet-500/[0.03]" />
      
      {}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
      }} />
    </div>
  );
}

function AnimatedCounter({ target, suffix = "" }: { target: string; suffix?: string }) {
  return (
    <motion.span
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      {target}{suffix}
    </motion.span>
  );
}

export function MarketingLanding() {
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.15], [1, 0.95]);

  const features = [
    {
      icon: Sparkles,
      title: "AI-Powered Insights",
      description: "Personalized financial recommendations powered by machine learning that adapts to your habits.",
      gradient: "from-blue-500/20 to-cyan-500/20",
      iconBg: "bg-blue-500/10",
      iconColor: "text-blue-400",
      borderHover: "hover:border-blue-500/30"
    },
    {
      icon: Shield,
      title: "Bank-Level Security",
      description: "Enterprise-grade 256-bit encryption with read-only access. Your data never leaves our secure servers.",
      gradient: "from-emerald-500/20 to-green-500/20",
      iconBg: "bg-emerald-500/10",
      iconColor: "text-emerald-400",
      borderHover: "hover:border-emerald-500/30"
    },
    {
      icon: BarChart3,
      title: "Real-Time Analytics",
      description: "Live financial dashboards with spending trends, category breakdowns, and predictive insights.",
      gradient: "from-violet-500/20 to-purple-500/20",
      iconBg: "bg-violet-500/10",
      iconColor: "text-violet-400",
      borderHover: "hover:border-violet-500/30"
    },
    {
      icon: Target,
      title: "Smart Goal Tracking",
      description: "Set financial goals and let AI calculate the optimal path to achieve them on time.",
      gradient: "from-amber-500/20 to-orange-500/20",
      iconBg: "bg-amber-500/10",
      iconColor: "text-amber-400",
      borderHover: "hover:border-amber-500/30"
    },
    {
      icon: CreditCard,
      title: "Account Aggregation",
      description: "Connect all your banks, credit cards, and investments in one unified dashboard.",
      gradient: "from-pink-500/20 to-rose-500/20",
      iconBg: "bg-pink-500/10",
      iconColor: "text-pink-400",
      borderHover: "hover:border-pink-500/30"
    },
    {
      icon: TrendingUp,
      title: "Investment Insights",
      description: "Portfolio analysis, risk assessment, and market trend tracking to grow your wealth.",
      gradient: "from-cyan-500/20 to-teal-500/20",
      iconBg: "bg-cyan-500/10",
      iconColor: "text-cyan-400",
      borderHover: "hover:border-cyan-500/30"
    }
  ];

  const testimonials = [
    {
      name: "Sarah Chen",
      role: "Software Engineer",
      avatar: "SC",
      content: "Core Finance helped me save $2,400 in just 3 months. The AI insights are incredibly accurate and actionable.",
      rating: 5,
      gradient: "from-blue-500 to-cyan-500"
    },
    {
      name: "Michael Rodriguez",
      role: "Marketing Director",
      avatar: "MR",
      content: "Finally, a financial app that actually understands my spending habits. The goal tracking is phenomenal.",
      rating: 5,
      gradient: "from-violet-500 to-purple-500"
    },
    {
      name: "Emily Johnson",
      role: "Freelance Designer",
      avatar: "EJ",
      content: "The automated budget suggestions saved me hours of planning. My net worth has grown 40% this year.",
      rating: 5,
      gradient: "from-emerald-500 to-teal-500"
    }
  ];

  const stats = [
    { value: "$2.4M+", label: "Saved by users" },
    { value: "50K+", label: "Active users" },
    { value: "99.9%", label: "Uptime" },
    { value: "4.9/5", label: "User rating" }
  ];

  return (
    <>
      <SEOStructuredData type="home" />
      <div className="min-h-screen min-w-full w-full bg-[#030712] text-white relative overflow-x-hidden">
      {}
      <div className="fixed inset-0 z-0 min-h-[100dvh] min-h-screen w-full min-w-[100vw] left-0 top-0 right-0 bottom-0">
        <AnimatedShaderBackground />
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/15 to-black/40 pointer-events-none" />
      </div>

      {}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="fixed top-0 left-0 right-0 z-50"
      >
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center justify-between rounded-2xl border border-white/[0.06] bg-black/40 backdrop-blur-xl px-6 py-3">
            <span className="text-lg font-semibold tracking-tight text-white">Core Finance</span>

            <nav className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm text-white/60 hover:text-white transition-colors duration-200">Features</a>
              <a href="#testimonials" className="text-sm text-white/60 hover:text-white transition-colors duration-200">Testimonials</a>
              <a href="/pricing" className="text-sm text-white/60 hover:text-white transition-colors duration-200">Pricing</a>
              <a href="/security" className="text-sm text-white/60 hover:text-white transition-colors duration-200">Security</a>
              <a href="/contact" className="text-sm text-white/60 hover:text-white transition-colors duration-200">Contact</a>
            </nav>

            <div className="flex items-center gap-3">
              <a href="/auth" className="text-sm text-white/70 hover:text-white transition-colors duration-200 hidden sm:block">Sign In</a>
              <a href="/auth">
                <button className="px-5 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-violet-600 rounded-xl hover:from-blue-500 hover:to-violet-500 transition-all duration-300 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 hover:scale-[1.02]">
                  Get Started
                </button>
              </a>
            </div>
          </div>
        </div>
      </motion.header>

      {}
      <section className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 pt-20 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-5xl mx-auto w-full flex flex-col items-center"
        >
          <div className="mb-8">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 ring-1 ring-blue-500/20 mx-auto mb-6">
              <Sparkles className="h-8 w-8 text-blue-400" />
            </div>
            <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight text-white mb-6">
              <span className="block">Your money.</span>
              <span className="block bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">Under control.</span>
            </h1>
            <p className="text-xl text-white/60 max-w-3xl mx-auto leading-relaxed mb-8">
              AI-powered insights, automated budgeting, and intelligent guidance—all in one place.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <a href="/auth">
              <button className="px-8 py-4 text-lg font-medium text-white bg-gradient-to-r from-blue-600 to-violet-600 rounded-xl hover:from-blue-500 hover:to-violet-500 transition-all duration-300 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 hover:scale-[1.02]">
                Get Started Free
              </button>
            </a>
            <a href="#features" className="px-8 py-4 text-lg font-medium text-white/70 hover:text-white transition-colors duration-200">
              Learn More
            </a>
          </div>
        </motion.div>
      </section>

      {}
      <section id="features" className="relative z-10 w-full py-32">
        <div className="w-full max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] mb-6">
              <Zap className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-xs font-medium text-white/60 tracking-wide uppercase">Features</span>
            </div>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-6 tracking-tight">
              Everything you need to{' '}
              <span className="bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">
                build wealth
              </span>
            </h2>
            <p className="text-lg text-white/40 max-w-2xl mx-auto leading-relaxed">
              Powerful tools powered by AI that adapt to your financial life and help you make smarter decisions every day.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                viewport={{ once: true }}
                className="group"
              >
                <div className={`relative glow-card p-8 h-full ${feature.borderHover} transition-all duration-400 rounded-2xl`}>
                  <GlowingEffect
                    spread={40}
                    glow={true}
                    disabled={false}
                    proximity={64}
                    inactiveZone={0.01}
                    borderWidth={2}
                  />
                  {}
                  <div className={`relative z-10 w-12 h-12 ${feature.iconBg} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className={`w-6 h-6 ${feature.iconColor}`} />
                  </div>
                  
                  <h3 className="relative z-10 text-xl font-semibold text-white mb-3 tracking-tight">{feature.title}</h3>
                  <p className="relative z-10 text-white/40 text-sm leading-relaxed">{feature.description}</p>
                  
                  {}
                  <div className={`relative z-10 mt-6 h-px bg-gradient-to-r ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {}
      <section className="relative z-10 w-full py-24">
        <div className="w-full max-w-5xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: true }}
            className="glow-card p-12 sm:p-16 text-center relative overflow-hidden"
          >
            {}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/[0.06] via-transparent to-violet-500/[0.06] animate-aurora" style={{ backgroundSize: '200% 200%' }} />
            
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 tracking-tight">
                Trusted by thousands of users
              </h2>
              <p className="text-white/40 text-lg mb-12 max-w-xl mx-auto">
                Join a growing community of people taking control of their financial future.
              </p>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
                {stats.map((stat, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.1 }}
                    viewport={{ once: true }}
                    className="text-center"
                  >
                    <div className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent mb-2">
                      <AnimatedCounter target={stat.value} />
                    </div>
                    <div className="text-sm text-white/40">{stat.label}</div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {}
      <section className="relative z-10 w-full py-32">
        <div className="w-full max-w-4xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="glow-card p-12 sm:p-20 text-center relative overflow-hidden">
              {}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-violet-600/5 to-cyan-600/10 animate-aurora" style={{ backgroundSize: '200% 200%' }} />
              
              {}
              <div className="absolute inset-0 grid-bg opacity-50" />
              
              <div className="relative z-10">
                <h2 className="text-4xl sm:text-5xl font-bold text-white mb-6 tracking-tight">
                  Ready to take control?
                </h2>
                <p className="text-lg text-white/40 mb-10 max-w-xl mx-auto leading-relaxed">
                  Join thousands of users who are already building wealth smarter with Core Finance.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <a href="/auth">
                    <button className="px-8 py-4 text-base font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 rounded-xl hover:from-blue-500 hover:to-violet-500 transition-all duration-300 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:scale-[1.02]">
                      Get Started Free
                      <ArrowRight className="w-4 h-4 inline ml-2" />
                    </button>
                  </a>
                  <a href="/pricing">
                    <button className="px-8 py-4 text-base font-medium text-white/70 border border-white/10 rounded-xl hover:bg-white/[0.04] hover:text-white hover:border-white/20 transition-all duration-300">
                      View Pricing
                    </button>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {}
      <SEOFAQSection />

      {}
      <footer className="relative z-10 w-full py-12 border-t border-white/[0.06]">
        <div className="w-full max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <CoreLogo size={28} />
              <span className="text-sm font-semibold text-white/80">Core Finance</span>
            </div>
            <div className="flex flex-wrap gap-6 text-sm text-white/40">
              <a href="/privacy" className="hover:text-white/70 transition-colors">Privacy</a>
              <a href="/terms" className="hover:text-white/70 transition-colors">Terms</a>
              <a href="/security" className="hover:text-white/70 transition-colors">Security</a>
              <a href="/contact" className="hover:text-white/70 transition-colors">Contact</a>
            </div>
          </div>
          <div className="text-center text-white/25 text-xs mt-8">
            © {new Date().getFullYear()} Core Finance LLC. All rights reserved.
          </div>
        </div>
      </footer>
      </div>
    </>
  );
}
