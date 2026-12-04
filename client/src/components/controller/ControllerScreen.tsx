import React from "react";
import { useSocket } from "../../hooks/useSocket";
import { JoinRoom } from "./JoinRoom";
import { WalletCard } from "./WalletCard";
import { ActionPad } from "./ActionPad";
import { TILES } from "../../constants/board";
import { PlayerToken } from "../host/PlayerToken";
import { BreakingNews } from "../host/BreakingNews";
import { formatShortRupiah } from "../host/formatters";
import { MapPin, AlertCircle, Dices, LogOut } from "lucide-react";

export const ControllerScreen: React.FC = () => {
  const urlParams = new URLSearchParams(window.location.search);
  const roomId = urlParams.get("room") || "KONOHA-01";

  const {
    snapshot,
    localPlayer,
    lastError,
    activeCard,
    joinRoom,
    startGame,
    resetGame,
    rollDice,
    buyProperty,
    upgradeProperty,
    downgradeProperty,
    mortgageProperty,
    unmortgageProperty,
    payJailBail,
    useJailPass,
    endTurn,
    leaveGame,
    dismissCard,
    clearError,
    isConnected,
  } = useSocket(roomId);

  if (!localPlayer) {
    return (
      <div className="min-h-screen w-full clean-canvas flex flex-col items-center justify-center p-4 select-none box-border font-property">
        <JoinRoom
          snapshot={snapshot}
          onJoin={joinRoom}
          error={lastError}
          isConnected={isConnected}
        />
      </div>
    );
  }

  const isLobby = !snapshot || snapshot.status === "LOBBY";
  const isTurn = snapshot?.status === "PLAYING" && snapshot?.activePlayerId === localPlayer.id;
  const currentTile = TILES.find((t) => t.index === localPlayer.position);
  const tileState = currentTile ? snapshot?.tilesState?.[currentTile.id] : null;
  const tileOwner = tileState?.ownerId
    ? snapshot?.players.find((p) => p.id === tileState.ownerId)
    : null;

  return (
    <div className="min-h-screen clean-canvas flex flex-col justify-between max-w-md mx-auto relative select-none font-property border-x border-[#D4D0C6] dark:border-slate-800">
      {/* Header */}
      <header className="px-4 py-3 bg-[#F2EFE9] dark:bg-slate-900 border-b border-[#D4D0C6] dark:border-slate-800 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-2.5 min-w-0">
          <PlayerToken player={localPlayer} size="sm" />
          <div className="min-w-0">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white leading-tight truncate">
              {localPlayer.name}
            </h3>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate block">
              {localPlayer.token.name}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isLobby ? (
            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-medium">
              Lobi
            </span>
          ) : isTurn ? (
            <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200 text-[11px] font-semibold">
              Giliran Anda
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[11px]">
              Menunggu
            </span>
          )}

          <span
            className={`w-2 h-2 rounded-full ${isConnected ? "bg-emerald-500" : "bg-rose-500"}`}
            title={isConnected ? "Terhubung" : "Terputus"}
          />

          {isLobby && (
            <button
              onClick={leaveGame}
              title="Keluar"
              className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 cursor-pointer transition-colors"
            >
              <LogOut size={14} />
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="p-4 space-y-3 flex-1 overflow-y-auto pb-36">
        {lastError && (
          <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{lastError}</span>
            </div>
            <button
              onClick={clearError}
              className="text-xs font-medium underline cursor-pointer shrink-0"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Lobby Players */}
        {isLobby && snapshot && (
          <div className="p-4 rounded-xl bg-[#F2EFE9] dark:bg-slate-900 border border-[#D4D0C6] dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#1C2430] dark:text-slate-200">
                Pemain di Meja ({snapshot.players.length}/6)
              </span>
              <span className="font-number text-[#5C6470]">{snapshot.roomId}</span>
            </div>
            <div className="divide-y divide-[#D4D0C6] dark:divide-slate-800 border border-[#D4D0C6] dark:border-slate-800 rounded-lg overflow-hidden">
              {snapshot.players.map((p) => (
                <div
                  key={p.id}
                  className={`flex items-center justify-between px-2.5 py-2 text-xs ${
                    p.id === localPlayer.id
                      ? "bg-amber-100/60 dark:bg-amber-950/30"
                      : "bg-[#F2EFE9] dark:bg-slate-900"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <PlayerToken player={p} size="sm" />
                    <span className="font-medium text-[#1C2430] dark:text-white">{p.name}</span>
                  </div>
                  <span className="text-[11px] text-[#5C6470] dark:text-slate-400">{p.token.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Last Dice */}
        {!isLobby && snapshot?.lastRollResult && (
          <div className="px-3 py-2 rounded-xl bg-[#F2EFE9] dark:bg-slate-900 border border-[#D4D0C6] dark:border-slate-800 flex items-center justify-between text-xs font-number">
            <span className="flex items-center gap-1.5 text-[#1C2430] dark:text-slate-200">
              <Dices size={14} className="text-[#5C6470]" />
              Dadu: {snapshot.lastRollResult.d1} + {snapshot.lastRollResult.d2} = {snapshot.lastRollResult.sum}
            </span>
            {snapshot.lastRollResult.isDouble && (
              <span className="text-[11px] font-medium text-amber-700 dark:text-amber-400">
                Double
              </span>
            )}
          </div>
        )}

        {/* Current Position */}
        {currentTile && (
          <div className="p-4 rounded-xl bg-[#F2EFE9] dark:bg-slate-900 border border-[#D4D0C6] dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-[#5C6470] dark:text-slate-400">
              <span className="flex items-center gap-1">
                <MapPin size={12} /> Posisi Saat Ini
              </span>
              <span className="font-number">#{currentTile.index}</span>
            </div>

            <div className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-xs shrink-0"
                style={{ backgroundColor: currentTile.colorGroup }}
              />
              <h4 className="text-sm font-primary text-[#1C2430] dark:text-white">{currentTile.name}</h4>
            </div>

            <p className="text-xs text-[#5C6470] dark:text-slate-400 leading-relaxed">{currentTile.desc}</p>

            {currentTile.price > 0 && (
              <div className="pt-2 border-t border-[#D4D0C6] dark:border-slate-800 grid grid-cols-2 gap-2 font-number text-xs">
                <div>
                  <span className="font-property text-[11px] text-[#5C6470] block">Harga</span>
                  <span className="text-[#1C2430] dark:text-white">{formatShortRupiah(currentTile.price)}</span>
                </div>
                <div>
                  <span className="font-property text-[11px] text-[#5C6470] block">Sewa Dasar</span>
                  <span className="text-emerald-700 dark:text-emerald-400">{formatShortRupiah(currentTile.rent)}</span>
                </div>
              </div>
            )}

            {tileOwner && (
              <div className="text-xs text-[#5C6470] dark:text-slate-300 flex items-center gap-2 flex-wrap">
                <span>Pemilik:</span>
                <span
                  className="px-2 py-0.5 rounded-md text-white font-medium text-[11px]"
                  style={{ backgroundColor: tileOwner.color }}
                >
                  {tileOwner.name}
                </span>
                {tileState?.mortgaged && (
                  <span className="text-[11px] text-rose-700 dark:text-rose-400">(Gadai)</span>
                )}
              </div>
            )}
          </div>
        )}

        <WalletCard
          player={localPlayer}
          snapshot={snapshot}
          onUpgrade={upgradeProperty}
          onDowngrade={downgradeProperty}
          onMortgage={mortgageProperty}
          onUnmortgage={unmortgageProperty}
          isTurn={isTurn}
        />
      </main>

      {/* Bottom Action Pad */}
      <footer className="fixed bottom-0 left-0 right-0 max-w-md mx-auto p-3.5 bg-[#F2EFE9]/95 dark:bg-slate-900/95 backdrop-blur-sm border-t border-[#D4D0C6] dark:border-slate-800 z-30">
        <ActionPad
          player={localPlayer}
          snapshot={snapshot}
          onStartGame={startGame}
          onResetGame={resetGame}
          onRoll={rollDice}
          onBuy={buyProperty}
          onPayBail={payJailBail}
          onUsePass={useJailPass}
          onEndTurn={endTurn}
        />
      </footer>

      <BreakingNews cardEvent={activeCard} onDismiss={dismissCard} />
    </div>
  );
};
