/**
 * Authoritative GameState Machine for Monopoli Negeri Konoha 15x15.
 */

import { TILES, SECTORS } from "../constants/tiles.js";
import { GOVERNMENT_CARDS, INSIDER_CARDS } from "../constants/cards.js";
import { Player } from "./Player.js";
import { CardResolver } from "./CardResolver.js";

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export class GameState {
  constructor(roomId = "KONOHA-01") {
    this.roomId = roomId;
    this.players = [];
    this.currentTurnIndex = 0;
    this.kasNegaraPool = 1000000; // Modal stimulus awal Kas Negara Rp 1.000.000
    this.status = "LOBBY"; // LOBBY, PLAYING, GAME_OVER
    this.winnerId = null;
    this.dice = [1, 1];
    this.doubleStreak = 0;
    this.hasRolled = false;
    this.escapedJailThisTurn = false;

    this.tilesCatalog = TILES;
    this.tilesState = {};
    TILES.forEach((t) => {
      this.tilesState[t.id] = {
        ownerId: null,
        level: 0, // 0 = tanah kosong, 1-4 = ruko/gudang/villa, 5 = hotel/resort/pasar
        mortgaged: false,
      };
    });

    this.governmentDeck = shuffle(GOVERNMENT_CARDS);
    this.insiderDeck = shuffle(INSIDER_CARDS);
    this.activeCardEvent = null;
    this.lastRollResult = null;
    this.logs = [];

    this.addLog("Ruangan Monopoli Negeri Konoha dibuat. Menunggu pemain...", "SYSTEM");
  }

  addLog(text, type = "INFO") {
    this.logs.unshift({
      id: "log_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
      time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      text,
      type,
    });
    if (this.logs.length > 50) this.logs.pop();
  }

  addPlayer(playerParams) {
    if (this.status !== "LOBBY") {
      throw new Error("Permainan sudah dimulai!");
    }
    if (this.players.length >= 6) {
      throw new Error("Maksimal 6 pemain per ruangan!");
    }
    const player = new Player(playerParams);
    this.players.push(player);
    this.addLog(`${player.name} bergabung menggunakan pion ${player.token.name}.`, "PLAYER");
    return player;
  }

  markDisconnected(playerId) {
    const player = this.players.find((p) => p.id === playerId);
    if (!player) return null;
    player.connected = false;
    this.addLog(`${player.name} terputus sementara (menunggu sambung ulang).`, "WARN");
    return player;
  }

  reconnectPlayer(playerId) {
    const player = this.players.find((p) => p.id === playerId);
    if (!player) return null;
    player.connected = true;
    this.addLog(`${player.name} kembali terhubung ke meja permainan.`, "INFO");
    return player;
  }

  removePlayer(playerId) {
    const player = this.players.find((p) => p.id === playerId);
    if (!player) return null;

    // Lepas seluruh kepemilikan properti pemain
    player.properties.forEach((tileId) => {
      if (this.tilesState[tileId]) {
        this.tilesState[tileId].ownerId = null;
        this.tilesState[tileId].level = 0;
        this.tilesState[tileId].mortgaged = false;
      }
    });

    const activeBefore = this.getCurrentPlayer();
    const removedIdx = this.players.findIndex((p) => p.id === playerId);
    this.players = this.players.filter((p) => p.id !== playerId);
    this.addLog(`${player.name} keluar dari permainan.`, "WARN");

    if (this.players.length === 0) {
      this.resetToLobby();
    } else {
      if (removedIdx < this.currentTurnIndex) {
        this.currentTurnIndex = Math.max(0, this.currentTurnIndex - 1);
      }
      this.currentTurnIndex = this.currentTurnIndex % this.players.length;
      if (activeBefore?.id === playerId) {
        this.hasRolled = false;
        this.doubleStreak = 0;
        this.escapedJailThisTurn = false;
        this.lastRollResult = null;
      }
      if (this.status === "PLAYING") {
        this.checkWinner();
      }
    }
    return player;
  }

  resetToLobby() {
    this.status = "LOBBY";
    this.winnerId = null;
    this.currentTurnIndex = 0;
    this.kasNegaraPool = 1000000;
    this.dice = [1, 1];
    this.doubleStreak = 0;
    this.hasRolled = false;
    this.escapedJailThisTurn = false;
    this.activeCardEvent = null;
    this.lastRollResult = null;

    Object.keys(this.tilesState).forEach((tileId) => {
      this.tilesState[tileId] = {
        ownerId: null,
        level: 0,
        mortgaged: false,
      };
    });

    this.players.forEach((p) => {
      p.cash = 15000000;
      p.position = 0;
      p.inJail = false;
      p.jailTurns = 0;
      p.hasInsiderPass = false;
      p.properties = [];
      p.activeBuffs = [];
      p.isBankrupt = false;
    });

    this.governmentDeck = shuffle(GOVERNMENT_CARDS);
    this.insiderDeck = shuffle(INSIDER_CARDS);
    this.addLog("Meja permainan direset ke Lobi.", "SYSTEM");
  }

  startGame() {
    if (this.players.length < 2) {
      throw new Error("Minimal 2 pemain untuk memulai permainan!");
    }
    this.status = "PLAYING";
    this.winnerId = null;
    this.currentTurnIndex = 0;
    this.doubleStreak = 0;
    this.hasRolled = false;
    this.escapedJailThisTurn = false;
    this.lastRollResult = null;
    const activePlayer = this.getCurrentPlayer();
    this.addLog(`Permainan dimulai! Giliran pertama: ${activePlayer.name}.`, "GAME");
  }

  getCurrentPlayer() {
    if (this.players.length === 0) return null;
    return this.players[this.currentTurnIndex % this.players.length];
  }

  /**
   * Mengocok dadu dan memindahkan posisi pemain
   */
  rollDice(forcedDice = null) {
    if (this.status !== "PLAYING") {
      throw new Error("Permainan belum dimulai atau sudah selesai!");
    }
    const player = this.getCurrentPlayer();
    if (!player) throw new Error("Tidak ada pemain aktif");
    if (player.isBankrupt) throw new Error("Pemain sudah dinyatakan bangkrut!");
    if (this.hasRolled) throw new Error("Anda sudah melempar dadu pada giliran ini!");

    const d1 = forcedDice ? forcedDice[0] : Math.floor(Math.random() * 6) + 1;
    const d2 = forcedDice ? forcedDice[1] : Math.floor(Math.random() * 6) + 1;
    this.dice = [d1, d2];
    const sum = d1 + d2;
    const isDouble = d1 === d2;

    this.hasRolled = true;
    this.escapedJailThisTurn = false;

    // Jika sedang di dalam penjara
    if (player.inJail) {
      if (isDouble) {
        player.releaseFromJail();
        this.escapedJailThisTurn = true;
        this.doubleStreak = 0;
        this.addLog(`${player.name} melempar dadu kembar (${d1}-${d2}) dan BEBAS dari Rutan KPK!`, "SUCCESS");
      } else {
        player.jailTurns++;
        if (player.jailTurns >= 3) {
          // Wajib bayar jaminan Rp 500.000 setelah 3 giliran gagal
          player.deductCash(500000);
          this.kasNegaraPool += 500000;
          player.releaseFromJail();
          this.escapedJailThisTurn = true;
          this.addLog(`${player.name} sudah 3 giliran di Rutan KPK. Bayar jaminan pengacara Rp 500.000 dan bebas.`, "WARN");
        } else {
          this.addLog(`${player.name} gagal melempar dadu kembar (${d1}-${d2}), masih ditahan di Rutan KPK (Percobaan ke-${player.jailTurns}/3).`, "WARN");
          this.lastRollResult = { d1, d2, sum, isDouble, previousPosition: player.position, newPosition: player.position, passedStart: false };
          return this.lastRollResult;
        }
      }
    } else if (isDouble) {
      // Cek double streak (3 kali berturut-turut masuk penjara)
      this.doubleStreak++;
      if (this.doubleStreak >= 3) {
        const prevPos = player.position;
        player.sendToJail(10);
        this.doubleStreak = 0;
        this.hasRolled = true;
        this.addLog(`${player.name} melempar dadu kembar 3 kali berturut-turut! Dianggap mencurigakan (OTT KPK) dan masuk sel!`, "ERROR");
        this.lastRollResult = { d1, d2, sum, isDouble, previousPosition: prevPos, newPosition: 10, passedStart: false };
        return this.lastRollResult;
      }
    } else {
      this.doubleStreak = 0;
    }

    const prevPos = player.position;
    const rawPos = prevPos + sum;
    const boardSize = this.tilesCatalog.length;
    const newPos = rawPos % boardSize;
    const passedStart = rawPos >= boardSize;

    player.moveTo(newPos, boardSize);

    // Gaji START: Rp 2.000.000 dipotong Tapera & PPh 10% (Rp 200.000)
    if (passedStart && newPos !== 0) {
      player.addCash(1800000);
      this.kasNegaraPool += 200000;
      this.addLog(`${player.name} melewati petak START! Terima gaji bersih Rp 1.800.000 (Dipangkas Tapera 10% = Rp 200.000 ke Kas Negara).`, "SUCCESS");
    } else if (newPos === 0) {
      player.addCash(1800000);
      this.kasNegaraPool += 200000;
      this.addLog(`${player.name} mendarat pas di petak START! Terima gaji bersih Rp 1.800.000 (+Rp 200.000 ke Kas Negara).`, "SUCCESS");
    }

    this.lastRollResult = { d1, d2, sum, isDouble, previousPosition: prevPos, newPosition: newPos, passedStart };
    this.addLog(`${player.name} melempar dadu [${d1}, ${d2}] (Total ${sum}) dan melangkah ke petak #${newPos} (${this.tilesCatalog[newPos].name}).`, "ROLL");

    // Selesaikan efek petak secara otomatis
    this.resolveTileEffect(player, newPos);

    // Cek jika pemain langsung bangkrut total (saldo minus & tidak punya aset untuk dilikuidasi)
    this.autoCheckInsolvency(player);

    return this.lastRollResult;
  }

  /**
   * Menangani efek petak saat pemain mendarat
   */
  resolveTileEffect(player, tileIndex, { skipCardDraw = false } = {}) {
    const tile = this.tilesCatalog[tileIndex];
    const tileState = this.tilesState[tile.id];

    switch (tile.sector) {
      case SECTORS.SPECIAL_GOTOJAIL: {
        player.sendToJail(10);
        this.doubleStreak = 0;
        this.addLog(`${player.name} TERJARING OTT KPK di petak #${tileIndex}! Langsung diseret ke Rutan KPK.`, "ERROR");
        break;
      }

      case SECTORS.SPECIAL_FREEPARKING: {
        // Mendarat di CAIR PROYEK APBN / BANSOS: Kuras seluruh Kas Negara Pool!
        const bounty = this.kasNegaraPool;
        if (bounty > 0) {
          player.addCash(bounty);
          this.kasNegaraPool = 0;
          this.addLog(`${player.name} MENDARAT DI PROYEK APBN / BANSOS! Menguras seluruh Kas Negara Pool sebesar Rp ${bounty.toLocaleString("id-ID")}!`, "SUCCESS");
        } else {
          this.addLog(`${player.name} nongkrong di proyek APBN, tapi kas negara sedang kosong!`, "INFO");
        }
        break;
      }

      case SECTORS.TAX_TILE:
      case SECTORS.PUNGLI_ORBIT: {
        const tax = tile.rent || 500000;
        player.deductCash(tax);
        this.kasNegaraPool += tax;
        this.addLog(`${player.name} mendarat di ${tile.name}. Bayar pajak/denda Rp ${tax.toLocaleString("id-ID")} ke Kas Negara Pool.`, "WARN");
        break;
      }

      case SECTORS.CARD_GOVERNMENT: {
        if (!skipCardDraw) {
          this.drawCard(player, "GOVERNMENT");
        }
        break;
      }

      case SECTORS.CARD_INSIDER: {
        if (!skipCardDraw) {
          this.drawCard(player, "INSIDER");
        }
        break;
      }

      default: {
        // Petak Properti / Transport / Utilitas
        if (tile.price > 0) {
          if (tileState.ownerId && tileState.ownerId !== player.id) {
            // Bayar uang sewa ke pemilik
            const owner = this.players.find((p) => p.id === tileState.ownerId);
            if (owner && !owner.isBankrupt && !tileState.mortgaged) {
              this.payRent(player, owner, tile, tileState);
            }
          }
        }
      }
    }
  }

  payRent(tenant, landlord, tile, tileState) {
    let rent = tile.rent || 50000;

    if (tile.sector === SECTORS.BUMN_TRANSPORT && tile.rentLevels?.length) {
      const ownedCount = landlord.properties.filter((id) => {
        const t = this.tilesCatalog.find((x) => x.id === id);
        return t && t.sector === SECTORS.BUMN_TRANSPORT && !this.tilesState[id]?.mortgaged;
      }).length;
      const idx = Math.max(0, Math.min(ownedCount - 1, tile.rentLevels.length - 1));
      rent = tile.rentLevels[idx] || rent;
    } else if (tile.sector === SECTORS.BUMN_UTILITY && tile.rentLevels?.length) {
      const ownedCount = landlord.properties.filter((id) => {
        const t = this.tilesCatalog.find((x) => x.id === id);
        return t && t.sector === SECTORS.BUMN_UTILITY && !this.tilesState[id]?.mortgaged;
      }).length;
      const idx = Math.max(0, Math.min(ownedCount - 1, tile.rentLevels.length - 1));
      rent = tile.rentLevels[idx] || rent;
    } else if (tile.rentLevels && tileState.level > 0) {
      rent = tile.rentLevels[tileState.level] || rent;
    } else if (tileState.level === 0 && tile.colorGroup) {
      // Bonus monopoli 2x sewa dasar jika pemilik menguasai seluruh grup warna & tidak tergadai
      const groupTiles = this.tilesCatalog.filter(
        (t) => t.price > 0 && t.sector !== SECTORS.BUMN_TRANSPORT && t.sector !== SECTORS.BUMN_UTILITY && t.colorGroup === tile.colorGroup
      );
      if (
        groupTiles.length > 0 &&
        groupTiles.every((t) => this.tilesState[t.id]?.ownerId === landlord.id && !this.tilesState[t.id]?.mortgaged)
      ) {
        rent = rent * 2;
      }
    }

    // Cek active buffs sektor
    const buff = landlord.activeBuffs.find((b) => b.sector === tile.sector);
    if (buff) {
      rent = Math.round(rent * buff.rentMultiplier);
    }

    // Twist Satir: Jika pemilik sedang di Rutan KPK, dipotong biaya fasilitas sel 20%
    if (landlord.inJail) {
      const jailCut = Math.round(rent * 0.2);
      const landlordShare = rent - jailCut;
      tenant.deductCash(rent);
      landlord.addCash(landlordShare);
      this.kasNegaraPool += jailCut;
      this.addLog(`${tenant.name} membayar sewa Rp ${rent.toLocaleString("id-ID")} ke ${landlord.name} yang sedang di sel KPK. Dipotong sewa sel mewah 20% (Rp ${jailCut.toLocaleString("id-ID")} ke Kas Negara).`, "WARN");
    } else {
      tenant.deductCash(rent);
      landlord.addCash(rent);
      this.addLog(`${tenant.name} membayar sewa Rp ${rent.toLocaleString("id-ID")} ke ${landlord.name} di ${tile.name}.`, "WARN");
    }
  }

  drawCard(player, deckType) {
    let card = null;
    if (deckType === "GOVERNMENT") {
      card = this.governmentDeck.shift();
      this.governmentDeck.push(card);
    } else {
      card = this.insiderDeck.shift();
      this.insiderDeck.push(card);
    }

    if (!card) return null;

    const resolution = CardResolver.resolve({
      player,
      card,
      gameState: this,
      allPlayers: this.players,
    });

    this.activeCardEvent = resolution;
    this.addLog(`[KARTU ${card.deck === "GOVERNMENT" ? "KEBIJAKAN" : "ORANG DALAM"}] ${card.title}: ${resolution.description}`, "CARD");
    return resolution;
  }

  buyCurrentTile(playerId) {
    if (this.status !== "PLAYING") throw new Error("Permainan belum dimulai!");
    const player = this.players.find((p) => p.id === playerId);
    if (!player) throw new Error("Pemain tidak ditemukan");
    if (player.id !== this.getCurrentPlayer()?.id) throw new Error("Bukan giliran Anda!");
    if (!this.hasRolled) throw new Error("Lempar dadu terlebih dahulu sebelum membeli petak!");
    if (player.inJail) throw new Error("Tidak dapat membeli petak saat ditahan di Rutan KPK!");

    const tile = this.tilesCatalog[player.position];
    const tileState = this.tilesState[tile.id];

    if (!tile.price || tile.price === 0) throw new Error("Petak ini tidak dapat dibeli!");
    if (tileState.ownerId) throw new Error("Petak ini sudah dimiliki pemain lain!");
    if (player.cash < tile.price) throw new Error("Saldo uang tidak mencukupi untuk membeli petak ini!");

    player.deductCash(tile.price);
    tileState.ownerId = player.id;
    tileState.level = 0;
    tileState.mortgaged = false;
    player.addProperty(tile.id);

    this.addLog(`${player.name} membeli hak milik ${tile.name} seharga Rp ${tile.price.toLocaleString("id-ID")}!`, "SUCCESS");
    return { player, tile, tileState };
  }

  upgradeTile(playerId, tileId) {
    if (this.status !== "PLAYING") throw new Error("Permainan belum dimulai!");
    const player = this.players.find((p) => p.id === playerId);
    if (!player) throw new Error("Pemain tidak ditemukan");
    if (player.id !== this.getCurrentPlayer()?.id) throw new Error("Bukan giliran Anda!");
    if (player.inJail) throw new Error("Tidak bisa membangun saat ditahan di Rutan KPK!");

    const tile = this.tilesCatalog.find((t) => t.id === tileId);
    const tileState = this.tilesState[tileId];

    if (!tile || !tileState) throw new Error("Petak tidak valid!");
    if (tileState.ownerId !== player.id) throw new Error("Anda bukan pemilik petak ini!");
    if (tileState.mortgaged) throw new Error("Tebus gadai terlebih dahulu sebelum membangun!");
    if (!tile.upgradeCost) throw new Error("Petak ini tidak memiliki izin peningkatan bangunan!");
    if (tileState.level >= 5) throw new Error("Bangunan sudah mencapai tingkat maksimal (Hotel/Resort/Menara)!");
    if (player.cash < tile.upgradeCost) throw new Error("Saldo tidak cukup untuk biaya upgrade!");

    player.deductCash(tile.upgradeCost);
    tileState.level += 1;

    this.addLog(`${player.name} meningkatkan level ${tile.name} ke Tingkat ${tileState.level} seharga Rp ${tile.upgradeCost.toLocaleString("id-ID")}.`, "SUCCESS");
    return { player, tile, tileState };
  }

  downgradeTile(playerId, tileId) {
    if (this.status !== "PLAYING") throw new Error("Permainan belum dimulai!");
    const player = this.players.find((p) => p.id === playerId);
    if (!player) throw new Error("Pemain tidak ditemukan");
    if (player.id !== this.getCurrentPlayer()?.id) throw new Error("Bukan giliran Anda!");

    const tile = this.tilesCatalog.find((t) => t.id === tileId);
    const tileState = this.tilesState[tileId];

    if (!tile || !tileState) throw new Error("Petak tidak valid!");
    if (tileState.ownerId !== player.id) throw new Error("Anda bukan pemilik petak ini!");
    if (tileState.level <= 0) throw new Error("Tidak ada bangunan yang dapat dijual!");

    const refund = Math.round((tile.upgradeCost || 0) * 0.5);
    tileState.level -= 1;
    player.addCash(refund);

    this.addLog(`${player.name} menjual 1 tingkat bangunan di ${tile.name} dan menerima Rp ${refund.toLocaleString("id-ID")}.`, "WARN");
    return { player, tile, tileState, refund };
  }

  mortgageTile(playerId, tileId) {
    if (this.status !== "PLAYING") throw new Error("Permainan belum dimulai!");
    const player = this.players.find((p) => p.id === playerId);
    if (!player) throw new Error("Pemain tidak ditemukan");
    if (player.id !== this.getCurrentPlayer()?.id) throw new Error("Bukan giliran Anda!");

    const tile = this.tilesCatalog.find((t) => t.id === tileId);
    const tileState = this.tilesState[tileId];

    if (!tile || !tileState) throw new Error("Petak tidak valid!");
    if (tileState.ownerId !== player.id) throw new Error("Anda bukan pemilik petak ini!");
    if (tileState.mortgaged) throw new Error("Properti ini sudah digadaikan!");
    if (tileState.level > 0) throw new Error("Jual semua bangunan terlebih dahulu sebelum menggadaikan!");

    const value = Math.round(tile.price * 0.5);
    tileState.mortgaged = true;
    player.addCash(value);

    this.addLog(`${player.name} menggadaikan ${tile.name} senilai Rp ${value.toLocaleString("id-ID")}.`, "WARN");
    return { player, tile, tileState, value };
  }

  unmortgageTile(playerId, tileId) {
    if (this.status !== "PLAYING") throw new Error("Permainan belum dimulai!");
    const player = this.players.find((p) => p.id === playerId);
    if (!player) throw new Error("Pemain tidak ditemukan");
    if (player.id !== this.getCurrentPlayer()?.id) throw new Error("Bukan giliran Anda!");

    const tile = this.tilesCatalog.find((t) => t.id === tileId);
    const tileState = this.tilesState[tileId];

    if (!tile || !tileState) throw new Error("Petak tidak valid!");
    if (tileState.ownerId !== player.id) throw new Error("Anda bukan pemilik petak ini!");
    if (!tileState.mortgaged) throw new Error("Properti ini tidak sedang digadaikan!");

    const cost = Math.round(tile.price * 0.55);
    if (player.cash < cost) throw new Error("Saldo tidak cukup untuk menebus gadai!");

    player.deductCash(cost);
    tileState.mortgaged = false;

    this.addLog(`${player.name} menebus gadai ${tile.name} seharga Rp ${cost.toLocaleString("id-ID")}.`, "SUCCESS");
    return { player, tile, tileState, cost };
  }

  payJailBail(playerId) {
    if (this.status !== "PLAYING") throw new Error("Permainan belum dimulai!");
    const player = this.players.find((p) => p.id === playerId);
    if (!player || !player.inJail) throw new Error("Pemain tidak sedang ditahan di sel!");
    if (player.id !== this.getCurrentPlayer()?.id) throw new Error("Hanya dapat membayar jaminan pada giliran Anda!");
    if (this.hasRolled) throw new Error("Anda sudah melempar dadu pada giliran ini!");
    if (player.cash < 500000) throw new Error("Saldo tidak cukup untuk membayar jaminan pengacara!");

    player.deductCash(500000);
    this.kasNegaraPool += 500000;
    player.releaseFromJail();
    this.addLog(`${player.name} membayar uang jaminan & pengacara kondang Rp 500.000 dan BEBAS dari Rutan KPK!`, "SUCCESS");
    return player;
  }

  useJailPass(playerId) {
    if (this.status !== "PLAYING") throw new Error("Permainan belum dimulai!");
    const player = this.players.find((p) => p.id === playerId);
    if (!player || !player.inJail) throw new Error("Pemain tidak sedang ditahan di sel!");
    if (player.id !== this.getCurrentPlayer()?.id) throw new Error("Hanya dapat memakai kartu sakti pada giliran Anda!");
    if (this.hasRolled) throw new Error("Anda sudah melempar dadu pada giliran ini!");
    if (!player.hasInsiderPass) throw new Error("Anda tidak memiliki Kartu Sakti 'Kenalan Orang Dalam'!");

    player.hasInsiderPass = false;
    player.releaseFromJail();
    this.addLog(`${player.name} mengeluarkan Kartu Sakti 'Kenalan Pejabat Tinggi' dan bebas seketika tanpa bayar denda!`, "SUCCESS");
    return player;
  }

  getLiquidationValue(player) {
    let value = 0;
    for (const tileId of player.properties) {
      const tile = this.tilesCatalog.find((t) => t.id === tileId);
      const state = this.tilesState[tileId];
      if (!tile || !state) continue;
      if (state.level > 0) {
        value += state.level * Math.round((tile.upgradeCost || 0) * 0.5);
      }
      if (!state.mortgaged) {
        value += Math.round((tile.price || 0) * 0.5);
      }
    }
    return value;
  }

  autoCheckInsolvency(player) {
    if (player.cash < 0 && !player.isBankrupt) {
      const liquidValue = this.getLiquidationValue(player);
      if (player.cash + liquidValue < 0) {
        this.declareBankrupt(player);
      }
    }
  }

  declareBankrupt(player) {
    if (!player || player.isBankrupt) return;
    player.isBankrupt = true;
    player.inJail = false;
    player.properties.forEach((tileId) => {
      if (this.tilesState[tileId]) {
        this.tilesState[tileId].ownerId = null;
        this.tilesState[tileId].level = 0;
        this.tilesState[tileId].mortgaged = false;
      }
    });
    player.properties = [];
    this.addLog(`${player.name} DINYATAKAN BANGKRUT! Seluruh aset disita kembali oleh Negara.`, "ERROR");
    this.checkWinner();
  }

  checkWinner() {
    if (this.status !== "PLAYING") return null;
    const alive = this.players.filter((p) => !p.isBankrupt);
    if (alive.length === 1 && this.players.length >= 2) {
      this.status = "GAME_OVER";
      this.winnerId = alive[0].id;
      this.addLog(`🏆 ${alive[0].name} MENANG MUTLAK sebagai Penguasa Negeri Konoha!`, "GAME");
      return alive[0];
    }
    if (alive.length === 0) {
      this.status = "GAME_OVER";
      this.winnerId = null;
    }
    return null;
  }

  endTurn() {
    if (this.status !== "PLAYING") return null;
    const player = this.getCurrentPlayer();
    if (!player) return null;

    // Bersihkan kartu pop-up
    this.activeCardEvent = null;

    // Jika pemain masih minus di akhir giliran, nyatakan bangkrut
    if (player.cash < 0 && !player.isBankrupt) {
      this.declareBankrupt(player);
      if (this.status === "GAME_OVER") {
        this.hasRolled = false;
        this.doubleStreak = 0;
        this.escapedJailThisTurn = false;
        this.lastRollResult = null;
        return { nextPlayer: null, extraTurn: false, gameOver: true };
      }
    }

    // Turunkan sisa durasi buff
    player.decrementBuffs();

    // Jika melempar dadu kembar (double) dan tidak masuk/baru keluar penjara, dapat giliran ekstra!
    if (
      this.lastRollResult &&
      this.lastRollResult.isDouble &&
      !player.inJail &&
      !player.isBankrupt &&
      !this.escapedJailThisTurn
    ) {
      this.hasRolled = false;
      this.addLog(`${player.name} melempar dadu kembar dan mendapat GILIRAN TAMBAHAN!`, "SUCCESS");
      return { nextPlayer: player, extraTurn: true };
    }

    // Giliran beralih ke pemain berikutnya yang belum bangkrut
    const total = this.players.length;
    let nextIdx = (this.currentTurnIndex + 1) % total;
    for (let i = 0; i < total; i++) {
      if (!this.players[nextIdx].isBankrupt) break;
      nextIdx = (nextIdx + 1) % total;
    }

    this.currentTurnIndex = nextIdx;
    this.hasRolled = false;
    this.doubleStreak = 0;
    this.escapedJailThisTurn = false;
    this.lastRollResult = null;
    const nextPlayer = this.getCurrentPlayer();
    this.addLog(`Giliran berganti ke ${nextPlayer.name}.`, "INFO");
    return { nextPlayer, extraTurn: false };
  }

  getPublicSnapshot() {
    return {
      roomId: this.roomId,
      status: this.status,
      winnerId: this.winnerId,
      currentTurnIndex: this.currentTurnIndex,
      activePlayerId: this.getCurrentPlayer()?.id || null,
      kasNegaraPool: this.kasNegaraPool,
      dice: this.dice,
      hasRolled: this.hasRolled,
      lastRollResult: this.lastRollResult,
      activeCardEvent: this.activeCardEvent,
      players: this.players.map((p) => ({
        id: p.id,
        name: p.name,
        color: p.color,
        cash: p.cash,
        netWorth: p.getNetWorth(this.tilesCatalog, this.tilesState),
        position: p.position,
        inJail: p.inJail,
        jailTurns: p.jailTurns,
        hasInsiderPass: p.hasInsiderPass,
        properties: p.properties,
        activeBuffs: p.activeBuffs,
        isBankrupt: p.isBankrupt,
        connected: p.connected,
        token: p.token,
      })),
      tilesState: this.tilesState,
      logs: this.logs.slice(0, 20),
    };
  }
}
