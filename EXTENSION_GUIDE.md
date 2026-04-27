# kimiDT Extension Guide
## How to Add Digital Twins & Data Pipelines

### Architecture Overview

```
Data Flow:
┌─────────────────────────────────────────────────────────────┐
│                    Timeline Component                        │
│  (Renders all Digital Twins on a 24-hour timeline)          │
└──────────────────┬──────────────────────────────────────────┘
                   │
                   ├─ Reads from: DIGITAL_TWINS array
                   ├─ Reads from: DT_DATA (DataPoint records)
                   └─ Uses: useTimeData hook (time calculations)
                   
Types (src/types/index.ts):
├─ DigitalTwin (id, name, color, dataSources, pattern)
├─ DataSource (name, icon, type)
├─ DataPoint (time, value, intensity, label)
└─ SunPhase (for background)
```

---

## Step 1: Define Your New Digital Twin

Edit `src/sections/Timeline.tsx`

### 1.1 Add Data Sources

```typescript
// Find this section at the top of Timeline.tsx:
const DATA_SOURCES: Record<string, DataSource[]> = {
  nervous: [...],
  emotional: [...],
  visual: [...],
  activity: [...],
  
  // ADD NEW SOURCE CATEGORY:
  fitness: [
    { name: 'Withings Scale', icon: '⚖️', type: 'wearable' },
    { name: 'Garmin GPS', icon: '🗺️', type: 'wearable' },
    { name: 'Strength Training', icon: '💪', type: 'app' },
    { name: 'Nutrition Log', icon: '🥗', type: 'app' },
  ],
};
```

**DataSource Types:**
- `'wearable'` — physical devices (watches, rings, sensors)
- `'app'` — software applications
- `'sensor'` — environmental/biometric sensors
- `'integration'` — external service APIs

### 1.2 Add Digital Twin Definition

In the same file, add to `DIGITAL_TWINS` array:

```typescript
const DIGITAL_TWINS: DigitalTwin[] = [
  // ... existing twins ...
  
  {
    id: 'fitness',
    name: 'Fitness DT',
    shortName: 'fitnessDT',
    color: '#ec4899',           // Color for this DT (use hex)
    pipelineColor: '#ec4899',   // Line/visualization color
    description: 'Training load, cardio capacity, muscle recovery, nutrition timing',
    dataSources: DATA_SOURCES.fitness,
    pattern: 'pulse' | 'wave' | 'blocks' | 'bars',  // Visualization style
  },
];
```

**Pattern Options:**
- `'pulse'` — smooth continuous line (e.g., heart rate)
- `'wave'` — wavy oscillating pattern (e.g., emotional state)
- `'bars'` — vertical bars (e.g., screen time)
- `'blocks'` — discrete activity blocks (e.g., focus sessions)

---

## Step 2: Generate Data for Your Pipeline

Each digital twin needs a data generator function. Add before `DT_DATA`:

### Example: Fitness DT Generator

```typescript
function generateFitnessData(): DataPoint[] {
  const points: DataPoint[] = [];
  for (let m = 0; m < 24 * 60; m += 15) {
    const hour = m / 60;
    let value = 0;
    
    // No activity at night
    if (hour < 6 || hour > 21) {
      value = 0.05;
    }
    // Morning cardio (6-8am)
    else if (hour >= 6 && hour < 8) {
      value = 0.75 + Math.random() * 0.2;
    }
    // Work hours (8am-5pm) - minimal
    else if (hour >= 8 && hour < 17) {
      value = 0.15 + Math.random() * 0.1;
    }
    // Evening strength training (5-7pm)
    else if (hour >= 17 && hour < 19) {
      value = 0.8 + Math.random() * 0.2;
    }
    // Recovery evening (7-9pm)
    else if (hour >= 19 && hour < 21) {
      value = 0.3 + Math.random() * 0.15;
    }
    
    points.push({
      time: m,
      value: Math.min(1, value),
      intensity: value * 100,
      label: value > 0.7 ? 'High Intensity' : value > 0.3 ? 'Moderate' : 'Rest'
    });
  }
  return points;
}
```

### Data Generator Best Practices

