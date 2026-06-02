"use strict";

const battlefieldEl = document.getElementById("battlefield");

const ui = {
  startScreen: document.getElementById("startScreen"),
  difficultyGrid: document.getElementById("difficultyGrid"),
  startCampaign: document.getElementById("startCampaignButton"),
  loadSaved: document.getElementById("loadSavedGameButton"),
  scenarioKicker: document.getElementById("scenarioKicker"),
  scenarioTitle: document.getElementById("scenarioTitle"),
  scenarioBriefing: document.getElementById("scenarioBriefing"),
  turn: document.getElementById("turnValue"),
  side: document.getElementById("sideValue"),
  prestige: document.getElementById("prestigeValue"),
  objective: document.getElementById("objectiveValue"),
  selectedUnit: document.getElementById("selectedUnit"),
  log: document.getElementById("logList"),
  shopTabs: document.getElementById("shopTabs"),
  shop: document.getElementById("shopGrid"),
  equipmentBoard: document.getElementById("equipmentBoard"),
  repair: document.getElementById("repairButton"),
  upgrade: document.getElementById("upgradeButton"),
  wait: document.getElementById("waitButton"),
  endTurn: document.getElementById("endTurnButton"),
  continue: document.getElementById("continueButton"),
  save: document.getElementById("saveGameButton"),
  load: document.getElementById("loadGameButton"),
  newGame: document.getElementById("newGameButton"),
  clear: document.getElementById("clearSelectionButton"),
  toast: document.getElementById("toast"),
};

const mapWidth = 13;
const mapHeight = 10;
const shopClasses = ["armor", "infantry", "artillery", "recon", "air", "airdefense", "antitank"];
const classLabels = {
  armor: "Armor",
  infantry: "Infantry",
  artillery: "Artillery",
  recon: "Recon",
  air: "Air",
  airdefense: "AD",
  antitank: "AT",
};

const difficultySettings = {
  recruit: {
    label: "Recruit",
    prestigeMultiplier: 1.25,
    turnBonus: 1,
    enemyStrengthAdjust: -2,
    enemyExperienceAdjust: -1,
    turnPrestige: 45,
  },
  standard: {
    label: "Standard",
    prestigeMultiplier: 1,
    turnBonus: 0,
    enemyStrengthAdjust: 0,
    enemyExperienceAdjust: 0,
    turnPrestige: 35,
  },
  veteran: {
    label: "Veteran",
    prestigeMultiplier: 0.82,
    turnBonus: -1,
    enemyStrengthAdjust: 1,
    enemyExperienceAdjust: 1,
    turnPrestige: 25,
  },
};

const upgradeChains = {
  m1a2: "m1a3",
  m1a3: "powell",
  powell: "stealth_tank",
  paladin: "mlrs",
  mlrs: "tacms",
  apache: "longbow",
  longbow: "comanche",
  lav25: "tracer",
  light_infantry: "engineers",
  engineers: "special_forces",
  avenger: "patriot",
  javelin: "losat",
};

const saveKey = "frontline-general-save-v1";

const terrainTypes = {
  plains: { name: "Plains", color: "#6b804a", move: 1, defense: 0 },
  forest: { name: "Forest", color: "#2f6a48", move: 2, defense: 2 },
  hills: { name: "Hills", color: "#867152", move: 2, defense: 3 },
  city: { name: "City", color: "#7a8082", move: 1, defense: 4 },
  river: { name: "River", color: "#376d8f", move: 3, defense: -1 },
};

const unitTypes = {
  light_infantry: unit("Light Infantry", "LI", "infantry", 70, 3, 1, 5, 6, "#406f4e", 0),
  engineers: unit("Engineers", "EN", "infantry", 95, 2, 1, 6, 7, "#4f7749", 0, { assault: true }),
  special_forces: unit("Special Forces", "SF", "infantry", 130, 4, 1, 7, 7, "#527052", 1, { stealth: true }),
  m2_bradley: unit("M2 Bradley", "IF", "infantry", 105, 5, 1, 6, 6, "#496b70", 0),
  lav25: unit("LAV-25", "LV", "recon", 95, 7, 1, 5, 4, "#5d7c9a", 0),
  tracer: unit("TRACER", "TR", "recon", 125, 8, 1, 6, 5, "#6389a4", 2),
  m1a2: unit("M1A2 Abrams", "A2", "armor", 150, 5, 1, 9, 8, "#2d6f91", 0),
  m1a3: unit("M1A3 Abrams", "A3", "armor", 185, 5, 1, 10, 9, "#2b7f9e", 1),
  powell: unit("M2A1 Powell", "PW", "armor", 225, 6, 1, 12, 10, "#3767a0", 2),
  stealth_tank: unit("Stealth Tank", "ST", "armor", 260, 6, 2, 11, 9, "#4e5f76", 3, { stealth: true }),
  paladin: unit("M109A6 Paladin", "PA", "artillery", 120, 2, 3, 8, 4, "#75613e", 0),
  mlrs: unit("MLRS", "MR", "artillery", 155, 2, 4, 9, 3, "#806f45", 1),
  tacms: unit("TACMS", "TM", "artillery", 210, 2, 5, 11, 3, "#927b46", 2),
  apache: unit("AH-64 Apache", "AH", "air", 170, 6, 2, 8, 5, "#7b628f", 0),
  longbow: unit("AH-64D Longbow", "LB", "air", 210, 6, 3, 10, 6, "#84679b", 1),
  comanche: unit("Comanche", "RA", "air", 245, 7, 3, 10, 6, "#786f9e", 2, { stealth: true }),
  f15e: unit("F-15E Strike", "F15", "air", 260, 9, 3, 11, 6, "#596f9f", 2),
  stinger: unit("Stinger Team", "SG", "airdefense", 80, 3, 2, 4, 5, "#5d7552", 0),
  avenger: unit("Avenger AD", "AV", "airdefense", 115, 5, 2, 5, 5, "#637b5b", 0),
  patriot: unit("Patriot", "PT", "airdefense", 170, 2, 4, 6, 6, "#6b755a", 1),
  javelin: unit("Javelin Team", "JV", "antitank", 90, 3, 2, 8, 4, "#6b6848", 0),
  losat: unit("LOSAT", "LS", "antitank", 145, 5, 3, 10, 5, "#77704f", 2),
  bmp3: unit("BMP-3", "B3", "infantry", 105, 5, 1, 6, 6, "#745544", 0, { enemy: true }),
  type99: unit("Type 99", "99", "armor", 150, 5, 1, 9, 8, "#8f4039", 0, { enemy: true }),
  type05: unit("Type 05", "05", "armor", 190, 5, 1, 10, 9, "#97483e", 1, { enemy: true }),
  t90: unit("T-90", "T9", "armor", 165, 5, 1, 9, 8, "#8a4138", 0, { enemy: true }),
  t80u: unit("T-80U", "T8", "armor", 155, 5, 1, 8, 8, "#7f3b34", 0, { enemy: true }),
  bm21: unit("BM-21", "BM", "artillery", 115, 2, 3, 8, 3, "#845c3b", 0, { enemy: true }),
  monitor: unit("Monitor LR", "ML", "artillery", 190, 2, 5, 10, 3, "#8c633d", 2, { enemy: true }),
  ka50: unit("Ka-50 Werewolf", "K50", "air", 175, 6, 2, 8, 5, "#855066", 0, { enemy: true }),
  ka52: unit("Ka-52 Hokum", "K52", "air", 215, 6, 3, 10, 6, "#90556f", 1, { enemy: true }),
  s300: unit("S-300 PMU", "S3", "airdefense", 175, 2, 4, 6, 6, "#745c4a", 1, { enemy: true }),
  red_arrow: unit("Red Arrow AT", "RA", "antitank", 95, 3, 2, 8, 4, "#765641", 0, { enemy: true }),
};

const campaignScenarios = [
  {
    title: "Valley Crossings",
    briefing: "Secure three river towns before the Directorate armor reserve arrives.",
    turns: 12,
    prestige: 260,
    objectives: [
      { q: 5, r: 2 },
      { q: 7, r: 5 },
      { q: 10, r: 7 },
    ],
    player: [
      ["m1a2", 1, 7, 10, 1],
      ["light_infantry", 1, 5, 10, 0],
      ["paladin", 0, 8, 10, 0],
      ["lav25", 2, 8, 10, 0],
    ],
    enemy: [
      ["bmp3", 5, 2, 10, 0],
      ["type99", 7, 4, 10, 1],
      ["bm21", 9, 6, 10, 0],
      ["type99", 10, 8, 10, 0],
      ["red_arrow", 8, 7, 10, 0],
    ],
  },
  {
    title: "Ridge Road",
    briefing: "Break the hill screen, keep the road open, and knock out long-range rockets.",
    turns: 11,
    prestige: 230,
    objectives: [
      { q: 4, r: 3 },
      { q: 8, r: 4 },
      { q: 9, r: 8 },
    ],
    enemy: [
      ["t80u", 4, 3, 10, 1],
      ["bmp3", 6, 3, 10, 0],
      ["bm21", 8, 4, 10, 0],
      ["ka50", 10, 6, 10, 0],
      ["red_arrow", 9, 8, 10, 1],
      ["type05", 11, 8, 10, 1],
    ],
  },
  {
    title: "Coastal Shield",
    briefing: "Enemy air-mobile units are striking your supply lodgment. Capture the coastal batteries.",
    turns: 13,
    prestige: 280,
    objectives: [
      { q: 6, r: 1 },
      { q: 7, r: 5 },
      { q: 11, r: 6 },
    ],
    enemy: [
      ["ka52", 6, 1, 10, 1],
      ["s300", 8, 3, 10, 0],
      ["monitor", 10, 5, 10, 0],
      ["type05", 9, 7, 10, 2],
      ["bmp3", 11, 6, 10, 1],
      ["red_arrow", 7, 8, 10, 0],
    ],
  },
  {
    title: "Capital Gate",
    briefing: "Commit your veteran core against the final armored belt and seize the command district.",
    turns: 14,
    prestige: 320,
    objectives: [
      { q: 6, r: 2 },
      { q: 8, r: 5 },
      { q: 11, r: 8 },
    ],
    enemy: [
      ["type05", 5, 2, 10, 2],
      ["type99", 7, 3, 10, 2],
      ["monitor", 9, 5, 10, 1],
      ["ka52", 10, 7, 10, 1],
      ["s300", 11, 6, 10, 1],
      ["type05", 11, 8, 10, 2],
      ["red_arrow", 8, 8, 10, 1],
    ],
  },
];

