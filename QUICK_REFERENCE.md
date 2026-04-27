# kimiDT - Quick Reference

## The 3 Key Areas to Edit

All changes go in: `/kimiDT/app/src/sections/Timeline.tsx`

### Area 1: DATA_SOURCES (Line ~8)
```typescript
const DATA_SOURCES = {
  // Add your data sources here
  yourDT: [
    { name: 'Source 1', icon: '🎯', type: 'app' },
    { name: 'Source 2', icon: '⌚', type: 'wearable' },
  ],
}
```

### Area 2: Generator Functions (Line ~90)
```typescript
function generateYourDTData(): DataPoint[] {
  // Generate 24-hour data pattern here
  // Return DataPoint[] with time (0-1440 mins) and value (0-1)
}
```

### Area 3: DIGITAL_TWINS + DT_DATA (Line ~142 + ~205)
```typescript
const DIGITAL_TWINS = [
  // ... existing ...
  {
    id: 'yourdt',
    name: 'Your DT',
    color: '#RRGGBB',
    pattern: 'pulse|wave|bars|blocks',
    dataSources: DATA_SOURCES.yourDT,
    // ... etc
  },
]

const DT_DATA = {
  // ... existing ...
  yourdt: generateYourDTData(),
}
```

---

## Data Point Format

Every DT needs `DataPoint[]` with this structure:

```typescript
{
  time: number,      // 0-1440 (minutes from midnight)
  value: number,     // 0-1 (normalized)
  intensity?: number, // optional: raw value
  label?: string,    // optional: hover text
}
```

**Example:** 
- 3:30 AM = `time: 210` (3*60 + 30)
- Heart rate 75 = `value: (75-40)/80` (normalized)

---

## Visualization Patterns

| Pattern | Use Case | Example |
|---------|----------|---------|
| `pulse` | Continuous metric | Heart rate, energy |
| `wave` | Oscillating state | Mood, emotions |
| `bars` | Discrete amounts | Screen time, work hours |
| `blocks` | Activity sessions | Meetings, workouts |

---

## Icon References (Use Emoji)

**Common Icons:**
- Devices: ⌚ 📱 💍 🖥️ 🎧
- Health: ❤️ 🧠 🫀 🏃 💪 😴 🥗
- Activities: 📚 💼 🎮 🎨 🎵
- Time: ⏰ 📅 ⏱️ ⌛
- Environment: 💡 🌡️ 🌤️ 🌙
- Integrations: 📧 💬 📊 📈

---

## Color Palette

**Warm:**
```
#ef4444 (red)
#f97316 (orange)  
#eab308 (yellow)
#fbbf24 (amber)
```

**Cool:**
```
#10b981 (emerald)
#06b6d4 (cyan)
#3b82f6 (blue)
#0f172a (dark blue)
```

**Accent:**
```
#ec4899 (pink)
#a855f7 (violet)
#f43f5e (rose)
```

---

## Data Source Types

- `'wearable'` — Physical devices
- `'app'` — Software/mobile apps
- `'sensor'` — Environmental sensors
- `'integration'` — External APIs/services

---

## Common Data Patterns

### Circadian Rhythm (for cognitive, energy, etc)

```typescript
const hour = m / 60;
const circadian = Math.sin((hour - 6) * Math.PI / 12) * 0.3 + 0.5;
// Peaks at 6PM + 6 hours = noon, naturally
```

### Activity Sessions (for meetings, workouts)

```typescript
const sessions = [
  { start: 8 * 60, end: 10 * 60, intensity: 0.8, label: 'Meeting' },
  { start: 15 * 60, end: 17 * 60, intensity: 0.9, label: 'Deep Work' },
];

const session = sessions.find(s => m >= s.start && m < s.end);
value = session ? session.intensity + noise : baseline;
```

### Decay Pattern (after events)

```typescript
// Value drops after something happens
for (const event of events) {
  const minutesSince = m - event.end;
  if (minutesSince > 0 && minutesSince < 120) {
    value = Math.max(value, event.intensity * (1 - minutesSince / 120));
  }
}
```

---

