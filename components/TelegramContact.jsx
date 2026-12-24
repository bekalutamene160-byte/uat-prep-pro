"use client";

export default function TelegramContact() {
  return (
    <div className="fixed right-3 bottom-3 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-40 flex flex-row sm:flex-col gap-2 sm:gap-3.5 pointer-events-none">
      
      {/* Item 1: The Automated Exam Bot */}
      <a 
        href="https://t.me/UatPrepPro_bot" 
        target="_blank" 
        rel="noopener noreferrer"
        className="pointer-events-auto group flex items-center justify-end gap-3 bg-slate-900/80 backdrop-blur-md border border-slate-800 hover:border-purple-500 text-slate-200 hover:text-white p-3 rounded-xl shadow-xl transition-all duration-300 transform hover:-translate-x-1"
      >
        <span className="text-xs font-semibold tracking-wide uppercase opacity-0 max-w-0 overflow-hidden group-hover:opacity-100 group-hover:max-w-[120px] transition-all duration-300 ease-out whitespace-nowrap">
          Exam Bot
        </span>
        {/* Telegram Symbol */}
        <svg className="w-5 h-5 flex-shrink-0 fill-current text-sky-400 group-hover:text-sky-300" viewBox="0 0 24 24">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-1-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.94-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/>
        </svg>
      </a>

      {/* Item 2: Human Support Desk */}
      <a 
        href="https://t.me/UatPrepProSupport" 
        target="_blank" 
        rel="noopener noreferrer"
        className="pointer-events-auto group flex items-center justify-end gap-3 bg-slate-900/80 backdrop-blur-md border border-slate-800 hover:border-emerald-500 text-slate-200 hover:text-white p-3 rounded-xl shadow-xl transition-all duration-300 transform hover:-translate-x-1"
      >
        <span className="text-xs font-semibold tracking-wide uppercase opacity-0 max-w-0 overflow-hidden group-hover:opacity-100 group-hover:max-w-[120px] transition-all duration-300 ease-out whitespace-nowrap">
          customer support
        </span>
        {/* Support/Headset Symbol */}
        <svg className="w-5 h-5 flex-shrink-0 stroke-current text-emerald-400 group-hover:text-emerald-300 fill-none stroke-2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
        </svg>
      </a>

      {/* Item 3: Global Announcements Channel (FIXED SYNTAX) */}
      <a 
        href="https://t.me/UatPrepPro" 
        target="_blank" 
        rel="noopener noreferrer"
        className="pointer-events-auto group flex items-center justify-end gap-3 bg-slate-900/80 backdrop-blur-md border border-slate-800 hover:border-amber-500 text-slate-200 hover:text-white p-3 rounded-xl shadow-xl transition-all duration-300 transform hover:-translate-x-1"
      >
        <span className="text-xs font-semibold tracking-wide uppercase opacity-0 max-w-0 overflow-hidden group-hover:opacity-100 group-hover:max-w-[120px] transition-all duration-300 ease-out whitespace-nowrap">
          telegram channel
        </span>
        {/* Community/Megaphone Symbol */}
        <svg className="w-5 h-5 flex-shrink-0 stroke-current text-amber-400 group-hover:text-amber-300 fill-none stroke-2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
        </svg>
      </a>

    </div>
  );
}