# kimiDT - New Digital Twin Templates

Use these templates to quickly add new Digital Twins. Copy and paste into `src/sections/Timeline.tsx`.

---

## Template 1: Sleep DT (Wave Pattern)

```typescript
// Add to DATA_SOURCES object:
sleep: [
  { name: 'Apple Watch Sleep', icon: '⌚', type: 'wearable' },
  { name: 'Oura Ring', icon: '💍', type: 'wearable' },
  { name: 'Sleep Tracking App', icon: '😴', type: 'app' },
  { name: 'Light Sensor', icon: '💡', type: 'sensor' },
],

// Add data generator:
function generateSleepData(): DataPoint[] {
  const points: DataPoint[] = [];
  for (let m = 0; m < 24 * 60; m += 10) {
    const hour = m / 60;
    
    // Sleep windows: 11pm-7am
    let value = 0;
    if ((hour >= 23 || hour < 7)) {
      // REM/NREM cycles roughly every 90 min
      const cyclePosition = (hour * 60) % 90;
      value = 0.6 + 0.3 * Math.sin(cyclePosition / 90 * Math.PI * 2);
    } else {
      value = 0.05 + Math.random() * 0.05;
    }
    
    points.push({
      time: m,
      value: Math.max(0, Math.min(1, value)),
      label: value > 0.5 ? 'Sleeping' : 'Awake'
    });
  }
  return points;
}

// Add to DIGITAL_TWINS:
{
  id: 'sleep',
  name: 'Sleep DT',
  shortName: 'sleepDT',
  color: '#0f172a',
  pipelineColor: '#3b82f6',
  description: 'Sleep architecture, REM/NREM cycles, deep sleep quality, recovery metrics',
  dataSources: DATA_SOURCES.sleep,
  pattern: 'wave',
},

// Add to DT_DATA:
sleep: generateSleepData(),
```

---

## Template 2: Nutrition DT (Bars Pattern)

```typescript
// Add to DATA_SOURCES:
nutrition: [
  { name: 'MyFitnessPal', icon: '🥗', type: 'app' },
  { name: 'Continuous Glucose Monitor', icon: '📈', type: 'sensor' },
  { name: 'Water Intake', icon: '💧', type: 'app' },
  { name: 'Meal Timing', icon: '🍽️', type: 'app' },
],

// Add data generator:
function generateNutritionData(): DataPoint[] {
  const points: DataPoint[] = [];
  const meals = [
    { time: 7 * 60, name: 'Breakfast', value: 0.6 },
    { time: 12 * 60, name: 'Lunch', value: 0.9 },
    { time: 15 * 60, name: 'Snack', value: 0.3 },
    { time: 19 * 60, name: 'Dinner', value: 0.85 },
  ];
  
  for (let m = 0; m < 24 * 60; m += 15) {
    // Baseline hydration
    let value = 0.2;
    
    // Add meals around their times
    for (const meal of meals) {
      const distance = Math.abs(m - meal.time);
      if (distance < 120) {
        const decay = 1 - (distance / 120);
        value = Math.max(value, meal.value * decay);
      }
    }
    
    const noise = Math.random() * 0.05;
    points.push({
      time: m,
      value: Math.min(1, value + noise),
      label: meals.find(m => Math.abs(m.time - m) < 60)?.name
    });
  }
  return points;
}

// Add to DIGITAL_TWINS:
{
  id: 'nutrition',
  name: 'Nutrition DT',
  shortName: 'nutritionDT',
  color: '#10b981',
  pipelineColor: '#10b981',
  description: 'Macros balance, glucose stability, hydration, meal timing, nutrient intake',
  dataSources: DATA_SOURCES.nutrition,
  pattern: 'bars',
},

// Add to DT_DATA:
nutrition: generateNutritionData(),
```

---

## Template 3: Social DT (Blocks Pattern)