## Testing Checklist

1. **Dev server running**
   ```bash
   cd kimiDT/app && npm run dev
   ```

2. **Browser shows your new DT** in the timeline

3. **Data appears correctly**
   - Right time ranges
   - Right intensity levels
   - Correct colors

4. **No console errors** (F12 → Console tab)

5. **Hover shows labels** (if provided)

---

## Quick Copy-Paste Template

```typescript
// 1. Add to DATA_SOURCES
yourdt: [
  { name: 'Source', icon: '🎯', type: 'app' },
],

// 2. Add generator
function generateYourDTData(): DataPoint[] {
  const points: DataPoint[] = [];
  for (let m = 0; m < 24 * 60; m += 15) {
    const hour = m / 60;
    let value = 0.5; // Your logic here
    points.push({ time: m, value: Math.max(0, Math.min(1, value)) });
  }
  return points;
}

// 3. Add to DIGITAL_TWINS
{
  id: 'yourdt',
  name: 'Your DT',
  shortName: 'yourDT',
  color: '#3b82f6',
  pipelineColor: '#3b82f6',
  description: 'Description here',
  dataSources: DATA_SOURCES.yourdt,
  pattern: 'pulse',
},

// 4. Add to DT_DATA
yourdt: generateYourDTData(),
```

---

## API Integration Template

```typescript
// src/hooks/useYourDTData.ts
import { useState, useEffect } from 'react';
import type { DataPoint } from '@/types';

export function useYourDTData() {
  const [data, setData] = useState<DataPoint[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/yourdt/today');
        const rawData = await response.json();
        
        const points: DataPoint[] = rawData.map((item: any) => ({
          time: item.time_minutes,
          value: item.value / 100,
          label: item.label,
        }));
        
        setData(points);
      } catch (error) {
        console.error('Fetch error:', error);
      }
    };

    fetchData();
  }, []);

  return data;
}
```

**Use in Timeline:**
```typescript
import { useYourDTData } from '@/hooks/useYourDTData';

export function Timeline({ width, height }: TimelineProps) {
  const liveData = useYourDTData();
  
  const DT_DATA = {
    yourdt: liveData.length > 0 ? liveData : generateYourDTData(),
  };
  // ...
}
```

---

## Common Mistakes

❌ **Value out of range** (>1 or <0)
→ Use: `Math.max(0, Math.min(1, value))`

❌ **Wrong time format** (should be minutes)
→ Use: `hours * 60 + minutes` not just hours

❌ **Forget comma** after data source
```typescript
{ name: 'X', icon: '❌', type: 'app' },  // ← need comma
{ name: 'Y', icon: '✅', type: 'app' },
```

❌ **Mismatch between types**
```typescript
// Must match!
const DATA_SOURCES = { fitness: [...] }
const DIGITAL_TWINS = [{ id: 'fitness', ... }]
const DT_DATA = { fitness: generateFitnessData() }
```

---

## File Structure

```
kimiDT/
├── app/
│   ├── src/
│   │   ├── sections/
│   │   │   └── Timeline.tsx ← EDIT HERE
│   │   ├── hooks/
│   │   │   └── useTimeData.ts
│   │   │   └── useYourDTData.ts ← CREATE HERE for real data
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── public/
│   │   └── data/
│   │       └── yourdt-2026-04-26.json ← PUT JSON HERE
│   ├── package.json
│   └── vite.config.ts
├── EXTENSION_GUIDE.md ← Read this for deep dive
├── TEMPLATES.md ← Copy-paste examples
└── STEP_BY_STEP.md ← Follow for Fitness example
```

---

## Get Help

1. **For architecture:** Read `EXTENSION_GUIDE.md`
2. **For templates:** Check `TEMPLATES.md` (5 examples)
3. **For step-by-step:** Follow `STEP_BY_STEP.md`
4. **For quick ref:** You're reading it!

---

## Deploy

```bash
# Build for production
cd kimiDT/app
npm run build

# Output in: dist/
# Deploy dist/ folder to hosting
```

---

Generated for: **kimiDT v1.0** (April 26, 2026)
