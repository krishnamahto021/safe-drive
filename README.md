# Safe Drive

Mobile driver-safety app that uses phone sensors to detect harsh braking, hard acceleration, sharp turns, aggressive steering, excessive device movement, and phone handling while driving. Built for a telematics-style assignment (insurance/fleet safety concepts).

## Demo video & repository

- **GitHub:** _(add your public repository URL)_
- **Demo video:** _(add your demo video URL)_

## Tech stack

| Layer | Technology |
|-------|------------|
| Framework | [Expo SDK 56](https://docs.expo.dev/versions/v56.0.0/) |
| UI | React Native 0.85, Expo Router 56 |
| Sensors | `expo-sensors` (Accelerometer, Gyroscope, Device Motion, Magnetometer) |
| Language | TypeScript |

## Sensors used

| Sensor | Role |
|--------|------|
| **Device Motion** | Primary input for event detection — gravity-removed acceleration and fused rotation, mapped to vehicle frame |
| **Accelerometer** | Raw x/y/z (m/s²) displayed live during drive |
| **Gyroscope** | Raw rotation rates displayed live; supports aggressive-steering context |
| **Magnetometer** | Optional heading (degrees) for dashboard display only |

Device Motion is the industry-typical fused stream for telematics; accelerometer and gyroscope are integrated explicitly to satisfy direct sensor access and demo visibility.

## Project structure

```
src/
  app/                 # Expo Router screens (home, drive, summary)
  components/drive/    # UI components
  context/             # In-memory drive session state
  hooks/               # use-sensor-suite (sensor lifecycle)
  lib/driving/         # Detection engine (filter, thresholds, debounce)
  lib/session/         # Scoring and session types
```

## How to run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start Metro:

   ```bash
   npm run start
   ```

3. Open **Expo Go** on a **physical** Android or iOS device and scan the QR code.

4. Grant motion-related permissions to **Expo Go** (not only generic app access):
   - **Android 10+:** Settings → Apps → Expo Go → Permissions → **Physical activity**
   - **iOS:** Settings → Expo Go → **Motion & Fitness**

5. Mount the phone **portrait** on the dash with the **screen facing the driver**, tap **Start Drive**, then **End Drive** to view the summary dashboard.

> Sessions are in-memory only; reloading the app clears history.

## App flow

1. **Home** — Start Drive + permission notes  
2. **Active drive** — Live sensors, real-time events, score (starts at 100), duration timer  
3. **Summary** — Duration, event breakdown, final score, safety rating  

## Event detection strategy

1. **Sample** sensors at 20 Hz (50 ms); magnetometer at 10 Hz (100 ms) for battery savings  
2. **Map** Device Motion to vehicle frame (forward / lateral / vertical g) for portrait dash mount  
3. **Low-pass filter** (α = 0.3) on acceleration axes to reduce noise  
4. **Threshold compare** on filtered g and rotation (rad/s)  
5. **Debounce** per event type (1–3 s cooldown) to avoid duplicate logs  
6. **Score** only **harsh** (or alert for phone handling) events  

## Threshold values

Assumes phone mounted portrait, screen toward driver. Values in **g** (1 g ≈ 9.81 m/s²) unless noted.

| Event | Condition | Severity for scoring |
|-------|-----------|----------------------|
| Braking | forward &lt; −0.5g mild, &lt; −0.75g moderate, **&lt; −1.0g harsh** | Harsh only → score |
| Acceleration | forward &gt; +0.4g moderate, **&gt; +0.6g harsh** | Harsh only |
| Sharp turn | lateral &gt; ±0.4g moderate, **&gt; ±0.6g harsh** | Harsh only (left/right → sharp_turn) |
| Aggressive steering | roll/pitch rotation &gt; **1.2 rad/s** for **≥ 400 ms** | Harsh |
| Excessive device movement | rotation &gt; 1.5 rad/s **or** gravity-inclusive magnitude &gt; **1.35g** | Harsh |
| Phone handling | gravity-inclusive magnitude &gt; **1.2g** for **≥ 1 s** | Alert → score |

Filter: `filtered = 0.3 × new + 0.7 × previous` per axis.

Sampling: minimum 20 Hz on motion/accel/gyro.

## Driving score calculation

- **Starting score:** 100  
- **Formula:** `score = max(0, 100 − sum(penalties))`  
- Only events that map to a **score type** at **harsh** (or alert for phone handling) deduct points  

| Score event | Penalty |
|-------------|---------|
| Harsh braking | −5 |
| Harsh acceleration | −5 |
| Sharp turn | −3 |
| Aggressive steering | −4 |
| Excessive device movement | −6 |
| Phone handling | −10 |

**Safety rating:**

| Score | Rating |
|-------|--------|
| 90–100 | Excellent |
| 75–89 | Good |
| 60–74 | Fair |
| &lt; 60 | Needs improvement |

Moderate/mild events may appear in the live feed but do **not** change the score.

## Assumptions

- Portrait dash mount, screen faces driver (vehicle forward ≈ −device Z)  
- Testing on a **physical device** in **Expo Go**  
- In-memory sessions (no persistence across reloads)  
- No GPS / route replay in this version  
- Expo Go uses Expo Go’s permission bundle; custom `motionPermission` in `app.json` applies to standalone builds  

## Demo video checklist

- [ ] Start driving session from home  
- [ ] Show accelerometer, gyroscope, device motion, magnetometer readings updating  
- [ ] Trigger harsh brake / turn / phone shake — events and score update  
- [ ] End drive — summary with duration, breakdown, score, rating  
- [ ] Explain thresholds (README or verbally)  
- [ ] Code walkthrough: `use-sensor-suite.ts` → `detect-events.ts` → `score.ts`  

## Code walkthrough (sensor handling)

1. **`src/hooks/use-sensor-suite.ts`** — Subscribes to all sensors only while driving; cleans up on end; throttles UI to 10 Hz  
2. **`src/lib/driving/axis-map.ts`** — Converts Device Motion to vehicle-frame g  
3. **`src/lib/driving/detect-events.ts`** — Threshold and state-machine detection  
4. **`src/context/drive-session-context.tsx`** — Session lifecycle and `recordEvent`  
5. **`src/lib/session/score.ts`** — Penalties and safety rating  

## Screenshots

_Add screenshots of Home, Active Drive, and Summary screens here._

## License

Private assignment project.
