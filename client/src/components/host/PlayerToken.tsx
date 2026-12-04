import React from "react";
import { Car, Accessibility, Truck, Bike, Briefcase, ShieldAlert, User } from "lucide-react";
import { PlayerClient } from "../../types/game";

interface PlayerTokenProps {
  player: PlayerClient;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

export const PlayerToken: React.FC<PlayerTokenProps> = ({ player, size = "md", showLabel = false }) => {
  const renderIcon = () => {
    const iconSize = size === "sm" ? 11 : size === "md" ? 15 : 20;
    switch (player.token?.id) {
      case "token_rubicon":
        return <Car size={iconSize} className="text-white" />;
      case "token_wheelchair":
        return <Accessibility size={iconSize} className="text-white" />;
      case "token_odol":
        return <Truck size={iconSize} className="text-white" />;
      case "token_matic":
        return <Bike size={iconSize} className="text-white" />;
      case "token_briefcase":
        return <Briefcase size={iconSize} className="text-white" />;
      case "token_vest":
        return <ShieldAlert size={iconSize} className="text-white" />;
      default:
        return <User size={iconSize} className="text-white" />;
    }
  };

  const containerSizes = {
    sm: "w-5 h-5 border border-white dark:border-slate-900 shadow-xs",
    md: "w-7 h-7 border-2 border-white dark:border-slate-900 shadow-sm",
    lg: "w-9 h-9 border-2 border-white dark:border-slate-900 shadow-md",
  };

  const isOffline = player.connected === false;

  return (
    <div className={`flex items-center gap-1.5 select-none ${isOffline ? "opacity-45 grayscale" : ""}`}>
      <div
        className={`${containerSizes[size]} rounded-full flex items-center justify-center text-white transition-transform hover:scale-110`}
        style={{ backgroundColor: player.token?.color || player.color || "#0284c7" }}
        title={`${player.name} (${player.token?.name})${isOffline ? " - Terputus" : ""}`}
      >
        {renderIcon()}
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate max-w-[90px]">
          {player.name}
        </span>
      )}
    </div>
  );
};
