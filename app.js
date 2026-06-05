"use strict";

const battlefieldEl = document.getElementById("battlefield");

const ui = {
  startScreen: document.getElementById("startScreen"),
  startBriefing: document.getElementById("startBriefing"),
  campaignGrid: document.getElementById("campaignGrid"),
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
const shopClasses = ["reserve", "armor", "infantry", "artillery", "recon", "air", "airdefense", "antitank"];
const classLabels = {
  reserve: "Reserve",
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
  humvee_scout: "lav25",
  m1a2: "m1a3",
  m1a3: "sepv4",
  sepv4: "powell",
  powell: "stealth_tank",
  paladin: "crusader",
  crusader: "mlrs",
  mlrs: "tacms",
  apache: "longbow",
  longbow: "comanche",
  comanche: "raider",
  lav25: "tracer",
  tracer: "shadow_recon",
  light_infantry: "engineers",
  engineers: "special_forces",
  special_forces: "digital_infantry",
  m2_bradley: "stryker_infantry",
  stryker_infantry: "future_infantry",
  stinger: "avenger",
  avenger: "patriot",
  patriot: "thaad",
  javelin: "losat",
  losat: "nlos",
};

const enemyUpgradeChains = {
  bmp2: "bmp3",
  bmp3: "bmd4",
  bmd4: "kurganets",
  t80u: "t90m",
  t90: "t90m",
  t90m: "type99",
  type99: "type05",
  type05: "armata",
  bm21: "smerch",
  smerch: "monitor",
  monitor: "iskander",
  ka50: "ka52",
  ka52: "su57",
  buk: "s300",
  s300: "s400",
  red_arrow: "kornet",
  kornet: "hermes",
};

const saveKey = "frontline-general-save-v4";

const terrainTypes = {
  plains: terrainDef("plains", "Plains", "#70864d", 1, 0),
  forest: terrainDef("forest", "Forest", "#325f3f", 2, 2, { height: 1 }),
  hills: terrainDef("hills", "Mountains", "#8b7756", 2, 3, { height: 2 }),
  city: terrainDef("city", "City", "#7a8082", 1, 4, { height: 1, urban: true, roadNode: true }),
  river: terrainDef("river", "River", "#3d7190", 3, -1, { wet: true }),
  road: terrainDef("road", "Road", "#8f825c", 0.65, 0, { roadNode: true }),
  marsh: terrainDef("marsh", "Marsh", "#58715a", 2.5, 1, { wet: true }),
  industrial: terrainDef("industrial", "Industrial", "#67616a", 1.5, 3, {
    height: 1,
    urban: true,
    roadNode: true,
  }),
  bridge: terrainDef("bridge", "Bridge", "#8b7658", 1, 0, { roadNode: true, bridge: true }),
};

const unitTypes = {
  light_infantry: unit("Light Infantry", "LI", "infantry", 70, 3, 1, 5, 6, "#406f4e", 0),
  engineers: unit("Engineers", "EN", "infantry", 95, 2, 1, 6, 7, "#4f7749", 0, { assault: true }),
  special_forces: unit("Special Forces", "SF", "infantry", 130, 4, 1, 7, 7, "#527052", 1, { stealth: true }),
  digital_infantry: unit("Digital Infantry", "DI", "infantry", 175, 5, 2, 8, 8, "#5f7f65", 4, { stealth: true }),
  m2_bradley: unit("M2 Bradley", "IF", "infantry", 105, 5, 1, 6, 6, "#496b70", 0),
  stryker_infantry: unit("Stryker Infantry", "SK", "infantry", 145, 6, 1, 7, 7, "#547986", 2),
  future_infantry: unit("Future Combat Team", "FC", "infantry", 190, 6, 2, 9, 8, "#5f88a0", 4),
  humvee_scout: unit("HMMWV Scouts", "HV", "recon", 75, 8, 1, 4, 3, "#59717c", 0),
  lav25: unit("LAV-25", "LV", "recon", 95, 7, 1, 5, 4, "#5d7c9a", 0),
  tracer: unit("TRACER", "TR", "recon", 125, 8, 1, 6, 5, "#6389a4", 2),
  shadow_recon: unit("Shadow Recon", "SR", "recon", 170, 9, 2, 7, 6, "#6f8fa8", 4, { stealth: true }),
  m1a2: unit("M1A2 Abrams", "A2", "armor", 150, 5, 1, 9, 8, "#2d6f91", 0),
  m1a3: unit("M1A3 Abrams", "A3", "armor", 185, 5, 1, 10, 9, "#2b7f9e", 1),
  powell: unit("M2A1 Powell", "PW", "armor", 275, 6, 1, 13, 11, "#3767a0", 4),
  sepv4: unit("Abrams SEP V4", "SV", "armor", 250, 6, 1, 12, 11, "#3f75a7", 3),
  stealth_tank: unit("Stealth Tank", "ST", "armor", 305, 6, 2, 13, 11, "#4e5f76", 5, { stealth: true }),
  paladin: unit("M109A6 Paladin", "PA", "artillery", 120, 2, 3, 8, 4, "#75613e", 0),
  crusader: unit("XM2001 Crusader", "CR", "artillery", 145, 2, 4, 9, 4, "#7e6941", 1),
  mlrs: unit("MLRS", "MR", "artillery", 155, 2, 4, 9, 3, "#806f45", 1),
  tacms: unit("TACMS", "TM", "artillery", 210, 2, 5, 11, 3, "#927b46", 2),
  apache: unit("AH-64 Apache", "AH", "air", 170, 6, 2, 8, 5, "#7b628f", 0),
  longbow: unit("AH-64D Longbow", "LB", "air", 210, 6, 3, 10, 6, "#84679b", 1),
  comanche: unit("Comanche", "RA", "air", 245, 7, 3, 10, 6, "#786f9e", 2, { stealth: true }),
  raider: unit("RAIDER-X", "RX", "air", 285, 8, 3, 11, 7, "#6d719d", 4, { stealth: true }),
  f15e: unit("F-15E Strike", "F15", "air", 260, 9, 3, 11, 6, "#596f9f", 2),
  f22: unit("F-22 Raptor", "F22", "air", 310, 10, 4, 12, 8, "#6981b4", 4, { stealth: true }),
  stinger: unit("Stinger Team", "SG", "airdefense", 80, 3, 2, 4, 5, "#5d7552", 0),
  avenger: unit("Avenger AD", "AV", "airdefense", 115, 5, 2, 5, 5, "#637b5b", 0),
  patriot: unit("Patriot", "PT", "airdefense", 170, 2, 4, 6, 6, "#6b755a", 1),
  thaad: unit("THAAD", "TH", "airdefense", 230, 3, 5, 7, 7, "#79856a", 4),
  javelin: unit("Javelin Team", "JV", "antitank", 90, 3, 2, 8, 4, "#6b6848", 0),
  losat: unit("LOSAT", "LS", "antitank", 145, 5, 3, 10, 5, "#77704f", 2),
  nlos: unit("NLOS Battery", "NL", "antitank", 195, 5, 4, 11, 6, "#857d58", 4),
  bmp2: unit("BMP-2", "B2", "infantry", 90, 5, 1, 5, 5, "#71523f", 0, { enemy: true }),
  bmp3: unit("BMP-3", "B3", "infantry", 105, 5, 1, 6, 6, "#745544", 0, { enemy: true }),
  bmd4: unit("BMD-4", "B4", "infantry", 135, 6, 1, 7, 6, "#7d5c48", 2, { enemy: true }),
  kurganets: unit("Kurganets-25", "KG", "infantry", 175, 6, 2, 8, 7, "#866655", 4, { enemy: true }),
  type99: unit("Type 99", "99", "armor", 150, 5, 1, 9, 8, "#8f4039", 0, { enemy: true }),
  type05: unit("Type 05", "05", "armor", 190, 5, 1, 10, 9, "#97483e", 1, { enemy: true }),
  t90: unit("T-90", "T9", "armor", 165, 5, 1, 9, 8, "#8a4138", 0, { enemy: true }),
  t80u: unit("T-80U", "T8", "armor", 155, 5, 1, 8, 8, "#7f3b34", 0, { enemy: true }),
  t90m: unit("T-90M Proryv", "TM", "armor", 180, 5, 1, 10, 9, "#91473d", 2, { enemy: true }),
  armata: unit("T-14 Armata", "T14", "armor", 230, 6, 2, 12, 10, "#a25448", 4, { enemy: true }),
  bm21: unit("BM-21", "BM", "artillery", 115, 2, 3, 8, 3, "#845c3b", 0, { enemy: true }),
  smerch: unit("BM-30 Smerch", "SM", "artillery", 150, 2, 4, 9, 3, "#8b6340", 1, { enemy: true }),
  monitor: unit("Monitor LR", "ML", "artillery", 190, 2, 5, 10, 3, "#8c633d", 2, { enemy: true }),
  iskander: unit("Iskander-M", "IS", "artillery", 240, 2, 6, 12, 4, "#977049", 4, { enemy: true }),
  ka50: unit("Ka-50 Werewolf", "K50", "air", 175, 6, 2, 8, 5, "#855066", 0, { enemy: true }),
  ka52: unit("Ka-52 Hokum", "K52", "air", 215, 6, 3, 10, 6, "#90556f", 1, { enemy: true }),
  su57: unit("Su-57 Strike", "SU", "air", 285, 9, 4, 12, 7, "#9b6180", 4, { enemy: true, stealth: true }),
  buk: unit("Buk-M2", "BK", "airdefense", 130, 3, 3, 5, 5, "#6f5a48", 0, { enemy: true }),
  s300: unit("S-300 PMU", "S3", "airdefense", 175, 2, 4, 6, 6, "#745c4a", 1, { enemy: true }),
  s400: unit("S-400 Triumf", "S4", "airdefense", 235, 2, 5, 7, 7, "#7e6654", 4, { enemy: true }),
  red_arrow: unit("Red Arrow AT", "RA", "antitank", 95, 3, 2, 8, 4, "#765641", 0, { enemy: true }),
  kornet: unit("Kornet Team", "KT", "antitank", 125, 4, 3, 9, 5, "#7f5f49", 2, { enemy: true }),
  hermes: unit("Hermes Battery", "HM", "antitank", 180, 5, 4, 11, 6, "#8a6d53", 4, { enemy: true }),
};

function variantMap(baseRows, overrides) {
  const rows = baseRows.slice();
  Object.entries(overrides).forEach(([index, row]) => {
    rows[Number(index)] = row;
  });
  return rows;
}

const mapTemplates = {
  valleyCrossings: [
    "pppffdcdddppp",
    "ppfffdcrrrdpp",
    "pffppbcpprdpp",
    "pphppdcppddpp",
    "ppprrrbdddppp",
    "pppppdcppfhhp",
    "pffppbcpphhhp",
    "ppffpdcppddpp",
    "pppphdcppffpp",
    "pppppdcdddppp",
  ],
  mireLine: [
    "ppmmddcppdppp",
    "pmmmdmcppdmpp",
    "pmmmbbcrrdmpp",
    "ppmhddcppdppp",
    "pmmrrrrbdddpp",
    "ppmmddcpmmhpp",
    "pmmppbcpmmhhp",
    "ppmpddcppdmpp",
    "pppphdcpmmfpp",
    "pppmpdcdddppp",
  ],
  ridgeRoad: [
    "ppphhddcpphpp",
    "pphhhdcppphhp",
    "phhhpdcppphhp",
    "pphhhdcppddpp",
    "ppprrrbdddppp",
    "pphphdcpphhhp",
    "pfhppbcpphhhp",
    "ppffhdcppddpp",
    "ppphhdcppfhpp",
    "pppphdcdddppp",
  ],
  ironDelta: [
    "ppddicddppppp",
    "ppdrirrbddppp",
    "pddriicprddpp",
    "ppdrircbddppp",
    "pprrrrbdddipp",
    "ppddicddmiiip",
    "pddpbcpmmiiip",
    "ppddicddmiiip",
    "pppddcprriiip",
    "pppddcddppppp",
  ],
  forestSalient: [
    "pfffddcpppppp",
    "pfffddcfffhpp",
    "pffphbcfffhhp",
    "ppffddcfffhhp",
    "ppprrrbdddffp",
    "pfffddcffhhhp",
    "pffphbcffhhhp",
    "ppffddcfffhpp",
    "pppphdcppfhpp",
    "pppppdcdddppp",
  ],
  coastalShield: [
    "mmmrddcdddipp",
    "mmrrrbcrddipp",
    "mrrmmbcpmddpp",
    "pmmmddcpmmdpp",
    "pprrrrbdddipp",
    "ppmmddcpmmiip",
    "pmmppbcpmmiip",
    "ppmpddcpmmdpp",
    "pppphdcpmiipp",
    "pppppdcdddppp",
  ],
  capitalGate: [
    "ppddicdddiiip",
    "pddiiicddiiip",
    "pddihbcdiiiip",
    "ppdiiicddiiip",
    "pprrrrbdddiip",
    "ppddicddiiiip",
    "pddpbcpiiiiip",
    "ppddicddiiiip",
    "pppddcddiiiip",
    "pppddcdddiiip",
  ],
  koreaUrban: [
    "ppdddcdddiiip",
    "ppdddcdddiiip",
    "pphhdcdddihhp",
    "ppphdcrrrddpp",
    "pppppbcppddpp",
    "ppdddcdddiiip",
    "ppdddcdddiiip",
    "ppphdcppphhpp",
    "pppddcdddpppp",
    "pppddcdddpppp",
  ],
  siberianRail: [
    "ppphddcppphpp",
    "ppphddcppphpp",
    "ppphbdcrrphpp",
    "ppphddcppphpp",
    "ppprrrbdddppp",
    "ppphddcpphhpp",
    "ppphbdcpphhpp",
    "ppphddcpphhpp",
    "ppphddcppphpp",
    "ppphddcppphpp",
  ],
  sakhalinWilds: [
    "phffhbcfffhhp",
    "pffhhdcfffhhp",
    "pffhhdcfffhhp",
    "ppfhhdcfffhhp",
    "ppprrrbdddffp",
    "ppfhhdcfffhhp",
    "pffhhdcfffhhp",
    "pffhhdcfffhhp",
    "ppphhdcppfhpp",
    "pppppdcdddppp",
  ],
  steppeBasin: [
    "ppppddcpppppp",
    "ppppddcpppppp",
    "ppphhdcrrrdpp",
    "ppphhdcppddpp",
    "ppprrrbdddppp",
    "ppphhdcpphhpp",
    "ppphbdcpphhpp",
    "ppphddcpphhpp",
    "ppppddcpppppp",
    "ppppddcpppppp",
  ],
  volgaFront: [
    "ppdddcdddpppp",
    "ppdddcdddpppp",
    "ppdrirrrrddpp",
    "ppdddcdddddpp",
    "pprrrrbdddipp",
    "ppdddcdddiiip",
    "ppddbcdddiiip",
    "ppdddcdddiiip",
    "pppddcdddpppp",
    "pppddcdddpppp",
  ],
  southeastDelta: [
    "mmmrdccdddipp",
    "mmrrbccrddipp",
    "mrrmmbcpmddpp",
    "pmmmddcpmmdpp",
    "pprrrrbdddipp",
    "ppmmddcpmmiip",
    "pmmppbcpmmiip",
    "ppmpddcpmmdpp",
    "pppphdcpmiipp",
    "pppppdcdddppp",
  ],
  singaporeStrait: [
    "mmmrbccdddipp",
    "mmrrbccrddipp",
    "mrrrmbcpmddpp",
    "pmmmddcpmmdpp",
    "pprrrrbdddipp",
    "ppmmddcpmmiip",
    "pmmppbcpmmiip",
    "ppmpddcpmmdpp",
    "pppphdcpmiipp",
    "pppppdcdddppp",
  ],
};

Object.assign(mapTemplates, {
  pusanPerimeter: variantMap(mapTemplates.coastalShield, {
    0: "mmmrdccdddipp",
    1: "mmrrrbcrrdiip",
    4: "pprrrrbdddiip",
    7: "ppmpddcpmiidp",
  }),
  volgaSeoulDistricts: variantMap(mapTemplates.capitalGate, {
    0: "ppdiiicdddhip",
    2: "pddiibcdiiiip",
    4: "pprrrrbdddipp",
    8: "pppddcidiiiip",
  }),
  uralRailSiege: variantMap(mapTemplates.siberianRail, {
    0: "pphhddcpphhpp",
    2: "ppphbdcrrrhpp",
    5: "pphhddcpphhpp",
    8: "ppphddcpphhpp",
  }),
  easternVladivostok: variantMap(mapTemplates.ridgeRoad, {
    0: "pphhhddcpphhp",
    3: "pphhhdcrpddpp",
    5: "pphphdcpphhhp",
    8: "ppphhdcprfhpp",
  }),
  easternKhabarovsk: variantMap(mapTemplates.valleyCrossings, {
    1: "ppfffdcrrdcpp",
    4: "ppprrrbdddppp",
    6: "pffppbcpphhpp",
    8: "pppphdcprffpp",
  }),
  easternSakhalin: variantMap(mapTemplates.sakhalinWilds, {
    0: "phffhbcffhhhp",
    3: "pffhhdcfffhhp",
    6: "ppfhhdcfffhhp",
    8: "ppphhdcppffpp",
  }),
  easternIrkutsk: variantMap(mapTemplates.siberianRail, {
    1: "ppphddcprphpp",
    2: "ppphbdcrrrhpp",
    6: "ppphbdcppphpp",
    9: "ppphddcpphhpp",
  }),
  easternAlmaty: variantMap(mapTemplates.steppeBasin, {
    0: "ppppddcphpppp",
    2: "ppphhdcrrbdpp",
    6: "ppphbdcppphpp",
    9: "ppppddcpphhpp",
  }),
  easternEkaterinburg: variantMap(mapTemplates.siberianRail, {
    0: "ppphddcpphhpp",
    3: "ppphddcprphpp",
    5: "ppphddcppphpp",
    7: "ppphddcprhhpp",
  }),
  easternKazan: variantMap(mapTemplates.volgaFront, {
    1: "ppdddcdddrppp",
    2: "ppdrirrrrbcpp",
    5: "ppdddcdddiiip",
    8: "pppddcdddrppp",
  }),
  westernVolgograd: variantMap(mapTemplates.capitalGate, {
    0: "ppddicdddiiip",
    3: "ppdiiicdddiip",
    4: "pprrrrbdddipp",
    7: "ppddicdiiiiip",
  }),
  penangCoast: variantMap(mapTemplates.coastalShield, {
    0: "mmmrbdcdddipp",
    2: "mrrmmbcprddpp",
    5: "ppmmddcpmiiip",
    8: "pppphdcpmiiip",
  }),
  bangkokRingRoad: variantMap(mapTemplates.koreaUrban, {
    0: "ppdddcdddiiip",
    2: "ppihdcdddihhp",
    4: "ppprrrbddddpp",
    7: "ppphdcdddihpp",
  }),
  easternSingapore: variantMap(mapTemplates.singaporeStrait, {
    1: "mmrrbccrddiip",
    3: "pmmmddcpmidpp",
    5: "ppmmddcpmiiip",
    8: "pppphdcpmiiip",
  }),
});

const westernCampaignDescriptors = [
  scenarioDef("Beachhead at Inchon", "Incheon, South Korea", "Land the first Western Alliance assault force at Incheon and open the road toward Seoul.", "coastalShield", 12, 255, [{ q: 6, r: 1 }, { q: 10, r: 5 }, { q: 11, r: 0 }], ["bmp2", "t80u", "bm21", "buk", "red_arrow"]),
  scenarioDef("Trading Blows in Taejon", "Daejeon, South Korea", "Break through the Korean interior before Eastern armor seals the central highway.", "koreaUrban", 12, 245, [{ q: 6, r: 2 }, { q: 8, r: 5 }, { q: 10, r: 8 }], ["bmp3", "t90", "bm21", "ka50", "red_arrow"]),
  scenarioDef("Assault at Seoul", "Seoul, South Korea", "Recover the capital district and cut the enemy road net in the northwestern suburbs.", "capitalGate", 12, 260, [{ q: 6, r: 2 }, { q: 5, r: 5 }, { q: 10, r: 8 }], ["bmp3", "type99", "smerch", "buk", "ka52"]),
  scenarioDef("Redemption at Pusan", "Busan, South Korea", "Shatter the final siege line around Pusan and reopen the southern ports.", "pusanPerimeter", 12, 250, [{ q: 6, r: 1 }, { q: 7, r: 5 }, { q: 10, r: 8 }], ["bmd4", "t90m", "smerch", "ka52", "kornet"]),
  scenarioDef("Crossing to Khabarovsk", "Khabarovsk, Russia", "Cross the Amur approaches and force a corridor into Khabarovsk.", "valleyCrossings", 12, 265, [{ q: 6, r: 1 }, { q: 6, r: 5 }, { q: 6, r: 9 }], ["bmp3", "type99", "smerch", "s300", "kornet"]),
  scenarioDef("Rumble on the Roads to Vladivostok", "Vladivostok, Russia", "Drive through the coastal road net before Eastern reserves consolidate Vladivostok.", "ridgeRoad", 12, 270, [{ q: 7, r: 1 }, { q: 6, r: 5 }, { q: 6, r: 9 }], ["bmd4", "type05", "monitor", "ka52", "kornet"]),
  scenarioDef("Sacrifice at Sakhalin Island", "Sakhalin Island, Russia", "Push across the island highlands and isolate the eastern missile batteries.", "sakhalinWilds", 13, 275, [{ q: 6, r: 1 }, { q: 6, r: 5 }, { q: 9, r: 8 }], ["kurganets", "type05", "monitor", "s300", "hermes"]),
  scenarioDef("Fortress Irkutsk", "Irkutsk, Russia", "Crack the fortified rail junction at Irkutsk before the front freezes in place.", "siberianRail", 13, 280, [{ q: 6, r: 2 }, { q: 6, r: 5 }, { q: 6, r: 8 }], ["kurganets", "t90m", "monitor", "s400", "ka52"]),
  scenarioDef("Defiance at Ulan Ude", "Ulan-Ude, Russia", "Turn the forested approaches at Ulan-Ude and break into the rail basin.", "forestSalient", 13, 285, [{ q: 6, r: 1 }, { q: 6, r: 5 }, { q: 6, r: 9 }], ["kurganets", "type05", "iskander", "su57", "hermes"]),
  scenarioDef("Free Almaty", "Almaty, Kazakhstan", "Relieve Almaty and sever the eastern bridgeheads along the steppe roads.", "steppeBasin", 13, 295, [{ q: 6, r: 2 }, { q: 6, r: 5 }, { q: 6, r: 8 }], ["armata", "kurganets", "iskander", "s400", "su57"]),
  scenarioDef("Hordes at Ekaterinburg", "Yekaterinburg, Russia", "Retake the Trans-Siberian choke points and push west into the Urals under massed Eastern counterpressure.", "uralRailSiege", 14, 305, [{ q: 6, r: 1 }, { q: 6, r: 5 }, { q: 6, r: 9 }], ["armata", "kurganets", "iskander", "s400", "su57"]),
  scenarioDef("Kazan: The Frozen Field", "Kazan, Russia", "Smash the winter armor line east of Kazan and secure the Volga crossings.", "volgaFront", 14, 315, [{ q: 5, r: 2 }, { q: 6, r: 5 }, { q: 9, r: 8 }], ["armata", "kurganets", "iskander", "s400", "hermes"]),
  scenarioDef("Storming Volgograd", "Volgograd, Russia", "Take Volgograd block by block and collapse the Eastern Alliance river defense.", "westernVolgograd", 14, 330, [{ q: 6, r: 2 }, { q: 5, r: 5 }, { q: 10, r: 8 }], ["armata", "kurganets", "iskander", "su57", "hermes"]),
  scenarioDef("Siege of Singapore", "Singapore", "Finish the campaign in Singapore and break the last Eastern Alliance naval-air hub.", "singaporeStrait", 15, 350, [{ q: 6, r: 1 }, { q: 8, r: 5 }, { q: 10, r: 8 }], ["armata", "kurganets", "iskander", "su57", "s400"]),
];

const easternCampaignDescriptors = [
  scenarioDef("March Towards Vladivostok", "Vladivostok, Russia", "Launch the Eastern Alliance drive into the Russian Far East and seize the coastal roads.", "easternVladivostok", 12, 250, [{ q: 7, r: 1 }, { q: 6, r: 5 }, { q: 6, r: 9 }], ["humvee_scout", "m2_bradley", "m1a2", "paladin", "stinger"]),
  scenarioDef("Border War at Khabarovsk", "Khabarovsk, Russia", "Cross the river belt into Khabarovsk before Western airpower can mass.", "easternKhabarovsk", 12, 245, [{ q: 6, r: 1 }, { q: 6, r: 5 }, { q: 6, r: 9 }], ["lav25", "m2_bradley", "m1a2", "paladin", "avenger"]),
  scenarioDef("Sacking Sakhalin", "Sakhalin Island, Russia", "Crush the island defense and deny the Western Alliance any foothold north of Japan.", "easternSakhalin", 12, 255, [{ q: 6, r: 1 }, { q: 6, r: 5 }, { q: 9, r: 8 }], ["lav25", "stryker_infantry", "m1a3", "crusader", "apache"]),
  scenarioDef("Invasion Irkutsk", "Irkutsk, Russia", "Force open the Irkutsk rail fortress and open the way toward central Siberia.", "easternIrkutsk", 12, 260, [{ q: 6, r: 2 }, { q: 6, r: 5 }, { q: 6, r: 8 }], ["tracer", "stryker_infantry", "m1a3", "mlrs", "longbow"]),
  scenarioDef("Onward to Almaty", "Almaty, Kazakhstan", "Break into the Kazakh steppe and secure the bridges leading to Almaty.", "easternAlmaty", 13, 270, [{ q: 6, r: 2 }, { q: 6, r: 5 }, { q: 6, r: 8 }], ["tracer", "future_infantry", "sepv4", "mlrs", "patriot"]),
  scenarioDef("Westward to Ekaterinburg", "Yekaterinburg, Russia", "Keep the rail corridor open and defeat Western blocking forces in the Urals.", "easternEkaterinburg", 13, 275, [{ q: 6, r: 1 }, { q: 6, r: 5 }, { q: 6, r: 9 }], ["shadow_recon", "future_infantry", "sepv4", "tacms", "longbow"]),
  scenarioDef("Kazan: Crossing the Volga", "Kazan, Russia", "Seize the Volga bridges around Kazan and open the drive to the west bank.", "easternKazan", 13, 285, [{ q: 5, r: 2 }, { q: 6, r: 5 }, { q: 9, r: 8 }], ["shadow_recon", "future_infantry", "powell", "tacms", "patriot"]),
  scenarioDef("Storming Volgograd", "Volgograd, Russia", "Push through the urban river belt and collapse the Western Alliance Volga front.", "volgaSeoulDistricts", 13, 295, [{ q: 6, r: 2 }, { q: 5, r: 5 }, { q: 10, r: 8 }], ["shadow_recon", "future_infantry", "powell", "raider", "thaad"]),
  scenarioDef("Fury in Hanoi", "Hanoi, Vietnam", "Exploit the southern offensive and cut the allied logistics core around Hanoi.", "southeastDelta", 14, 300, [{ q: 6, r: 1 }, { q: 8, r: 5 }, { q: 10, r: 8 }], ["shadow_recon", "digital_infantry", "powell", "f15e", "thaad"]),
  scenarioDef("Dash for Ho Chi Minh City", "Ho Chi Minh City, Vietnam", "Race through the delta roads before Western reinforcements regroup in the south.", "ironDelta", 14, 305, [{ q: 5, r: 0 }, { q: 5, r: 5 }, { q: 10, r: 8 }], ["shadow_recon", "digital_infantry", "stealth_tank", "raider", "thaad"]),
  scenarioDef("Pile up at Penang", "Penang, Malaysia", "Break the Malacca approaches and overrun the Penang lodgment.", "penangCoast", 14, 315, [{ q: 6, r: 1 }, { q: 7, r: 5 }, { q: 10, r: 8 }], ["digital_infantry", "sepv4", "stealth_tank", "f22", "thaad"]),
  scenarioDef("Primed for Penang", "Penang, Malaysia", "Destroy the counterattack force before it can reopen the Malayan coast road.", "mireLine", 14, 320, [{ q: 6, r: 1 }, { q: 6, r: 6 }, { q: 6, r: 9 }], ["digital_infantry", "sepv4", "stealth_tank", "f22", "nlos"]),
  scenarioDef("Clash at Bangkok", "Bangkok, Thailand", "Take Bangkok and force the Western Alliance onto a shrinking southern perimeter.", "bangkokRingRoad", 15, 330, [{ q: 6, r: 2 }, { q: 8, r: 5 }, { q: 10, r: 8 }], ["digital_infantry", "powell", "stealth_tank", "f22", "nlos"]),
  scenarioDef("Siege of Singapore", "Singapore", "Finish the Eastern Long Campaign at Singapore and break the last UN stronghold in Southeast Asia.", "easternSingapore", 15, 345, [{ q: 6, r: 1 }, { q: 8, r: 5 }, { q: 10, r: 8 }], ["digital_infantry", "powell", "stealth_tank", "f22", "thaad"]),
];

const campaignSets = {
  western: {
    key: "western",
    label: "Western Long Campaign",
    intro: "Lead U.S. and allied forces from Korea through Russia and Southeast Asia against the Eastern Alliance.",
    playerAlliance: "western",
    enemyAlliance: "eastern",
    scenarios: buildCampaign(westernCampaignDescriptors, "western"),
  },
  eastern: {
    key: "eastern",
    label: "Eastern Long Campaign",
    intro: "Lead the Eastern Alliance through Russia and later Southeast Asia in a People’s General-style long campaign.",
    playerAlliance: "eastern",
    enemyAlliance: "western",
    scenarios: buildCampaign(easternCampaignDescriptors, "eastern"),
  },
};

const terrainLookup = {
  p: "plains",
  f: "forest",
  h: "hills",
  c: "city",
  r: "river",
  d: "road",
  m: "marsh",
  i: "industrial",
  b: "bridge",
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
let activeCampaignKey = "western";
let campaignIndex = 0;
let campaignCore = null;
let campaignPrestige = 0;
let selectedDifficulty = "standard";
let toastTimer = 0;

const coreStartHexes = [
  { q: 0, r: 7 },
  { q: 1, r: 6 },
  { q: 1, r: 8 },
  { q: 0, r: 5 },
  { q: 0, r: 9 },
  { q: 2, r: 7 },
  { q: 2, r: 8 },
  { q: 1, r: 4 },
  { q: 2, r: 5 },
  { q: 1, r: 2 },
];

function terrainDef(keyName, name, color, move, defense, flags = {}) {
  return {
    key: keyName,
    name,
    color,
    move,
    defense,
    height: flags.height || 0,
    urban: Boolean(flags.urban),
    roadNode: Boolean(flags.roadNode),
    wet: Boolean(flags.wet),
    bridge: Boolean(flags.bridge),
  };
}

function unit(label, mark, unitClass, cost, move, range, attack, defense, color, availableFrom, flags = {}) {
  const groundAttack = flags.groundAttack ?? defaultGroundAttack(unitClass, attack);
  const airAttack = flags.airAttack ?? defaultAirAttack(unitClass, attack);
  return {
    label,
    mark,
    class: unitClass,
    cost,
    move,
    range,
    attack: groundAttack,
    groundAttack,
    airAttack,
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

function defaultGroundAttack(unitClass, attack) {
  return unitClass === "airdefense" ? 0 : attack;
}

function defaultAirAttack(unitClass, attack) {
  if (unitClass === "air" || unitClass === "airdefense") return attack;
  return 0;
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

function isAirClass(unitClass) {
  return unitClass === "air";
}

function isAirRecord(record) {
  return isAirClass(unitTypes[record.type].class);
}

function canTarget(attacker, defender) {
  const attackerDef = unitTypes[attacker.type];
  const defenderIsAir = isAirRecord(defender);
  if (defenderIsAir) return attackerDef.airAttack > 0;
  return attackerDef.groundAttack > 0;
}

function attackStrengthAgainst(attacker, defender) {
  const stats = effectiveStats(attacker);
  return isAirRecord(defender) ? stats.airAttack : stats.groundAttack;
}

function defenseBonusAgainst(defender, terrain) {
  return isAirRecord(defender) ? 0 : terrain.defense + defender.entrenchment;
}

class BattleScene extends Phaser.Scene {
  constructor() {
    super("battle");
    this.dragging = false;
    this.pointerStart = null;
    this.cameraStart = null;
    this.terrainObjects = [];
    this.unitObjects = [];
  }

  preload() {
    this.load.spritesheet("unitSprites", "assets/units/unit-sprites.png", {
      frameWidth: 384,
      frameHeight: 512,
    });
    this.load.spritesheet("terrainTiles", "assets/terrain/terrain-tiles.png", {
      frameWidth: 418,
      frameHeight: 418,
    });
    this.load.image("campaignVictory", "assets/cinematics/campaign-victory.png");
  }

  create() {
    battleScene = this;
    this.shadowLayer = this.add.graphics();
    this.terrainLayer = this.add.container(0, 0);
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
    this.shadowLayer.clear();
    this.tileLayer.clear();
    this.overlayLayer.clear();
    this.effectsLayer.clear();
    this.terrainObjects.forEach((object) => object.destroy());
    this.terrainObjects = [];
    this.terrainLayer.removeAll(true);
    this.unitObjects.forEach((object) => object.destroy());
    this.unitObjects = [];
    this.unitLayer.removeAll(true);

    for (let r = 0; r < mapHeight; r += 1) {
      for (let q = 0; q < mapWidth; q += 1) {
        drawHexTile(this.shadowLayer, q, r, terrainAt(q, r));
        this.drawTerrainSprite(q, r, terrainAt(q, r));
        drawTerrainFeature(this.tileLayer, q, r, terrainAt(q, r));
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

  drawTerrainSprite(q, r, terrain) {
    const center = hexToPixel(q, r);
    const sprite = this.add.image(center.x, center.y - terrain.height * 4, "terrainTiles", terrainFrameForKey(terrain.key));
    sprite.setOrigin(0.5, 0.5);
    const scale = terrainSpriteScale(terrain);
    sprite.setDisplaySize(scale, scale);
    sprite.setRotation(terrainRotationFor(q, r, terrain));
    this.terrainLayer.add(sprite);
    this.terrainObjects.push(sprite);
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
    const shadowStyle = unitShadowStyle(unitRecord, selected);

    g.fillStyle(shadowStyle.outer, shadowStyle.outerAlpha);
    g.fillEllipse(2, 28, 74, 24);
    g.fillStyle(shadowStyle.inner, shadowStyle.innerAlpha);
    g.fillEllipse(2, 26, 66, 16);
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
  const depth = 7 + terrain.height * 2;
  const skirt = top.map((point) => ({ x: point.x, y: point.y + depth }));
  const color = hexInt(terrain.color);
  graphics.fillStyle(0x080908, 0.32);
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
  graphics.fillStyle(color, 0.08);
  fillPolygon(graphics, top);
  graphics.lineStyle(1, 0xffffff, 0.12);
  strokePolygon(graphics, top);
  graphics.lineStyle(2, 0x000000, 0.14);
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

function drawTerrainFeature(graphics, q, r, terrain) {
  const center = hexToPixel(q, r);
  const riverLinks = featureLinks(q, r, isRiverNode);
  const roadLinks = featureLinks(q, r, isRoadNode);

  if (terrain.key === "river") {
    drawRiverAutotile(graphics, center, riverLinks);
  } else if (terrain.key === "bridge") {
    drawRiverAutotile(graphics, center, riverLinks);
    drawBridgeAutotile(graphics, q, r, center, roadLinks, riverLinks);
  }

  if (terrain.key === "road") {
    drawRoadAutotile(graphics, center, roadLinks, false);
  } else if (terrain.key === "city" || terrain.key === "industrial") {
    drawRoadAutotile(graphics, center, roadLinks, true);
  }
}

function terrainFrameForKey(keyName) {
  const frames = {
    plains: 0,
    forest: 1,
    hills: 2,
    city: 3,
    river: 0,
    road: 5,
    marsh: 6,
    industrial: 7,
    bridge: 8,
  };
  return frames[keyName] ?? 0;
}

function terrainSpriteScale(terrain) {
  const base = layout.size * 2.85;
  if (terrain.key === "hills") return base * 1.08;
  if (terrain.key === "city" || terrain.key === "industrial") return base * 1.03;
  return base;
}

function terrainRotationFor(q, r, terrain) {
  if (terrain.key === "plains" || terrain.key === "forest" || terrain.key === "marsh") {
    return ((q * 13 + r * 7) % 3) * (Math.PI / 3);
  }
  if (terrain.key === "road") {
    return spriteAxisRotation(roadCorridorAngle(q, r), -Math.PI / 4);
  }
  if (terrain.key === "bridge") {
    return spriteAxisRotation(bridgeCorridorAngle(q, r), -Math.PI / 4);
  }
  return 0;
}

function dominantFeatureAngle(q, r, predicate) {
  const linked = featureLinks(q, r, predicate).map((link) => link.hex);
  if (!linked.length) return 0;
  const center = hexToPixel(q, r);
  let sumX = 0;
  let sumY = 0;
  linked.forEach((hex) => {
    const point = hexToPixel(hex.q, hex.r);
    sumX += point.x - center.x;
    sumY += point.y - center.y;
  });
  if (Math.abs(sumX) < 0.01 && Math.abs(sumY) < 0.01 && linked.length >= 2) {
    const a = hexToPixel(linked[0].q, linked[0].r);
    const b = hexToPixel(linked[1].q, linked[1].r);
    return Math.atan2(b.y - a.y, b.x - a.x);
  }
  return Math.atan2(sumY, sumX);
}

function featureLinks(q, r, predicate) {
  return neighbors(q, r)
    .filter((hex) => predicate(terrainCodeAt(hex.q, hex.r), hex.q, hex.r))
    .map((hex) => ({ hex, point: edgePointToward(q, r, hex.q, hex.r, 0.475) }));
}

function roadCorridorAngle(q, r) {
  return dominantLinkAxis(featureLinks(q, r, isRoadNode), hexToPixel(q, r));
}

function bridgeCorridorAngle(q, r) {
  const center = hexToPixel(q, r);
  const roadLinks = featureLinks(q, r, isRoadNode);
  if (roadLinks.length) return dominantLinkAxis(roadLinks, center);
  const riverAngle = dominantLinkAxis(featureLinks(q, r, isRiverNode), center);
  return riverAngle + Math.PI / 2;
}

function dominantLinkAxis(links, center) {
  if (!links.length) return 0;
  if (links.length === 1) {
    return Math.atan2(links[0].point.y - center.y, links[0].point.x - center.x);
  }
  let bestPair = [links[0], links[1]];
  let bestDistance = 0;
  for (let i = 0; i < links.length; i += 1) {
    for (let j = i + 1; j < links.length; j += 1) {
      const dx = links[j].point.x - links[i].point.x;
      const dy = links[j].point.y - links[i].point.y;
      const distance = dx * dx + dy * dy;
      if (distance > bestDistance) {
        bestDistance = distance;
        bestPair = [links[i], links[j]];
      }
    }
  }
  return Math.atan2(bestPair[1].point.y - bestPair[0].point.y, bestPair[1].point.x - bestPair[0].point.x);
}

function spriteAxisRotation(targetAxis, baseAxis) {
  return normalizeAngle(targetAxis - baseAxis);
}

function normalizeAngle(angle) {
  let current = angle;
  while (current <= -Math.PI) current += Math.PI * 2;
  while (current > Math.PI) current -= Math.PI * 2;
  return current;
}

function edgePointToward(q, r, targetQ, targetR, factor = 0.48) {
  const center = hexToPixel(q, r);
  const target = hexToPixel(targetQ, targetR);
  return {
    x: Phaser.Math.Linear(center.x, target.x, factor),
    y: Phaser.Math.Linear(center.y, target.y, factor),
  };
}

function drawRiverAutotile(graphics, center, links) {
  if (!links.length) return;
  graphics.lineStyle(18, 0x2a4f45, 0.72);
  links.forEach((link) => drawFeatureStroke(graphics, center, link.point));
  graphics.fillStyle(0x2a4f45, 0.7);
  graphics.fillCircle(center.x, center.y, 10 + Math.min(links.length, 3) * 1.5);

  graphics.lineStyle(14, 0x4e8da3, 0.96);
  links.forEach((link) => drawFeatureStroke(graphics, center, link.point));
  graphics.fillStyle(0x4e8da3, 0.94);
  graphics.fillCircle(center.x, center.y, 8 + Math.min(links.length, 3));

  graphics.lineStyle(7, 0xa6d8e8, 0.38);
  links.forEach((link) => drawFeatureStroke(graphics, offsetPoint(center, -2, -2), offsetPoint(link.point, -2, -2)));
}

function drawRoadAutotile(graphics, center, links, urban) {
  if (!links.length) return;
  const shoulderWidth = urban ? 8 : 12;
  const asphaltWidth = urban ? 5 : 8;
  const laneWidth = urban ? 1.6 : 2.1;

  graphics.lineStyle(shoulderWidth, urban ? 0x443f39 : 0x4f4332, 0.52);
  links.forEach((link) => drawFeatureStroke(graphics, center, link.point));
  graphics.fillStyle(urban ? 0x443f39 : 0x4f4332, 0.48);
  graphics.fillCircle(center.x, center.y, urban ? 5 : 7);

  graphics.lineStyle(asphaltWidth, urban ? 0x63686c : 0x64615b, 0.95);
  links.forEach((link) => drawFeatureStroke(graphics, center, link.point));
  graphics.fillStyle(urban ? 0x63686c : 0x64615b, 0.94);
  graphics.fillCircle(center.x, center.y, urban ? 3.5 : 5.5);

  graphics.lineStyle(laneWidth, urban ? 0xb9c0c3 : 0xe0c975, urban ? 0.4 : 0.68);
  links.forEach((link) => drawDashedStroke(graphics, center, link.point, 6, 5));
}

function drawBridgeAutotile(graphics, q, r, center, roadLinks, riverLinks) {
  const roadAngle = roadLinks.length >= 2
    ? Math.atan2(roadLinks[1].point.y - roadLinks[0].point.y, roadLinks[1].point.x - roadLinks[0].point.x)
    : roadLinks.length === 1
      ? Math.atan2(roadLinks[0].point.y - center.y, roadLinks[0].point.x - center.x)
      : dominantFeatureAngle(q, r, isRiverNode) + Math.PI / 2;
  const length = layout.size * 1.35;
  const width = Math.max(12, layout.size * 0.38);
  const dx = Math.cos(roadAngle) * length * 0.5;
  const dy = Math.sin(roadAngle) * length * 0.5;
  const px = Math.cos(roadAngle + Math.PI / 2) * width * 0.5;
  const py = Math.sin(roadAngle + Math.PI / 2) * width * 0.5;
  const deck = [
    { x: center.x - dx - px, y: center.y - dy - py },
    { x: center.x + dx - px, y: center.y + dy - py },
    { x: center.x + dx + px, y: center.y + dy + py },
    { x: center.x - dx + px, y: center.y - dy + py },
  ];

  graphics.fillStyle(0x5f5648, 0.96);
  fillPolygon(graphics, deck);
  graphics.lineStyle(2, 0xcfbf9d, 0.72);
  strokePolygon(graphics, deck);

  graphics.lineStyle(1.5, 0xe3d7af, 0.78);
  graphics.beginPath();
  graphics.moveTo(center.x - dx, center.y - dy);
  graphics.lineTo(center.x + dx, center.y + dy);
  graphics.strokePath();

  if (riverLinks.length) {
    const perp = roadAngle + Math.PI / 2;
    const supportDx = Math.cos(perp) * (width * 0.42);
    const supportDy = Math.sin(perp) * (width * 0.42);
    graphics.lineStyle(2, 0x41392e, 0.62);
    graphics.beginPath();
    graphics.moveTo(center.x - supportDx, center.y - supportDy);
    graphics.lineTo(center.x + supportDx, center.y + supportDy);
    graphics.strokePath();
  }
}

function drawFeatureStroke(graphics, from, to) {
  graphics.beginPath();
  graphics.moveTo(from.x, from.y);
  graphics.lineTo(to.x, to.y);
  graphics.strokePath();
}

function drawDashedStroke(graphics, from, to, dashLength, gapLength) {
  const total = Math.hypot(to.x - from.x, to.y - from.y);
  if (total < dashLength) {
    drawFeatureStroke(graphics, from, to);
    return;
  }
  const dx = (to.x - from.x) / total;
  const dy = (to.y - from.y) / total;
  let travel = 0;
  while (travel < total) {
    const start = travel;
    const end = Math.min(total, travel + dashLength);
    graphics.beginPath();
    graphics.moveTo(from.x + dx * start, from.y + dy * start);
    graphics.lineTo(from.x + dx * end, from.y + dy * end);
    graphics.strokePath();
    travel += dashLength + gapLength;
  }
}

function offsetPoint(point, dx, dy) {
  return { x: point.x + dx, y: point.y + dy };
}

function isRoadNode(code, q, r) {
  const keyName = terrainLookup[code];
  const terrain = terrainTypes[keyName];
  return Boolean(terrain?.roadNode || terrain?.urban);
}

function isRiverNode(code) {
  return code === "r" || code === "b";
}

function terrainNoise(q, r, salt) {
  const raw = Math.sin(q * 127.1 + r * 311.7 + salt * 74.7) * 43758.5453;
  return raw - Math.floor(raw);
}

function centerLerp(a, b, t) {
  return {
    x: Phaser.Math.Linear(a.x, b.x, t),
    y: Phaser.Math.Linear(a.y, b.y, t),
  };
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

function unitShadowStyle(record, selected) {
  if (selected) {
    return {
      outer: 0xf0d96f,
      outerAlpha: 0.28,
      inner: 0xfff2b4,
      innerAlpha: 0.18,
    };
  }
  if (record.side !== "player") {
    return {
      outer: 0x000000,
      outerAlpha: 0.24,
      inner: 0x4a1816,
      innerAlpha: 0.14,
    };
  }
  if (record.moved && record.attacked) {
    return {
      outer: 0x000000,
      outerAlpha: 0.22,
      inner: 0x30353b,
      innerAlpha: 0.12,
    };
  }
  if (record.moved) {
    return {
      outer: 0x7e5d1f,
      outerAlpha: 0.24,
      inner: 0xd4a24d,
      innerAlpha: 0.16,
    };
  }
  return {
    outer: 0x1c4330,
    outerAlpha: 0.26,
    inner: 0x79d09c,
    innerAlpha: 0.18,
  };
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

function scenarioDef(title, location, briefing, mapKey, turns, prestige, objectives, enemyArchetypes) {
  return { title, location, briefing, mapKey, turns, prestige, objectives, enemyArchetypes };
}

function buildCampaign(descriptors, playerAlliance) {
  return descriptors.map((descriptor, index) => ({
    title: descriptor.title,
    location: descriptor.location,
    briefing: descriptor.briefing,
    turns: descriptor.turns,
    prestige: descriptor.prestige,
    map: mapTemplates[descriptor.mapKey],
    objectives: descriptor.objectives,
    player: index === 0 ? initialForceForAlliance(playerAlliance) : undefined,
    enemy: buildScenarioEnemyForce(opposingAlliance(playerAlliance), index, descriptor.enemyArchetypes),
  }));
}

function initialForceForAlliance(alliance) {
  if (alliance === "eastern") {
    return [
      ["t80u", 1, 7, 10, 1],
      ["bmp2", 1, 5, 10, 0],
      ["bm21", 0, 8, 10, 0],
      ["red_arrow", 2, 8, 10, 0],
    ];
  }
  return [
    ["m1a2", 1, 7, 10, 1],
    ["light_infantry", 1, 5, 10, 0],
    ["paladin", 0, 8, 10, 0],
    ["humvee_scout", 2, 8, 10, 0],
  ];
}

function opposingAlliance(alliance) {
  return alliance === "western" ? "eastern" : "western";
}

function allianceLabel(alliance) {
  return alliance === "western" ? "Western Alliance" : "Eastern Alliance";
}

function sideDisplayName(side) {
  if (side === "player") return allianceLabel(activeCampaign().playerAlliance);
  if (side === "enemy") return allianceLabel(activeCampaign().enemyAlliance);
  return side;
}

function buildScenarioEnemyForce(alliance, stage, archetypes) {
  const slots = [
    { q: 5, r: 0 },
    { q: 5, r: 1 },
    { q: 6, r: 0 },
    { q: 7, r: 2 },
    { q: 8, r: 1 },
    { q: 8, r: 3 },
    { q: 9, r: 4 },
    { q: 10, r: 2 },
    { q: 10, r: 5 },
    { q: 11, r: 4 },
    { q: 11, r: 6 },
    { q: 9, r: 7 },
    { q: 10, r: 8 },
    { q: 8, r: 8 },
    { q: 11, r: 3 },
    { q: 7, r: 7 },
    { q: 11, r: 1 },
    { q: 9, r: 9 },
    { q: 6, r: 8 },
  ];
  const count = Math.min(slots.length, 6 + stage + Math.floor(stage / 3));
  return slots.slice(0, count).map((slot, index) => {
    const baseType = archetypes[index % archetypes.length];
    const fieldType = evolveTypeForStage(baseType, stage);
    const baseStrength = 9 + Math.min(2, Math.floor(stage / 4)) + (index >= 8 ? 1 : 0);
    const baseExperience = Math.min(4, Math.floor(stage / 3));
    return [fieldType, slot.q, slot.r, Math.min(12, baseStrength), baseExperience];
  });
}

function activeScenario() {
  return activeCampaign().scenarios[campaignIndex];
}

function activeCampaign() {
  return campaignSets[activeCampaignKey];
}

function scenarioList() {
  return activeCampaign().scenarios;
}

function activeTerrainPattern() {
  return activeScenario().map;
}

function newState(core = null, carriedPrestige = 0) {
  const scenario = activeScenario();
  const difficulty = difficultySettings[selectedDifficulty];
  const coreDeployment = core?.length
    ? deployCore(core)
    : { deployedUnits: deployScenarioUnits(scenario.player || []), reservePool: [] };
  const playerUnits = coreDeployment.deployedUnits;
  const enemyUnits = deployScenarioUnits(scenario.enemy || [], "enemy");
  const reinforcedEnemyUnits = deployEnemyReinforcements(scenario.enemy || [], [...playerUnits, ...enemyUnits]);
  return {
    scenarioIndex: campaignIndex,
    turn: 1,
    side: "player",
    difficulty: selectedDifficulty,
    prestige:
      Math.round(scenario.prestige * difficulty.prestigeMultiplier) +
      Math.max(0, carriedPrestige || 0) +
      (core?.length ? Math.min(160, core.length * 20) : 0),
    phase: "orders",
    result: null,
    turns: Math.max(8, scenario.turns + difficulty.turnBonus),
    objectives: scenario.objectives,
    exploredHexes: [],
    reservePool: coreDeployment.reservePool,
    log: [
      `${scenario.title}: operation begins.`,
      `${difficulty.label} difficulty selected.`,
      scenario.briefing,
      ...(coreDeployment.reservePool.length ? [`${coreDeployment.reservePool.length} carried units remain in reserve.`] : []),
      ...(reinforcedEnemyUnits.length ? [`Enemy reinforcements detected: ${reinforcedEnemyUnits.length} additional formations.`] : []),
    ],
    units: [...playerUnits, ...enemyUnits, ...reinforcedEnemyUnits],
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
    name: `${sideDisplayName(side)} ${def.label}`,
  };
}

function deployScenarioUnits(entries, side = "player") {
  const difficulty = difficultySettings[selectedDifficulty];
  const pressure = enemyCampaignPressure();
  return entries.map(([type, q, r, strength, experience], index) => {
    const fieldType = side === "enemy" ? evolveTypeForStage(type, campaignIndex) : type;
    const adjustedStrength =
      side === "enemy"
        ? Phaser.Math.Clamp(strength + difficulty.enemyStrengthAdjust + pressure.strengthBonus, 6, 12)
        : strength;
    const adjustedExperience =
      side === "enemy"
        ? Phaser.Math.Clamp(experience + difficulty.enemyExperienceAdjust + pressure.experienceBonus, 0, 5)
        : experience;
    return makeUnit(`${side[0]}${campaignIndex}-${index}`, side, fieldType, q, r, adjustedStrength, adjustedExperience);
  });
}

function deployCore(core) {
  const deployedUnits = core.slice(0, coreStartHexes.length).map((saved, index) => {
    const start = coreStartHexes[index];
    return makeUnit(`c${campaignIndex}-${index}`, "player", saved.type, start.q, start.r, Math.max(6, saved.strength), saved.experience, {
      victories: saved.victories || 0,
      campaignWins: saved.campaignWins || 0,
    });
  });
  const reservePool = core.slice(coreStartHexes.length).map((saved, index) => ({
    reserveId: saved.reserveId || `reserve-${campaignIndex}-${index}-${saved.type}`,
    type: saved.type,
    strength: Math.max(1, saved.strength),
    experience: saved.experience || 0,
    victories: saved.victories || 0,
    campaignWins: saved.campaignWins || 0,
  }));
  return { deployedUnits, reservePool };
}

function captureCore() {
  const carriedUnits = state.units
    .filter((record) => record.side === "player")
    .map((record, index) => ({
      reserveId: `carry-${campaignIndex}-${index}-${record.type}`,
      type: record.type,
      strength: Math.min(10, record.strength + 2),
      victories: record.victories || 0,
      campaignWins: (record.campaignWins || 0) + 1,
      experience: Math.max(record.experience, experienceForVictories((record.victories || 0) + (record.campaignWins || 0) + 1)),
    }));
  const reservePool = (state.reservePool || []).map((record, index) => ({
    reserveId: record.reserveId || `reserve-carry-${campaignIndex}-${index}-${record.type}`,
    type: record.type,
    strength: Phaser.Math.Clamp(record.strength, 1, 10),
    victories: record.victories || 0,
    campaignWins: record.campaignWins || 0,
    experience: record.experience || 0,
  }));
  return [...carriedUnits, ...reservePool].sort(
    (a, b) =>
      unitTypes[b.type].cost +
      b.experience * 20 +
      totalVictories(b) * 10 -
      (unitTypes[a.type].cost + a.experience * 20 + totalVictories(a) * 10),
  );
}

function upgradeMapForType(type) {
  return unitTypes[type]?.enemy ? enemyUpgradeChains : upgradeChains;
}

function isTechAvailableAtStage(availableFrom, stage) {
  return availableFrom * 2 <= stage;
}

function isTechAvailableNow(availableFrom) {
  return isTechAvailableAtStage(availableFrom, campaignIndex);
}

function evolveTypeForStage(type, stage) {
  let current = type;
  let next = upgradeMapForType(current)[current];
  while (next && unitTypes[next] && isTechAvailableAtStage(unitTypes[next].availableFrom, stage)) {
    current = next;
    next = upgradeMapForType(current)[current];
  }
  return current;
}

function isPlayableRosterType(type) {
  const alliance = activeCampaign().playerAlliance;
  return alliance === "western" ? !unitTypes[type].enemy : unitTypes[type].enemy;
}

function enemyCampaignPressure() {
  if (campaignIndex <= 1) {
    return { strengthBonus: 0, experienceBonus: 0, reinforcementCount: 0, aggression: 1 };
  }
  if (campaignIndex <= 3) {
    return { strengthBonus: 0, experienceBonus: 0, reinforcementCount: 1, aggression: 1.18 };
  }
  if (campaignIndex <= 5) {
    return { strengthBonus: 0, experienceBonus: 1, reinforcementCount: 2, aggression: 1.34 };
  }
  if (campaignIndex <= 7) {
    return { strengthBonus: 1, experienceBonus: 1, reinforcementCount: 3, aggression: 1.5 };
  }
  if (campaignIndex <= 9) {
    return { strengthBonus: 1, experienceBonus: 2, reinforcementCount: 4, aggression: 1.62 };
  }
  if (campaignIndex <= 11) {
    return { strengthBonus: 1, experienceBonus: 2, reinforcementCount: 5, aggression: 1.74 };
  }
  return { strengthBonus: 2, experienceBonus: 2, reinforcementCount: 6, aggression: 1.88 };
}

function deployEnemyReinforcements(entries, occupiedUnits) {
  const pressure = enemyCampaignPressure();
  if (!pressure.reinforcementCount) return [];
  const occupied = new Set(occupiedUnits.map((record) => key(record.q, record.r)));
  const objectiveKeys = new Set(activeScenario().objectives.map((objective) => key(objective.q, objective.r)));
  const spawnHexes = enemyReinforcementHexes(occupied, objectiveKeys);
  const templates = entries
    .map((record) => ({
      type: evolveTypeForStage(record[0], campaignIndex),
      strength: record[3],
      experience: record[4],
      cost: unitTypes[evolveTypeForStage(record[0], campaignIndex)].cost,
    }))
    .sort((a, b) => b.cost - a.cost);
  return spawnHexes.slice(0, pressure.reinforcementCount).map((spawn, index) => {
    const template = templates[index % templates.length];
    return makeUnit(
      `er${campaignIndex}-${index}`,
      "enemy",
      template.type,
      spawn.q,
      spawn.r,
      Phaser.Math.Clamp(template.strength + pressure.strengthBonus - 1, 7, 12),
      Phaser.Math.Clamp(template.experience + pressure.experienceBonus, 0, 5),
    );
  });
}

function enemyReinforcementHexes(occupied, blockedObjectives) {
  const preferredRows = [5, 4, 6, 3, 7, 2, 8, 1, 9, 0];
  const hexes = [];
  for (let q = mapWidth - 1; q >= Math.max(0, mapWidth - 3); q -= 1) {
    preferredRows.forEach((r) => {
      const hexKey = key(q, r);
      if (!occupied.has(hexKey) && !blockedObjectives.has(hexKey)) {
        hexes.push({ q, r });
        occupied.add(hexKey);
      }
    });
  }
  return hexes;
}

function nextUpgradeType(type) {
  const next = upgradeMapForType(type)[type];
  return next && isTechAvailableNow(unitTypes[next].availableFrom) ? next : null;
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
    groundAttack: def.groundAttack > 0 ? def.groundAttack + bonus : 0,
    airAttack: def.airAttack > 0 ? def.airAttack + bonus : 0,
    defense: def.defense + bonus,
  };
}

function terrainAt(q, r) {
  if (!isInside(q, r)) return terrainTypes.plains;
  return terrainTypes[terrainLookup[terrainCodeAt(q, r)]];
}

function terrainCodeAt(q, r) {
  const pattern = activeTerrainPattern();
  if (!pattern?.[r]) return "p";
  return pattern[r][q] || "p";
}

function isUrbanTerrain(terrain) {
  return Boolean(terrain?.urban);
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
      .filter(
        (other) =>
          other.side !== record.side &&
          isHexSpotted(other.q, other.r) &&
          hexDistance(record, other) <= range &&
          canTarget(record, other),
      )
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
    (record) => record.side === "player" && isUrbanTerrain(terrainAt(record.q, record.r)),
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
  ui.scenarioKicker.textContent = `${activeCampaign().label} ${campaignIndex + 1} / ${scenarioList().length}`;
  ui.scenarioTitle.textContent = scenario.location ? `${scenario.title}` : scenario.title;
  ui.scenarioBriefing.textContent = scenario.location ? `${scenario.location}. ${scenario.briefing}` : scenario.briefing;
  ui.turn.textContent = `${state.turn} / ${state.turns}`;
  ui.side.textContent = state.side === "player" ? allianceLabel(activeCampaign().playerAlliance) : allianceLabel(activeCampaign().enemyAlliance);
  ui.prestige.textContent = String(state.prestige);
  ui.objective.textContent = `${captured} / ${state.objectives.length}`;
  ui.endTurn.disabled = state.side !== "player" || state.phase !== "orders";
  ui.continue.textContent =
    state.phase === "ended" && state.result === "victory" && campaignIndex >= scenarioList().length - 1
      ? "Replay Finale"
      : "Continue";
  ui.continue.disabled = state.phase !== "ended" || state.result !== "victory";

  const record = selectedUnit();
  if (!record) {
    ui.selectedUnit.className = "unit-inspector muted";
    ui.selectedUnit.textContent = deployMode
      ? `Choose a gold clear hex to deploy ${deployModeLabel()}. Friendly-held urban hexes unlock nearby deployment.`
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
      <div class="stat-line"><span>Attack</span>G${effective.groundAttack} A${effective.airAttack}</div>
      <div class="stat-line"><span>Defense</span>D${effective.defense} R${def.range}</div>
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
  if (activeShopClass === "reserve") {
    renderReserveShop();
    return;
  }
  const items = Object.entries(unitTypes).filter(
    ([type, def]) => isPlayableRosterType(type) && def.class === activeShopClass && isTechAvailableNow(def.availableFrom),
  );
  items.forEach(([type, def]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "buy-button";
    button.disabled = state.side !== "player" || state.prestige < def.cost || state.phase !== "orders";
    button.innerHTML = `
      <span class="unit-mark">${def.mark}</span>
      <span>${def.label}<small>${def.move} move - G${def.groundAttack} A${def.airAttack} D${def.defense} R${def.range}</small></span>
      <strong>${def.cost}</strong>
    `;
    button.addEventListener("click", () => {
      deployMode = { kind: "purchase", type };
      selectedId = null;
      toast(`Select a gold deployment hex for ${def.label}.`);
      refreshSelection();
    });
    ui.shop.appendChild(button);
  });
}

function renderReserveShop() {
  const reservePool = state.reservePool || [];
  if (!reservePool.length) {
    const empty = document.createElement("div");
    empty.className = "unit-inspector muted";
    empty.textContent = "No carried units are waiting in reserve.";
    ui.shop.appendChild(empty);
    return;
  }
  reservePool.forEach((record) => {
    const def = unitTypes[record.type];
    const button = document.createElement("button");
    button.type = "button";
    button.className = "buy-button";
    button.disabled = state.side !== "player" || state.phase !== "orders";
    button.innerHTML = `
      <span class="unit-mark">${def.mark}</span>
      <span>${def.label}<small>${record.strength}/10 str - Exp ${record.experience} - ${totalVictories(record)} victories</small></span>
      <strong>Core</strong>
    `;
    button.addEventListener("click", () => {
      deployMode = { kind: "reserve", reserveId: record.reserveId };
      selectedId = null;
      toast(`Select a gold deployment hex for reserve ${def.label}.`);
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
    button.textContent =
      unitClass === "reserve" ? `${classLabels[unitClass]} ${state.reservePool?.length || 0}` : classLabels[unitClass];
    button.addEventListener("click", () => {
      activeShopClass = unitClass;
      renderShop();
    });
    ui.shopTabs.appendChild(button);
  });
}

function renderEquipmentBoard() {
  const rows = Object.entries(unitTypes)
    .filter(([type, def]) => isPlayableRosterType(type) && isTechAvailableNow(def.availableFrom))
    .sort(
      ([, a], [, b]) =>
        Math.max(b.groundAttack, b.airAttack) + b.defense + b.range - (Math.max(a.groundAttack, a.airAttack) + a.defense + a.range),
    );
  ui.equipmentBoard.innerHTML = "";
  rows.forEach(([, def]) => {
    const row = document.createElement("div");
    row.className = "equipment-row";
    row.innerHTML = `
      <span class="unit-mark">${def.mark}</span>
      <span><strong>${def.label}</strong><small>${classLabels[def.class]} - ${def.cost} prestige</small></span>
      <span class="rating">G${def.groundAttack} A${def.airAttack} D${def.defense}</span>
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
  if (!deployMode) return;
  if (!isDeploymentHex(q, r)) {
    toast("Deploy on clear gold hexes: western edge or next to a friendly-held urban hex.");
    return;
  }
  if (deployMode.kind === "reserve") {
    const reserveIndex = (state.reservePool || []).findIndex((record) => record.reserveId === deployMode.reserveId);
    if (reserveIndex < 0) {
      deployMode = null;
      refreshSelection();
      return;
    }
    const saved = state.reservePool[reserveIndex];
    const id = `r${Date.now()}`;
    const record = makeUnit(id, "player", saved.type, q, r, saved.strength, saved.experience, {
      victories: saved.victories || 0,
      campaignWins: saved.campaignWins || 0,
    });
    state.units.push(record);
    state.reservePool.splice(reserveIndex, 1);
    selectedId = id;
    state.log.push(`${unitTypes[saved.type].label} deployed from reserve.`);
  } else {
    const def = unitTypes[deployMode.type];
    state.prestige -= def.cost;
    const id = `c${Date.now()}`;
    const record = makeUnit(id, "player", deployMode.type, q, r, 10, 0);
    state.units.push(record);
    selectedId = id;
    state.log.push(`${def.label} deployed for ${def.cost} prestige.`);
  }
  deployMode = null;
  updatePlayerSpotting(false);
  refreshSelection();
}

function deployModeLabel() {
  if (!deployMode) return "";
  if (deployMode.kind === "reserve") {
    const record = (state.reservePool || []).find((entry) => entry.reserveId === deployMode.reserveId);
    return record ? unitTypes[record.type].label : "reserve unit";
  }
  return unitTypes[deployMode.type].label;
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
  const strike = attackStrengthAgainst(attacker, defender);
  const attackRoll = strike + randomInt(1, 6);
  const defenseRoll = defenderStats.defense + defenseBonusAgainst(defender, terrain) + randomInt(1, 6);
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
  } else if (
    canTarget(defender, attacker) &&
    hexDistance(attacker, defender) <= defenderDef.range &&
    attackerDef.range <= defenderDef.range
  ) {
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
  const strike = attackStrengthAgainst(attacker, defender);
  const defenderStats = effectiveStats(defender);
  const terrain = terrainAt(defender.q, defender.r);
  const damage = Math.max(
    1,
    Math.min(
      4,
      Math.ceil(
        (strike +
          randomInt(1, 4) -
          (defenderStats.defense + defenseBonusAgainst(defender, terrain)) +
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
  state.log.push(`${allianceLabel(activeCampaign().playerAlliance)} turn ends.`);
  updateUi();
  renderBattlefield();
  setTimeout(runAiTurn, 450);
}

function runAiTurn() {
  const enemyUnits = state.units.filter((record) => record.side === "enemy");
  for (const record of enemyUnits) {
    if (!state.units.includes(record)) continue;
    const target = nearestPlayerUnit(record);
    if (!target) continue;
    const targetDistance = hexDistance(record, target);
    if (targetDistance <= unitTypes[record.type].range) {
      attack(record, target);
    } else {
      aiMoveToward(record, target);
      const followupTarget = nearestPlayerUnit(record);
      if (followupTarget && hexDistance(record, followupTarget) <= unitTypes[record.type].range) {
        attack(record, followupTarget);
      }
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
  state.log.push(
    `New ${allianceLabel(activeCampaign().playerAlliance)} turn. ${difficultySettings[state.difficulty].turnPrestige} prestige received.`,
  );
  updatePlayerSpotting(true);
  refreshSelection();
  checkVictory();
}

function nearestPlayerUnit(record) {
  const pressure = enemyCampaignPressure();
  return state.units
    .filter((candidate) => candidate.side === "player" && canTarget(record, candidate))
    .sort((a, b) => {
      const scoreA = hexDistance(record, a) - (a.strength <= 6 ? 0.35 * pressure.aggression : 0);
      const scoreB = hexDistance(record, b) - (b.strength <= 6 ? 0.35 * pressure.aggression : 0);
      return scoreA - scoreB;
    })[0];
}

function aiMoveToward(record, target) {
  const pressure = enemyCampaignPressure();
  const reachableHexes = [...computeReachable(record)].map(parseKey);
  const options = reachableHexes
    .map((hex) => ({
      ...hex,
      score:
        hexDistance(hex, target) * (10 + pressure.aggression * 3) +
        terrainAt(hex.q, hex.r).move * 0.8 -
        terrainAt(hex.q, hex.r).defense * (0.35 + pressure.aggression * 0.08),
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
  record.name = `${sideDisplayName(record.side)} ${unitTypes[next].label}`;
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
    if (campaignIndex >= scenarioList().length - 1) {
      state.log.push(`Campaign complete. ${allianceLabel(activeCampaign().playerAlliance)} forces celebrate final victory.`);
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
      version: 4,
      savedAt: new Date().toISOString(),
      activeCampaignKey,
      campaignIndex,
      campaignCore,
      campaignPrestige,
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

  if (!snapshot?.state || snapshot.version !== 4) {
    if (showMessage) toast("Saved game version is not compatible.");
    return false;
  }

  clearVictoryAnimation();
  activeCampaignKey = campaignSets[snapshot.activeCampaignKey] ? snapshot.activeCampaignKey : "western";
  campaignIndex = Phaser.Math.Clamp(Number(snapshot.campaignIndex) || 0, 0, scenarioList().length - 1);
  campaignCore = Array.isArray(snapshot.campaignCore) ? snapshot.campaignCore : null;
  campaignPrestige = Number.isFinite(snapshot.campaignPrestige) ? Math.max(0, snapshot.campaignPrestige) : 0;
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
  syncCampaignCards();
  syncDifficultyCards();
  ui.startScreen.classList.add("hidden");
  refreshSelection();
  if (showMessage) toast("Saved game loaded.");
  return true;
}

function sanitizeLoadedState(savedState) {
  const scenario = scenarioList()[campaignIndex];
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
  loaded.reservePool = Array.isArray(loaded.reservePool)
    ? loaded.reservePool
        .filter((record) => unitTypes[record.type])
        .map((record, index) => ({
          reserveId: record.reserveId || `loaded-reserve-${campaignIndex}-${index}-${record.type}`,
          type: record.type,
          strength: Number.isFinite(record.strength) ? Phaser.Math.Clamp(record.strength, 1, 10) : 10,
          experience: Number.isFinite(record.experience) ? record.experience : 0,
          victories: record.victories || 0,
          campaignWins: record.campaignWins || 0,
        }))
    : [];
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
          name: record.name || `${sideDisplayName(record.side)} ${unitTypes[record.type].label}`,
        }))
    : [];

  if (loaded.phase === "ai") {
    loaded.phase = "orders";
    loaded.side = "player";
    loaded.log.push(`Interrupted enemy turn restored to ${allianceLabel(activeCampaign().playerAlliance)} orders.`);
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

function syncCampaignCards() {
  ui.campaignGrid.querySelectorAll("[data-campaign]").forEach((card) => {
    card.classList.toggle("active", card.dataset.campaign === activeCampaignKey);
  });
  ui.startBriefing.textContent = activeCampaign().intro;
}

function init() {
  activeCampaignKey = activeCampaignKey || "western";
  campaignIndex = 0;
  campaignCore = null;
  campaignPrestige = 0;
  activeShopClass = "armor";
  startScenario(null);
  syncCampaignCards();
  syncDifficultyCards();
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
  syncCampaignCards();
  syncDifficultyCards();
  ui.startScreen.classList.remove("hidden");
  renderBattlefield();
}

function startScenario(core) {
  clearVictoryAnimation();
  state = newState(core, campaignPrestige);
  campaignPrestige = 0;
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
  if (campaignIndex >= scenarioList().length - 1) {
    playCampaignCompleteAnimation();
    toast("Campaign complete: replaying finale.");
    return;
  }
  const carriedPrestige = Math.max(0, state.prestige);
  campaignPrestige = carriedPrestige;
  campaignCore = captureCore();
  campaignIndex += 1;
  startScenario(campaignCore);
  toast(`Next operation: ${activeScenario().title}. ${carriedPrestige} prestige carried forward.`);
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
ui.campaignGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-campaign]");
  if (!button || !campaignSets[button.dataset.campaign]) return;
  activeCampaignKey = button.dataset.campaign;
  syncCampaignCards();
});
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
