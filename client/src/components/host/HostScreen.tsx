import React, { useState, useEffect } from "react";
import { useSocket } from "../../hooks/useSocket";
import { BoardGrid } from "./BoardGrid";
import { LeftSidebar } from "./LeftSidebar";
import { BreakingNews } from "./BreakingNews";
import { NetworkConfig } from "../../types/game";
import { PanelRight } from "lucide-react";

export const HostScreen: React.FC = () => {
  const {
    snapshot,
    activeCard,
    startGame,
    resetGame,
    dismissCard,
    isConnected,
  } = useSocket("KONOHA-01");

  const [networkConfig, setNetworkConfig] = useState<NetworkConfig | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return window.innerWidth >= 1024;
  });
  const [boardScale, setBoardScale] = useState<number>(1.0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [theme, setTheme] = useState<"dark" | "light">(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("konoha_theme");
      if (saved === "light" || saved === "dark") return saved;
    }
    return "light";
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.classList.toggle("light", theme === "light");
    localStorage.setItem("konoha_theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const handleZoom = (delta: number) => {
    setBoardScale((prev) => Math.min(1.5, Math.max(0.75, parseFloat((prev + delta).toFixed(2)))));
  };

  useEffect(() => {
    const serverUrl =
      window.location.port === "3001"
        ? window.location.origin
        : window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
        ? "http://localhost:3001"
        : `http://${window.location.hostname}:3001`;

    fetch(`${serverUrl}/api/network`)
      .then((res) => res.json())
      .then((data) => setNetworkConfig(data))
      .catch(() => {
        setNetworkConfig({
          localIp: window.location.hostname,
          port: 3001,
          clientPort: 5173,
          joinUrl: `http://${window.location.hostname}:5173/play`,
          qrCodeDataUrl: "",
        });
      });
  }, []);

  return (
    <div className="h-screen w-screen clean-canvas flex select-none relative font-property overflow-hidden">
      {/* Main Full-Height Board Stage (flex + m-auto on child prevents top/left clipping when zoomed) */}
      <main className="flex-1 overflow-auto flex p-2 min-w-0 relative">
        {!isPanelOpen && (
          <button
            onClick={() => setIsPanelOpen(true)}
            className="fixed top-3 right-3 z-30 h-8 px-2.5 rounded-lg border border-[#C2BDB1] dark:border-slate-700 bg-[#F2EFE9]/95 dark:bg-slate-900/95 backdrop-blur-sm shadow-xs text-xs font-medium text-[#1C2430] dark:text-slate-200 hover:bg-[#E8E5DC] dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer transition-colors"
            title="Buka Menu"
          >
            <PanelRight size={14} />
            <span>Menu</span>
          </button>
        )}

        <BoardGrid
          snapshot={snapshot}
          networkConfig={networkConfig}
          boardScale={boardScale}
          isPanelOpen={isPanelOpen}
          onStartGame={startGame}
          onResetGame={resetGame}
        />
      </main>

      {/* Right Docked Console / Menu */}
      <LeftSidebar
        snapshot={snapshot}
        networkConfig={networkConfig}
        isOpen={isPanelOpen}
        isConnected={isConnected}
        theme={theme}
        isFullscreen={isFullscreen}
        boardScale={boardScale}
        onToggle={() => setIsPanelOpen(!isPanelOpen)}
        onStartGame={startGame}
        onResetGame={resetGame}
        onToggleTheme={toggleTheme}
        onToggleFullscreen={toggleFullscreen}
        onZoom={handleZoom}
        onResetZoom={() => setBoardScale(1.0)}
      />

      {/* Breaking News Popup Card Overlay */}
      <BreakingNews cardEvent={activeCard} onDismiss={dismissCard} />
    </div>
  );
};
