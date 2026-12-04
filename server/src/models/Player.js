/**
 * Player Entity for Monopoli Negeri Konoha.
 */

export class Player {
  constructor({ id, name, token, color = "#0284c7" }) {
    this.id = id;
    this.name = name;
    this.token = token; // token object { id, name, icon, color }
    this.color = color;
    this.cash = 15000000; // Modal awal Rp 15.000.000
    this.position = 0; // Mulai di Petak START (Index 0)
    this.inJail = false;
    this.jailTurns = 0;
    this.hasInsiderPass = false;
    this.properties = []; // Array of tile IDs
    this.activeBuffs = []; // [{ sector, rentMultiplier, turnsRemaining }]
    this.isBankrupt = false;
    this.connected = true;
    this.ready = false;
  }

  addCash(amount) {
    this.cash += Math.max(0, Math.round(amount));
    return this.cash;
  }

  deductCash(amount) {
    const val = Math.max(0, Math.round(amount));
    this.cash -= val;
    return this.cash;
  }

  moveTo(targetIndex, boardSize = 40) {
    this.position = ((targetIndex % boardSize) + boardSize) % boardSize;
    return this.position;
  }

  sendToJail(jailIndex = 10) {
    this.position = jailIndex;
    this.inJail = true;
    this.jailTurns = 0;
  }

  releaseFromJail() {
    this.inJail = false;
    this.jailTurns = 0;
  }

  addProperty(tileId) {
    if (!this.properties.includes(tileId)) {
      this.properties.push(tileId);
    }
  }

  removeProperty(tileId) {
    this.properties = this.properties.filter((id) => id !== tileId);
  }

  hasProperty(tileId) {
    return this.properties.includes(tileId);
  }

  getNetWorth(tilesCatalog = [], tilesState = {}) {
    let total = this.cash;
    const isArray = Array.isArray(tilesCatalog);

    for (const tileId of this.properties) {
      const tile = isArray
        ? tilesCatalog.find((t) => t.id === tileId)
        : tilesCatalog[tileId];
      const state = tilesState[tileId];

      if (tile) {
        const baseVal = state?.mortgaged
          ? Math.round((tile.price || 0) * 0.5)
          : tile.price || 0;
        total += baseVal;
        const level = state?.level ?? tile.level ?? 0;
        total += level * (tile.upgradeCost || 0);
      }
    }
    return total;
  }

  decrementBuffs() {
    this.activeBuffs = this.activeBuffs
      .map((b) => ({ ...b, turnsRemaining: b.turnsRemaining - 1 }))
      .filter((b) => b.turnsRemaining > 0);
  }
}