const terrainPattern = [
  "pppffhcpppppp",
  "ppffhhcppprrp",
  "pffhppcppprrp",
  "ppphppcpppppp",
  "ppprrrrppffpp",
  "ppppppcppfhhp",
  "pffpppcpphhhp",
  "ppffppcpppppp",
  "pppphhcppffpp",
  "ppppppcpppppp",
];

const terrainLookup = {
  p: "plains",
  f: "forest",
  h: "hills",
  c: "city",
  r: "river",
};

let state;
let game;
let battleScene;
let layout = { size: 40, originX: 80, originY: 72 };
let hoverHex = null;
let selectedId = null;
let reachable = new Set();
let attackable = new Set();
let deploymentZones = new Set();
let spottedHexes = new Set();
let deployMode = null;
let activeShopClass = "armor";
let campaignIndex = 0;
let campaignCore = null;
let selectedDifficulty = "standard";
let toastTimer = 0;

function unit(label, mark, unitClass, cost, move, range, attack, defense, color, availableFrom, flags = {}) {
  return {
    label,
    mark,
    class: unitClass,
    cost,
    move,
    range,
    attack,
    defense,
    spotting: flags.spotting || defaultSpotting(unitClass),
    color,
    availableFrom,
    shop: !flags.enemy,
    enemy: Boolean(flags.enemy),
    assault: Boolean(flags.assault),
    stealth: Boolean(flags.stealth),
  };
}

function defaultSpotting(unitClass) {
  const ranges = {
    armor: 2,
    infantry: 2,
    artillery: 2,
    recon: 5,
    air: 4,
    airdefense: 3,
    antitank: 2,
  };
  return ranges[unitClass] || 2;
}

class BattleScene extends Phaser.Scene {
  constructor() {
    super("battle");
    this.dragging = false;
    this.pointerStart = null;
    this.cameraStart = null;
    this.unitObjects = [];
  }

  preload() {
    this.load.spritesheet("unitSprites", "assets/units/unit-sprites.png", {
      frameWidth: 384,
      frameHeight: 512,
    });
    this.load.image("campaignVictory", "assets/cinematics/campaign-victory.png");
  }

  create() {
    battleScene = this;
    this.tileLayer = this.add.graphics();
    this.overlayLayer = this.add.graphics();
    this.unitLayer = this.add.container(0, 0);
    this.effectsLayer = this.add.graphics();
    this.cameras.main.setBackgroundColor("#151812");
    this.input.on("pointerdown", (pointer) => this.startPointer(pointer));
    this.input.on("pointermove", (pointer) => this.movePointer(pointer));
    this.input.on("pointerup", (pointer) => this.endPointer(pointer));
    this.input.on("wheel", (pointer, gameObjects, deltaX, deltaY) => this.zoom(deltaY));
    this.renderBattlefield();
  }

  startPointer(pointer) {
    this.pointerStart = this.pointerLocal(pointer);
    this.cameraStart = { x: this.cameras.main.scrollX, y: this.cameras.main.scrollY };
    this.dragging = false;
  }

  movePointer(pointer) {
    if (this.pointerStart) {
      const position = this.pointerLocal(pointer);
      const dx = position.x - this.pointerStart.x;
      const dy = position.y - this.pointerStart.y;
      if (Math.hypot(dx, dy) > 8) {
        this.dragging = true;
        const camera = this.cameras.main;
        camera.scrollX = this.cameraStart.x - dx / camera.zoom;
        camera.scrollY = this.cameraStart.y - dy / camera.zoom;
      }
    }
    this.updateHover(pointer);
    this.renderBattlefield();
  }

  endPointer(pointer) {
    const wasDragging = this.dragging;
    this.pointerStart = null;
    this.dragging = false;
    if (wasDragging) return;
    const world = this.screenToWorld(pointer);
    const hex = pixelToHex(world.x, world.y);
    handleHexClick(hex);
  }

  screenToWorld(pointer) {
    const camera = this.cameras.main;
    const position = this.pointerLocal(pointer);
    return {
      x: camera.scrollX + (position.x - camera.x) / camera.zoom,
      y: camera.scrollY + (position.y - camera.y) / camera.zoom,
    };
  }

  pointerLocal(pointer) {
    const canvas = this.game.canvas;
    const rect = canvas.getBoundingClientRect();
    const event = pointer.event;
    if (event && Number.isFinite(event.clientX) && rect.width > 0 && rect.height > 0) {
      return {
        x: (event.clientX - rect.left) * (this.game.scale.width / rect.width),
        y: (event.clientY - rect.top) * (this.game.scale.height / rect.height),
      };
    }
    return { x: pointer.x, y: pointer.y };
  }

  updateHover(pointer) {
    const world = this.screenToWorld(pointer);
    const hex = pixelToHex(world.x, world.y);
    hoverHex = isInside(hex.q, hex.r) ? hex : null;
  }

  zoom(deltaY) {
    const camera = this.cameras.main;
    const nextZoom = Phaser.Math.Clamp(camera.zoom + (deltaY > 0 ? -0.08 : 0.08), 0.72, 1.55);
    camera.setZoom(nextZoom);
    if (this.input.activePointer) this.updateHover(this.input.activePointer);
    this.renderBattlefield();
  }

  renderBattlefield() {
    if (!state) return;
    updateLayout();
    this.tileLayer.clear();
    this.overlayLayer.clear();
    this.effectsLayer.clear();
    this.unitObjects.forEach((object) => object.destroy());
    this.unitObjects = [];
    this.unitLayer.removeAll(true);

    for (let r = 0; r < mapHeight; r += 1) {
      for (let q = 0; q < mapWidth; q += 1) {
        drawHexTile(this.tileLayer, q, r, terrainAt(q, r));
        drawTerrainDetail(this.tileLayer, q, r, terrainAt(q, r));
      }
    }

    state.objectives.forEach((objective) => {
      const owner = objectiveOwner(objective.q, objective.r);
      const colors = objectiveColors(owner);
      drawHexOverlay(this.overlayLayer, objective.q, objective.r, colors.fill, 0.3, colors.stroke, 4);
      drawCityOwnershipMarker(this.overlayLayer, objective.q, objective.r, colors.fill, owner);
      drawFlag(this.overlayLayer, objective.q, objective.r, colors.fill);
    });

    reachable.forEach((value) => {
      const { q, r } = parseKey(value);
      drawHexOverlay(this.overlayLayer, q, r, 0x6fb2b0, 0.25, 0x90d3d1, 2);
    });

    attackable.forEach((value) => {
      const { q, r } = parseKey(value);
      drawHexOverlay(this.overlayLayer, q, r, 0xd96c5f, 0.25, 0xf08b7d, 2);
    });

    deploymentZones.forEach((value) => {
      const { q, r } = parseKey(value);
      drawHexOverlay(this.overlayLayer, q, r, 0xd7b657, 0.28, 0xf3d97b, 2);
    });

    if (hoverHex && isInside(hoverHex.q, hoverHex.r)) {
      drawHexOverlay(this.overlayLayer, hoverHex.q, hoverHex.r, 0xffffff, 0.14, 0xffffff, 2);
    }

    drawFog(this.overlayLayer);

    state.units.filter(shouldDrawUnit).forEach((unitRecord) => this.drawUnit(unitRecord));
  }