1. **Loop through 24 hours** (0 to 24*60 minutes)
2. **Normalize values to 0-1** for consistency
3. **Add realistic patterns** (circadian rhythms, work hours, sleep)
4. **Include randomness** for variability
5. **Clamp values** with Math.min/Math.max

### Adding to DT_DATA

```typescript
const DT_DATA: Record<string, DataPoint[]> = {
  nervous: generatePulseData(),
  emotional: generateWaveData(),
  visual: generateBarsData(),
  activity: generateBlocksData(),
  
  // ADD NEW:
  fitness: generateFitnessData(),
  // skin: generateSkinData(),
  // sleep: generateSleepData(),
  // etc...
};
```

---

## Step 3: Connect Real Data Pipelines

### 3.1 Create a Data Pipeline Hook

Create `src/hooks/useFitnessData.ts`:

```typescript
import { useState, useEffect } from 'react';
import type { DataPoint } from '@/types';

export function useFitnessData() {
  const [data, setData] = useState<DataPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Call your API/service
        const response = await fetch('/api/fitness/daily-summary');
        const rawData = await response.json();
        
        // Transform to DataPoint[] format
        const points: DataPoint[] = rawData.map((point: any) => ({
          time: point.timestamp_minutes, // mins from midnight
          value: point.intensity / 100,  // normalize 0-1
          intensity: point.intensity,
          label: point.activity_type,
        }));
        
        setData(points);
      } catch (error) {
        console.error('Failed to fetch fitness data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { data, loading };
}
```

### 3.2 Use in Timeline Component

```typescript
import { useFitnessData } from '@/hooks/useFitnessData';

export function Timeline({ width, height }: TimelineProps) {
  const { data: fitnessData } = useFitnessData();
  
  // Replace mock data in DT_DATA:
  const DT_DATA = useMemo(() => ({
    nervous: generatePulseData(),
    fitness: fitnessData.length > 0 ? fitnessData : generateFitnessData(),
    // ...
  }), [fitnessData]);
  
  // Rest of component...
}
```

---

## Step 4: Design Modifications

### 4.1 Change Colors & Themes

In Timeline.tsx, modify the DigitalTwin color properties:

```typescript
{
  id: 'fitness',
  color: '#ec4899',        // Primary DT color
  pipelineColor: '#f472b6', // Line visualization color
  // ...
}
```

**Recommended Color Palette:**
- Red: `#ef4444`, `#dc2626`
- Orange: `#f97316`, `#ea580c`
- Yellow: `#eab308`, `#ca8a04`
- Green: `#10b981`, `#059669`
- Blue: `#3b82f6`, `#0284c7`
- Purple: `#a855f7`, `#8b5cf6`
- Pink: `#ec4899`, `#db2777`

### 4.2 Adjust Layout

In the `Timeline` component, modify:

```typescript
const margin = useMemo(
  () => ({ 
    top: 80,      // Header space
    right: 60,    // Right margin
    bottom: 100,  // Timeline labels
    left: 240     // DT name sidebar width - INCREASE FOR MORE NAMES
  }),
  []
);

// Track height per DT
const trackHeight = Math.min(120, chartHeight / DIGITAL_TWINS.length);
```

### 4.3 Custom Visualization Patterns

Modify the rendering functions for different `pattern` types. Look for sections like:

```typescript
case 'pulse':
  // renderPulsePattern()
case 'wave':
  // renderWavePattern()
case 'bars':
  // renderBarsPattern()
case 'blocks':
  // renderBlocksPattern()
```

---

## Step 5: Integration Points

### 5.1 API Integration

Your data can come from:

**Wearable APIs:**
- Oura Ring → `https://api.ouraring.com/v2/`
- Apple HealthKit → EventKit/HealthKit frameworks
- Garmin → `https://connect.garmin.com/api`
- Whoop → `https://www.whoop.com/api`
- Withings → `https://api.withings.com`

**Activity Tracking:**
- Toggl Track → `https://api.track.toggl.com/api/v9`
- RescueTime → `https://www.rescuetime.com/api/v2`
- Everhour → `https://api.everhour.com`

**Health & Biometrics:**
- Polar → `https://www.polaraccesslink.com/api`
- Fitbit → `https://www.fitbit.com/oauth2`
- Strava → `https://www.strava.com/api/v3`

