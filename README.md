# Smart Basketball Hoop — current step

We are making the existing game reliable before adding hardware or more features.

## What the app does now

- Three modes, each with a three-second preparation countdown: **Solo** (60 seconds, Hall of Fame), **Duel** (P1 plays 60 seconds, a P2 UP card, then P2 plays 60 seconds; the result is WINNER P1, P2 or DRAW) and **Free play** (no clock, TIME shows ∞; **Reset score** replaces Pause and **Stop** ends it).
- Space, S, or clicking the rim simulates a made basket.
- A normal basket adds 2 points. The existing streak bonus adds 1 extra point from the third basket onward, if baskets are less than 3 seconds apart.
- P pauses or resumes. The clock and streak timing stop while paused. Resume gives another three-second countdown.
- The original high scores, calibration, sound and fullscreen controls remain.

- The dock at the bottom is the main control: **Play** (opens a mode picker) and **Settings** between rounds, **Stop** and **Pause** (then **Resume**) during one. In free play the dock shows **Stop** and **Reset score**; on the P2 UP card it shows **Stop** and **Play**. Settings holds volume/mute, hoop alignment, Arduino connect/disconnect and the key list.
- **A** (or Settings → Connect) connects the Arduino: pick its port in the browser's chooser. Each `SCORE` line it sends counts as a made basket, exactly like Space. Web Serial needs Firefox 151+, Chrome or Edge.

There is no shot clock, miss/rim simulator, burst button or scheduled simulation.

## Run the app

From the project folder:

```sh
npm ci
npm run dev
```

Open the local URL printed in the terminal. You only need `npm ci` for initial setup or after dependencies change.

## Test it yourself

1. Click **Play** in the dock, pick **Solo**. Check that 3, 2, 1 appears before the 60-second game starts.
2. Make three baskets quickly using Space or the rim. The scores should be **2, 4, 7**.
3. Wait at least 3 seconds, then make another basket. It should add **2**, because the streak has expired.
4. Press **P**. Note the score and time. Press Space while paused: neither should change.
5. Press **P** again. After the preparation countdown, the game should continue with the saved time and score.
6. Click **Stop** in the dock, then start again. The score, basket count and streak should start fresh.
7. Let a round reach zero. More Space presses must not change the final score.

Duel: pick **Duel**. After P1's 60 seconds a buzzer sounds and the "P2 UP · BEAT n" card appears. Click **Play**, let P2 play 60 seconds, then check the results show WINNER P1, WINNER P2 or DRAW. **Stop** on the P2 UP card returns to the start screen.

Free play: pick **Free play**. TIME shows ∞ and keeps going past 60 seconds. **Reset score** zeroes the score. **P** does nothing.

Space activates a focused button normally. To use it as a basket key, click an empty part of the court first, or use **S**. Holding a key does not repeatedly score.

## Check the code

```sh
npm test
npm run lint
npm run build
```

- `test`: checks scoring and timing with a controlled clock, without waiting for real rounds.
- `lint`: checks TypeScript types.
- `build`: makes the production version.

The optional Phathouse font files are not included, so the build warns about them and uses fallback fonts. See [font notes](public/fonts/README.md).

## Arduino firmware

`arduino/hoop/hoop.ino` reads an HC-SR04 ultrasonic sensor (VCC→5V, Trig→D8, Echo→D9, GND→GND), mounted on the 22 cm rim looking across it. It sends `SCORE` at 115200 baud once whenever something reads closer than `SCORE_CM` (10 cm), so a hand or person in front of the hoop is ignored, and re-arms only after the reading goes back past `REARM_CM`. `arduino/ultrasonic_test` prints raw distances for tuning `SCORE_CM` / `PING_MS`.

```sh
arduino-cli compile --fqbn arduino:avr:uno arduino/hoop
arduino-cli upload -p /dev/ttyUSB0 --fqbn arduino:avr:uno arduino/hoop
```

On Linux your user must be in the `uucp` group (Arch) or `dialout` (Debian/Ubuntu) for the browser to open the port. Close any serial monitor before connecting from the app. The app also accepts `SCORE:1`–`SCORE:3`, `BASKET` and `GOAL` (see `WebSerialDriver.parseIncomingLine`).

## Understand the change

Read [the step-by-step code guide](docs/architecture-review.md). It explains the original bug, the small responsibilities of each file, and how a basket reaches the screen.

Active games are held in memory and reset on page reload. High scores and calibration use local storage. The physical sensor is optional: the mock input works without it.

## Hoop size

The standard rim is 64px wide, with a compact 240 × 150px backboard. The clickable area stays at least 56px tall so a smaller ring is still easy to use. **Settings → Align hoop → Std Scale** restores these dimensions. Previously saved standard dimensions are updated on load; custom dimensions are preserved.
Game buttons sit beneath the timer to keep the rim visible. Empty HUD space lets pointer events reach the hoop; the buttons remain clickable. Verified the smaller rim by clicking it during a round and confirming a 2-point score.


## Crowd and streak visuals

Basket feedback pops outside the backboard with “Woww!”, “Awesome!!” and “On Fire!” callouts. Every made shot refreshes a three-second streak deadline; expiry clears the streak and bonus. A streak of 3 adds cheering spectators and faint SVG/CSS fire; 6 adds another row. All crowd sprites stay behind the baseline, with two new character groups to reduce repetition. See [the scene and testing guide](docs/court-art.md) for the code, assets and testing steps.