  drawUnit(unitRecord) {
    const center = hexToPixel(unitRecord.q, unitRecord.r);
    const def = unitTypes[unitRecord.type];
    const selected = selectedId === unitRecord.id;
    const group = this.add.container(center.x, center.y - 7);
    const g = this.add.graphics();
    const baseColor = unitRecord.side === "player" ? hexInt(def.color) : 0x8f4039;
    const edgeColor = selected ? 0xf7e17a : 0xd8d4bd;
    const disabled = unitRecord.moved && unitRecord.attacked;

    g.fillStyle(0x000000, 0.28);
    g.fillEllipse(2, 26, 68, 18);
    group.add(g);

    const sprite = this.add.image(0, -17, "unitSprites", spriteFrameForUnit(unitRecord.type));
    sprite.setOrigin(0.5, 0.58);
    sprite.setDisplaySize(unitSpriteWidth(def.class), unitSpriteHeight(def.class));
    sprite.setAlpha(disabled ? 0.58 : 1);
    if (unitRecord.side === "enemy") {
      sprite.setTint(0xffc0b6);
    }
    group.add(sprite);

    g.fillStyle(shadeInt(baseColor, -28), 1);
    g.fillRoundedRect(-30, -2, 60, 27, 7);
    g.fillStyle(baseColor, disabled ? 0.56 : 1);
    g.fillRoundedRect(-30, -9, 60, 27, 7);
    g.lineStyle(selected ? 4 : 2, edgeColor, 1);
    g.strokeRoundedRect(-30, -9, 60, 27, 7);

    const mark = this.add.text(-10, 4, def.mark, {
      color: "#fff7df",
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: def.mark.length > 2 ? "11px" : "13px",
      fontStyle: "900",
      stroke: "#1a1a12",
      strokeThickness: 3,
    });
    mark.setOrigin(0.5, 0.5);
    group.add(mark);

    const strength = this.add.text(21, 5, String(unitRecord.strength), {
      color: "#fff7df",
      fontFamily: "Inter, Arial, sans-serif",
      fontSize: "12px",
      fontStyle: "900",
      stroke: "#1a1a12",
      strokeThickness: 3,
    });
    strength.setOrigin(0.5, 0.5);
    group.add(strength);

    if (unitRecord.experience > 0) {
      const star = this.add.text(-24, 15, "★".repeat(Math.min(3, unitRecord.experience)), {
        color: "#f1d56b",
        fontFamily: "Arial, sans-serif",
        fontSize: "9px",
        fontStyle: "900",
      });
      star.setOrigin(0, 0.5);
      group.add(star);
    }

    this.unitLayer.add(group);
    this.unitObjects.push(group);
  }
}

function initPhaser() {
  const rect = battlefieldEl.getBoundingClientRect();
  game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent: "battlefield",
    width: Math.max(320, Math.floor(rect.width)),
    height: Math.max(320, Math.floor(rect.height)),
    backgroundColor: "#151812",
    render: { antialias: true, pixelArt: false },
    scale: { mode: Phaser.Scale.NONE },
    scene: BattleScene,
  });
}

function updateLayout() {
  const rect = battlefieldEl.getBoundingClientRect();
  const widthSize = rect.width / ((mapWidth + 0.6) * Math.sqrt(3));
  const heightSize = rect.height / (mapHeight * 1.55 + 1.2);
  layout.size = Math.max(24, Math.min(52, widthSize, heightSize));
  layout.originX = Math.max(54, (rect.width - (mapWidth + 0.5) * Math.sqrt(3) * layout.size) / 2 + 70);
  layout.originY = Math.max(64, (rect.height - (mapHeight * 1.5 + 0.5) * layout.size) / 2 + 56);
}

function resizeGame() {
  if (!game) return;
  const rect = battlefieldEl.getBoundingClientRect();
  game.scale.resize(Math.max(320, Math.floor(rect.width)), Math.max(320, Math.floor(rect.height)));
  renderBattlefield();
}

function renderBattlefield() {
  if (battleScene) battleScene.renderBattlefield();
}

function drawHexTile(graphics, q, r, terrain) {
  const top = polygonCorners(q, r);
  const skirt = top.map((point) => ({ x: point.x, y: point.y + 8 }));
  const color = hexInt(terrain.color);
  graphics.fillStyle(shadeInt(color, -34), 1);
  graphics.beginPath();
  graphics.moveTo(top[2].x, top[2].y);
  graphics.lineTo(top[3].x, top[3].y);
  graphics.lineTo(skirt[3].x, skirt[3].y);
  graphics.lineTo(skirt[2].x, skirt[2].y);
  graphics.closePath();
  graphics.fillPath();
  graphics.beginPath();
  graphics.moveTo(top[3].x, top[3].y);
  graphics.lineTo(top[4].x, top[4].y);
  graphics.lineTo(skirt[4].x, skirt[4].y);
  graphics.lineTo(skirt[3].x, skirt[3].y);
  graphics.closePath();
  graphics.fillPath();
  graphics.fillStyle(color, 1);
  fillPolygon(graphics, top);
  graphics.lineStyle(1, 0xffffff, 0.2);
  strokePolygon(graphics, top);
  graphics.lineStyle(2, shadeInt(color, 24), 0.28);
  graphics.beginPath();
  graphics.moveTo(top[5].x, top[5].y);
  graphics.lineTo(top[0].x, top[0].y);
  graphics.lineTo(top[1].x, top[1].y);
  graphics.strokePath();
}

function drawHexOverlay(graphics, q, r, fill, alpha, stroke, lineWidth) {
  const points = polygonCorners(q, r);
  graphics.fillStyle(fill, alpha);
  fillPolygon(graphics, points);
  graphics.lineStyle(lineWidth, stroke, 0.95);
  strokePolygon(graphics, points);
}

function drawTerrainDetail(graphics, q, r, terrain) {
  const center = hexToPixel(q, r);
  graphics.lineStyle(2, 0x182016, 0.42);
  graphics.fillStyle(0x182016, 0.38);
  if (terrain.name === "Forest") {
    for (let i = -1; i <= 1; i += 1) {
      graphics.beginPath();
      graphics.moveTo(center.x + i * 11, center.y - 16);
      graphics.lineTo(center.x + i * 11 - 11, center.y + 8);
      graphics.lineTo(center.x + i * 11 + 11, center.y + 8);
      graphics.closePath();
      graphics.strokePath();
    }
  } else if (terrain.name === "Hills") {
    graphics.beginPath();
    graphics.arc(center.x - 9, center.y + 5, 15, Math.PI, 0);
    graphics.arc(center.x + 11, center.y + 5, 17, Math.PI, 0);
    graphics.strokePath();
  } else if (terrain.name === "City") {
    graphics.fillRect(center.x - 18, center.y - 13, 10, 25);
    graphics.fillRect(center.x - 4, center.y - 19, 12, 31);
    graphics.fillRect(center.x + 12, center.y - 9, 9, 21);
  } else if (terrain.name === "River") {
    graphics.lineStyle(3, 0xc6e7f6, 0.64);
    graphics.beginPath();
    graphics.moveTo(center.x - 24, center.y - 10);
    graphics.lineTo(center.x - 16, center.y + 1);
    graphics.lineTo(center.x - 8, center.y + 10);
    graphics.lineTo(center.x + 2, center.y - 2);
    graphics.lineTo(center.x + 12, center.y - 13);
    graphics.lineTo(center.x + 25, center.y + 10);
    graphics.strokePath();
  }
}

function drawFlag(graphics, q, r, color) {
  const center = hexToPixel(q, r);
  graphics.lineStyle(2, 0x2a2518, 0.8);
  graphics.beginPath();
  graphics.moveTo(center.x - 4, center.y - 25);
  graphics.lineTo(center.x - 4, center.y - 5);
  graphics.strokePath();
  graphics.fillStyle(color, 0.82);
  graphics.beginPath();
  graphics.moveTo(center.x - 4, center.y - 25);
  graphics.lineTo(center.x + 17, center.y - 19);
  graphics.lineTo(center.x - 4, center.y - 13);
  graphics.closePath();
  graphics.fillPath();
}

function objectiveOwner(q, r) {
  const occupant = unitAt(q, r);
  if (occupant?.side === "player") return "friendly";
  if (occupant?.side === "enemy") return "enemy";
  return "neutral";
}

function objectiveColors(owner) {
  if (owner === "friendly") return { fill: 0x8fbf65, stroke: 0xc8ef9d };
  if (owner === "enemy") return { fill: 0xd96c5f, stroke: 0xffa092 };
  return { fill: 0xd7b657, stroke: 0xf2d878 };
}

function drawCityOwnershipMarker(graphics, q, r, color, owner) {
  const center = hexToPixel(q, r);
  graphics.lineStyle(3, color, 0.95);
  graphics.strokeCircle(center.x, center.y, Math.max(12, layout.size * 0.36));
  if (owner === "friendly") {
    graphics.lineStyle(4, 0xc8ef9d, 0.95);
    graphics.beginPath();
    graphics.moveTo(center.x - 11, center.y + 1);
    graphics.lineTo(center.x - 3, center.y + 9);
    graphics.lineTo(center.x + 13, center.y - 10);
    graphics.strokePath();
  } else if (owner === "enemy") {
    graphics.lineStyle(4, 0xffa092, 0.95);
    graphics.beginPath();
    graphics.moveTo(center.x - 10, center.y - 10);
    graphics.lineTo(center.x + 10, center.y + 10);
    graphics.moveTo(center.x + 10, center.y - 10);
    graphics.lineTo(center.x - 10, center.y + 10);
    graphics.strokePath();
  }
}

function drawFog(graphics) {
  for (let r = 0; r < mapHeight; r += 1) {
    for (let q = 0; q < mapWidth; q += 1) {
      const hexKey = key(q, r);
      if (!state.exploredHexes?.includes(hexKey)) {
        drawHexOverlay(graphics, q, r, 0x050604, 0.55, 0x050604, 1);
      } else if (!spottedHexes.has(hexKey)) {
        drawHexOverlay(graphics, q, r, 0x050604, 0.28, 0x0c0f0b, 1);
      }
    }
  }
}

function shouldDrawUnit(record) {
  return record.side === "player" || isHexSpotted(record.q, record.r);
}