### 5.2 Local Data Sources

Store JSON files in `jsonfiles/` directory:

```json
{
  "date": "2026-04-26",
  "data_points": [
    { "time": 420, "value": 0.65, "label": "Morning Run" },
    { "time": 1020, "value": 0.3, "label": "Desk Work" }
  ]
}
```

Then load with:

```typescript
useEffect(() => {
  const loadLocalData = async () => {
    const response = await fetch('/jsonfiles/fitness-2026-04-26.json');
    const data = await response.json();
    // Transform and set state
  };
}, []);
```

---

## Step 6: Add More Twin Examples

### Example: Sleep DT

```typescript
const DATA_SOURCES = {
  // ...
  sleep: [
    { name: 'Sleep Tracker', icon: '😴', type: 'wearable' },
    { name: 'Room Sensor', icon: '🌡️', type: 'sensor' },
    { name: 'Alarm Clock', icon: '⏰', type: 'app' },
  ],
};

function generateSleepData(): DataPoint[] {
  const points: DataPoint[] = [];
  for (let m = 0; m < 24 * 60; m += 10) {
    const hour = m / 60;
    let value = 0;
    
    // Sleep periods: 11pm-7am
    if (hour >= 23 || hour < 7) {
      value = 0.85 + Math.random() * 0.15;
    } else {
      value = Math.random() * 0.05;
    }
    
    points.push({
      time: m,
      value,
      label: value > 0.7 ? 'Deep Sleep' : 'Awake'
    });
  }
  return points;
}

// In DIGITAL_TWINS:
{
  id: 'sleep',
  name: 'Sleep DT',
  shortName: 'sleepDT',
  color: '#1e40af',
  pipelineColor: '#1e40af',
  description: 'Sleep stages, duration, quality, recovery metrics',
  dataSources: DATA_SOURCES.sleep,
  pattern: 'wave',
}
```

### Example: Cognitive DT

```typescript
const DATA_SOURCES = {
  cognitive: [
    { name: 'Attention App', icon: '🧠', type: 'app' },
    { name: 'Memory Test', icon: '🎯', type: 'app' },
    { name: 'Neurogym', icon: '🎮', type: 'integration' },
  ],
};

function generateCognitiveData(): DataPoint[] {
  const points: DataPoint[] = [];
  for (let m = 0; m < 24 * 60; m += 20) {
    const hour = m / 60;
    
    // Peak cognitive function: 9-11am and 3-5pm
    let base = 0.4;
    if ((hour >= 9 && hour <= 11) || (hour >= 15 && hour <= 17)) {
      base = 0.85;
    }
    
    const noise = (Math.random() - 0.5) * 0.1;
    points.push({
      time: m,
      value: Math.max(0.2, Math.min(1, base + noise)),
    });
  }
  return points;
}
```

---

## Complete Checklist

- [ ] Add DataSources to `DATA_SOURCES`
- [ ] Add DigitalTwin to `DIGITAL_TWINS` array
- [ ] Create data generator function
- [ ] Add to `DT_DATA`
- [ ] (Optional) Create custom hook for real data
- [ ] Update color scheme if needed
- [ ] Test in browser
- [ ] Verify all 4 pattern types render correctly
- [ ] Connect to real API/data source

---

## Testing Your Changes

1. **Dev Server:**
   ```bash
   cd kimiDT/app
   npm run dev
   ```

2. **Check Browser Console** for errors

3. **Hover over Timeline** to verify data points render

4. **Click on DT** to see detail information

---

## File Reference

| File | Purpose |
|------|---------|
| `src/sections/Timeline.tsx` | Main visualization component |
| `src/types/index.ts` | Type definitions |
| `src/hooks/useTimeData.ts` | Time calculations & sun phases |
| `src/hooks/useFitnessData.ts` | (NEW) Real data fetching |
| `src/App.tsx` | Root component |
| `vite.config.ts` | Build configuration |

---

## Notes

- **Pattern rendering** happens in the `Timeline` component SVG sections
- **Data normalization** is critical (always 0-1 range)
- **Time format** is minutes from midnight (0-1440)
- **Colors** use hex format (#RRGGBB)
- **Current time** updates every minute via `useTimeData` hook
