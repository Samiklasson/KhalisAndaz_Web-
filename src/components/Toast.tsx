import { Check } from 'lucide-react';

interface ToastProps {
  message: string | null;
  onViewBag: () => void;
}

export function Toast({ message, onViewBag }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-4 px-5 py-3.5 bg-[#1B3022] text-[#FAF7F0] border border-[#E8BA6E]/35 rounded-sm shadow-lg max-w-sm"
    >
      <Check className="w-4 h-4 text-[#DBA044] shrink-0" />
      <span className="text-sm leading-snug">{message}</span>
      <button
        type="button"
        onClick={onViewBag}
        className="text-xs font-semibold text-[#DBA044] hover:text-[#FAF7F0] transition-colors whitespace-nowrap shrink-0"
      >
        View Bag
      </button>
    </div>
  );
}
