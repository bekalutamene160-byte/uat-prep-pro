"use client";

import React, { useState } from "react";
import { MessageSquare, Bot, Send, HelpCircle, X, ChevronLeft } from "lucide-react";

const TELEGRAM_BOT_USERNAME = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || "UATPrepPro_Bot"; 
const TELEGRAM_SUPPORT_USERNAME = process.env.NEXT_PUBLIC_TELEGRAM_SUPPORT_USERNAME || "UATPrepPro_Support";

export default function FloatingTelegramHub() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans flex flex-col items-end gap-3 select-none">
      
      {/* EXPANDED ACTION CHANNELS */}
      {isOpen && (
        <div className="flex flex-col items-end gap-3 transition-all duration-300 animate-in fade-in slide-in-from-bottom-4 duration-200">
          
          {/* LINK A: EXAM TRAINING BOT */}
          <a
            href={`https://t.me/${TELEGRAM_BOT_USERNAME}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 bg-slate-900/80 backdrop-blur-md border border-purple-500/30 hover:border-purple-500 text-white pl-4 pr-3.5 py-2.5 rounded-2xl shadow-xl hover:translate-x-[-4px] transition-all group"
          >
            <span className="text-xs font-black tracking-wide text-slate-200 group-hover:text-purple-400 transition-colors whitespace-nowrap">
              AAU Training Bot
            </span>
            <div className="h-8 w-8 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center group-hover:bg-purple-600 group-hover:text-white transition-all">
              <Bot className="h-4 w-4" />
            </div>
          </a>

          {/* LINK B: LIVE SUPPORT DESK */}
          <a
            href={`https://t.me/${TELEGRAM_SUPPORT_USERNAME}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 bg-slate-900/80 backdrop-blur-md border border-blue-500/30 hover:border-blue-500 text-white pl-4 pr-3.5 py-2.5 rounded-2xl shadow-xl hover:translate-x-[-4px] transition-all group"
          >
            <span className="text-xs font-black tracking-wide text-slate-200 group-hover:text-blue-400 transition-colors whitespace-nowrap">
              Admissions Support Desk
            </span>
            <div className="h-8 w-8 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
              <MessageSquare className="h-4 w-4" />
            </div>
          </a>
          
        </div>
      )}

      {/* PRIMARY CONTROLLER SYMBOL */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`h-14 w-14 rounded-2xl flex items-center justify-center shadow-2xl transition-all duration-300 border backdrop-blur-md group relative overflow-hidden ${
          isOpen 
            ? "bg-slate-900 border-slate-800 text-slate-400 hover:text-white rotate-90" 
            : "bg-gradient-to-tr from-purple-600 via-indigo-600 to-blue-600 border-purple-400/20 text-white hover:scale-105 shadow-purple-500/10"
        }`}
      >
        {/* Subtle internal glowing pulse element */}
        <span className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {isOpen ? (
          <X className="h-6 w-6 transition-transform" />
        ) : (
          <div className="relative h-6 w-6 flex items-center justify-center">
            <Send className="h-5 w-5 absolute transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:scale-90" />
            <HelpCircle className="h-4 w-4 absolute opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-purple-200 -bottom-1 -left-1" />
          </div>
        )}
      </button>

    </div>
  );
}