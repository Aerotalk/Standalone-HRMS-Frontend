import { cn } from "@/lib/utils";

export const formStyles = {
  label: "block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5",
  field: (hasError?: boolean, disabled?: boolean) =>
    cn(
      "w-full px-3.5 py-2.5 bg-[#f1f5f9] dark:bg-[#0f1115] border rounded-lg text-[14px] text-slate-900 dark:text-white placeholder-slate-400",
      "focus:outline-none focus:bg-white dark:focus:bg-[#14161b] focus:ring-4 focus:ring-brand-red/5 focus:border-brand-red/40 transition-all duration-150 appearance-none",
      disabled ? "opacity-60 cursor-not-allowed" : "",
      hasError ? "border-rose-500 bg-rose-50/30 dark:border-rose-500" : "border-slate-200/80 dark:border-white/10"
    ),
  sectionTitle:
    "text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider border-b border-slate-200/80 dark:border-white/10 pb-2.5 border-l-[3px] border-l-brand-red pl-3 mb-4 flex items-center",
  textarea: (hasError?: boolean, disabled?: boolean) =>
    cn(
      "w-full px-3.5 py-2.5 bg-[#f1f5f9] dark:bg-[#0f1115] border rounded-lg text-[14px] text-slate-900 dark:text-white placeholder-slate-400 resize-none",
      "focus:outline-none focus:bg-white dark:focus:bg-[#14161b] focus:ring-4 focus:ring-brand-red/5 focus:border-brand-red/40 transition-all duration-150",
      disabled ? "opacity-60 cursor-not-allowed" : "",
      hasError ? "border-rose-500 bg-rose-50/30 dark:border-rose-500" : "border-slate-200/80 dark:border-white/10"
    ),
};