```typescript
// Add to DATA_SOURCES:
social: [
  { name: 'Calendar Meetings', icon: '📅', type: 'app' },
  { name: 'Slack Messages', icon: '💬', type: 'integration' },
  { name: 'Email', icon: '📧', type: 'app' },
  { name: 'Phone Calls', icon: '📞', type: 'sensor' },
],

// Add data generator:
function generateSocialData(): DataPoint[] {
  const points: DataPoint[] = [];
  const interactions = [
    { start: 9 * 60, end: 10 * 60, intensity: 0.7, label: 'Team Standup' },
    { start: 11 * 60, end: 12.5 * 60, intensity: 0.9, label: 'Client Meeting' },
    { start: 14 * 60, end: 14.5 * 60, intensity: 0.6, label: '1:1 Check-in' },
    { start: 15.5 * 60, end: 16.5 * 60, intensity: 0.8, label: 'Collab Session' },
    { start: 19 * 60, end: 20 * 60, intensity: 0.5, label: 'Social Hangout' },
  ];
  
  for (let m = 0; m < 24 * 60; m += 10) {
    const interaction = interactions.find(i => m >= i.start && m < i.end);
    let value = 0.05;
    
    if (interaction) {
      value = interaction.intensity + (Math.random() - 0.5) * 0.1;
    }
    
    points.push({
      time: m,
      value: Math.max(0, Math.min(1, value)),
      label: interaction?.label
    });
  }
  return points;
}

// Add to DIGITAL_TWINS:
{
  id: 'social',
  name: 'Social DT',
  shortName: 'socialDT',
  color: '#06b6d4',
  pipelineColor: '#06b6d4',
  description: 'Social interactions, meeting load, collaboration time, relationship engagement',
  dataSources: DATA_SOURCES.social,
  pattern: 'blocks',
},

// Add to DT_DATA:
social: generateSocialData(),
```

---

## Template 4: Cognitive DT (Pulse Pattern)

```typescript
// Add to DATA_SOURCES:
cognitive: [
  { name: 'Focus Timer', icon: '🎯', type: 'app' },
  { name: 'Neurogym', icon: '🧠', type: 'integration' },
  { name: 'Code Complexity', icon: '💻', type: 'integration' },
  { name: 'Typing Dynamics', icon: '⌨️', type: 'sensor' },
],

// Add data generator:
function generateCognitiveData(): DataPoint[] {
  const points: DataPoint[] = [];
  for (let m = 0; m < 24 * 60; m += 5) {
    const hour = m / 60;
    
    // Circadian cognitive peak: 2-4 hours after waking
    let base = 0.35;
    
    // Morning peak (8-11am)
    if (hour >= 8 && hour < 11) {
      base = 0.85 - Math.sin((hour - 8) / 3 * Math.PI) * 0.15;
    }
    // Afternoon slump (1-3pm)
    else if (hour >= 13 && hour < 15) {
      base = 0.4 + Math.sin((hour - 13) / 2 * Math.PI) * 0.2;
    }
    // Late afternoon (3-5pm)
    else if (hour >= 15 && hour < 17) {
      base = 0.65;
    }
    // Evening decline
    else if (hour >= 20) {
      base = 0.25 + (hour - 20) * 0.025;
    }
    
    const noise = (Math.random() - 0.5) * 0.08;
    points.push({
      time: m,
      value: Math.max(0.1, Math.min(0.95, base + noise)),
    });
  }
  return points;
}

// Add to DIGITAL_TWINS:
{
  id: 'cognitive',
  name: 'Cognitive DT',
  shortName: 'cognitiveDT',
  color: '#a855f7',
  pipelineColor: '#a855f7',
  description: 'Focus depth, attention span, decision quality, learning capacity, mental load',
  dataSources: DATA_SOURCES.cognitive,
  pattern: 'pulse',
},

// Add to DT_DATA:
cognitive: generateCognitiveData(),
```

---

## Template 5: Energy DT (Wave Pattern)

