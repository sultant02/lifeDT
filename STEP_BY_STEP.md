# Step-by-Step: Add "Fitness DT" to kimiDT

This guide walks through adding a complete new Digital Twin with a real-world data pipeline.

---

## Overview

We'll add:
- ✅ **Fitness DT** to track exercise, strength training, and recovery
- ✅ Data visualization patterns (exercise intensity over 24h)
- ✅ Real API integration (optional Strava or local JSON)
- ✅ Custom data sources (wearables + integrations)

---

## Step 1: Locate the File

Open: `/kimiDT/app/src/sections/Timeline.tsx`

This is the main file where all Digital Twins are defined.

---

## Step 2: Add Data Sources

**Find this section (around line 8-35):**

```typescript
const DATA_SOURCES: Record<string, DataSource[]> = {
  nervous: [
    { name: 'Apple Watch', icon: '⌚', type: 'wearable' },
    // ... more sources
  ],
  emotional: [
    // ...
  ],
  visual: [
    // ...
  ],
  activity: [
    // ...
  ],
};
```

**Add this AFTER the `activity` closing bracket, before the final `};`:**

```typescript
  fitness: [
    { name: 'Garmin Watch', icon: '⌚', type: 'wearable' },
    { name: 'Strava', icon: '🏃', type: 'integration' },
    { name: 'Apple Health', icon: '❤️', type: 'app' },
    { name: 'Strength Training', icon: '💪', type: 'app' },
  ],
```

✅ **Result:** Added 4 data sources for the Fitness DT.

---

## Step 3: Create Data Generator Function

**Find this section (around line 90-120):**

```typescript
function generateBlocksData(): DataPoint[] {
  const points: DataPoint[] = [];
  // ... implementation
  return points;
}
```

**Add this AFTER the `generateBlocksData()` function:**

```typescript
function generateFitnessData(): DataPoint[] {
  const points: DataPoint[] = [];
  const workouts = [
    { start: 6 * 60, end: 7 * 60, intensity: 0.85, label: 'Morning Run' },
    { start: 12 * 60, end: 12.5 * 60, intensity: 0.3, label: 'Walk Break' },
    { start: 17.5 * 60, end: 19 * 60, intensity: 0.9, label: 'Strength Training' },
  ];
  
  for (let m = 0; m < 24 * 60; m += 15) {
    const workout = workouts.find((w) => m >= w.start && m < w.end);
    let value = 0.05; // baseline
    
    if (workout) {
      value = workout.intensity + (Math.random() - 0.5) * 0.1;
    } else {
      // Decay after workouts
      for (const w of workouts) {
        const minutesSince = m - w.end;
        if (minutesSince > 0 && minutesSince < 60) {
          value = Math.max(value, w.intensity * 0.5 * (1 - minutesSince / 60));
        }
      }
    }
    
    points.push({
      time: m,
      value: Math.max(0, Math.min(1, value)),
      intensity: value * 100,
      label: workout?.label
    });
  }
  return points;
}
```

✅ **Result:** Created a realistic fitness pattern with morning run, lunch walk, and evening strength training.

---

## Step 4: Add to DIGITAL_TWINS Array

**Find this section (around line 142-192):**

```typescript
const DIGITAL_TWINS: DigitalTwin[] = [
  {
    id: 'nervous',
    name: 'Nervous System DT',
    // ...
  },
  {
    id: 'emotional',
    // ...
  },
  {
    id: 'visual',
    // ...
  },
  {
    id: 'activity',
    // ...
  },
];
```

**Add this AFTER the last `}` of activity, before the closing `];`:**

```typescript
  {
    id: 'fitness',
    name: 'Fitness DT',
    shortName: 'fitnessDT',
    color: '#ec4899',
    pipelineColor: '#ec4899',
    description: 'Training load, cardio capacity, muscle recovery, performance metrics',
    dataSources: DATA_SOURCES.fitness,
    pattern: 'blocks',
  },
```

