import React, { useState, useEffect } from "react";
import { SATIRICAL_TOKENS } from "../../constants/tokens";
import { SatiricalToken, GameSnapshot } from "../../types/game";
import { Car, Accessibility, Truck, Bike, Briefcase, ShieldAlert, User, Check } from "lucide-react";

interface JoinRoomProps {
  snapshot: GameSnapshot | null;
  onJoin: (name: string, tokenId: string) => void;
  error?: string | null;
  isConnected?: boolean;
}

export const JoinRoom: React.FC<JoinRoomProps> = ({ snapshot, onJoin, error, isConnected = true }) => {
  const [name, setName] = useState("");
  const takenTokenIds = snapshot?.players.map((p) => p.token.id) || [];
  const firstAvailable = SATIRICAL_TOKENS.find((t) => !takenTokenIds.includes(t.id))?.id || SATIRICAL_TOKENS[0].id;
  const [selectedTokenId, setSelectedTokenId] = useState<string>(firstAvailable);

  useEffect(() => {
    if (takenTokenIds.includes(selectedTokenId)) {
      const nextFree = SATIRICAL_TOKENS.find((t) => !takenTokenIds.includes(t.id));
      if (nextFree) {
        setSelectedTokenId(nextFree.id);
      }
    }
  }, [takenTokenIds, selectedTokenId]);

  const isGameStarted = snapshot?.status === "PLAYING";
  const isRoomFull = (snapshot?.players.length || 0) >= 6;
  const isBlocked = !isConnected || isGameStarted || isRoomFull;

  const handleSelectToken = (token: SatiricalToken) => {
    if (!takenTokenIds.includes(token.id)) {
      setSelectedTokenId(token.id);
      if ("vibrate" in navigator) navigator.vibrate(25);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || isBlocked) return;
    onJoin(name.trim(), selectedTokenId);
    if ("vibrate" in navigator) navigator.vibrate(45);
  };

  const renderTokenIcon = (iconName: string) => {
    switch (iconName) {
      case "Car":
        return <Car size={15} />;
      case "Accessibility":
        return <Accessibility size={15} />;
      case "Truck":
        return <Truck size={15} />;
      case "Bike":
        return <Bike size={15} />;
      case "Briefcase":
        return <Briefcase size={15} />;
      case "ShieldAlert":
        return <ShieldAlert size={15} />;
      default:
        return <User size={15} />;
    }
  };

  return (
    <div className="w-full max-w-[380px] mx-auto p-5 rounded-2xl border border-[#D4D0C6] dark:border-slate-800 shadow-lg bg-[#F2EFE9] dark:bg-slate-900 select-none box-border font-property">
      <div className="mb-5">
        <p className="text-[11px] font-medium text-[#5C6470] dark:text-slate-400">
          Monopoli Negeri Konoha
        </p>
        <h2 className="text-lg font-primary text-[#1C2430] dark:text-white mt-0.5">
          Masuk ke Meja
        </h2>
      </div>

      {error && (
        <div className="mb-4 p-2.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-lg text-xs text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#1C2430] dark:text-slate-300 mb-1.5">
            Nama Pemain
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Juragan Konoha"
            maxLength={20}
            className="w-full px-3 py-2.5 bg-[#E8E5DC] dark:bg-slate-950 border border-[#C2BDB1] dark:border-slate-700 rounded-lg text-[#1C2430] dark:text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-800 dark:focus:ring-slate-400 text-base sm:text-sm transition-shadow"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#1C2430] dark:text-slate-300 mb-1.5">
            Pilih Pion
          </label>
          <div className="grid grid-cols-2 gap-2 w-full">
            {SATIRICAL_TOKENS.map((token) => {
              const isTaken = takenTokenIds.includes(token.id);
              const isSelected = selectedTokenId === token.id;

              return (
                <button
                  type="button"
                  key={token.id}
                  disabled={isTaken}
                  onClick={() => handleSelectToken(token)}
                  className={`p-2.5 rounded-xl text-left flex items-center gap-2.5 transition-colors relative cursor-pointer min-w-0 border ${
                    isTaken
                      ? "opacity-40 border-[#D4D0C6] dark:border-slate-800 bg-[#E8E5DC] dark:bg-slate-900 cursor-not-allowed"
                      : isSelected
                      ? "border-slate-800 dark:border-slate-200 bg-[#E8E5DC] dark:bg-slate-800 ring-1 ring-slate-800 dark:ring-slate-200"
                      : "border-[#D4D0C6] dark:border-slate-800 bg-[#F2EFE9] dark:bg-slate-900 hover:bg-[#EAE6DE] dark:hover:border-slate-700"
                  }`}
                >
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: token.color }}
                  >
                    {renderTokenIcon(token.icon)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-medium text-slate-900 dark:text-white block leading-tight truncate">
                      {token.name}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate mt-0.5">
                      {isTaken ? "Dipakai" : token.badge}
                    </span>
                  </div>

                  {isSelected && !isTaken && (
                    <Check size={14} className="text-emerald-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {isGameStarted && (
          <div className="p-2.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg text-xs text-amber-800 dark:text-amber-300">
            Permainan sedang berlangsung. Tunggu sesi berikutnya.
          </div>
        )}
        {isRoomFull && !isGameStarted && (
          <div className="p-2.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-lg text-xs text-rose-700 dark:text-rose-300">
            Meja sudah penuh (6/6 pemain).
          </div>
        )}

        <button
          type="submit"
          disabled={isBlocked}
          className={`w-full py-3 rounded-xl font-primary text-xs tracking-wide transition-colors ${
            isBlocked
              ? "bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
              : "bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 cursor-pointer"
          }`}
        >
          {!isConnected ? "Menghubungkan..." : "Gabung Permainan"}
        </button>
      </form>
    </div>
  );
};
