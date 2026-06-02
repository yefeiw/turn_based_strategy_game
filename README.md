# Frontline General

A small browser-based turn-based strategy prototype inspired by the design shape of SSI's *People's General*: approachable hex warfare, terrain effects, modern unit classes, prestige, replacements, objectives, a campaign track, and persistent core units.

This project does not use SSI art, scenarios, names, factions, or data. It is a new prototype that borrows genre ideas rather than copyrighted content.

The battlefield is rendered with Phaser 3.90.0, vendored locally in `vendor/phaser.min.js`.
Unit art is an original generated transparent sprite sheet at `assets/units/unit-sprites.png`.
The final campaign celebration uses an original generated cinematic backdrop at `assets/cinematics/campaign-victory.png`.

## Run

Run a local server from this folder:

```bash
python3 -m http.server 4173
```

Then open `http://127.0.0.1:4173/`.

## Controls

- Click a friendly unit to select it.
- Drag the battlefield to pan.
- Use the mouse wheel to zoom.
- Choose Recruit, Standard, or Veteran on the start screen before beginning the campaign.
- Blue hexes are legal movement destinations.
- Red hexes are attack targets.
- Fog of war shadows unspotted hexes; enemy units only appear when spotted.
- Recon and air units have longer spotting ranges than armor or infantry.
- Objective cities are marked by owner: friendly, enemy, or neutral.
- Use `Repair` to spend prestige on a damaged selected unit.
- Use `Upgrade` to convert a selected carried unit to its next equipment type when available.
- Upgrade cost is 1.5x the prestige price difference between the old and new equipment.
- Use `Wait` to entrench a selected unit.
- Buy units from `Requisition`, then click a gold deployment hex.
- Deployment hexes are clear western-edge hexes, plus clear hexes adjacent to friendly units occupying city terrain.
- Use the requisition tabs to switch between armor, infantry, artillery, recon, air, air defense, and anti-tank equipment.
- Capture all objective towns before the scenario turn limit, or destroy all enemy units.
- After victory, click `Continue` to carry surviving core units into the next operation.
- After the final scenario, a cinematic campaign victory celebration plays; `Replay Finale` plays it again.
- The game autosaves to browser local storage after state changes.
- Refreshing the browser restores the saved campaign automatically.
- Use `Save` and `Load` in the top bar for manual persistence.

## Design Notes

- Terrain changes movement and defense.
- Spotting follows the 5-Star General style: map terrain remains readable, but enemy units are hidden outside friendly spotting range.
- The campaign has four linked operations.
- Core units carry experience into later scenarios and may upgrade along simple equipment chains.
- Core units carry forward after victory; upgrades are paid manually rather than automatic.
- Unit experience is driven by recorded victories: enemy kills and scenario wins.
- Each experience level adds +1 effective attack and +1 effective defense.
- Artillery, rocket systems, helicopters, aircraft, SAMs, and AT teams can attack beyond one hex.
- Prestige comes from turns, objectives, and destroyed enemy units.
- The AI advances toward the nearest player unit and attacks when in range.
- The equipment catalog is original game data, but its class coverage was informed by the stock People's General equipment archive: infantry, IFVs/APCs, MBTs, recon, self-propelled guns, rocket artillery, helicopters, SAMs, anti-tank units, and strike aircraft.