✅ **Result:** Registered the Fitness DT in the timeline with pink color and blocks pattern.

---

## Step 5: Add to DT_DATA

**Find this section (around line 205-210):**

```typescript
const DT_DATA: Record<string, DataPoint[]> = {
  nervous: generatePulseData(),
  emotional: generateWaveData(),
  visual: generateBarsData(),
  activity: generateBlocksData(),
};
```

**Change it to:**

```typescript
const DT_DATA: Record<string, DataPoint[]> = {
  nervous: generatePulseData(),
  emotional: generateWaveData(),
  visual: generateBarsData(),
  activity: generateBlocksData(),
  fitness: generateFitnessData(),
};
```

✅ **Result:** Connected the Fitness DT data to the visualization.

---

## Step 6: Test in Browser

```bash
cd /Users/assistant1/Desktop/"v1.0 dt framework"/kimiDT/app
npm run dev
```

Open browser to `http://localhost:3000`

You should see:
- ✅ A **5th row** in the timeline labeled "Fitness DT"
- ✅ **Pink colored** bars showing workout times
- ✅ Peaks at 6-7am (morning run), 5:30-7pm (strength training)
- ✅ Hover shows "Morning Run" / "Strength Training" labels

---

## Step 7: Connect Real Data (Optional)

### Option A: Strava API Integration

**Create new hook: `src/hooks/useStravaData.ts`**

```typescript
import { useState, useEffect } from 'react';
import type { DataPoint } from '@/types';

export function useStravaData() {
  const [data, setData] = useState<DataPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        // Get Strava token from env or localStorage
        const token = process.env.REACT_APP_STRAVA_TOKEN;
        
        const response = await fetch('https://www.strava.com/api/v3/athlete/activities', {
          headers: {
            'Authorization': `Bearer ${token}`,
          }
        });
        
        const activities = await response.json();
        
        // Convert Strava activities to DataPoints
        const points: DataPoint[] = [];
        
        activities.forEach((activity: any) => {
          const startTime = new Date(activity.start_date);
          const endTime = new Date(activity.start_date_local);
          
          // Convert to minutes from midnight
          const timeInMinutes = startTime.getHours() * 60 + startTime.getMinutes();
          
          // Normalize effort (Strava provides 1-10)
          const effortLevel = activity.suffer_score ? activity.suffer_score / 100 : 0.7;
          
          points.push({
            time: timeInMinutes,
            value: Math.min(1, effortLevel),
            intensity: activity.moving_time / 3600, // hours
            label: activity.name,
          });
        });
        
        setData(points);
      } catch (error) {
        console.error('Strava fetch error:', error);
        setData(generateFitnessData()); // fallback
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, []);

  return { data, loading };
}
```

**Update Timeline.tsx to use it:**

```typescript
import { useStravaData } from '@/hooks/useStravaData';

export function Timeline({ width, height }: TimelineProps) {
  const { data: fitnessData } = useStravaData();
  
  // Use real data if available, otherwise mock
  const fitnessPoints = fitnessData.length > 0 ? fitnessData : generateFitnessData();
  
  const DT_DATA = {
    nervous: generatePulseData(),
    emotional: generateWaveData(),
    visual: generateBarsData(),
    activity: generateBlocksData(),
    fitness: fitnessPoints,  // ← Use real data
  };
  
  // ... rest of component
}
```

### Option B: Local JSON File

**Create file: `/public/data/fitness-2026-04-26.json`**

```json
{
  "date": "2026-04-26",
  "data_points": [
    {
      "time": 360,
      "value": 0.85,
      "label": "Morning Run",
      "duration_minutes": 45,
      "distance_km": 7.2
    },
    {
      "time": 720,
      "value": 0.3,
      "label": "Walk Break",
      "duration_minutes": 15,
      "distance_km": 1.2
    },
    {
      "time": 1050,
      "value": 0.9,
      "label": "Strength Training",
      "duration_minutes": 75,
      "distance_km": 0
    }
  ]
}
```

