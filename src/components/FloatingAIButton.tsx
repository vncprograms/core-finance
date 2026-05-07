"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { GradientButton } from "@/components/ui/gradient-button";


export function FloatingAIButton() {
  const open = () => window.dispatchEvent(new CustomEvent("openAIAssistant"));

  return (
    <motion.div
      className="fixed top-1/2 right-6 z-50 transform -translate-y-1/2"
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay: 1, type: "spring", stiffness: 200 }}
    >
      <GradientButton
        type="button"
        onClick={open}
        className="!min-w-0 w-14 h-14 rounded-2xl p-0 flex items-center justify-center"
      >
        <Sparkles className="w-6 h-6 text-white" />
      </GradientButton>
    </motion.div>
  );
}
