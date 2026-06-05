# Frontline General

A small browser-based turn-based strategy prototype inspired by the design shape of SSI's *People's General*: approachable hex warfare, terrain effects, modern unit classes, prestige, replacements, objectives, a campaign track, and persistent core units.

This project does not use SSI art, scenarios, names, factions, or data. It is a new prototype that borrows genre ideas rather than copyrighted content.

The battlefield is rendered with Phaser 3.90.0, vendored locally in `vendor/phaser.min.js`.
Unit art is an original generated transparent sprite sheet at `assets/units/unit-sprites.png`.
Terrain art is an original generated transparent sprite sheet at `assets/terrain/terrain-tiles.png`.
The final campaign celebration uses an original generated cinematic backdrop at `assets/cinematics/campaign-victory.png`.

## Run

Run a local server from this folder:

```bash
python3 -m http.server 4173
```

Then open `http://127.0.0.1:4173/`.

## Desktop App

This project can also run as a desktop executable through Electron.

Install dependencies:

```bash
npm install
```

Run the desktop app in development:

```bash
npm start
```

Build a packaged desktop app for the current platform:

```bash
npm run dist
```

That writes platform-specific output under `dist/`, for example:

- Windows: installer `.exe`
- macOS: `.dmg`
- Linux: `AppImage`

## Controls

- Click a friendly unit to select it.
- Drag the battlefield to pan.
- Use the mouse wheel to zoom.
- Choose the Western or Eastern long campaign on the start screen, then pick Recruit, Standard, or Veteran.
- Blue hexes are legal movement destinations.
- Red hexes are attack targets.
- Fog of war shadows unspotted hexes; enemy units only appear when spotted.
- Recon and air units have longer spotting ranges than armor or infantry.
- Combat now separates `ground attack` and `air attack`.
- Air units can attack both air and ground targets.
- Ground units cannot attack air targets unless they are in the air defense class.
- Air defense units can only attack air targets and cannot attack ground units.
- Objective cities are marked by owner: friendly, enemy, or neutral.
- Terrain now includes roads, marsh, industrial zones, bridges, and mountain hexes in addition to plains, forest, cities, and rivers.
- Use `Repair` to spend prestige on a damaged selected unit.
- Use `Upgrade` to convert a selected carried unit to its next equipment type when available.
- Upgrade cost is 1.5x the prestige price difference between the old and new equipment.
- Use `Wait` to entrench a selected unit.
- Buy units from `Requisition`, then click a gold deployment hex.
- Use the `Reserve` tab to deploy carried-over units that did not fit the initial core deployment slots.
- Deployment hexes are clear entry-edge hexes, plus clear hexes adjacent to friendly units occupying urban terrain.
- Use the requisition tabs to switch between armor, infantry, artillery, recon, air, air defense, and anti-tank equipment.
- Capture all objective towns before the scenario turn limit, or destroy all enemy units.
- After victory, click `Continue` to carry surviving core units into the next operation.
- Unspent prestige now carries into the next scenario instead of resetting to zero.
- After the final scenario, a cinematic campaign victory celebration plays; `Replay Finale` plays it again.
- The game autosaves to browser local storage after state changes.
- Refreshing the browser restores the saved campaign automatically.
- Use `Save` and `Load` in the top bar for manual persistence.

## Design Notes

- Terrain changes movement and defense.
- Spotting follows the 5-Star General style: map terrain remains readable, but enemy units are hidden outside friendly spotting range.
- There are now two selectable long campaigns: `Western Long Campaign` and `Eastern Long Campaign`.
- Each long campaign runs fourteen linked operations with real-world locations across Korea, Russia, Central Asia, and Southeast Asia.
- Scenario naming and theater progression are informed by the stock *People's General* campaign and scenario list, while the maps and game data remain original.
- Each named operation now has its own dedicated terrain template instead of reusing the same battlefield under multiple scenario titles.
- Core units carry experience into later scenarios and may upgrade along deeper equipment chains.
- Core units carry forward after victory; extra survivors remain in a reserve pool if they do not fit the opening deployment slots.
- Reserve units can be committed later from the requisition panel without paying prestige again.
- Only units that actually deployed in a battle gain the campaign-win experience bump from that battle.
- Enemy formations scale up through the campaign with newer equipment, larger opening deployments, heavier reinforcement waves, and more aggressive movement.
- Leftover prestige is added to the next scenario's starting prestige.
- Unit experience is driven by recorded victories: enemy kills and scenario wins.
- Each experience level adds +1 effective attack and +1 effective defense.
- Air targets do not receive terrain cover or entrenchment bonuses during combat resolution.
- Roads reduce movement cost, marsh slows advances, and industrial or urban ground gives stronger defensive cover.
- Terrain rendering is layered for more depth: mountain peaks, building blocks, connected roads and rivers, bridge decks, marsh pools, and denser forest canopies.
- Terrain now uses raster hex art in Phaser instead of flat color-only hex fills.
- Roads, rivers, and bridges now use connection-aware autotiling so bends, junctions, and crossings follow neighboring hex directions.
- Base road and bridge terrain sprites also rotate to the dominant corridor axis instead of staying fixed.
- Artillery, rocket systems, helicopters, aircraft, SAMs, and AT teams can attack beyond one hex.
- Prestige comes from turns, objectives, and destroyed enemy units.
- The AI advances toward the nearest player unit and attacks when in range.
- The equipment catalog is original game data, but its class coverage was informed by the stock People's General equipment archive: infantry, IFVs/APCs, MBTs, recon, self-propelled guns, rocket artillery, helicopters, SAMs, anti-tank units, and strike aircraft.

## Compatibility Note

- The save slot moved to `frontline-general-save-v4` because campaign structure, selectable theaters, and roster progression changed.