function spriteFrameForUnit(type) {
  if (["m2_bradley", "bmp3", "lav25", "tracer"].includes(type)) return 1;
  if (["light_infantry", "engineers", "special_forces"].includes(type)) return 2;
  if (unitTypes[type].class === "artillery") return 3;
  if (["f15e"].includes(type)) return 5;
  if (unitTypes[type].class === "air") return 4;
  if (unitTypes[type].class === "airdefense") return 6;
  if (unitTypes[type].class === "antitank") return 7;
  if (unitTypes[type].class === "recon") return 1;
  return 0;
}

function unitSpriteWidth(unitClass) {
  const widths = {
    armor: 74,
    infantry: 64,
    artillery: 76,
    recon: 68,
    air: 78,
    airdefense: 72,
    antitank: 64,
  };
  return widths[unitClass] || 68;
}

function unitSpriteHeight(unitClass) {
  const heights = {
    armor: 98,
    infantry: 86,
    artillery: 90,
    recon: 88,
    air: 96,
    airdefense: 88,
    antitank: 82,
  };
  return heights[unitClass] || 86;
}

function drawUnitIcon(graphics, unitClass, side, disabled) {
  const alpha = disabled ? 0.55 : 1;
  const ink = side === "player" ? 0xeef6ff : 0xffeee5;
  graphics.fillStyle(ink, alpha);
  graphics.lineStyle(2, 0x1b1b14, 0.9);
  if (unitClass === "armor") {
    graphics.fillRoundedRect(-17, -9, 28, 12, 4);
    graphics.strokeRoundedRect(-17, -9, 28, 12, 4);
    graphics.fillRect(0, -13, 8, 7);
    graphics.fillRect(7, -11, 16, 3);
  } else if (unitClass === "infantry") {
    graphics.fillCircle(-8, -9, 4);
    graphics.fillCircle(8, -9, 4);
    graphics.fillRect(-13, -3, 26, 10);
    graphics.strokeRect(-13, -3, 26, 10);
  } else if (unitClass === "artillery") {
    graphics.fillCircle(-10, 0, 5);
    graphics.fillCircle(12, 0, 5);
    graphics.fillRect(-11, -7, 22, 7);
    graphics.fillRect(1, -12, 22, 4);
  } else if (unitClass === "recon") {
    graphics.fillRoundedRect(-17, -7, 34, 13, 5);
    graphics.strokeRoundedRect(-17, -7, 34, 13, 5);
    graphics.fillCircle(-9, 7, 4);
    graphics.fillCircle(10, 7, 4);
  } else if (unitClass === "air") {
    graphics.beginPath();
    graphics.moveTo(0, -15);
    graphics.lineTo(18, 8);
    graphics.lineTo(3, 3);
    graphics.lineTo(-18, 8);
    graphics.closePath();
    graphics.fillPath();
  } else if (unitClass === "airdefense") {
    graphics.fillRect(-14, 3, 28, 7);
    graphics.fillRect(-3, -13, 6, 20);
    graphics.fillTriangle(-13, -8, 13, -8, 0, -17);
  } else if (unitClass === "antitank") {
    graphics.fillRect(-18, -7, 30, 5);
    graphics.fillTriangle(12, -10, 22, -4, 12, 2);
    graphics.fillCircle(-11, 6, 5);
  }
}

function fillPolygon(graphics, points) {
  graphics.beginPath();
  graphics.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) graphics.lineTo(points[i].x, points[i].y);
  graphics.closePath();
  graphics.fillPath();
}

function strokePolygon(graphics, points) {
  graphics.beginPath();
  graphics.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) graphics.lineTo(points[i].x, points[i].y);
  graphics.closePath();
  graphics.strokePath();
}

function activeScenario() {
  return campaignScenarios[campaignIndex];
}

function newState(core = null) {
  const scenario = activeScenario();
  const difficulty = difficultySettings[selectedDifficulty];
  const playerUnits = core?.length ? deployCore(core) : deployScenarioUnits(scenario.player || []);
  const enemyUnits = deployScenarioUnits(scenario.enemy || [], "enemy");
  return {
    scenarioIndex: campaignIndex,
    turn: 1,
    side: "player",
    difficulty: selectedDifficulty,
    prestige:
      Math.round(scenario.prestige * difficulty.prestigeMultiplier) +
      (core?.length ? Math.min(160, core.length * 20) : 0),
    phase: "orders",
    result: null,
    turns: Math.max(8, scenario.turns + difficulty.turnBonus),
    objectives: scenario.objectives,
    exploredHexes: [],
    log: [`${scenario.title}: operation begins.`, `${difficulty.label} difficulty selected.`, scenario.briefing],
    units: [...playerUnits, ...enemyUnits],
  };
}

function makeUnit(id, side, type, q, r, strength, experience, meta = {}) {
  const def = unitTypes[type];
  return {
    id,
    side,
    type,
    q,
    r,
    strength,
    experience,
    victories: meta.victories || 0,
    campaignWins: meta.campaignWins || 0,
    moved: false,
    attacked: false,
    entrenchment: side === "enemy" ? 1 : 0,
    name: `${side === "player" ? "Coalition" : "Directorate"} ${def.label}`,
  };
}

function deployScenarioUnits(entries, side = "player") {
  const difficulty = difficultySettings[selectedDifficulty];
  return entries.map(([type, q, r, strength, experience], index) => {
    const adjustedStrength =
      side === "enemy" ? Phaser.Math.Clamp(strength + difficulty.enemyStrengthAdjust, 6, 12) : strength;
    const adjustedExperience =
      side === "enemy" ? Phaser.Math.Clamp(experience + difficulty.enemyExperienceAdjust, 0, 5) : experience;
    return makeUnit(`${side[0]}${campaignIndex}-${index}`, side, type, q, r, adjustedStrength, adjustedExperience);
  });
}

function deployCore(core) {
  const starts = [
    { q: 0, r: 7 },
    { q: 1, r: 6 },
    { q: 1, r: 8 },
    { q: 0, r: 5 },
    { q: 0, r: 9 },
    { q: 2, r: 7 },
    { q: 2, r: 8 },
    { q: 1, r: 4 },
  ];
  return core.slice(0, starts.length).map((saved, index) => {
    const start = starts[index];
    return makeUnit(
      `c${campaignIndex}-${index}`,
      "player",
      saved.type,
      start.q,
      start.r,
      Math.max(6, saved.strength),
      saved.experience,
      { victories: saved.victories || 0, campaignWins: saved.campaignWins || 0 },
    );
  });
}

function captureCore() {
  return state.units
    .filter((record) => record.side === "player")
    .sort(
      (a, b) =>
        unitTypes[b.type].cost +
        b.experience * 20 +
        totalVictories(b) * 10 -
        (unitTypes[a.type].cost + a.experience * 20 + totalVictories(a) * 10),
    )
    .map((record) => ({
      type: record.type,
      strength: Math.min(10, record.strength + 2),
      victories: record.victories || 0,
      campaignWins: (record.campaignWins || 0) + 1,
      experience: Math.max(record.experience, experienceForVictories((record.victories || 0) + (record.campaignWins || 0) + 1)),
    }));
}

function nextUpgradeType(type) {
  const next = upgradeChains[type];
  return next && unitTypes[next].availableFrom <= campaignIndex ? next : null;
}

function upgradeCost(record) {
  const next = nextUpgradeType(record.type);
  if (!next) return null;
  return Math.ceil(Math.max(0, unitTypes[next].cost - unitTypes[record.type].cost) * 1.5);
}

function totalVictories(record) {
  return (record.victories || 0) + (record.campaignWins || 0);
}

function experienceForVictories(victories) {
  return Math.min(5, Math.max(0, victories));
}

function refreshExperienceFromVictories(record) {
  record.experience = Math.max(record.experience, experienceForVictories(totalVictories(record)));
}

function experienceBonus(record) {
  return Math.min(5, Math.max(0, record.experience || 0));
}

function effectiveStats(record) {
  const def = unitTypes[record.type];
  const bonus = experienceBonus(record);
  return {
    attack: def.attack + bonus,
    defense: def.defense + bonus,
  };
}

function terrainAt(q, r) {
  if (!isInside(q, r)) return terrainTypes.plains;
  return terrainTypes[terrainLookup[terrainPattern[r][q]]];
}

function isInside(q, r) {
  return q >= 0 && q < mapWidth && r >= 0 && r < mapHeight;
}

function key(q, r) {
  return `${q},${r}`;
}

function parseKey(value) {
  const [q, r] = value.split(",").map(Number);
  return { q, r };
}

function hexDistance(a, b) {
  return (
    (Math.abs(a.q - b.q) +
      Math.abs(a.q + a.r - b.q - b.r) +
      Math.abs(a.r - b.r)) /
    2
  );
}

function neighbors(q, r) {
  return [
    { q: q + 1, r },
    { q: q + 1, r: r - 1 },
    { q, r: r - 1 },
    { q: q - 1, r },
    { q: q - 1, r: r + 1 },
    { q, r: r + 1 },
  ].filter((hex) => isInside(hex.q, hex.r));
}

function hexToPixel(q, r) {
  const x = layout.originX + layout.size * Math.sqrt(3) * (q + r / 2);
  const y = layout.originY + layout.size * 1.5 * r;
  return { x, y };
}

function pixelToHex(x, y) {
  const px = (x - layout.originX) / layout.size;
  const py = (y - layout.originY) / layout.size;
  const q = (Math.sqrt(3) / 3) * px - py / 3;
  const r = (2 / 3) * py;
  return roundHex(q, r);
}

