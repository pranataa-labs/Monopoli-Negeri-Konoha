import React from "react";
import { PlayerClient, GameSnapshot, TileData } from "../../types/game";
import { TILES } from "../../constants/board";
import { formatShortRupiah } from "../host/formatters";
import { ArrowUpCircle, ArrowDownCircle, ShieldAlert, Key, Landmark, AlertTriangle } from "lucide-react";

interface WalletCardProps {
  player: PlayerClient;
  snapshot: GameSnapshot | null;
  onUpgrade: (tileId: string) => void;
  onDowngrade: (tileId: string) => void;
  onMortgage: (tileId: string) => void;
  onUnmortgage: (tileId: string) => void;
  isTurn: boolean;
}

export const WalletCard: React.FC<WalletCardProps> = ({
  player,
  snapshot,
  onUpgrade,
  onDowngrade,
  onMortgage,
  onUnmortgage,
  isTurn,
}) => {
  const ownedTiles = TILES.filter((t) => player.properties.includes(t.id));

  const getEffectiveRent = (tile: TileData, level: number, mortgaged: boolean): number => {
    if (mortgaged) return 0;
    if (tile.sector === "BUMN_TRANSPORT" && tile.rentLevels?.length) {
      const count = ownedTiles.filter(
        (t) => t.sector === "BUMN_TRANSPORT" && !snapshot?.tilesState?.[t.id]?.mortgaged
      ).length;
      return tile.rentLevels[Math.max(0, Math.min(count - 1, tile.rentLevels.length - 1))] || tile.rent;
    }
    if (tile.sector === "BUMN_UTILITY" && tile.rentLevels?.length) {
      const count = ownedTiles.filter(
        (t) => t.sector === "BUMN_UTILITY" && !snapshot?.tilesState?.[t.id]?.mortgaged
      ).length;
      return tile.rentLevels[Math.max(0, Math.min(count - 1, tile.rentLevels.length - 1))] || tile.rent;
    }
    if (tile.rentLevels && level > 0) {
      return tile.rentLevels[level] || tile.rent;
    }
    return tile.rent;
  };

  return (
    <div className="w-full space-y-3 font-property">
      {/* Cash Card */}
      <div className="p-4 rounded-xl border border-[#D4D0C6] dark:border-slate-800 bg-[#F2EFE9] dark:bg-slate-900">
        <div className="flex items-center justify-between text-xs text-[#5C6470] dark:text-slate-400 mb-1">
          <span>Saldo Tunai</span>
          <span className="font-number">{player.properties.length} aset</span>
        </div>

        <div className="flex items-baseline justify-between gap-2">
          <span className={`text-2xl font-number font-bold ${player.cash < 0 ? "text-rose-700 dark:text-rose-400" : "text-emerald-700 dark:text-emerald-400"}`}>
            {formatShortRupiah(player.cash)}
          </span>

          {player.hasInsiderPass && (
            <span className="flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800">
              <Key size={11} /> Bebas KPK
            </span>
          )}
        </div>

        {player.cash < 0 && !player.isBankrupt && (
          <div className="mt-3 p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
            <AlertTriangle size={15} className="shrink-0 mt-0.5" />
            <span>Saldo minus. Jual bangunan atau gadaikan properti sebelum mengakhiri giliran.</span>
          </div>
        )}

        {player.inJail && (
          <div className="mt-3 p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
            <ShieldAlert size={15} className="shrink-0 mt-0.5" />
            <span>
              Di Rutan KPK (sisa {Math.max(0, 3 - player.jailTurns)} percobaan lempar dadu atau bayar jaminan Rp 500rb).
            </span>
          </div>
        )}
      </div>

      {/* Owned Properties */}
      <div className="p-4 rounded-xl border border-[#D4D0C6] dark:border-slate-800 bg-[#F2EFE9] dark:bg-slate-900">
        <div className="flex items-center justify-between mb-2.5">
          <h4 className="text-xs font-semibold text-[#1C2430] dark:text-slate-200">
            Properti ({ownedTiles.length})
          </h4>
        </div>

        {ownedTiles.length === 0 ? (
          <p className="text-xs text-[#5C6470] dark:text-slate-500">
            Belum memiliki properti.
          </p>
        ) : (
          <div className="divide-y divide-[#D4D0C6] dark:divide-slate-800 border border-[#D4D0C6] dark:border-slate-800 rounded-lg max-h-60 overflow-y-auto">
            {ownedTiles.map((tile) => {
              const state = snapshot?.tilesState?.[tile.id];
              const level = state?.level || 0;
              const isMortgaged = Boolean(state?.mortgaged);
              const isPlaying = snapshot?.status === "PLAYING";
              const canUpgrade =
                isPlaying &&
                isTurn &&
                !isMortgaged &&
                Boolean(tile.upgradeCost) &&
                level < 5 &&
                player.cash >= (tile.upgradeCost || 0) &&
                !player.inJail;
              const canDowngrade = isPlaying && isTurn && level > 0;
              const canMortgage = isPlaying && isTurn && !isMortgaged && level === 0;
              const unmortgageCost = Math.round(tile.price * 0.55);
              const canUnmortgage = isPlaying && isTurn && isMortgaged && player.cash >= unmortgageCost;
              const effectiveRent = getEffectiveRent(tile, level, isMortgaged);

              return (
                <div
                  key={tile.id}
                  className="p-2.5 bg-[#F2EFE9] dark:bg-slate-900 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: tile.colorGroup }}
                      />
                      <span className={`text-xs font-medium text-slate-900 dark:text-white truncate ${isMortgaged ? "line-through opacity-60" : ""}`}>
                        {tile.name}
                      </span>
                      {isMortgaged && (
                        <span className="text-[10px] font-medium px-1.5 rounded bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400">
                          Gadai
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 font-number text-[11px] shrink-0">
                      {Boolean(tile.upgradeCost) && (
                        <span className="text-slate-500 dark:text-slate-400">Tk.{level}/5</span>
                      )}
                      <span className={isMortgaged ? "text-slate-400" : "text-emerald-600 dark:text-emerald-400"}>
                        {formatShortRupiah(effectiveRent)}
                      </span>
                    </div>
                  </div>

                  {isTurn && isPlaying && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {Boolean(tile.upgradeCost) && level < 5 && !isMortgaged && (
                        <button
                          onClick={() => onUpgrade(tile.id)}
                          disabled={!canUpgrade}
                          className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1 border transition-colors ${
                            canUpgrade
                              ? "bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300 cursor-pointer"
                              : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 cursor-not-allowed"
                          }`}
                        >
                          <ArrowUpCircle size={12} />
                          <span>Bangun ({formatShortRupiah(tile.upgradeCost || 0)})</span>
                        </button>
                      )}

                      {canDowngrade && (
                        <button
                          onClick={() => onDowngrade(tile.id)}
                          className="px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 cursor-pointer"
                        >
                          <ArrowDownCircle size={12} />
                          <span>Jual (+{formatShortRupiah(Math.round((tile.upgradeCost || 0) * 0.5))})</span>
                        </button>
                      )}

                      {canMortgage && (
                        <button
                          onClick={() => onMortgage(tile.id)}
                          className="px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1 border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 cursor-pointer"
                        >
                          <Landmark size={12} />
                          <span>Gadai (+{formatShortRupiah(Math.round(tile.price * 0.5))})</span>
                        </button>
                      )}

                      {isMortgaged && (
                        <button
                          onClick={() => onUnmortgage(tile.id)}
                          disabled={!canUnmortgage}
                          className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1 border ${
                            canUnmortgage
                              ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 cursor-pointer"
                              : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 cursor-not-allowed"
                          }`}
                        >
                          <Landmark size={12} />
                          <span>Tebus ({formatShortRupiah(unmortgageCost)})</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