**Create hook: `src/hooks/useLocalFitnessData.ts`**

```typescript
import { useState, useEffect } from 'react';
import type { DataPoint } from '@/types';

export function useLocalFitnessData() {
  const [data, setData] = useState<DataPoint[]>([]);

  useEffect(() => {
    const today = new Date();
    const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    
    fetch(`/data/fitness-${dateStr}.json`)
      .then(r => r.json())
      .then(json => setData(json.data_points))
      .catch(() => console.log('No local fitness data found'));
  }, []);

  return data;
}
```

**Use in Timeline:**

```typescript
const localFitnessData = useLocalFitnessData();
const fitnessPoints = localFitnessData.length > 0 ? localFitnessData : generateFitnessData();
```

---

## Step 8: Customize Design

### Change Color

In the Fitness DT definition, modify `color` and `pipelineColor`:

```typescript
color: '#f97316',        // Orange instead of pink
pipelineColor: '#f97316',
```

### Change Pattern

Instead of `'blocks'`, try:
- `'pulse'` - for heart rate style
- `'wave'` - for energy fluctuation
- `'bars'` - for activity duration

```typescript
pattern: 'pulse', // or 'wave', 'bars', 'blocks'
```

### Adjust Layout

If you want more vertical space per DT, increase `left` margin in Timeline:

```typescript
const margin = useMemo(
  () => ({ 
    top: 80,
    right: 60,
    bottom: 100,
    left: 280,  // ← was 240, now 280
  }),
  []
);
```

---

## Step 9: Add More Context (Optional)

Enhance the workout data with contextual info:

```typescript
function generateFitnessData(): DataPoint[] {
  const points: DataPoint[] = [];
  const workouts = [
    { 
      start: 6 * 60, 
      end: 7 * 60, 
      intensity: 0.85, 
      label: 'Morning Run',
      type: 'cardio',
      heartRate: 155,
      calories: 600
    },
    { 
      start: 17.5 * 60, 
      end: 19 * 60, 
      intensity: 0.9, 
      label: 'Strength Training',
      type: 'resistance',
      reps: 24,
      calories: 450
    },
  ];
  
  for (let m = 0; m < 24 * 60; m += 15) {
    const workout = workouts.find((w) => m >= w.start && m < w.end);
    let value = 0.05;
    
    if (workout) {
      value = workout.intensity + (Math.random() - 0.5) * 0.1;
    }
    
    points.push({
      time: m,
      value: Math.max(0, Math.min(1, value)),
      intensity: value * 100,
      label: workout?.label
    });
  }
  return points;
}
```

---

## Verification Checklist

- [ ] Added fitness to DATA_SOURCES
- [ ] Created generateFitnessData() function
- [ ] Added fitness to DIGITAL_TWINS array
- [ ] Added fitness to DT_DATA
- [ ] File saved (`Cmd+S`)
- [ ] Dev server running: `npm run dev`
- [ ] Browser shows 5 digital twins
- [ ] Fitness DT shows in pink
- [ ] Workouts visible at correct times (6-7am, 5:30-7pm)
- [ ] No console errors

---

## Troubleshooting

**Fitness DT doesn't appear:**
- Check browser console for TypeScript errors
- Verify all closing brackets and commas
- Make sure `fitness` is in DT_DATA

**Wrong colors:**
- Verify hex color codes start with `#`
- Use: `#ec4899` (6 hex digits) not `ec4899`

**Data not showing:**
- Check that `pattern: 'blocks'` matches expected visualization
- Verify DataPoint values are 0-1 range
- Look for console errors in browser DevTools

**Timeline cuts off:**
- Increase `left` margin if DT names are truncated
- Increase `top` margin if header is cut off

---

## Next Steps

1. Add another DT using TEMPLATES.md
2. Connect to real Strava/Oura/Apple Health data
3. Customize colors and patterns for your style
4. Add more data sources to each DT
5. Create dashboard views with different time ranges (week, month, year)
