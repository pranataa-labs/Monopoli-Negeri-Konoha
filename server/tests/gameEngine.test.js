import test from "node:test";
import assert from "node:assert/strict";
import { GameState } from "../src/models/GameState.js";
import { Player } from "../src/models/Player.js";
import { TOKENS } from "../src/constants/tokens.js";
import { CardResolver } from "../src/models/CardResolver.js";
import { SECTORS } from "../src/constants/tiles.js";

test("GameState - Player Management & Start Game", () => {
  const game = new GameState("TEST-ROOM");
  const p1 = game.addPlayer({ id: "p1", name: "Bapak Oligarki", token: TOKENS[0] });
  const p2 = game.addPlayer({ id: "p2", name: "Anak Pejabat", token: TOKENS[1] });

  assert.equal(game.players.length, 2);
  assert.equal(p1.cash, 15000000, "Modal awal harus Rp 15.000.000");

  game.startGame();
  assert.equal(game.status, "PLAYING");
  assert.equal(game.getCurrentPlayer().id, "p1");
});

test("GameState - Passing START with Tapera Cut", () => {
  const game = new GameState("TEST-ROOM");
  const p1 = game.addPlayer({ id: "p1", name: "Pemain 1", token: TOKENS[0] });
  game.addPlayer({ id: "p2", name: "Pemain 2", token: TOKENS[1] });
  game.startGame();

  p1.position = 38; // 2 langkah lagi lewat START (Tile 0 dalam 40 petak)
  const initialPool = game.kasNegaraPool;
  const initialCash = p1.cash;

  // Lempar dadu 3 (38 + 3 = 41 % 40 = index 1) -> lewat START
  game.rollDice([1, 2]);

  assert.equal(p1.position, 1);
  assert.equal(p1.cash, initialCash + 1800000, "Pemain menerima bersih Rp 1.800.000");
  assert.equal(game.kasNegaraPool, initialPool + 200000, "Kas Negara Pool bertambah Rp 200.000 dari Tapera");
});

test("GameState - Free Parking Drains Kas Negara Pool", () => {
  const game = new GameState("TEST-ROOM");
  const p1 = game.addPlayer({ id: "p1", name: "Pemain 1", token: TOKENS[0] });
  game.addPlayer({ id: "p2", name: "Pemain 2", token: TOKENS[1] });
  game.startGame();

  game.kasNegaraPool = 2500000;
  p1.position = 17;
  const initialCash = p1.cash;

  // Lempar dadu 3 (17 + 3 = 20 -> CAIR PROYEK APBN / BANSOS)
  game.rollDice([1, 2]);

  assert.equal(p1.position, 20);
  assert.equal(p1.cash, initialCash + 2500000, "Pemain menguras seluruh Kas Negara Pool");
  assert.equal(game.kasNegaraPool, 0, "Kas Negara Pool menjadi Rp 0");
});

test("CardResolver - Dynamic Sector Penalty vs Fallback", () => {
  const game = new GameState("TEST-ROOM");
  const p1 = game.addPlayer({ id: "p1", name: "Juragan Sawit", token: TOKENS[2] });
  game.addPlayer({ id: "p2", name: "Pemain 2", token: TOKENS[1] });
  game.startGame();

  // Kartu ODOL (Denda Truk Sawit): Rp 250.000 per properti sawit, fallback Rp 100.000
  const odolCard = {
    id: "GOV_06",
    actionType: "SECTOR_PENALTY",
    targetSector: SECTORS.SAWIT_TAMBANG,
    amount: 250000,
    fallbackAmount: 100000,
  };

  // Kasus 1: Belum punya properti sawit (eksekusi fallback)
  const poolBefore = game.kasNegaraPool;
  const res1 = CardResolver.resolve({ player: p1, card: odolCard, gameState: game });
  assert.equal(res1.cashDelta, -100000, "Harus bayar fallback Rp 100.000");
  assert.equal(game.kasNegaraPool, poolBefore + 100000);

  // Kasus 2: Memiliki 2 properti sawit (tile_16 & tile_18)
  p1.addProperty("tile_16");
  p1.addProperty("tile_18");
  const res2 = CardResolver.resolve({ player: p1, card: odolCard, gameState: game });
  assert.equal(res2.cashDelta, -500000, "Denda 2 aset sawit x Rp 250.000 = Rp 500.000");
});

test("GameState - Rent in Jail has 20% Luxury Cell Cut", () => {
  const game = new GameState("TEST-ROOM");
  const p1 = game.addPlayer({ id: "p1", name: "Narapidana Mewah", token: TOKENS[1] });
  const p2 = game.addPlayer({ id: "p2", name: "Penyewa", token: TOKENS[3] });
  game.startGame();

  // p1 punya properti tile_01 (Pasar Tanah Abang, sewa dasar Rp 50.000)
  p1.addProperty("tile_01");
  game.tilesState["tile_01"].ownerId = p1.id;
  p1.sendToJail(10); // Masuk Rutan KPK (petak 10)

  const p1InitialCash = p1.cash;
  const p2InitialCash = p2.cash;
  const poolBefore = game.kasNegaraPool;

  // p2 mendarat di tile_01
  const tile01 = game.tilesCatalog[1];
  game.payRent(p2, p1, tile01, game.tilesState["tile_01"]);

  // Sewa Rp 50.000 -> Dipotong 20% (Rp 10.000 ke Kas Negara) -> p1 terima Rp 40.000
  assert.equal(p2.cash, p2InitialCash - 50000);
  assert.equal(p1.cash, p1InitialCash + 40000);
  assert.equal(game.kasNegaraPool, poolBefore + 10000);
});

