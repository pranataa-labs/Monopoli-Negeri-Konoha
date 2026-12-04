import React, { useState, useEffect } from "react";
import { TILES } from "../../constants/board";
import { GameSnapshot, NetworkConfig, PlayerClient, TileData } from "../../types/game";
import { TileCell } from "./TileCell";
import { CenterBoardDeck } from "./CenterBoardDeck";

interface BoardGridProps {
  snapshot: GameSnapshot | null;
  networkConfig?: NetworkConfig | null;
  boardScale: number;
  isPanelOpen: boolean;
  onStartGame?: () => void;
  onResetGame?: () => void;
}

export const BoardGrid: React.FC<BoardGridProps> = ({
  snapshot,
  networkConfig,
  boardScale,
  isPanelOpen,
  onStartGame,
  onResetGame,
}) => {
  const [hoveredTile, setHoveredTile] = useState<TileData | null>(null);

  const calcFitSize = (panelOpen: boolean) => {
    if (typeof window === "undefined") return 820;
    const isDesktop = window.innerWidth >= 1024;
    const availH = window.innerHeight - 16;
    const availW = window.innerWidth - (isDesktop && panelOpen ? 356 : 16);
    return Math.max(480, Math.min(availH, availW, 1200));
  };

  const [fitSize, setFitSize] = useState<number>(() => calcFitSize(isPanelOpen));

  useEffect(() => {
    const updateSize = () => setFitSize(calcFitSize(isPanelOpen));
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, [isPanelOpen]);

  const playersByTile: Record<number, PlayerClient[]> = {};
  if (snapshot) {
    snapshot.players.forEach((p) => {
      if (!playersByTile[p.position]) {
        playersByTile[p.position] = [];
      }
      playersByTile[p.position].push(p);
    });
  }

  const activePlayer = snapshot?.players.find((p) => p.id === snapshot.activePlayerId);
  const actualSize = Math.round(fitSize * boardScale);

  return (
    <div
      className="relative m-auto rounded-xl overflow-hidden clean-board-frame select-none flex items-center justify-center shrink-0 transition-[width,height] duration-150 ease-out"
      style={{ width: `${actualSize}px`, height: `${actualSize}px` }}
    >
      {/* 11x11 Perimeter Grid separated by crisp 1px lines */}
      <div
        className="w-full h-full grid gap-px bg-[#D4D0C6] dark:bg-slate-800"
        style={{
          gridTemplateColumns: "1.35fr repeat(9, 1fr) 1.35fr",
          gridTemplateRows: "1.35fr repeat(9, 1fr) 1.35fr",
        }}
      >
        {TILES.map((tile) => {
          const tileState = snapshot?.tilesState?.[tile.id];
          const owner = tileState?.ownerId
            ? snapshot?.players.find((p) => p.id === tileState.ownerId)
            : undefined;
          const playersOnTile = playersByTile[tile.index] || [];
          const isActiveTile = activePlayer?.position === tile.index;

          return (
            <TileCell
              key={tile.id}
              tile={tile}
              state={tileState}
              owner={owner}
              playersOnTile={playersOnTile}
              isActiveTile={isActiveTile}
              onHover={setHoveredTile}
            />
          );
        })}

        {/* Center Board Area (9x9) */}
        <div
          className="relative z-10 overflow-hidden"
          style={{
            gridRowStart: 2,
            gridRowEnd: 11,
            gridColumnStart: 2,
            gridColumnEnd: 11,
          }}
        >
          <CenterBoardDeck
            snapshot={snapshot}
            networkConfig={networkConfig}
            activeCardEvent={snapshot?.activeCardEvent}
            hoveredTile={hoveredTile}
            tilesState={snapshot?.tilesState}
            players={snapshot?.players}
            onStartGame={onStartGame}
            onResetGame={onResetGame}
          />
        </div>
      </div>
    </div>
  );
};