```typescript
// Add to DATA_SOURCES:
energy: [
  { name: 'Oura Ring', icon: '💍', type: 'wearable' },
  { name: 'Activity Level', icon: '⚡', type: 'sensor' },
  { name: 'Recovery Score', icon: '✅', type: 'app' },
  { name: 'Movement Breaks', icon: '🚶', type: 'app' },
],

// Add data generator:
function generateEnergyData(): DataPoint[] {
  const points: DataPoint[] = [];
  for (let m = 0; m < 24 * 60; m += 10) {
    const hour = m / 60;
    
    // Low energy: sleep time (11pm-7am)
    let value = 0.2 + Math.sin((hour - 5) / 12 * Math.PI) * 0.15;
    
    // Morning ramp up (6-9am)
    if (hour >= 6 && hour < 9) {
      value = 0.3 + (hour - 6) / 3 * 0.5;
    }
    // Peak energy (9am-12pm)
    else if (hour >= 9 && hour < 12) {
      value = 0.8 + Math.random() * 0.15;
    }
    // Lunch dip (12-1pm)
    else if (hour >= 12 && hour < 13) {
      value = 0.5;
    }
    // Afternoon recovery (1-5pm)
    else if (hour >= 13 && hour < 17) {
      value = 0.65 - (hour - 13) / 4 * 0.2;
    }
    // Evening wind down (5-11pm)
    else if (hour >= 17 && hour < 23) {
      value = 0.4 - (hour - 17) / 6 * 0.3;
    }
    
    const noise = (Math.random() - 0.5) * 0.1;
    points.push({
      time: m,
      value: Math.max(0.05, Math.min(1, value + noise)),
      label: value > 0.7 ? 'High' : value > 0.4 ? 'Medium' : 'Low'
    });
  }
  return points;
}

// Add to DIGITAL_TWINS:
{
  id: 'energy',
  name: 'Energy DT',
  shortName: 'energyDT',
  color: '#fbbf24',
  pipelineColor: '#fbbf24',
  description: 'Energy levels, fatigue accumulation, recovery capacity, vitality index',
  dataSources: DATA_SOURCES.energy,
  pattern: 'wave',
},

// Add to DT_DATA:
energy: generateEnergyData(),
```

---

## Color Reference

Use these for consistency:

```typescript
// Warm colors
'#ef4444'  // Red
'#f97316'  // Orange
'#eab308'  // Yellow
'#fbbf24'  // Amber

// Cool colors
'#10b981'  // Emerald
'#06b6d4'  // Cyan
'#3b82f6'  // Blue
'#0f172a'  // Dark Blue

// Accent colors
'#ec4899'  // Pink
'#a855f7'  // Violet
'#f43f5e'  // Rose
'#f59e0b'  // Amber
```

---

## Quick Add Checklist

For each new DT, add these 3 things to Timeline.tsx:

1. **Add DataSources:**
   ```typescript
   const DATA_SOURCES = {
     // ... existing
     new_dt: [ /* sources */ ],
   }
   ```

2. **Add Generator Function:**
   ```typescript
   function generateNewDTData(): DataPoint[] {
     // ... implementation
   }
   ```

3. **Add to Arrays:**
   ```typescript
   const DIGITAL_TWINS = [
     // ... existing
     { id: 'new_dt', ... }
   ]
   
   const DT_DATA = {
     // ... existing
     new_dt: generateNewDTData(),
   }
   ```

That's it! Run `npm run dev` and you're done.

---

## API Integration Examples

### Fetch from Wearable API

```typescript
useEffect(() => {
  const fetchSleepData = async () => {
    try {
      // Example: Oura Ring API
      const response = await fetch('https://api.ouraring.com/v2/usercollection/daily_sleep', {
        headers: {
          'Authorization': `Bearer ${OURA_API_TOKEN}`,
        }
      });
      const ouraData = await response.json();
      
      // Transform to DataPoint[]
      const points = ouraData.data.map((day: any) => ({
        time: 0,  // Your conversion logic
        value: day.score / 100,
        label: `${day.total_sleep_duration} hrs`
      }));
      
      setSleepData(points);
    } catch (error) {
      console.error('API error:', error);
    }
  };
}, []);
```

### Local JSON File

```typescript
useEffect(() => {
  const loadLocalData = async () => {
    const response = await fetch('/data/sleep-2026-04-26.json');
    const data = await response.json();
    
    // Assumes JSON structure:
    // { data_points: [ { time: 420, value: 0.8 }, ... ] }
    
    const points: DataPoint[] = data.data_points.map((p: any) => ({
      time: p.time,
      value: p.value,
      label: p.label
    }));
    
    setSleepData(points);
  };
}, []);
```
