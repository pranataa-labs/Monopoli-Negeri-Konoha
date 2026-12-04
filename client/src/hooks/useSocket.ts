import { useEffect, useState, useRef, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { GameSnapshot, PlayerClient, RollResult, CardResolutionEvent } from "../types/game";
import { sound } from "./useAudio";

export function useSocket(roomId = "KONOHA-01") {
  const [isConnected, setIsConnected] = useState(false);
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);
  const [localPlayer, setLocalPlayer] = useState<PlayerClient | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const [activeRoll, setActiveRoll] = useState<RollResult | null>(null);
  const [activeCard, setActiveCard] = useState<CardResolutionEvent | null>(null);

  const socketRef = useRef<Socket | null>(null);
  const playerIdRef = useRef<string | null>(null);

  useEffect(() => {
    const pidKey = `konoha_pid_${roomId}`;
    const savedPid = sessionStorage.getItem(pidKey);
    if (savedPid) {
      playerIdRef.current = savedPid;
    }

    // Port 3001 is the backend server
    const serverUrl =
      window.location.port === "3001"
        ? window.location.origin
        : window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
        ? "http://localhost:3001"
        : `http://${window.location.hostname}:3001`;

    const socket = io(serverUrl, {
      transports: ["websocket", "polling"],
      reconnectionAttempts: 15,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setIsConnected(true);
      socket.emit("room:get_state", { roomId });

      // Auto-rejoin jika tab ini sebelumnya sudah bergabung ke ruangan
      const savedName = sessionStorage.getItem(`konoha_name_${roomId}`);
      const savedToken = sessionStorage.getItem(`konoha_token_${roomId}`);
      if (playerIdRef.current && savedName) {
        socket.emit("player:join", {
          roomId,
          name: savedName,
          tokenId: savedToken,
          playerId: playerIdRef.current,
        });
      }
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
    });

    socket.on("game:snapshot", (data: GameSnapshot) => {
      setSnapshot(data);
      const pid = playerIdRef.current || socket.id;
      if (pid) {
        const found = data.players.find((p) => p.id === pid);
        if (found) {
          setLocalPlayer(found);
        } else if (playerIdRef.current && data.status === "LOBBY") {
          setLocalPlayer(null);
        }
      }
    });

    socket.on("player:joined_success", ({ player }: { player: PlayerClient }) => {
      playerIdRef.current = player.id;
      sessionStorage.setItem(pidKey, player.id);
      sessionStorage.setItem(`konoha_name_${roomId}`, player.name);
      sessionStorage.setItem(`konoha_token_${roomId}`, player.token.id);
      setLocalPlayer(player);
      sound.playClick();
    });

    socket.on("turn:dice_rolled", ({ rollResult, activeCardEvent }: { rollResult: RollResult; activeCardEvent?: CardResolutionEvent }) => {
      setActiveRoll(rollResult);
      sound.playDiceRoll();

      if (rollResult.passedStart) {
        setTimeout(() => sound.playCash(), 500);
      }

      if (activeCardEvent) {
        setTimeout(() => {
          setActiveCard(activeCardEvent);
          if (activeCardEvent.card.actionType === "GO_TO_JAIL" || activeCardEvent.cashDelta < 0) {
            sound.playSiren();
          } else if (activeCardEvent.cashDelta > 0) {
            sound.playCash();
          } else {
            sound.playClick();
          }
        }, 800);
      }
    });

    socket.on("property:purchased", () => {
      sound.playCash();
    });

    socket.on("property:upgraded", () => {
      sound.playCash();
    });

    socket.on("game:error", ({ message }: { message: string }) => {
      setLastError(message);
      sound.playBuzzer();
    });

    return () => {
      socket.disconnect();
    };
  }, [roomId]);

  const joinRoom = useCallback(
    (name: string, tokenId: string) => {
      if (socketRef.current && isConnected) {
        const pidKey = `konoha_pid_${roomId}`;
        let pid = playerIdRef.current || sessionStorage.getItem(pidKey);
        if (!pid) {
          pid = "p_" + Math.random().toString(36).slice(2, 10) + "_" + Date.now().toString(36);
          playerIdRef.current = pid;
          sessionStorage.setItem(pidKey, pid);
        }
        socketRef.current.emit("player:join", { roomId, name, tokenId, playerId: pid });
      }
    },
    [roomId, isConnected]
  );

  const startGame = useCallback(() => {
    if (socketRef.current && isConnected) {
      sound.playClick();
      socketRef.current.emit("game:start", { roomId });
    }
  }, [roomId, isConnected]);

  const resetGame = useCallback(() => {
    if (socketRef.current && isConnected) {
      sound.playClick();
      socketRef.current.emit("game:reset", { roomId });
    }
  }, [roomId, isConnected]);

  const rollDice = useCallback(() => {
    if (socketRef.current && isConnected) {
      sound.playClick();
      socketRef.current.emit("turn:roll_dice", { roomId });
    }
  }, [roomId, isConnected]);

  const buyProperty = useCallback(() => {
    if (socketRef.current && isConnected) {
      sound.playClick();
      socketRef.current.emit("turn:buy_property", { roomId });
    }
  }, [roomId, isConnected]);

  const upgradeProperty = useCallback(
    (tileId: string) => {
      if (socketRef.current && isConnected) {
        sound.playClick();
        socketRef.current.emit("turn:upgrade_property", { roomId, tileId });
      }
    },
    [roomId, isConnected]
  );

  const downgradeProperty = useCallback(
    (tileId: string) => {
      if (socketRef.current && isConnected) {
        sound.playClick();
        socketRef.current.emit("turn:downgrade_property", { roomId, tileId });
      }
    },
    [roomId, isConnected]
  );

  const mortgageProperty = useCallback(
    (tileId: string) => {
      if (socketRef.current && isConnected) {
        sound.playClick();
        socketRef.current.emit("turn:mortgage_property", { roomId, tileId });
      }
    },
    [roomId, isConnected]
  );

  const unmortgageProperty = useCallback(
    (tileId: string) => {
      if (socketRef.current && isConnected) {
        sound.playClick();
        socketRef.current.emit("turn:unmortgage_property", { roomId, tileId });
      }
    },
    [roomId, isConnected]
  );

  const payJailBail = useCallback(() => {
    if (socketRef.current && isConnected) {
      sound.playClick();
      socketRef.current.emit("jail:pay_bail", { roomId });
    }
  }, [roomId, isConnected]);

  const useJailPass = useCallback(() => {
    if (socketRef.current && isConnected) {
      sound.playClick();
      socketRef.current.emit("jail:use_pass", { roomId });
    }
  }, [roomId, isConnected]);

  const endTurn = useCallback(() => {
    if (socketRef.current && isConnected) {
      sound.playClick();
      socketRef.current.emit("turn:end", { roomId });
    }
  }, [roomId, isConnected]);

  const leaveGame = useCallback(() => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit("player:leave", { roomId });
    }
    sessionStorage.removeItem(`konoha_pid_${roomId}`);
    sessionStorage.removeItem(`konoha_name_${roomId}`);
    sessionStorage.removeItem(`konoha_token_${roomId}`);
    playerIdRef.current = null;
    setLocalPlayer(null);
  }, [roomId, isConnected]);

  const dismissCard = useCallback(() => {
    setActiveCard(null);
  }, []);

  const clearError = useCallback(() => {
    setLastError(null);
  }, []);

  return {
    socketId: socketRef.current?.id || null,
    isConnected,
    snapshot,
    localPlayer,
    lastError,
    activeRoll,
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
  };
}