function roundHex(q, r) {
  let x = q;
  let z = r;
  let y = -x - z;
  let rx = Math.round(x);
  let ry = Math.round(y);
  let rz = Math.round(z);
  const xDiff = Math.abs(rx - x);
  const yDiff = Math.abs(ry - y);
  const zDiff = Math.abs(rz - z);
  if (xDiff > yDiff && xDiff > zDiff) {
    rx = -ry - rz;
  } else if (yDiff > zDiff) {
    ry = -rx - rz;
  } else {
    rz = -rx - ry;
  }
  return { q: rx, r: rz };
}

function polygonCorners(q, r) {
  const center = hexToPixel(q, r);
  const corners = [];
  for (let i = 0; i < 6; i += 1) {
    const angle = (Math.PI / 180) * (60 * i - 30);
    corners.push({
      x: center.x + layout.size * Math.cos(angle),
      y: center.y + layout.size * Math.sin(angle),
    });
  }
  return corners;
}

function unitAt(q, r) {
  return state.units.find((record) => record.q === q && record.r === r);
}

function visibleUnitAt(q, r) {
  return state.units.find((record) => record.q === q && record.r === r && shouldDrawUnit(record));
}

function selectedUnit() {
  return state.units.find((record) => record.id === selectedId) || null;
}

function isHexSpotted(q, r) {
  return spottedHexes.has(key(q, r));
}

function updatePlayerSpotting(resetTurn = false) {
  if (!state) return;
  if (resetTurn) spottedHexes = new Set();
  if (!Array.isArray(state.exploredHexes)) state.exploredHexes = [];
  const explored = new Set(state.exploredHexes);
  const spot = (q, r) => {
    if (!isInside(q, r)) return;
    const hexKey = key(q, r);
    spottedHexes.add(hexKey);
    explored.add(hexKey);
  };

  state.units
    .filter((record) => record.side === "player")
    .forEach((record) => {
      const range = unitTypes[record.type].spotting;
      for (let r = 0; r < mapHeight; r += 1) {
        for (let q = 0; q < mapWidth; q += 1) {
          if (hexDistance(record, { q, r }) <= range) spot(q, r);
        }
      }
    });

  friendlySpottingBases().forEach((base) => {
    neighbors(base.q, base.r).forEach((hex) => spot(hex.q, hex.r));
    spot(base.q, base.r);
  });

  state.exploredHexes = [...explored];
}

function friendlySpottingBases() {
  const bases = friendlyOccupiedCityHexes().map((record) => ({ q: record.q, r: record.r }));
  state.objectives.forEach((objective) => {
    if (unitAt(objective.q, objective.r)?.side === "player") bases.push(objective);
  });
  return bases;
}

function computeReachable(record) {
  if (record.moved || state.side !== record.side) return new Set();
  const frontier = [{ q: record.q, r: record.r, cost: 0 }];
  const best = new Map([[key(record.q, record.r), 0]]);
  const blocked = new Set(
    state.units
      .filter((other) => other.id !== record.id)
      .map((other) => key(other.q, other.r)),
  );
  while (frontier.length) {
    const current = frontier.shift();
    neighbors(current.q, current.r).forEach((next) => {
      if (blocked.has(key(next.q, next.r))) return;
      const terrain = terrainAt(next.q, next.r);
      const moveCost = unitTypes[record.type].class === "air" ? 1 : terrain.move;
      const total = current.cost + moveCost;
      const nextKey = key(next.q, next.r);
      if (total <= unitTypes[record.type].move && (!best.has(nextKey) || total < best.get(nextKey))) {
        best.set(nextKey, total);
        frontier.push({ ...next, cost: total });
      }
    });
  }
  best.delete(key(record.q, record.r));
  return new Set(best.keys());
}

function computeAttackable(record) {
  if (record.attacked || state.side !== record.side) return new Set();
  const range = unitTypes[record.type].range;
  return new Set(
    state.units
      .filter((other) => other.side !== record.side && isHexSpotted(other.q, other.r) && hexDistance(record, other) <= range)
      .map((other) => key(other.q, other.r)),
  );
}

function computeDeploymentZones() {
  const zones = new Set();
  for (let r = 0; r < mapHeight; r += 1) {
    for (let q = 0; q < mapWidth; q += 1) {
      if (isDeploymentHex(q, r)) zones.add(key(q, r));
    }
  }
  return zones;
}

function isDeploymentHex(q, r) {
  if (!isInside(q, r) || unitAt(q, r)) return false;
  if (q <= 1) return true;
  return friendlyOccupiedCityHexes().some((city) => hexDistance(city, { q, r }) <= 1);
}

function friendlyOccupiedCityHexes() {
  return state.units.filter(
    (record) => record.side === "player" && terrainAt(record.q, record.r).name === "City",
  );
}

function refreshSelection() {
  if (state?.side === "player") updatePlayerSpotting(false);
  const record = selectedUnit();
  reachable = record ? computeReachable(record) : new Set();
  attackable = record ? computeAttackable(record) : new Set();
  deploymentZones = deployMode ? computeDeploymentZones() : new Set();
  updateUi();
  renderBattlefield();
}

function updateUi() {
  const scenario = activeScenario();
  const captured = state.objectives.filter((objective) => unitAt(objective.q, objective.r)?.side === "player").length;
  ui.scenarioKicker.textContent = `Campaign ${campaignIndex + 1} / ${campaignScenarios.length}`;
  ui.scenarioTitle.textContent = scenario.title;
  ui.scenarioBriefing.textContent = scenario.briefing;
  ui.turn.textContent = `${state.turn} / ${state.turns}`;
  ui.side.textContent = state.side === "player" ? "Coalition" : "Directorate";
  ui.prestige.textContent = String(state.prestige);
  ui.objective.textContent = `${captured} / ${state.objectives.length}`;
  ui.endTurn.disabled = state.side !== "player" || state.phase !== "orders";
  ui.continue.textContent =
    state.phase === "ended" && state.result === "victory" && campaignIndex >= campaignScenarios.length - 1
      ? "Replay Finale"
      : "Continue";
  ui.continue.disabled = state.phase !== "ended" || state.result !== "victory";

  const record = selectedUnit();
  if (!record) {
    ui.selectedUnit.className = "unit-inspector muted";
    ui.selectedUnit.textContent = deployMode
      ? `Choose a gold clear hex to deploy ${unitTypes[deployMode].label}. Friendly-held cities unlock nearby deployment.`
      : "Select a unit on the battlefield. Drag to pan; mouse wheel zooms.";
    ui.repair.disabled = true;
    ui.upgrade.disabled = true;
    ui.wait.disabled = true;
  } else {
    const def = unitTypes[record.type];
    const terrain = terrainAt(record.q, record.r);
    const nextType = nextUpgradeType(record.type);
    const cost = upgradeCost(record);
    const effective = effectiveStats(record);
    ui.selectedUnit.className = "unit-inspector";
    ui.selectedUnit.innerHTML = `
      <div class="stat-line"><span>Unit</span>${record.name}</div>
      <div class="stat-line"><span>Class</span>${classLabels[def.class]}</div>
      <div class="stat-line"><span>Strength</span>${record.strength} / 10</div>
      <div class="stat-line"><span>Experience</span>${record.experience} (+${experienceBonus(record)})</div>
      <div class="stat-line"><span>Victories</span>${totalVictories(record)}</div>
      <div class="stat-line"><span>Stats</span>A${effective.attack} D${effective.defense} R${def.range}</div>
      <div class="stat-line"><span>Spotting</span>${def.spotting} hexes</div>
      <div class="stat-line"><span>Terrain</span>${terrain.name}</div>
      <div class="stat-line"><span>Upgrade</span>${nextType ? `${unitTypes[nextType].label} - ${cost}` : "None"}</div>
    `;
    ui.repair.disabled =
      record.side !== "player" || record.strength >= 10 || state.prestige < repairCost(record) || state.side !== "player";
    ui.upgrade.disabled =
      record.side !== "player" ||
      state.side !== "player" ||
      state.phase !== "orders" ||
      !nextType ||
      state.prestige < cost;
    ui.wait.disabled = record.side !== "player" || state.side !== "player";
  }

  renderShop();
  renderEquipmentBoard();
  renderLog();
  saveGame();
}

function renderShop() {
  renderShopTabs();
  ui.shop.innerHTML = "";
  const items = Object.entries(unitTypes).filter(
    ([, def]) => def.shop && def.class === activeShopClass && def.availableFrom <= campaignIndex,
  );
  items.forEach(([type, def]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "buy-button";
    button.disabled = state.side !== "player" || state.prestige < def.cost || state.phase !== "orders";
    button.innerHTML = `
      <span class="unit-mark">${def.mark}</span>
      <span>${def.label}<small>${def.move} move - A${def.attack} D${def.defense} R${def.range}</small></span>
      <strong>${def.cost}</strong>
    `;
    button.addEventListener("click", () => {
      deployMode = type;
      selectedId = null;
      toast(`Select a gold deployment hex for ${def.label}.`);
      refreshSelection();
    });
    ui.shop.appendChild(button);
  });
}

function renderShopTabs() {
  ui.shopTabs.innerHTML = "";
  shopClasses.forEach((unitClass) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `shop-tab${activeShopClass === unitClass ? " active" : ""}`;
    button.textContent = classLabels[unitClass];
    button.addEventListener("click", () => {
      activeShopClass = unitClass;
      renderShop();
    });
    ui.shopTabs.appendChild(button);
  });
}

