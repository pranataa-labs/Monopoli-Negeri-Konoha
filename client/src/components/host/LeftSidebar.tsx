import React, { useState } from "react";
import { GameSnapshot, NetworkConfig } from "../../types/game";
import {
  Landmark,
  Flame,
  QrCode,
  Copy,
  Check,
  Play,
  RotateCcw,
  ExternalLink,
  X,
  ShieldAlert,
  Sun,
  Moon,
  Maximize,
  Minimize,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { formatShortRupiah } from "./formatters";
import { PlayerToken } from "./PlayerToken";

interface LeftSidebarProps {
  snapshot: GameSnapshot | null;
  networkConfig: NetworkConfig | null;
  isOpen: boolean;
  isConnected: boolean;
  theme: "dark" | "light";
  isFullscreen: boolean;
  boardScale: number;
  onToggle: () => void;
  onStartGame: () => void;
  onResetGame: () => void;
  onToggleTheme: () => void;
  onToggleFullscreen: () => void;
  onZoom: (delta: number) => void;
  onResetZoom: () => void;
}

const DiceFace: React.FC<{ value: number }> = ({ value }) => {
  const dotPositions: Record<number, number[]> = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8],
  };

  const activeDots = dotPositions[value] || [4];

  return (
    <div className="w-9 h-9 bg-[#F2EFE9] dark:bg-slate-800 rounded-lg border border-[#C2BDB1] dark:border-slate-700 p-1 grid grid-cols-3 grid-rows-3 gap-0.5 shadow-2xs">
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} className="flex items-center justify-center">
          {activeDots.includes(i) && (
            <span className="w-1.5 h-1.5 rounded-full bg-slate-800 dark:bg-slate-100" />
          )}
        </div>
      ))}
    </div>
  );
};

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  snapshot,
  networkConfig,
  isOpen,
  isConnected,
  theme,
  isFullscreen,
  boardScale,
  onToggle,
  onStartGame,
  onResetGame,
  onToggleTheme,
  onToggleFullscreen,
  onZoom,
  onResetZoom,
}) => {
  const [copied, setCopied] = useState(false);
  const [showQrInGame, setShowQrInGame] = useState(false);

  if (!isOpen) return null;

  const activePlayer = snapshot?.players.find((p) => p.id === snapshot?.activePlayerId);
  const players = snapshot?.players || [];
  const rankedPlayers = [...players].sort((a, b) => {
    if (a.isBankrupt !== b.isBankrupt) return a.isBankrupt ? 1 : -1;
    return (b.netWorth ?? b.cash) - (a.netWorth ?? a.cash);
  });
  const isLobby = !snapshot || snapshot.status === "LOBBY";

  const handleCopyUrl = () => {
    const url = networkConfig?.joinUrl || `${window.location.origin}/play`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      {/* Mobile/Tablet Backdrop */}
      <div
        onClick={onToggle}
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-2xs z-30 lg:hidden"
      />

      {/* Full-Height Docked Right Navbar / Console */}
      <aside className="fixed lg:static right-0 top-0 h-full w-80 xl:w-[340px] shrink-0 z-40 bg-[#F2EFE9] dark:bg-slate-900 border-l border-[#D4D0C6] dark:border-slate-800 flex flex-col overflow-hidden">
        {/* Compact Utility Header inside Right Panel */}
        <div className="px-4 py-2.5 border-b border-[#D4D0C6] dark:border-slate-800 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${isConnected ? "bg-emerald-500" : "bg-rose-500"}`}
                title={isConnected ? "Terhubung" : "Terputus"}
              />
              <div className="flex items-center rounded-md border border-[#D4D0C6] dark:border-slate-700 bg-[#E8E5DC] dark:bg-slate-800 p-0.5">
                <button
                  onClick={() => onZoom(-0.1)}
                  className="p-1 rounded hover:bg-[#F2EFE9] dark:hover:bg-slate-700 text-[#1C2430] dark:text-slate-300 cursor-pointer transition-colors"
                  title="Perkecil Papan"
                >
                  <ZoomOut size={13} />
                </button>
                <button
                  onClick={onResetZoom}
                  className="px-2 font-number text-[11px] text-[#1C2430] dark:text-slate-200 cursor-pointer"
                  title="Pas Layar (100%)"
                >
                  {Math.round(boardScale * 100)}%
                </button>
                <button
                  onClick={() => onZoom(0.1)}
                  className="p-1 rounded hover:bg-[#F2EFE9] dark:hover:bg-slate-700 text-[#1C2430] dark:text-slate-300 cursor-pointer transition-colors"
                  title="Perbesar Papan"
                >
                  <ZoomIn size={13} />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={onToggleTheme}
                className="h-7 px-2 rounded-md border border-[#D4D0C6] dark:border-slate-700 bg-[#E8E5DC] dark:bg-slate-800 hover:bg-[#DFDBD0] dark:hover:bg-slate-700 text-[#1C2430] dark:text-slate-300 flex items-center gap-1.5 text-[11px] cursor-pointer transition-colors"
                title={theme === "dark" ? "Mode Terang" : "Mode Gelap"}
                aria-label="Toggle Theme"
              >
                {theme === "dark" ? <Sun size={13} /> : <Moon size={13} />}
                <span>{theme === "dark" ? "Terang" : "Gelap"}</span>
              </button>

              <button
                onClick={onToggleFullscreen}
                className="w-7 h-7 rounded-md border border-[#D4D0C6] dark:border-slate-700 bg-[#E8E5DC] dark:bg-slate-800 hover:bg-[#DFDBD0] dark:hover:bg-slate-700 text-[#1C2430] dark:text-slate-300 flex items-center justify-center cursor-pointer transition-colors"
                title={isFullscreen ? "Keluar Layar Penuh" : "Layar Penuh"}
                aria-label="Toggle Fullscreen"
              >
                {isFullscreen ? <Minimize size={13} /> : <Maximize size={13} />}
              </button>

              <button
                onClick={onToggle}
                className="p-1 rounded-md text-slate-500 hover:text-[#1C2430] dark:hover:text-white hover:bg-[#E8E5DC] dark:hover:bg-slate-800 cursor-pointer transition-colors"
                title="Sembunyikan Panel"
                aria-label="Sembunyikan Panel"
              >
                <X size={15} />
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#D4D0C6] dark:divide-slate-800">
          {/* 1. Status Permainan, APBN & Dadu */}
          <section className="p-4 space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              {/* APBN Card */}
              <div className="p-2.5 rounded-lg bg-amber-100/50 dark:bg-amber-950/30 border border-amber-300/70 dark:border-amber-800/50">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-amber-900 dark:text-amber-300">
                  <Landmark size={13} />
                  <span>Kas APBN</span>
                </div>
                <p className="font-number text-base font-bold text-[#1C2430] dark:text-white mt-1">
                  {formatShortRupiah(snapshot?.kasNegaraPool ?? 1000000)}
                </p>
              </div>

              {/* Dice Card */}
              <div className="p-2.5 rounded-lg bg-[#E8E5DC] dark:bg-slate-800/60 border border-[#D4D0C6] dark:border-slate-700/70 flex flex-col justify-between">
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  <span>Dadu</span>
                  {snapshot?.lastRollResult?.isDouble && (
                    <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-0.5">
                      <Flame size={10} /> 2x
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between mt-1">
                  <div className="flex items-center gap-1.5">
                    <DiceFace value={snapshot?.dice[0] || 1} />
                    <DiceFace value={snapshot?.dice[1] || 1} />
                  </div>
                  {snapshot?.lastRollResult && (
                    <span className="font-number text-sm font-bold text-slate-900 dark:text-white">
                      {snapshot.lastRollResult.sum}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Active Turn Banner or Start Button */}
            {isLobby ? (
              <button
                onClick={onStartGame}
                disabled={players.length < 2}
                className={`w-full py-2.5 px-3 rounded-lg font-primary text-xs tracking-wide transition-colors flex items-center justify-center gap-2 ${
                  players.length >= 2
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs"
                    : "bg-[#E8E5DC] dark:bg-slate-800 text-slate-500 dark:text-slate-500 cursor-not-allowed border border-[#D4D0C6] dark:border-slate-700"
                }`}
              >
                <Play size={13} className={players.length >= 2 ? "fill-white" : ""} />
                <span>
                  {players.length < 2
                    ? `Butuh 2 Pemain (${players.length}/2)`
                    : `Mulai Permainan (${players.length} Pemain)`}
                </span>
              </button>
            ) : (
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#E8E5DC] dark:bg-slate-800/60 border border-[#D4D0C6] dark:border-slate-700/70">
                {activePlayer ? (
                  <div className="flex items-center gap-2 min-w-0">
                    <PlayerToken player={activePlayer} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#1C2430] dark:text-white truncate">
                        {activePlayer.name}
                      </p>
                      <p className="text-[11px] text-[#5C6470] dark:text-slate-400">
                        {snapshot?.hasRolled ? "Menyelesaikan aksi" : "Giliran lempar dadu"}
                      </p>
                    </div>
                  </div>
                ) : (
                  <span className="text-xs font-medium text-[#5C6470] dark:text-slate-300">Selesai</span>
                )}
                <button
                  onClick={onResetGame}
                  title="Reset Meja ke Lobi"
                  className="px-2.5 py-1.5 rounded-md border border-[#D4D0C6] dark:border-slate-700 bg-[#F2EFE9] dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-[#5C6470] hover:text-rose-600 dark:text-slate-300 text-[11px] font-medium flex items-center gap-1 cursor-pointer transition-colors shrink-0"
                >
                  <RotateCcw size={12} />
                  <span>Reset</span>
                </button>
              </div>
            )}
          </section>

          {/* 2. Kontroler Ponsel */}
          <section className="p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-[#1C2430] dark:text-slate-200 flex items-center gap-1.5">
                <QrCode size={14} className="text-slate-500" />
                <span>Kontroler Ponsel</span>
              </h3>
              {!isLobby && (
                <button
                  onClick={() => setShowQrInGame(!showQrInGame)}
                  className="text-[11px] font-medium text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  {showQrInGame ? "Sembunyikan" : "Tampilkan QR"}
                </button>
              )}
            </div>

            {(isLobby || showQrInGame) && (
              <div className="mt-3 flex items-center gap-3">
                {networkConfig?.qrCodeDataUrl ? (
                  <img
                    src={networkConfig.qrCodeDataUrl}
                    alt="QR Join"
                    className="w-20 h-20 rounded-lg border border-[#D4D0C6] dark:border-slate-700 bg-[#F5F3EE] p-1 shrink-0"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-lg border border-[#D4D0C6] dark:border-slate-700 bg-[#E8E5DC] dark:bg-slate-800 flex items-center justify-center shrink-0">
                    <QrCode size={28} className="text-slate-500" />
                  </div>
                )}

                <div className="flex-1 min-w-0 space-y-1.5">
                  <button
                    onClick={handleCopyUrl}
                    className="w-full py-1.5 px-2.5 rounded-md bg-[#E8E5DC] dark:bg-slate-800 hover:bg-[#DFDBD0] dark:hover:bg-slate-700 border border-[#D4D0C6] dark:border-slate-700 font-number text-[10px] text-[#1C2430] dark:text-slate-200 flex items-center justify-between gap-1.5 cursor-pointer transition-colors"
                    title="Salin tautan"
                  >
                    <span className="truncate">
                      {networkConfig?.joinUrl?.replace(/^https?:\/\//, "") || "Salin tautan"}
                    </span>
                    {copied ? <Check size={12} className="text-emerald-600 shrink-0" /> : <Copy size={12} className="text-slate-500 shrink-0" />}
                  </button>

                  <a
                    href="/play"
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-1.5 px-2.5 rounded-md bg-slate-800 dark:bg-slate-100 hover:bg-slate-900 dark:hover:bg-white text-white dark:text-slate-900 text-[11px] font-medium flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Buka Kontroler</span>
                    <ExternalLink size={11} />
                  </a>
                </div>
              </div>
            )}
          </section>

          {/* 3. Klasemen Pemain */}
          <section className="p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-[#1C2430] dark:text-slate-200">
                Pemain
              </h3>
              <span className="font-number text-[11px] text-[#5C6470] dark:text-slate-400">
                {players.length}/6
              </span>
            </div>

            {rankedPlayers.length === 0 ? (
              <p className="text-xs text-[#5C6470] dark:text-slate-500">
                Belum ada pemain bergabung.
              </p>
            ) : (
              <div className="divide-y divide-[#D4D0C6] dark:divide-slate-800 border border-[#D4D0C6] dark:border-slate-800 rounded-lg overflow-hidden">
                {rankedPlayers.map((p, idx) => {
                  const isTurn = snapshot?.activePlayerId === p.id && snapshot?.status === "PLAYING";
                  return (
                    <div
                      key={p.id}
                      className={`flex items-center justify-between px-2.5 py-2 text-xs transition-colors ${
                        p.isBankrupt
                          ? "opacity-45 bg-[#E8E5DC] dark:bg-slate-900"
                          : isTurn
                          ? "bg-amber-100/70 dark:bg-amber-950/30"
                          : "bg-[#F2EFE9] dark:bg-slate-900"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-number text-[11px] text-slate-400 w-4">#{idx + 1}</span>
                        <PlayerToken player={p} size="sm" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="font-medium text-slate-900 dark:text-white truncate">
                              {p.name}
                            </span>
                            {p.inJail && !p.isBankrupt && (
                              <ShieldAlert size={11} className="text-rose-500 shrink-0" />
                            )}
                          </div>
                          <span className="font-number text-[10px] text-slate-500 dark:text-slate-400">
                            {p.isBankrupt ? "Bangkrut" : `${p.properties.length} aset`}
                          </span>
                        </div>
                      </div>

                      <div className="text-right font-number shrink-0">
                        <span className="font-semibold text-slate-900 dark:text-white block">
                          {formatShortRupiah(p.cash)}
                        </span>
                        {p.netWorth !== undefined && p.netWorth !== p.cash && !p.isBankrupt && (
                          <span className="text-[10px] text-slate-400">
                            Aset {formatShortRupiah(p.netWorth)}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 4. Log Aktivitas */}
          <section className="p-4 space-y-2">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Aktivitas Terbaru
            </h3>
            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {snapshot?.logs && snapshot.logs.length > 0 ? (
                snapshot.logs.map((log) => (
                  <div key={log.id} className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug flex items-start gap-2">
                    <span className="font-number text-[10px] text-slate-400 shrink-0 mt-0.5">
                      {log.time}
                    </span>
                    <span>{log.text}</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400">Belum ada aktivitas.</p>
              )}
            </div>
          </section>
        </div>
      </aside>
    </>
  );
};
