import React from "react";
import { TileData, TileState, PlayerClient } from "../../types/game";
import { PlayerToken } from "./PlayerToken";
import { formatShortRupiah } from "./formatters";
import { ArrowRight, HelpCircle, Sparkles, Train, Zap, Droplets, Receipt, Lock, Ban } from "lucide-react";
export { formatShortRupiah };

interface TileCellProps {
  tile: TileData;
  state?: TileState;
  owner?: PlayerClient;
  playersOnTile: PlayerClient[];
  isActiveTile?: boolean;
  onHover?: (tile: TileData | null) => void;
}

export interface PropertyTierConfig {
  header: string;
}

export const PROPERTY_TIERS: Record<number, PropertyTierConfig> = {
  1: { header: "#b45309" },
  3: { header: "#b45309" },
  6: { header: "#0ea5e9" },
  8: { header: "#0ea5e9" },
  9: { header: "#0ea5e9" },
  11: { header: "#ec4899" },
  13: { header: "#ec4899" },
  14: { header: "#ec4899" },
  16: { header: "#f97316" },
  18: { header: "#f97316" },
  19: { header: "#f97316" },
  21: { header: "#ef4444" },
  23: { header: "#ef4444" },
  24: { header: "#ef4444" },
  26: { header: "#eab308" },
  27: { header: "#eab308" },
  29: { header: "#eab308" },
  31: { header: "#10b981" },
  32: { header: "#10b981" },
  34: { header: "#10b981" },
  37: { header: "#4f46e5" },
  39: { header: "#4f46e5" },
};