function renderEquipmentBoard() {
  const rows = Object.entries(unitTypes)
    .filter(([, def]) => def.shop && def.availableFrom <= campaignIndex)
    .sort(([, a], [, b]) => b.attack + b.defense + b.range - (a.attack + a.defense + a.range));
  ui.equipmentBoard.innerHTML = "";
  rows.forEach(([, def]) => {
    const row = document.createElement("div");
    row.className = "equipment-row";
    row.innerHTML = `
      <span class="unit-mark">${def.mark}</span>
      <span><strong>${def.label}</strong><small>${classLabels[def.class]} - ${def.cost} prestige</small></span>
      <span class="rating">A${def.attack} D${def.defense}</span>
    `;
    ui.equipmentBoard.appendChild(row);
  });
}

function renderLog() {
  ui.log.innerHTML = "";
  state.log.slice(-12).forEach((entry) => {
    const item = document.createElement("li");
    item.textContent = entry;
    ui.log.appendChild(item);
  });
  ui.log.scrollTop = ui.log.scrollHeight;
}

function repairCost(record) {
  return (10 - record.strength) * 14;
}

function handleHexClick(hex) {
  if (state.side !== "player" || state.phase !== "orders") return;
  if (!isInside(hex.q, hex.r)) return;

  if (deployMode) {
    deployUnit(hex.q, hex.r);
    return;
  }

  const occupant = visibleUnitAt(hex.q, hex.r);
  const record = selectedUnit();

  if (record && attackable.has(key(hex.q, hex.r)) && occupant?.side === "enemy") {
    attack(record, occupant);
    return;
  }

  if (record && reachable.has(key(hex.q, hex.r)) && !occupant) {
    moveUnit(record, hex.q, hex.r);
    return;
  }

  if (occupant) {
    selectedId = occupant.id;
    deployMode = null;
    refreshSelection();
  }
}

function deployUnit(q, r) {
  const def = unitTypes[deployMode];
  if (!isDeploymentHex(q, r)) {
    toast("Deploy on clear gold hexes: western edge or next to a friendly-held city.");
    return;
  }
  state.prestige -= def.cost;
  const id = `c${Date.now()}`;
  const record = makeUnit(id, "player", deployMode, q, r, 10, 0);
  state.units.push(record);
  selectedId = id;
  state.log.push(`${def.label} deployed for ${def.cost} prestige.`);
  deployMode = null;
  updatePlayerSpotting(false);
  refreshSelection();
}

function moveUnit(record, q, r) {
  const from = key(record.q, record.r);
  record.q = q;
  record.r = r;
  record.moved = true;
  record.entrenchment = 0;
  state.log.push(`${unitTypes[record.type].label} moved from ${from} to ${key(q, r)}.`);
  updatePlayerSpotting(false);
  awardObjectivePrestige(record);
  refreshSelection();
  checkVictory();
}

function awardObjectivePrestige(record) {
  if (record.side !== "player") return;
  const isObjective = state.objectives.some((objective) => objective.q === record.q && objective.r === record.r);
  if (isObjective) {
    state.prestige += 45;
    state.log.push("Objective secured. 45 prestige awarded.");
  }
}

function attack(attacker, defender) {
  const attackerDef = unitTypes[attacker.type];
  const defenderDef = unitTypes[defender.type];
  const attackerStats = effectiveStats(attacker);
  const defenderStats = effectiveStats(defender);
  const terrain = terrainAt(defender.q, defender.r);
  const attackRoll = attackerStats.attack + randomInt(1, 6);
  const defenseRoll = defenderStats.defense + terrain.defense + defender.entrenchment + randomInt(1, 6);
  const damage = Math.max(1, Math.min(6, Math.ceil((attackRoll - defenseRoll + 5) / 2)));
  defender.strength -= damage;
  attacker.attacked = true;
  attacker.moved = true;
  defender.entrenchment = Math.max(0, defender.entrenchment - 1);
  animateAttack(attacker, defender);

  state.log.push(`${attackerDef.label} hits ${defenderDef.label} for ${damage} strength near ${terrain.name}.`);

  if (defender.strength <= 0) {
    state.log.push(`${defenderDef.label} destroyed.`);
    state.units = state.units.filter((record) => record.id !== defender.id);
    if (attacker.side === "player") {
      attacker.victories = (attacker.victories || 0) + 1;
      refreshExperienceFromVictories(attacker);
      state.prestige += 25;
      state.log.push(`${attackerDef.label} records victory ${totalVictories(attacker)}.`);
    }
  } else if (hexDistance(attacker, defender) <= defenderDef.range && attackerDef.range <= defenderDef.range) {
    counterAttack(defender, attacker);
  }

  selectedId = attacker.side === "player" ? attacker.id : null;
  refreshSelection();
  checkVictory();
}

function animateAttack(attacker, defender) {
  if (!battleScene) return;
  const start = hexToPixel(attacker.q, attacker.r);
  const end = hexToPixel(defender.q, defender.r);
  const line = battleScene.add.graphics();
  line.lineStyle(4, attacker.side === "player" ? 0x9edbd8 : 0xf08b7d, 0.95);
  line.beginPath();
  line.moveTo(start.x, start.y - 15);
  line.lineTo(end.x, end.y - 15);
  line.strokePath();
  battleScene.tweens.add({
    targets: line,
    alpha: 0,
    duration: 320,
    onComplete: () => line.destroy(),
  });
}

function playVictoryAnimation() {
  if (!battleScene) return;
  if (battleScene.victoryBanner) battleScene.victoryBanner.destroy();
  const camera = battleScene.cameras.main;
  const centerX = camera.scrollX + camera.width / (2 * camera.zoom);
  const centerY = camera.scrollY + camera.height / (2 * camera.zoom);
  const banner = battleScene.add.container(centerX, centerY - 20);
  const burst = battleScene.add.graphics();
  const panel = battleScene.add.graphics();
  const rays = 18;

  for (let i = 0; i < rays; i += 1) {
    const angle = (Math.PI * 2 * i) / rays;
    const inner = 56;
    const outer = 180;
    burst.lineStyle(4, i % 2 ? 0xf3d97b : 0x8fbf65, 0.92);
    burst.beginPath();
    burst.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    burst.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
    burst.strokePath();
  }

  panel.fillStyle(0x171a15, 0.92);
  panel.fillRoundedRect(-190, -52, 380, 104, 8);
  panel.lineStyle(3, 0xf3d97b, 1);
  panel.strokeRoundedRect(-190, -52, 380, 104, 8);

  const title = battleScene.add.text(0, -13, "VICTORY", {
    color: "#f8e68f",
    fontFamily: "Georgia, Times New Roman, serif",
    fontSize: "46px",
    fontStyle: "900",
    stroke: "#11130f",
    strokeThickness: 5,
  });
  title.setOrigin(0.5, 0.5);

  const subtitle = battleScene.add.text(0, 31, "Core units ready for next operation", {
    color: "#f0efe3",
    fontFamily: "Inter, Arial, sans-serif",
    fontSize: "15px",
    fontStyle: "800",
  });
  subtitle.setOrigin(0.5, 0.5);

  banner.add([burst, panel, title, subtitle]);
  banner.name = "victoryBanner";
  battleScene.victoryBanner = banner;
  banner.setAlpha(0);
  banner.setScale(0.7);
  battleScene.tweens.add({
    targets: banner,
    alpha: 1,
    scaleX: 1,
    scaleY: 1,
    duration: 420,
    ease: "Back.Out",
  });
  battleScene.tweens.add({
    targets: burst,
    rotation: Math.PI * 2,
    duration: 2400,
    ease: "Sine.InOut",
  });
  battleScene.tweens.add({
    targets: banner,
    alpha: 0,
    delay: 2100,
    duration: 700,
    onComplete: () => {
      if (battleScene.victoryBanner === banner) battleScene.victoryBanner = null;
      banner.destroy();
    },
  });
}

