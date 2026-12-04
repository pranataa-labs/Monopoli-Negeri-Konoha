import React, { useState } from "react";
import { TileData, TileState, PlayerClient, CardResolutionEvent, GameSnapshot, NetworkConfig } from "../../types/game";
import { Sparkles, HelpCircle, Trophy, RotateCcw, X } from "lucide-react";
import { formatShortRupiah } from "./formatters";

interface CenterBoardDeckProps {
  snapshot?: GameSnapshot | null;
  networkConfig?: NetworkConfig | null;
  activeCardEvent?: CardResolutionEvent | null;
  hoveredTile: TileData | null;
  tilesState?: Record<string, TileState>;
  players?: PlayerClient[];
  onStartGame?: () => void;
  onResetGame?: () => void;
}

export const CenterBoardDeck: React.FC<CenterBoardDeckProps> = ({
  snapshot,
  activeCardEvent,
  hoveredTile,
  tilesState = {},
  players = [],
  onResetGame,
}) => {
  const [deckModal, setDeckModal] = useState<"GOVERNMENT" | "INSIDER" | null>(null);

  const hoveredTileState = hoveredTile ? tilesState[hoveredTile.id] : null;
  const hoveredOwner = hoveredTileState?.ownerId
    ? players.find((p) => p.id === hoveredTileState.ownerId)
    : null;

  const isGameOver = snapshot?.status === "GAME_OVER";
  const winner = isGameOver && snapshot?.winnerId
    ? players.find((p) => p.id === snapshot.winnerId)
    : null;
  const activeCard = activeCardEvent?.card;

  return (
    <div className="h-full w-full relative overflow-hidden select-none flex flex-col justify-between p-4 sm:p-6 clean-center-area">
      {/* 1. Clean Subtle Center Title */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10 px-4">
        <div className="text-center">
          <h1 className="text-2xl sm:text-4xl font-display tracking-tight text-slate-900/15 dark:text-white/15 uppercase">
            MONOPOLI
          </h1>
          <p className="text-[10px] sm:text-xs font-primary tracking-[0.25em] text-slate-900/25 dark:text-white/25 uppercase mt-0.5">
            Negeri Konoha
          </p>
        </div>
      </div>

      {/* 2. Two Minimal Stacked Card Decks */}
      <div className="relative z-20 w-full h-full flex flex-col justify-between pointer-events-none">
        {/* Stacked Deck 1: Dana Umum */}
        <div className="flex justify-start pointer-events-auto w-fit p-1">
          <div className="relative w-28 sm:w-36 h-20 sm:h-24 group">
            {/* Bottom stacked cards */}
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-2 translate-y-2 rounded-xl bg-[#E4DFF0] dark:bg-violet-950/30 border border-violet-300/70 dark:border-violet-800/50"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-1 translate-y-1 rounded-xl bg-[#EBE7F3] dark:bg-violet-950/50 border border-violet-300/80 dark:border-violet-800/60"
            />
            {/* Top active deck card */}
            <button
              type="button"
              onClick={() => setDeckModal(deckModal === "GOVERNMENT" ? null : "GOVERNMENT")}
              className="relative w-full h-full rounded-xl bg-[#F2EFE9] dark:bg-slate-900 border border-violet-300/90 dark:border-violet-700/80 shadow-xs hover:border-violet-400 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 p-2.5 flex flex-col justify-between cursor-pointer transition-[transform,border-color] duration-150 text-left"
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-[9px] sm:text-[10px] font-semibold uppercase text-violet-700 dark:text-violet-400 tracking-wide">
                  Dana Umum
                </span>
                <HelpCircle size={13} className="text-violet-600 dark:text-violet-400" />
              </div>
              <span className="font-primary text-xs sm:text-sm text-[#1C2430] dark:text-slate-100">
                Kebijakan
              </span>
            </button>
          </div>
        </div>

        {/* Stacked Deck 2: Kesempatan */}
        <div className="flex justify-end pointer-events-auto w-fit self-end p-1">
          <div className="relative w-28 sm:w-36 h-20 sm:h-24 group">
            {/* Bottom stacked cards */}
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-2 translate-y-2 rounded-xl bg-[#EDE4D3] dark:bg-amber-950/30 border border-amber-300/70 dark:border-amber-800/50"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-1 translate-y-1 rounded-xl bg-[#F3EDE0] dark:bg-amber-950/50 border border-amber-300/80 dark:border-amber-800/60"
            />
            {/* Top active deck card */}
            <button
              type="button"
              onClick={() => setDeckModal(deckModal === "INSIDER" ? null : "INSIDER")}
              className="relative w-full h-full rounded-xl bg-[#F2EFE9] dark:bg-slate-900 border border-amber-300/90 dark:border-amber-700/80 shadow-xs hover:border-amber-400 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 p-2.5 flex flex-col justify-between cursor-pointer transition-[transform,border-color] duration-150 text-left"
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-[9px] sm:text-[10px] font-semibold uppercase text-amber-700 dark:text-amber-400 tracking-wide">
                  Kesempatan
                </span>
                <Sparkles size={13} className="text-amber-600 dark:text-amber-400" />
              </div>
              <span className="font-primary text-xs sm:text-sm text-[#1C2430] dark:text-slate-100">
                Orang Dalam
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Deck Guide Modal */}
      {deckModal && !hoveredTile && !isGameOver && (
        <div className="absolute inset-0 bg-slate-950/25 backdrop-blur-2xs z-30 flex items-center justify-center p-4">
          <div className="w-full max-w-xs bg-[#F2EFE9] dark:bg-slate-900 rounded-xl border border-[#D4D0C6] dark:border-slate-700 shadow-lg p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-primary text-xs text-[#1C2430] dark:text-white">
                {deckModal === "GOVERNMENT" ? "Kartu Dana Umum (16)" : "Kartu Kesempatan (16)"}
              </span>
              <button
                onClick={() => setDeckModal(null)}
                className="p-1 rounded-md text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
            <p className="text-xs text-[#475569] dark:text-slate-300 leading-relaxed">
              {deckModal === "GOVERNMENT"
                ? "Ditarik otomatis saat mendarat di petak Dana Umum. Berisi pajak, denda sektor, bansos APBN, dan iuran."
                : "Ditarik otomatis saat mendarat di petak Kesempatan. Berisi proyek, buff sewa 2x, kartu bebas penjara, atau OTT KPK."}
            </p>
          </div>
        </div>
      )}

      {/* 4. Compact Last Drawn Card Banner */}
      {activeCardEvent && activeCard && !hoveredTile && !deckModal && !isGameOver && (
        <div className="absolute bottom-4 left-4 z-25 max-w-[230px] pointer-events-none">
          <div className="bg-[#F2EFE9]/95 dark:bg-slate-900/95 rounded-lg border border-[#D4D0C6] dark:border-slate-700 shadow-sm p-2.5 space-y-1">
            <div className="flex items-center justify-between gap-2 text-[10px]">
              <span className={activeCard.deck === "GOVERNMENT" ? "font-semibold text-violet-700 dark:text-violet-400" : "font-semibold text-amber-700 dark:text-amber-400"}>
                {activeCard.deck === "GOVERNMENT" ? "Dana Umum" : "Kesempatan"}
              </span>
              <span className="text-[#5C6470] dark:text-slate-400 truncate">{activeCardEvent.player.name}</span>
            </div>
            <p className="font-medium text-xs text-[#1C2430] dark:text-white leading-snug line-clamp-1">
              {activeCard.title}
            </p>
            {activeCardEvent.cashDelta !== 0 && (
              <span
                className={`inline-block font-number text-[10px] font-semibold ${
                  activeCardEvent.cashDelta > 0
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-rose-700 dark:text-rose-400"
                }`}
              >
                {activeCardEvent.cashDelta > 0
                  ? `+${formatShortRupiah(activeCardEvent.cashDelta)}`
                  : formatShortRupiah(activeCardEvent.cashDelta)}
              </span>
            )}
          </div>
        </div>
      )}

      {/* 5. Hover Tile Detail Card */}
      {hoveredTile && hoveredTile.price > 0 && !isGameOver && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-4 pointer-events-none">
          <div className="w-full max-w-[260px] bg-[#F2EFE9] dark:bg-slate-900 rounded-xl border border-[#C2BDB1] dark:border-slate-700 shadow-lg overflow-hidden">
            <div
              className="h-2 w-full"
              style={{ backgroundColor: hoveredTile.colorGroup }}
            />
            <div className="p-3.5 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-primary text-sm text-[#1C2430] dark:text-white">{hoveredTile.name}</h4>
                  <p className="text-[11px] text-[#5C6470] dark:text-slate-400">{hoveredTile.desc}</p>
                </div>
                <span className="font-number text-[10px] text-[#5C6470] shrink-0">#{hoveredTile.index}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#D4D0C6] dark:border-slate-800 text-xs font-number">
                <div>
                  <span className="font-property text-[10px] text-[#5C6470] block">Harga</span>
                  <span className="text-[#1C2430] dark:text-white">{formatShortRupiah(hoveredTile.price)}</span>
                </div>
                <div>
                  <span className="font-property text-[10px] text-[#5C6470] block">Sewa Dasar</span>
                  <span className="text-emerald-700 dark:text-emerald-400">{formatShortRupiah(hoveredTile.rent)}</span>
                </div>
                <div>
                  <span className="font-property text-[10px] text-[#5C6470] block">Bangunan</span>
                  <span className="text-[#1C2430] dark:text-slate-300">{formatShortRupiah(hoveredTile.upgradeCost || 0)}</span>
                </div>
                <div>
                  <span className="font-property text-[10px] text-[#5C6470] block">Pemilik</span>
                  <span className={hoveredOwner ? "text-rose-700 dark:text-rose-400 font-property" : "text-emerald-700 dark:text-emerald-400 font-property"}>
                    {hoveredOwner ? `${hoveredOwner.name}${hoveredTileState?.mortgaged ? " (Gadai)" : ""}` : "Tersedia"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. GAME OVER Overlay */}
      {isGameOver && (
        <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs z-40 flex items-center justify-center p-4">
          <div className="w-full max-w-xs bg-[#F2EFE9] dark:bg-slate-900 rounded-xl border border-[#C2BDB1] dark:border-slate-700 shadow-xl p-5 text-center space-y-3">
            <div className="w-10 h-10 mx-auto rounded-full bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center">
              <Trophy size={20} className="text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Permainan Selesai
              </p>
              <h3 className="font-primary text-lg text-slate-900 dark:text-white mt-0.5">
                {winner ? `${winner.name} Menang` : "Selesai"}
              </h3>
              {winner && (
                <p className="font-number text-xs text-emerald-600 dark:text-emerald-400 mt-1">
                  Total Kekayaan: {formatShortRupiah(winner.netWorth ?? winner.cash)}
                </p>
              )}
            </div>
            {onResetGame && (
              <button
                onClick={onResetGame}
                className="w-full py-2 px-4 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 font-primary text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <RotateCcw size={13} />
                <span>Main Lagi</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
