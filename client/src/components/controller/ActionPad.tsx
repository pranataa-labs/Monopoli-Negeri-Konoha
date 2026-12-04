import React from "react";
import { PlayerClient, GameSnapshot } from "../../types/game";
import { TILES } from "../../constants/board";
import { formatShortRupiah } from "../host/formatters";
import { Dices, ShoppingBag, ShieldCheck, Key, ArrowRight, Play, RotateCcw, Trophy } from "lucide-react";

interface ActionPadProps {
  player: PlayerClient;
  snapshot: GameSnapshot | null;
  onStartGame?: () => void;
  onResetGame?: () => void;
  onRoll: () => void;
  onBuy: () => void;
  onPayBail: () => void;
  onUsePass: () => void;
  onEndTurn: () => void;
}

export const ActionPad: React.FC<ActionPadProps> = ({
  player,
  snapshot,
  onStartGame,
  onResetGame,
  onRoll,
  onBuy,
  onPayBail,
  onUsePass,
  onEndTurn,
}) => {
  const vibrate = (ms = 40) => {
    if ("vibrate" in navigator) navigator.vibrate(ms);
  };

  const playersCount = snapshot?.players.length || 0;

  if (!snapshot || snapshot.status === "LOBBY") {
    const canStart = playersCount >= 2;
    return (
      <div className="space-y-2 font-property">
        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          {canStart
            ? `${playersCount} pemain siap bermain.`
            : `Menunggu minimal 2 pemain (${playersCount}/2)...`}
        </p>
        {onStartGame && (
          <button
            onClick={() => {
              vibrate(50);
              onStartGame();
            }}
            disabled={!canStart}
            className={`w-full py-3 px-4 rounded-xl font-primary text-xs flex items-center justify-center gap-2 transition-colors ${
              canStart
                ? "bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                : "bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
            }`}
          >
            <Play size={15} className={canStart ? "fill-white" : ""} />
            <span>Mulai Permainan ({playersCount})</span>
          </button>
        )}
      </div>
    );
  }

  if (snapshot.status === "GAME_OVER") {
    const winner = snapshot.players.find((p) => p.id === snapshot.winnerId);
    const isWinner = winner?.id === player.id;
    return (
      <div className="space-y-2 font-property">
        <div className="p-2.5 rounded-xl text-center bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
          <p className="text-xs font-semibold text-slate-900 dark:text-white flex items-center justify-center gap-1.5">
            <Trophy size={14} className="text-amber-500" />
            {isWinner ? "Selamat, Anda Menang!" : `Pemenang: ${winner?.name || "Selesai"}`}
          </p>
        </div>
        {onResetGame && (
          <button
            onClick={() => {
              vibrate(40);
              onResetGame();
            }}
            className="w-full py-3 px-4 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 font-primary text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <RotateCcw size={14} />
            <span>Main Lagi</span>
          </button>
        )}
      </div>
    );
  }

  if (player.isBankrupt) {
    return (
      <div className="p-3 rounded-xl text-center bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800">
        <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">
          Anda Bangkrut — Mode Penonton
        </p>
      </div>
    );
  }

  const isTurn = snapshot.activePlayerId === player.id;
  const currentTile = TILES.find((t) => t.index === player.position);
  const tileState = currentTile ? snapshot.tilesState?.[currentTile.id] : null;

  const canRoll = isTurn && !snapshot.hasRolled;
  const canBuy =
    isTurn &&
    snapshot.hasRolled &&
    !player.inJail &&
    currentTile &&
    currentTile.price > 0 &&
    tileState &&
    !tileState.ownerId &&
    player.cash >= currentTile.price;

  const canEndTurn = isTurn && snapshot.hasRolled;
  const isDoubleExtraTurn =
    Boolean(snapshot.lastRollResult?.isDouble) &&
    !player.inJail &&
    snapshot.hasRolled &&
    player.cash >= 0;

  if (!isTurn) {
    const activePlayer = snapshot.players.find((p) => p.id === snapshot.activePlayerId);
    return (
      <div className="py-2.5 px-3 rounded-xl text-center bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Giliran <span className="font-semibold text-slate-900 dark:text-white">{activePlayer?.name || "Lawan"}</span>
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2 font-property">
      {player.inJail && !snapshot.hasRolled && (
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              vibrate(50);
              onPayBail();
            }}
            disabled={player.cash < 500000}
            className={`py-2.5 px-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 border transition-colors ${
              player.cash >= 500000
                ? "bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 cursor-pointer"
                : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 cursor-not-allowed"
            }`}
          >
            <ShieldCheck size={15} /> Jaminan (500rb)
          </button>

          <button
            onClick={() => {
              vibrate(50);
              onUsePass();
            }}
            disabled={!player.hasInsiderPass}
            className={`py-2.5 px-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 border transition-colors ${
              player.hasInsiderPass
                ? "bg-violet-50 dark:bg-violet-950/40 border-violet-300 dark:border-violet-700 text-violet-700 dark:text-violet-300 cursor-pointer"
                : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 cursor-not-allowed"
            }`}
          >
            <Key size={15} /> Kartu Sakti
          </button>
        </div>
      )}

      {canBuy && currentTile && (
        <button
          onClick={() => {
            vibrate(60);
            onBuy();
          }}
          className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-primary text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <ShoppingBag size={16} />
          <span>Beli {currentTile.name} ({formatShortRupiah(currentTile.price)})</span>
        </button>
      )}

      {canRoll && (
        <button
          onClick={() => {
            vibrate(50);
            onRoll();
          }}
          className="w-full py-3.5 px-4 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 font-primary text-sm rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <Dices size={18} />
          <span>
            {player.inJail
              ? `Lempar Dadu Penjara (${player.jailTurns}/3)`
              : "Lempar Dadu"}
          </span>
        </button>
      )}

      {canEndTurn && (
        <button
          onClick={() => {
            vibrate(30);
            onEndTurn();
          }}
          className={`w-full py-3 px-4 border font-primary text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-colors ${
            player.cash < 0
              ? "bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300"
              : isDoubleExtraTurn
              ? "bg-amber-100/70 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200"
              : "bg-[#E8E5DC] dark:bg-slate-900 hover:bg-[#DFDBD0] dark:hover:bg-slate-800 border-[#C2BDB1] dark:border-slate-700 text-[#1C2430] dark:text-white"
          }`}
        >
          <span>
            {player.cash < 0
              ? "Saldo Minus — Gadai Aset atau Akhiri"
              : isDoubleExtraTurn
              ? "Giliran Ekstra (Dadu Kembar)"
              : "Akhiri Giliran"}
          </span>
          <ArrowRight size={14} />
        </button>
      )}
    </div>
  );
};