function playCampaignCompleteAnimation() {
  if (!battleScene) return;
  clearVictoryAnimation();
  if (battleScene.campaignCinematic) battleScene.campaignCinematic.destroy();

  const camera = battleScene.cameras.main;
  const centerX = camera.scrollX + camera.width / (2 * camera.zoom);
  const centerY = camera.scrollY + camera.height / (2 * camera.zoom);
  const viewWidth = camera.width / camera.zoom;
  const viewHeight = camera.height / camera.zoom;
  const cinematic = battleScene.add.container(centerX, centerY);
  cinematic.name = "campaignCinematic";
  battleScene.campaignCinematic = cinematic;

  const backdrop = battleScene.add.image(0, 0, "campaignVictory");
  backdrop.setOrigin(0.5, 0.5);
  const backdropScale = Math.max(viewWidth / backdrop.width, viewHeight / backdrop.height) * 1.08;
  backdrop.setScale(backdropScale);
  backdrop.setAlpha(0);
  cinematic.add(backdrop);

  const shade = battleScene.add.graphics();
  shade.fillStyle(0x050604, 0.18);
  shade.fillRect(-viewWidth / 2, -viewHeight / 2, viewWidth, viewHeight);
  shade.fillStyle(0x050604, 0.46);
  shade.fillRect(-viewWidth / 2, viewHeight * 0.16, viewWidth, viewHeight * 0.34);
  cinematic.add(shade);

  const lightSweep = battleScene.add.graphics();
  lightSweep.fillStyle(0xf8e68f, 0.16);
  lightSweep.fillRect(-viewWidth * 0.62, -viewHeight / 2, 70, viewHeight);
  lightSweep.setRotation(-0.28);
  cinematic.add(lightSweep);

  const title = battleScene.add.text(0, -viewHeight * 0.08, "CAMPAIGN VICTORY", {
    color: "#f8e68f",
    fontFamily: "Georgia, Times New Roman, serif",
    fontSize: `${Math.max(26, Math.min(64, viewWidth * 0.058))}px`,
    fontStyle: "900",
    stroke: "#080906",
    strokeThickness: 7,
    align: "center",
  });
  title.setOrigin(0.5, 0.5);
  title.setAlpha(0);
  cinematic.add(title);

  const subtitle = battleScene.add.text(0, viewHeight * 0.02, "The campaign is complete. Your core army returns home.", {
    color: "#f0efe3",
    fontFamily: "Inter, Arial, sans-serif",
    fontSize: `${Math.max(13, Math.min(21, viewWidth * 0.021))}px`,
    fontStyle: "800",
    stroke: "#080906",
    strokeThickness: 4,
    align: "center",
  });
  subtitle.setOrigin(0.5, 0.5);
  subtitle.setAlpha(0);
  cinematic.add(subtitle);

  const fireworks = [];
  const fireworkPositions = [
    { x: -viewWidth * 0.32, y: -viewHeight * 0.29, color: 0xf8e68f },
    { x: viewWidth * 0.34, y: -viewHeight * 0.28, color: 0xf3a469 },
    { x: viewWidth * 0.06, y: -viewHeight * 0.2, color: 0x9edbd8 },
  ];
  fireworkPositions.forEach((position, index) => {
    const burst = makeFireworkBurst(position.x, position.y, position.color, 28 + index * 4);
    burst.setAlpha(0);
    cinematic.add(burst);
    fireworks.push(burst);
  });

  const medal = battleScene.add.graphics();
  medal.fillStyle(0xd7b657, 0.95);
  medal.fillCircle(0, viewHeight * 0.17, Math.max(22, Math.min(42, viewWidth * 0.04)));
  medal.lineStyle(4, 0xf8e68f, 1);
  medal.strokeCircle(0, viewHeight * 0.17, Math.max(22, Math.min(42, viewWidth * 0.04)));
  medal.fillStyle(0x6d5b2e, 0.95);
  medal.fillTriangle(-18, viewHeight * 0.13, 0, viewHeight * 0.2, 18, viewHeight * 0.13);
  medal.setAlpha(0);
  cinematic.add(medal);

  cinematic.setAlpha(1);
  battleScene.tweens.add({
    targets: backdrop,
    alpha: 1,
    scaleX: backdropScale * 1.16,
    scaleY: backdropScale * 1.16,
    duration: 8200,
    ease: "Sine.InOut",
  });
  battleScene.tweens.add({
    targets: lightSweep,
    x: viewWidth * 1.25,
    duration: 2600,
    delay: 450,
    ease: "Sine.InOut",
  });
  battleScene.tweens.add({
    targets: title,
    alpha: 1,
    y: title.y - 12,
    duration: 900,
    delay: 500,
    ease: "Cubic.Out",
  });
  battleScene.tweens.add({
    targets: subtitle,
    alpha: 1,
    y: subtitle.y + 8,
    duration: 900,
    delay: 900,
    ease: "Cubic.Out",
  });
  battleScene.tweens.add({
    targets: medal,
    alpha: 1,
    scaleX: 1.15,
    scaleY: 1.15,
    yoyo: true,
    repeat: 2,
    duration: 520,
    delay: 1250,
    ease: "Sine.InOut",
  });
  fireworks.forEach((burst, index) => {
    battleScene.tweens.add({
      targets: burst,
      alpha: { from: 0, to: 1 },
      scaleX: { from: 0.3, to: 1.35 },
      scaleY: { from: 0.3, to: 1.35 },
      rotation: Math.PI * 0.35,
      yoyo: true,
      repeat: 2,
      duration: 760,
      delay: 650 + index * 340,
      ease: "Sine.Out",
    });
  });
  battleScene.time.delayedCall(7200, () => {
    if (!cinematic.destroyed) {
      battleScene.tweens.add({
        targets: cinematic,
        alpha: 0,
        duration: 900,
        onComplete: () => {
          if (battleScene.campaignCinematic === cinematic) battleScene.campaignCinematic = null;
          cinematic.destroy();
        },
      });
    }
  });
}

function makeFireworkBurst(x, y, color, radius) {
  const burst = battleScene.add.graphics();
  burst.lineStyle(3, color, 0.95);
  for (let i = 0; i < 18; i += 1) {
    const angle = (Math.PI * 2 * i) / 18;
    burst.beginPath();
    burst.moveTo(x + Math.cos(angle) * (radius * 0.25), y + Math.sin(angle) * (radius * 0.25));
    burst.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
    burst.strokePath();
  }
  burst.fillStyle(color, 0.95);
  burst.fillCircle(x, y, 4);
  return burst;
}

function clearVictoryAnimation() {
  if (battleScene?.victoryBanner) {
    battleScene.victoryBanner.destroy();
    battleScene.victoryBanner = null;
  }
  if (battleScene?.campaignCinematic) {
    battleScene.campaignCinematic.destroy();
    battleScene.campaignCinematic = null;
  }
}