test("CardResolver - GO_TO_JAIL sends player to tile 10 and UTILITY_INTERACTION uses PLN tile_12", () => {
  const game = new GameState("TEST-ROOM");
  const p1 = game.addPlayer({ id: "p1", name: "Pemain 1", token: TOKENS[0] });
  const p2 = game.addPlayer({ id: "p2", name: "Pemilik PLN", token: TOKENS[1] });
  game.startGame();

  // GO_TO_JAIL harus ke index 10 (Penjara), bukan 14
  CardResolver.resolve({
    player: p1,
    card: { id: "INS_03", title: "OTT", actionType: "GO_TO_JAIL", targetSector: "NONE", amount: 0 },
    gameState: game,
  });
  assert.equal(p1.position, 10);
  assert.equal(p1.inJail, true);

  // UTILITY_INTERACTION harus membayar pemilik tile_12 (PLN Listrik), bukan tile_16 (Lampung)
  p2.addProperty("tile_12");
  game.tilesState["tile_12"].ownerId = p2.id;
  const p2Before = p2.cash;
  CardResolver.resolve({
    player: p1,
    card: { id: "GOV_12", title: "Token", actionType: "UTILITY_INTERACTION", targetSector: SECTORS.BUMN_UTILITY, amount: 150000 },
    gameState: game,
    allPlayers: game.players,
  });
  assert.equal(p2.cash, p2Before + 150000);
});

test("GameState - Transport and Utility rent scales with owned count", () => {
  const game = new GameState("TEST-ROOM");
  const p1 = game.addPlayer({ id: "p1", name: "Juragan BUMN", token: TOKENS[0] });
  const p2 = game.addPlayer({ id: "p2", name: "Penumpang", token: TOKENS[1] });
  game.startGame();

  // p1 memiliki 3 transportasi (tile_05, tile_15, tile_25) -> sewa Rp 1.000.000
  p1.addProperty("tile_05");
  p1.addProperty("tile_15");
  p1.addProperty("tile_25");
  game.tilesState["tile_05"].ownerId = p1.id;
  game.tilesState["tile_15"].ownerId = p1.id;
  game.tilesState["tile_25"].ownerId = p1.id;

  const p2Before = p2.cash;
  game.payRent(p2, p1, game.tilesCatalog[5], game.tilesState["tile_05"]);
  assert.equal(p2.cash, p2Before - 1000000);

  // p1 memiliki 2 utilitas (tile_12 & tile_28) -> sewa Rp 200.000
  p1.addProperty("tile_12");
  p1.addProperty("tile_28");
  game.tilesState["tile_12"].ownerId = p1.id;
  game.tilesState["tile_28"].ownerId = p1.id;

  const p2BeforeUtil = p2.cash;
  game.payRent(p2, p1, game.tilesCatalog[12], game.tilesState["tile_12"]);
  assert.equal(p2.cash, p2BeforeUtil - 200000);
});

test("GameState - Jail double escapes without extra turn", () => {
  const game = new GameState("TEST-ROOM");
  const p1 = game.addPlayer({ id: "p1", name: "Tahanan", token: TOKENS[0] });
  const p2 = game.addPlayer({ id: "p2", name: "Lawan", token: TOKENS[1] });
  game.startGame();

  p1.sendToJail(10);
  game.rollDice([2, 2]); // Kembar keluar penjara + maju 4 ke tile 14 (Sumatera Selatan)
  assert.equal(p1.inJail, false);
  assert.equal(p1.position, 14);

  const turnRes = game.endTurn();
  assert.equal(turnRes.extraTurn, false, "Keluar penjara pakai dadu kembar tidak memberi giliran ekstra");
  assert.equal(turnRes.nextPlayer.id, p2.id);
});

test("GameState - Mortgage, bankruptcy, and GAME_OVER winner detection", () => {
  const game = new GameState("TEST-ROOM");
  const p1 = game.addPlayer({ id: "p1", name: "Pemain 1", token: TOKENS[0] });
  const p2 = game.addPlayer({ id: "p2", name: "Pemain 2", token: TOKENS[1] });
  game.startGame();

  // p1 beli Aceh (tile_01, Rp 600.000) lalu gadai (+Rp 300.000)
  p1.position = 1;
  game.hasRolled = true;
  game.buyCurrentTile("p1");
  assert.equal(game.tilesState["tile_01"].ownerId, "p1");

  const cashBeforeMortgage = p1.cash;
  game.mortgageTile("p1", "tile_01");
  assert.equal(game.tilesState["tile_01"].mortgaged, true);
  assert.equal(p1.cash, cashBeforeMortgage + 300000);

  // p1 kehabisan uang & tidak bisa bayar utang saat endTurn -> bangkrut -> p2 menang
  p1.cash = -100000;
  const endRes = game.endTurn();
  assert.equal(p1.isBankrupt, true);
  assert.equal(game.tilesState["tile_01"].ownerId, null);
  assert.equal(game.status, "GAME_OVER");
  assert.equal(game.winnerId, p2.id);
  assert.equal(endRes.gameOver, true);
});