export const TileCell: React.FC<TileCellProps> = ({
  tile,
  state,
  owner,
  playersOnTile,
  isActiveTile = false,
  onHover,
}) => {
  const isCorner = [0, 10, 20, 30].includes(tile.index);
  const tierConfig = PROPERTY_TIERS[tile.index];

  let edge: "bottom" | "left" | "top" | "right" = "bottom";
  if (tile.index >= 1 && tile.index <= 9) edge = "bottom";
  else if (tile.index >= 11 && tile.index <= 19) edge = "left";
  else if (tile.index >= 21 && tile.index <= 29) edge = "top";
  else if (tile.index >= 31 && tile.index <= 39) edge = "right";

  // 1. CORNER TILES
  if (isCorner) {
    return (
      <div
        onMouseEnter={() => onHover && onHover(tile)}
        onMouseLeave={() => onHover && onHover(null)}
        className={`relative w-full h-full flex flex-col justify-between items-center text-center transition-colors cursor-pointer select-none overflow-hidden bg-[#F2EFE9] dark:bg-slate-900 ${
          isActiveTile ? "ring-2 ring-inset ring-amber-400 z-20" : "hover:brightness-97 dark:hover:brightness-110"
        }`}
        style={{
          gridRowStart: tile.gridRow + 1,
          gridColumnStart: tile.gridCol + 1,
        }}
      >
        {tile.index === 0 && (
          <div className="w-full h-full flex flex-col justify-between items-center p-1.5 sm:p-2 bg-emerald-100/50 dark:bg-emerald-950/30">
            <span className="font-number text-[7px] sm:text-[8.5px] font-semibold text-emerald-800 dark:text-emerald-300">
              +Rp 2jt
            </span>
            <div className="flex flex-col items-center justify-center my-auto">
              <span className="text-xs sm:text-base font-display text-[#1C2430] dark:text-white tracking-tight leading-none">
                START
              </span>
              <ArrowRight size={13} className="text-emerald-700 dark:text-emerald-400 mt-0.5" />
            </div>
            <span className="text-[7px] sm:text-[8px] font-medium text-emerald-800/80 dark:text-emerald-300/80 uppercase tracking-wider">
              Gaji
            </span>
          </div>
        )}

        {tile.index === 10 && (
          <div className="w-full h-full flex flex-col justify-between items-center p-1.5 sm:p-2 bg-rose-100/50 dark:bg-rose-950/30">
            <span className="text-[7px] sm:text-[8px] font-medium text-rose-700 dark:text-rose-400 uppercase tracking-wider">
              Rutan
            </span>
            <div className="my-auto p-1.5 rounded-md bg-[#F2EFE9] dark:bg-slate-900 border border-rose-200 dark:border-rose-800/60">
              <Lock size={14} className="text-rose-600 dark:text-rose-400" />
            </div>
            <span className="font-primary text-[7.5px] sm:text-[9px] text-[#1C2430] dark:text-slate-200 uppercase tracking-wide">
              Penjara
            </span>
          </div>
        )}

        {tile.index === 20 && (
          <div className="w-full h-full flex flex-col justify-between items-center p-1.5 sm:p-2 bg-amber-100/50 dark:bg-amber-950/30">
            <span className="text-[7px] sm:text-[8px] font-medium text-amber-800 dark:text-amber-300 uppercase tracking-wider">
              APBN
            </span>
            <div className="my-auto w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-amber-500/15 border border-amber-500/40 flex items-center justify-center">
              <span className="font-display text-xs sm:text-sm text-amber-800 dark:text-amber-300">P</span>
            </div>
            <span className="font-primary text-[7.5px] sm:text-[9px] text-[#1C2430] dark:text-slate-200 uppercase tracking-wide">
              Bebas
            </span>
          </div>
        )}

        {tile.index === 30 && (
          <div className="w-full h-full flex flex-col justify-between items-center p-1.5 sm:p-2 bg-rose-100/50 dark:bg-rose-950/30">
            <span className="text-[7px] sm:text-[8px] font-medium text-rose-700 dark:text-rose-400 uppercase tracking-wider">
              Masuk Sel
            </span>
            <div className="my-auto p-1.5 rounded-md bg-[#F2EFE9] dark:bg-slate-900 border border-rose-200 dark:border-rose-800/60">
              <Ban size={14} className="text-rose-600 dark:text-rose-400" />
            </div>
            <span className="font-primary text-[7.5px] sm:text-[9px] text-[#1C2430] dark:text-slate-200 uppercase tracking-wide">
              OTT KPK
            </span>
          </div>
        )}

        {playersOnTile.length > 0 && (
          <div className="absolute inset-x-0 bottom-1 flex flex-wrap gap-0.5 justify-center items-center px-0.5 z-20 pointer-events-none">
            {playersOnTile.map((p) => (
              <PlayerToken key={p.id} player={p} size="sm" />
            ))}
          </div>
        )}
      </div>
    );
  }

  // 2. REGULAR EDGE TILES
  const isCardGov = tile.sector === "CARD_GOVERNMENT";
  const isCardInsider = tile.sector === "CARD_INSIDER";
  const isRailroad = tile.sector === "BUMN_TRANSPORT";
  const isUtility = tile.sector === "BUMN_UTILITY";
  const isTax = tile.sector === "TAX_TILE" || tile.sector === "PUNGLI_ORBIT";
  const isProperty = tile.price > 0 && !isRailroad && !isUtility;

  const colorBarStyles: Record<string, string> = {
    bottom: "top-0 left-0 right-0 h-2 sm:h-2.5",
    top: "bottom-0 left-0 right-0 h-2 sm:h-2.5",
    left: "top-0 bottom-0 right-0 w-2 sm:w-2.5",
    right: "top-0 bottom-0 left-0 w-2 sm:w-2.5",
  };

  const directionalPadding: Record<string, string> = {
    bottom: "pt-2.5 sm:pt-3 pb-1 px-1",
    top: "pb-2.5 sm:pb-3 pt-1 px-1",
    left: "pr-2.5 sm:pr-3 pl-1 py-1",
    right: "pl-2.5 sm:pl-3 pr-1 py-1",
  };

  const headerColor = isProperty && tierConfig ? tierConfig.header : tile.colorGroup || "#64748b";

  return (
    <div
      onMouseEnter={() => onHover && onHover(tile)}
      onMouseLeave={() => onHover && onHover(null)}
      className={`relative w-full h-full flex flex-col justify-between transition-colors overflow-hidden cursor-pointer select-none ${
        isActiveTile
          ? "bg-amber-100/80 dark:bg-amber-950/40 ring-2 ring-inset ring-amber-400 z-20"
          : isCardGov
          ? "bg-[#EBE7F3] dark:bg-violet-950/25 hover:bg-[#E4DEF0] dark:hover:bg-violet-950/40"
          : isCardInsider
          ? "bg-[#F3EDE0] dark:bg-amber-950/25 hover:bg-[#EDE4D3] dark:hover:bg-amber-950/40"
          : isTax
          ? "bg-[#F3E5E7] dark:bg-rose-950/25 hover:bg-[#EEDBDE] dark:hover:bg-rose-950/40"
          : "bg-[#F2EFE9] dark:bg-slate-900 hover:bg-[#EAE6DE] dark:hover:bg-slate-800/70"
      }`}
      style={{
        gridRowStart: tile.gridRow + 1,
        gridColumnStart: tile.gridCol + 1,
      }}
    >
      {/* Thin Crisp Sector Color Strip */}
      {isProperty && (
        <div
          className={`absolute ${colorBarStyles[edge]} z-10`}
          style={{ backgroundColor: headerColor }}
        />
      )}

      {/* Main Content */}
      <div className={`flex flex-col flex-1 justify-between relative z-0 h-full ${isProperty ? directionalPadding[edge] : "p-1"}`}>
        {/* Owner & Level Indicator */}
        {owner ? (
          <div className="flex items-center justify-end gap-0.5 leading-none">
            {state?.mortgaged && (
              <span className="font-number text-[6px] font-semibold px-1 rounded bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400">
                G
              </span>
            )}
            <span
              className="text-[6.5px] sm:text-[7.5px] font-medium px-1 py-0.2 rounded text-white truncate max-w-[44px]"
              style={{ backgroundColor: owner.color }}
            >
              {owner.name}
            </span>
            {state && state.level > 0 && (
              <span className="font-number text-[6.5px] sm:text-[7.5px] text-amber-600 dark:text-amber-400 font-semibold">
                +{state.level}
              </span>
            )}
          </div>
        ) : (
          <div className="h-1" />
        )}

        {isCardGov && (
          <div className="my-auto flex flex-col items-center justify-center gap-0.5">
            <HelpCircle size={16} className="text-violet-600 dark:text-violet-400" />
            <span className="text-[7px] sm:text-[8px] font-medium text-violet-700 dark:text-violet-300 uppercase tracking-wide text-center leading-tight">
              Dana Umum
            </span>
          </div>
        )}

        {isCardInsider && (
          <div className="my-auto flex flex-col items-center justify-center gap-0.5">
            <Sparkles size={16} className="text-amber-600 dark:text-amber-400" />
            <span className="text-[7px] sm:text-[8px] font-medium text-amber-700 dark:text-amber-300 uppercase tracking-wide text-center leading-tight">
              Kesempatan
            </span>
          </div>
        )}

        {isRailroad && (
          <div className="my-auto flex flex-col items-center justify-center gap-0.5 px-0.5">
            <Train size={15} className="text-sky-600 dark:text-sky-400 shrink-0" />
            <span className="text-[7px] sm:text-[8.5px] font-medium text-slate-800 dark:text-slate-200 text-center line-clamp-2 leading-tight">
              {tile.name}
            </span>
          </div>
        )}

        {isUtility && (
          <div className="my-auto flex flex-col items-center justify-center gap-0.5 px-0.5">
            {tile.name.includes("PLN") ? (
              <Zap size={15} className="text-amber-500 shrink-0" />
            ) : (
              <Droplets size={15} className="text-sky-500 shrink-0" />
            )}
            <span className="text-[7px] sm:text-[8.5px] font-medium text-slate-800 dark:text-slate-200 text-center line-clamp-2 leading-tight">
              {tile.name}
            </span>
          </div>
        )}

        {isTax && (
          <div className="my-auto flex flex-col items-center justify-center gap-0.5 px-0.5">
            <Receipt size={14} className="text-rose-500 shrink-0" />
            <span className="text-[7px] sm:text-[8.5px] font-medium text-rose-700 dark:text-rose-300 text-center line-clamp-2 leading-tight">
              {tile.name}
            </span>
          </div>
        )}

        {isProperty && (
          <div className={`text-center my-auto px-0.5 ${state?.mortgaged ? "opacity-45 line-through" : ""}`}>
            <p className="text-[7.5px] sm:text-[9px] font-medium text-slate-800 dark:text-slate-100 leading-[1.15] line-clamp-2">
              {tile.name}
            </p>
          </div>
        )}

        {/* Clean Price Label */}
        <div className="text-center mt-auto">
          {tile.price > 0 ? (
            <span className="font-number text-[7px] sm:text-[8.5px] text-slate-500 dark:text-slate-400">
              {formatShortRupiah(tile.price)}
            </span>
          ) : isTax ? (
            <span className="font-number text-[7px] sm:text-[8.5px] text-rose-600 dark:text-rose-400">
              {formatShortRupiah(tile.rent)}
            </span>
          ) : null}
        </div>
      </div>

      {/* Players on Tile */}
      {playersOnTile.length > 0 && (
        <div className="absolute inset-x-0 bottom-1 flex flex-wrap gap-0.5 justify-center items-center px-0.5 z-20 pointer-events-none">
          {playersOnTile.map((p) => (
            <PlayerToken key={p.id} player={p} size="sm" />
          ))}
        </div>
      )}
    </div>
  );
};