function counterAttack(attacker, defender) {
  if (defender.strength <= 0) return;
  const attackerDef = unitTypes[attacker.type];
  const defenderDef = unitTypes[defender.type];
  const attackerStats = effectiveStats(attacker);
  const defenderStats = effectiveStats(defender);
  const terrain = terrainAt(defender.q, defender.r);
  const damage = Math.max(
    1,
    Math.min(
      4,
      Math.ceil(
        (attackerStats.attack +
          randomInt(1, 4) -
          (defenderStats.defense + terrain.defense) +
          4) /
          3,
      ),
    ),
  );
  defender.strength -= damage;
  state.log.push(`${attackerDef.label} counterattacks for ${damage}.`);
  if (defender.strength <= 0) {
    state.log.push(`${defenderDef.label} lost to defensive fire.`);
    state.units = state.units.filter((record) => record.id !== defender.id);
    if (attacker.side === "player") {
      attacker.victories = (attacker.victories || 0) + 1;
      refreshExperienceFromVictories(attacker);
      state.log.push(`${attackerDef.label} records victory ${totalVictories(attacker)}.`);
    }
  }
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function endPlayerTurn() {
  state.side = "enemy";
  state.phase = "ai";
  selectedId = null;
  deployMode = null;
  reachable = new Set();
  attackable = new Set();
  deploymentZones = new Set();
  state.log.push("Coalition turn ends.");
  updateUi();
  renderBattlefield();
  setTimeout(runAiTurn, 450);
}

function runAiTurn() {
  const enemyUnits = state.units.filter((record) => record.side === "enemy");
  for (const record of enemyUnits) {
    if (!state.units.includes(record)) continue;
    const target = nearestPlayerUnit(record);
    if (!target) break;
    const targetDistance = hexDistance(record, target);
    if (targetDistance <= unitTypes[record.type].range) {
      attack(record, target);
    } else {
      aiMoveToward(record, target);
    }
  }

  state.units.forEach((record) => {
    record.moved = false;
    record.attacked = false;
    if (record.side === "player") record.entrenchment = Math.min(3, record.entrenchment + 1);
  });
  state.turn += 1;
  state.side = "player";
  state.phase = "orders";
  state.prestige += difficultySettings[state.difficulty].turnPrestige;
  state.log.push(`New Coalition turn. ${difficultySettings[state.difficulty].turnPrestige} prestige received.`);
  updatePlayerSpotting(true);
  refreshSelection();
  checkVictory();
}

function nearestPlayerUnit(record) {
  return state.units
    .filter((candidate) => candidate.side === "player")
    .sort((a, b) => hexDistance(record, a) - hexDistance(record, b))[0];
}

function aiMoveToward(record, target) {
  const options = neighbors(record.q, record.r)
    .filter((hex) => !unitAt(hex.q, hex.r))
    .map((hex) => ({
      ...hex,
      score:
        hexDistance(hex, target) * 10 +
        terrainAt(hex.q, hex.r).move -
        terrainAt(hex.q, hex.r).defense,
    }))
    .sort((a, b) => a.score - b.score);
  const destination = options[0];
  if (!destination) return;
  record.q = destination.q;
  record.r = destination.r;
  record.moved = true;
  state.log.push(`${unitTypes[record.type].label} redeploys under enemy command.`);
}

function waitSelectedUnit() {
  const record = selectedUnit();
  if (!record || record.side !== "player") return;
  record.moved = true;
  record.attacked = true;
  record.entrenchment = Math.min(3, record.entrenchment + 1);
  state.log.push(`${unitTypes[record.type].label} holds and digs in.`);
  refreshSelection();
}

function repairSelectedUnit() {
  const record = selectedUnit();
  if (!record || record.side !== "player") return;
  const cost = repairCost(record);
  if (state.prestige < cost || record.strength >= 10) return;
  state.prestige -= cost;
  record.strength = 10;
  record.moved = true;
  record.attacked = true;
  state.log.push(`${unitTypes[record.type].label} restored to full strength for ${cost} prestige.`);
  refreshSelection();
}

function upgradeSelectedUnit() {
  const record = selectedUnit();
  if (!record || record.side !== "player" || state.side !== "player" || state.phase !== "orders") return;
  const next = nextUpgradeType(record.type);
  const cost = upgradeCost(record);
  if (!next || cost === null || state.prestige < cost) return;
  const previous = unitTypes[record.type];
  state.prestige -= cost;
  record.type = next;
  record.name = `Coalition ${unitTypes[next].label}`;
  record.strength = Math.min(10, record.strength + 1);
  state.log.push(`${previous.label} upgraded to ${unitTypes[next].label} for ${cost} prestige.`);
  refreshSelection();
}

function checkVictory() {
  if (state.phase === "ended") return;
  const captured = state.objectives.filter((objective) => unitAt(objective.q, objective.r)?.side === "player").length;
  const playerUnits = state.units.filter((record) => record.side === "player").length;
  const enemyUnits = state.units.filter((record) => record.side === "enemy").length;
  if (captured === state.objectives.length || enemyUnits === 0) {
    state.phase = "ended";
    state.result = "victory";
    if (campaignIndex >= campaignScenarios.length - 1) {
      state.log.push("Campaign complete. Coalition forces celebrate final victory.");
      toast("Campaign complete: final victory celebration.");
      playCampaignCompleteAnimation();
    } else {
      state.log.push("Victory. Core units may continue to the next operation.");
      toast("Victory: core units are ready for the next operation.");
      playVictoryAnimation();
    }
  } else if (playerUnits === 0 || state.turn > state.turns) {
    state.phase = "ended";
    state.result = "defeat";
    state.log.push("Defeat. The operation has stalled.");
    toast("Defeat: the operation has stalled.");
  }
  updateUi();
  renderBattlefield();
}

function toast(message) {
  window.clearTimeout(toastTimer);
  ui.toast.textContent = message;
  ui.toast.classList.add("visible");
  toastTimer = window.setTimeout(() => ui.toast.classList.remove("visible"), 2400);
}

function saveGame(showMessage = false) {
  if (!state) return false;
  try {
    const snapshot = {
      version: 1,
      savedAt: new Date().toISOString(),
      campaignIndex,
      campaignCore,
      selectedDifficulty,
      activeShopClass,
      selectedId,
      spottedHexes: [...spottedHexes],
      state,
    };
    localStorage.setItem(saveKey, JSON.stringify(snapshot));
    ui.load.disabled = false;
    ui.loadSaved.disabled = false;
    if (showMessage) toast("Game saved.");
    return true;
  } catch (error) {
    console.warn("Unable to save game", error);
    if (showMessage) toast("Save failed. Browser storage may be unavailable.");
    return false;
  }
}

function hasSavedGame() {
  try {
    return Boolean(localStorage.getItem(saveKey));
  } catch {
    return false;
  }
}

function loadGame(showMessage = false) {
  let snapshot;
  try {
    const raw = localStorage.getItem(saveKey);
    if (!raw) {
      if (showMessage) toast("No saved game found.");
      return false;
    }
    snapshot = JSON.parse(raw);
  } catch (error) {
    console.warn("Unable to load game", error);
    if (showMessage) toast("Saved game could not be loaded.");
    return false;
  }

  if (!snapshot?.state || snapshot.version !== 1) {
    if (showMessage) toast("Saved game version is not compatible.");
    return false;
  }

  clearVictoryAnimation();
  campaignIndex = Phaser.Math.Clamp(Number(snapshot.campaignIndex) || 0, 0, campaignScenarios.length - 1);
  campaignCore = Array.isArray(snapshot.campaignCore) ? snapshot.campaignCore : null;
  selectedDifficulty = difficultySettings[snapshot.selectedDifficulty] ? snapshot.selectedDifficulty : "standard";
  activeShopClass = shopClasses.includes(snapshot.activeShopClass) ? snapshot.activeShopClass : "armor";
  state = sanitizeLoadedState(snapshot.state);
  spottedHexes = new Set(Array.isArray(snapshot.spottedHexes) ? snapshot.spottedHexes : []);
  selectedId = state.units.some((record) => record.id === snapshot.selectedId) ? snapshot.selectedId : null;
  deployMode = null;
  hoverHex = null;
  reachable = new Set();
  attackable = new Set();
  deploymentZones = new Set();
  syncDifficultyCards();
  ui.startScreen.classList.add("hidden");
  refreshSelection();
  if (showMessage) toast("Saved game loaded.");
  return true;
}

function sanitizeLoadedState(savedState) {
  const scenario = campaignScenarios[campaignIndex];
  const loaded = JSON.parse(JSON.stringify(savedState));
  loaded.scenarioIndex = campaignIndex;
  loaded.difficulty = difficultySettings[loaded.difficulty] ? loaded.difficulty : selectedDifficulty;
  loaded.objectives = Array.isArray(loaded.objectives) ? loaded.objectives : scenario.objectives;
  loaded.exploredHexes = Array.isArray(loaded.exploredHexes) ? loaded.exploredHexes : [];
  loaded.turns = Number.isFinite(loaded.turns) ? loaded.turns : scenario.turns;
  loaded.turn = Number.isFinite(loaded.turn) ? loaded.turn : 1;
  loaded.prestige = Number.isFinite(loaded.prestige) ? loaded.prestige : scenario.prestige;
  loaded.result = loaded.result || null;
  loaded.log = Array.isArray(loaded.log) ? loaded.log.slice(-24) : [`${scenario.title}: saved game restored.`];
  loaded.units = Array.isArray(loaded.units)
    ? loaded.units
        .filter((record) => unitTypes[record.type] && isInside(record.q, record.r))
        .map((record) => ({
          ...record,
          strength: Number.isFinite(record.strength) ? record.strength : 10,
          experience: Number.isFinite(record.experience) ? record.experience : 0,
          victories: record.victories || 0,
          campaignWins: record.campaignWins || 0,
          moved: Boolean(record.moved),
          attacked: Boolean(record.attacked),
          entrenchment: record.entrenchment || 0,
          name: record.name || `${record.side === "player" ? "Coalition" : "Directorate"} ${unitTypes[record.type].label}`,
        }))
    : [];

  if (loaded.phase === "ai") {
    loaded.phase = "orders";
    loaded.side = "player";
    loaded.log.push("Interrupted enemy turn restored to Coalition orders.");
  }
  if (!["orders", "ended"].includes(loaded.phase)) loaded.phase = "orders";
  if (!["player", "enemy"].includes(loaded.side)) loaded.side = "player";
  return loaded;
}

function syncDifficultyCards() {
  ui.difficultyGrid.querySelectorAll("[data-difficulty]").forEach((card) => {
    card.classList.toggle("active", card.dataset.difficulty === selectedDifficulty);
  });
}

function init() {
  campaignIndex = 0;
  campaignCore = null;
  startScenario(null);
  ui.startScreen.classList.add("hidden");
  saveGame();
}

function showStartScreen() {
  selectedId = null;
  deployMode = null;
  reachable = new Set();
  attackable = new Set();
  deploymentZones = new Set();
  ui.load.disabled = !hasSavedGame();
  ui.loadSaved.disabled = !hasSavedGame();
  ui.startScreen.classList.remove("hidden");
  renderBattlefield();
}

function startScenario(core) {
  clearVictoryAnimation();
  state = newState(core);
  selectedId = null;
  deployMode = null;
  hoverHex = null;
  reachable = new Set();
  attackable = new Set();
  deploymentZones = new Set();
  updatePlayerSpotting(true);
  updateUi();
  renderBattlefield();
}

function continueCampaign() {
  if (state.phase !== "ended" || state.result !== "victory") return;
  if (campaignIndex >= campaignScenarios.length - 1) {
    playCampaignCompleteAnimation();
    toast("Campaign complete: replaying finale.");
    return;
  }
  campaignCore = captureCore();
  campaignIndex += 1;
  startScenario(campaignCore);
  toast(`Next operation: ${activeScenario().title}.`);
}

function hexInt(color) {
  return Number.parseInt(color.replace("#", ""), 16);
}

function shadeInt(color, percent) {
  const amount = Math.round(255 * (percent / 100));
  const r = Phaser.Math.Clamp((color >> 16) + amount, 0, 255);
  const g = Phaser.Math.Clamp(((color >> 8) & 255) + amount, 0, 255);
  const b = Phaser.Math.Clamp((color & 255) + amount, 0, 255);
  return (r << 16) | (g << 8) | b;
}

ui.endTurn.addEventListener("click", endPlayerTurn);
ui.newGame.addEventListener("click", showStartScreen);
ui.save.addEventListener("click", () => saveGame(true));
ui.load.addEventListener("click", () => loadGame(true));
ui.loadSaved.addEventListener("click", () => loadGame(true));
ui.startCampaign.addEventListener("click", init);
ui.difficultyGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-difficulty]");
  if (!button) return;
  selectedDifficulty = button.dataset.difficulty;
  ui.difficultyGrid.querySelectorAll("[data-difficulty]").forEach((card) => {
    card.classList.toggle("active", card === button);
  });
});
ui.continue.addEventListener("click", continueCampaign);
ui.clear.addEventListener("click", () => {
  selectedId = null;
  deployMode = null;
  refreshSelection();
});
ui.wait.addEventListener("click", waitSelectedUnit);
ui.repair.addEventListener("click", repairSelectedUnit);
ui.upgrade.addEventListener("click", upgradeSelectedUnit);
window.addEventListener("resize", resizeGame);

if (!window.Phaser) {
  throw new Error("Phaser failed to load from vendor/phaser.min.js");
}

initPhaser();
if (!loadGame()) showStartScreen();
