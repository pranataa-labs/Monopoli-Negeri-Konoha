import React, { useEffect } from "react";
import { CardResolutionEvent } from "../../types/game";
import { X } from "lucide-react";
import { formatShortRupiah } from "./formatters";

interface BreakingNewsProps {
  cardEvent: CardResolutionEvent | null;
  onDismiss: () => void;
}

export const BreakingNews: React.FC<BreakingNewsProps> = ({ cardEvent, onDismiss }) => {
  useEffect(() => {
    if (cardEvent) {
      const timer = setTimeout(() => {
        onDismiss();
      }, 9000);
      return () => clearTimeout(timer);
    }
  }, [cardEvent, onDismiss]);

  if (!cardEvent) return null;

  const { card, player, cashDelta, poolDelta, description } = cardEvent;
  const isGov = card.deck === "GOVERNMENT";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-xs select-none">
      <div className="relative w-full max-w-md bg-[#F2EFE9] dark:bg-slate-900 rounded-xl border border-[#C2BDB1] dark:border-slate-700 shadow-xl overflow-hidden font-property">
        {/* Header */}
        <div className="px-5 py-3 flex items-center justify-between border-b border-[#D4D0C6] dark:border-slate-800">
          <span
            className={`text-xs font-semibold uppercase tracking-wide ${
              isGov ? "text-violet-600 dark:text-violet-400" : "text-amber-600 dark:text-amber-400"
            }`}
          >
            {isGov ? "Kartu Dana Umum" : "Kartu Kesempatan"}
          </span>
          <button
            onClick={onDismiss}
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer transition-colors"
            aria-label="Tutup"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
              Pemain: <span className="font-medium text-slate-900 dark:text-white">{player.name}</span>
            </p>
            <h3 className="text-lg font-primary text-slate-900 dark:text-white leading-snug">
              {card.title}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-2">
              {card.text}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-3 rounded-lg bg-[#E8E5DC] dark:bg-slate-800/60 border border-[#D4D0C6] dark:border-slate-700">
              <span className="text-[11px] text-[#5C6470] dark:text-slate-400 block">Saldo Pemain</span>
              <span
                className={`text-base font-number mt-0.5 block ${
                  cashDelta > 0
                    ? "text-emerald-700 dark:text-emerald-400"
                    : cashDelta < 0
                    ? "text-rose-700 dark:text-rose-400"
                    : "text-[#1C2430] dark:text-slate-200"
                }`}
              >
                {cashDelta > 0 ? `+${formatShortRupiah(cashDelta)}` : formatShortRupiah(cashDelta)}
              </span>
            </div>

            <div className="p-3 rounded-lg bg-[#E8E5DC] dark:bg-slate-800/60 border border-[#D4D0C6] dark:border-slate-700">
              <span className="text-[11px] text-[#5C6470] dark:text-slate-400 block">Kas APBN</span>
              <span
                className={`text-base font-number mt-0.5 block ${
                  poolDelta > 0
                    ? "text-amber-600 dark:text-amber-400"
                    : poolDelta < 0
                    ? "text-rose-600 dark:text-rose-400"
                    : "text-slate-700 dark:text-slate-200"
                }`}
              >
                {poolDelta > 0 ? `+${formatShortRupiah(poolDelta)}` : formatShortRupiah(poolDelta)}
              </span>
            </div>
          </div>

          {description && (
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {description}
            </p>
          )}

          <button
            onClick={onDismiss}
            className="w-full py-2.5 px-4 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 font-primary text-xs cursor-pointer transition-colors"
          >
            Lanjutkan
          </button>
        </div>
      </div>
    </div>
  );
};
