import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTimeData } from '@/hooks/useTimeData';
import type { DigitalTwin, DataPoint, DataSource } from '@/types';

const DATA_SOURCES: Record<string, DataSource[]> = {
  nervous: [
    { name: 'Apple Watch', icon: '⌚', type: 'wearable' },
    { name: 'Oura Ring', icon: '💍', type: 'wearable' },
    { name: 'EEG Headband', icon: '🧠', type: 'sensor' },
    { name: 'Blood Pressure', icon: '🫀', type: 'sensor' },
  ],
  emotional: [
    { name: 'Journal App', icon: '📓', type: 'app' },
    { name: 'Voice Analysis', icon: '🎙️', type: 'app' },
    { name: 'App Usage', icon: '📱', type: 'app' },
    { name: 'Spotify', icon: '🎵', type: 'integration' },
  ],
  visual: [
    { name: 'Screen Time', icon: '🖥️', type: 'app' },
    { name: 'Ambient Light', icon: '💡', type: 'sensor' },
    { name: 'Eye Tracker', icon: '👁️', type: 'sensor' },
    { name: 'Blue Light', icon: '🔵', type: 'sensor' },
  ],
  activity: [
    { name: 'Toggl Track', icon: '⏱️', type: 'integration' },
    { name: 'RescueTime', icon: '📊', type: 'integration' },
    { name: 'Calendar', icon: '📅', type: 'app' },
    { name: 'GPS Tracker', icon: '📍', type: 'sensor' },
  ],
};

const DIGITAL_TWINS: DigitalTwin[] = [
  {
    id: 'nervous',
    name: 'Nervous System DT',
    shortName: 'nervousSystemDT',
    color: '#10b981',
    pipelineColor: '#10b981',
    description: 'Heart rate variability, stress response, sleep architecture, autonomic balance',
    dataSources: DATA_SOURCES.nervous,
    pattern: 'pulse',
  },
  {
    id: 'emotional',
    name: 'Emotional DT',
    shortName: 'emotionalDT',
    color: '#f43f5e',
    pipelineColor: '#f43f5e',
    description: 'Mood oscillations, anxiety baseline, emotional regulation, affective states',
    dataSources: DATA_SOURCES.emotional,
    pattern: 'wave',
  },
  {
    id: 'visual',
    name: 'Visual DT',
    shortName: 'visualDT',
    color: '#8b5cf6',
    pipelineColor: '#8b5cf6',
    description: 'Screen exposure, light spectrum intake, eye strain accumulation, blink rate',
    dataSources: DATA_SOURCES.visual,
    pattern: 'bars',
  },
  {
    id: 'activity',
    name: 'Activity DT',
    shortName: 'activityDT',
    color: '#f59e0b',
    pipelineColor: '#f59e0b',
    description: 'Time allocation, focus depth, context switching, productivity patterns',
    dataSources: DATA_SOURCES.activity,
    pattern: 'blocks',
  },
];

function generatePulseData(): DataPoint[] {
  const points: DataPoint[] = [];
  for (let m = 0; m < 24 * 60; m += 5) {
    const hour = m / 60;
    // Heart rate pattern: low during sleep, rises in morning, fluctuates during day, drops evening
    let base = 60;
    if (hour < 6) base = 50 + Math.sin(hour * 0.5) * 5; // sleep
    else if (hour < 8) base = 55 + (hour - 6) * 15; // waking up
    else if (hour < 12) base = 75 + Math.sin((hour - 8) * 2) * 10; // morning
    else if (hour < 14) base = 80; // lunch peak
    else if (hour < 18) base = 72 + Math.sin((hour - 14) * 1.5) * 8; // afternoon
    else if (hour < 22) base = 65 - (hour - 18) * 3; // evening wind down
    else base = 55; // sleep
    const noise = (Math.random() - 0.5) * 8;
    const value = Math.max(40, Math.min(120, base + noise));
    points.push({ time: m, value: (value - 40) / 80, intensity: value });
  }
  return points;
}

function generateWaveData(): DataPoint[] {
  const points: DataPoint[] = [];
  for (let m = 0; m < 24 * 60; m += 10) {
    const hour = m / 60;
    // Emotional pattern: circadian rhythm with morning dip, afternoon crash, evening recovery
    const circadian = Math.sin((hour - 6) * Math.PI / 12) * 0.3 + 0.5;
    const ultradian = Math.sin(hour * 3.7) * 0.15;
    const noise = (Math.random() - 0.5) * 0.1;
    let eventDip = 0;
    if (hour > 14 && hour < 15.5) eventDip = -0.3; // post-lunch dip
    if (hour > 9 && hour < 10) eventDip = 0.15; // morning optimism
    const value = Math.max(0, Math.min(1, circadian + ultradian + noise + eventDip));
    points.push({ time: m, value, label: value > 0.7 ? 'positive' : value < 0.3 ? 'low' : 'neutral' });
  }
  return points;
}

function generateBarsData(): DataPoint[] {
  const points: DataPoint[] = [];
  for (let m = 0; m < 24 * 60; m += 15) {
    const hour = m / 60;
    // Screen time: low at night, high during work hours, moderate evening
    let value = 0;
    if (hour >= 8 && hour < 12) value = 0.6 + Math.random() * 0.3;
    else if (hour >= 12 && hour < 13) value = 0.2; // lunch break
    else if (hour >= 13 && hour < 18) value = 0.7 + Math.random() * 0.25;
    else if (hour >= 19 && hour < 23) value = 0.4 + Math.random() * 0.4;
    else if (hour >= 23 || hour < 7) value = Math.random() * 0.1;
    points.push({ time: m, value: Math.min(1, value) });
  }
  return points;
}

function generateBlocksData(): DataPoint[] {
  const points: DataPoint[] = [];
  const sessions = [
    { start: 8 * 60, end: 10 * 60, intensity: 0.9, label: 'Deep Work' },
    { start: 10 * 60, end: 10.5 * 60, intensity: 0.3, label: 'Break' },
    { start: 10.5 * 60, end: 12.5 * 60, intensity: 0.8, label: 'Meetings' },
    { start: 14 * 60, end: 16 * 60, intensity: 0.85, label: 'Coding' },
    { start: 16 * 60, end: 17 * 60, intensity: 0.4, label: 'Admin' },
    { start: 19 * 60, end: 20.5 * 60, intensity: 0.5, label: 'Learning' },
  ];
  for (let m = 0; m < 24 * 60; m += 5) {
    const session = sessions.find((s) => m >= s.start && m < s.end);
    const value = session ? session.intensity + (Math.random() - 0.5) * 0.1 : 0.05;
    points.push({ time: m, value: Math.max(0, Math.min(1, value)), label: session?.label });
  }
  return points;
}

const DT_DATA: Record<string, DataPoint[]> = {
  nervous: generatePulseData(),
  emotional: generateWaveData(),
  visual: generateBarsData(),
  activity: generateBlocksData(),
};

interface TimelineProps {
  width: number;
  height: number;
}

export function Timeline({ width, height }: TimelineProps) {
  const { currentTime, getSunPhases, formatTime, sunData } = useTimeData();
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [selectedDT, setSelectedDT] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [scrubTime, setScrubTime] = useState(currentTime);
  const [mouseY, setMouseY] = useState(0);
  const [showDetail, setShowDetail] = useState(false);

  useEffect(() => {
    if (!isPlaying) setScrubTime(currentTime);
  }, [currentTime, isPlaying]);

  const sunPhases = useMemo(() => getSunPhases(), [getSunPhases]);

  const margin = useMemo(
    () => ({ top: 80, right: 60, bottom: 100, left: 240 }),
    []
  );
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;
  const trackHeight = Math.min(120, chartHeight / DIGITAL_TWINS.length);
  const totalTracksHeight = trackHeight * DIGITAL_TWINS.length;
  const tracksOffset = (chartHeight - totalTracksHeight) / 2;

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (!svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left - margin.left;
      const y = e.clientY - rect.top - margin.top;
      const t = Math.max(0, Math.min(24 * 60, (x / chartWidth) * 24 * 60));
      setHoverTime(t);
      setMouseY(y);
    },
    [chartWidth, margin.left, margin.top]
  );

  const handleMouseLeave = useCallback(() => setHoverTime(null), []);

  const handleClick = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (!svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left - margin.left;
      const t = Math.max(0, Math.min(24 * 60, (x / chartWidth) * 24 * 60));
      setScrubTime(t);
      setIsPlaying(false);
    },
    [chartWidth, margin.left]
  );

  const handleDTClick = useCallback(
    (dtId: string) => {
      if (selectedDT === dtId) {
        setSelectedDT(null);
        setShowDetail(false);
      } else {
        setSelectedDT(dtId);
        setShowDetail(true);
      }
    },
    [selectedDT]
  );

  const displayTime = isPlaying ? currentTime : scrubTime;
  const cursorX = margin.left + (displayTime / (24 * 60)) * chartWidth;

  // Build smooth gradient for sun phases
  const buildSkyGradient = () => {
    const stops: { offset: string; color: string }[] = [];
    sunPhases.forEach((phase) => {
      const startPct = ((phase.start / (24 * 60)) * 100).toFixed(2);
      const endPct = ((phase.end / (24 * 60)) * 100).toFixed(2);
      stops.push({ offset: `${startPct}%`, color: phase.color });
      stops.push({ offset: `${endPct}%`, color: phase.color });
    });
    return stops;
  };

  const skyGradient = buildSkyGradient();

  const getDataVisualization = (dt: DigitalTwin, index: number) => {
    const data = DT_DATA[dt.id];
    if (!data) return null;
    const trackY = margin.top + tracksOffset + index * trackHeight;
    const innerHeight = trackHeight - 30;
    const baseY = trackY + 25;

    switch (dt.pattern) {
      case 'pulse': {
        // Heart rate style - line chart with area fill
        const points = data.map((d) => {
          const x = margin.left + (d.time / (24 * 60)) * chartWidth;
          const y = baseY + innerHeight - d.value * innerHeight;
          return `${x},${y}`;
        }).join(' ');
        const areaPoints = `${margin.left},${baseY + innerHeight} ${points} ${margin.left + chartWidth},${baseY + innerHeight}`;
        return (
          <g key={`viz-${dt.id}`}>
            <polygon points={areaPoints} fill={dt.color} opacity="0.15" />
            <polyline points={points} fill="none" stroke={dt.color} strokeWidth="2" opacity="0.8" />
            {data.filter((_, i) => i % 12 === 0).map((d, i) => (
              <circle
                key={`pt-${i}`}
                cx={margin.left + (d.time / (24 * 60)) * chartWidth}
                cy={baseY + innerHeight - d.value * innerHeight}
                r="3"
                fill={dt.color}
                opacity="0.6"
              />
            ))}
          </g>
        );
      }
      case 'wave': {
        // Smooth wave with gradient
        const pathD = data.reduce((acc, d, i) => {
          const x = margin.left + (d.time / (24 * 60)) * chartWidth;
          const y = baseY + innerHeight - d.value * innerHeight;
          return acc + (i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`);
        }, '');
        const areaD = pathD + ` L ${margin.left + chartWidth} ${baseY + innerHeight} L ${margin.left} ${baseY + innerHeight} Z`;
        return (
          <g key={`viz-${dt.id}`}>
            <defs>
              <linearGradient id={`grad-${dt.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={dt.color} stopOpacity="0.3" />
                <stop offset="100%" stopColor={dt.color} stopOpacity="0.05" />
              </linearGradient>
            </defs>
            <path d={areaD} fill={`url(#grad-${dt.id})`} />
            <path d={pathD} fill="none" stroke={dt.color} strokeWidth="2.5" opacity="0.9" />
          </g>
        );
      }
      case 'bars': {
        // Screen time bars
        return (
          <g key={`viz-${dt.id}`}>
            {data.map((d, i) => {
              const x = margin.left + (d.time / (24 * 60)) * chartWidth;
              const barW = (chartWidth / (24 * 4)) * 0.7;
              const h = d.value * innerHeight;
              return (
                <rect
                  key={`bar-${i}`}
                  x={x - barW / 2}
                  y={baseY + innerHeight - h}
                  width={barW}
                  height={h}
                  rx="3"
                  fill={dt.color}
                  opacity={hoverTime !== null && Math.abs(hoverTime - d.time) < 30 ? 1 : 0.6}
                />
              );
            })}
          </g>
        );
      }
      case 'blocks': {
        // Activity blocks
        const pathD = data.reduce((acc, d, i) => {
          const x = margin.left + (d.time / (24 * 60)) * chartWidth;
          const y = baseY + innerHeight - d.value * innerHeight;
          return acc + (i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`);
        }, '');
        return (
          <g key={`viz-${dt.id}`}>
            <path d={pathD} fill="none" stroke={dt.color} strokeWidth="20" strokeLinecap="butt" opacity="0.3" />
            <path d={pathD} fill="none" stroke={dt.color} strokeWidth="3" opacity="0.9" />
            {data.filter((d) => d.label && d.value > 0.5).map((d, i) => (
              <g key={`lbl-${i}`}>
                <rect
                  x={margin.left + (d.time / (24 * 60)) * chartWidth - 30}
                  y={baseY - 5}
                  width="60"
                  height="18"
                  rx="4"
                  fill="#1e293b"
                  stroke={dt.color}
                  strokeWidth="1"
                  opacity="0.9"
                />
                <text
                  x={margin.left + (d.time / (24 * 60)) * chartWidth}
                  y={baseY + 7}
                  textAnchor="middle"
                  fontSize="9"
                  fill="white"
                >
                  {d.label}
                </text>
              </g>
            ))}
          </g>
        );
      }
      default:
        return null;
    }
  };

  const getPipelineVisualization = (dt: DigitalTwin, index: number) => {
    const trackY = margin.top + tracksOffset + index * trackHeight;
    const centerY = trackY + trackHeight / 2;
    const leftX = margin.left + 20;
    const rightX = margin.left + chartWidth - 20;

    return (
      <g key={`pipes-${dt.id}`}>
        {dt.dataSources.map((source, i) => {
          const sourceY = trackY + 20 + i * ((trackHeight - 40) / Math.max(1, dt.dataSources.length - 1));
          const sourceX = leftX + i * 30;
          const midX1 = sourceX + (rightX - sourceX) * 0.3;
          const midX2 = sourceX + (rightX - sourceX) * 0.7;
          const pathD = `M ${sourceX} ${sourceY} C ${midX1} ${sourceY}, ${midX2} ${centerY}, ${rightX} ${centerY}`;

          return (
            <g key={`pipe-${dt.id}-${i}`}>
              {/* Pipeline path */}
              <path
                d={pathD}
                fill="none"
                stroke={dt.pipelineColor}
                strokeWidth="1.5"
                opacity="0.25"
              />
              {/* Animated flow dot */}
              <circle r="3" fill={dt.pipelineColor} opacity="0.8">
                <animateMotion dur={`${2 + i * 0.5}s`} repeatCount="indefinite" path={pathD} />
              </circle>
              {/* Source node */}
              <circle cx={sourceX} cy={sourceY} r="5" fill="#0f172a" stroke={dt.pipelineColor} strokeWidth="1.5" />
              <text x={sourceX} y={sourceY - 10} textAnchor="middle" fontSize="8" fill="#94a3b8">
                {source.icon}
              </text>
              {/* Source label on hover */}
              {hoverTime !== null && (
                <text x={sourceX} y={sourceY + 18} textAnchor="middle" fontSize="7" fill="#64748b">
                  {source.name}
                </text>
              )}
            </g>
          );
        })}
        {/* DT node on the right */}
        <circle cx={rightX + 15} cy={centerY} r="8" fill={dt.pipelineColor} opacity="0.3" />
        <circle cx={rightX + 15} cy={centerY} r="4" fill={dt.pipelineColor} />
      </g>
    );
  };

  const selectedDTData = useMemo(() => {
    if (!selectedDT) return null;
    return {
      dt: DIGITAL_TWINS.find((d) => d.id === selectedDT)!,
      data: DT_DATA[selectedDT],
      currentValue: DT_DATA[selectedDT].find((d) => Math.abs(d.time - displayTime) < 15)?.value ?? 0,
    };
  }, [selectedDT, displayTime]);

  return (
    <div className="relative w-full h-full bg-[#030712] overflow-hidden select-none">
      {/* Sky gradient background */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background: `linear-gradient(to right, ${skyGradient.map((s) => `${s.color} ${s.offset}`).join(', ')})`,
        }}
      />

      {/* Header */}
      <div className="absolute top-0 left-0 right-0 h-16 flex items-center justify-between px-8 z-30 bg-[#030712]/60 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center gap-4">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/30 flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48 2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48 2.83-2.83" />
            </svg>
          </div>
          <div>
            <h1 className="text-white font-semibold text-sm tracking-wide">Digital Twins Timeline</h1>
            <p className="text-slate-500 text-xs flex items-center gap-2">
              <span>Basel, CH</span>
              <span className="w-1 h-1 rounded-full bg-slate-600" />
              <span className="text-emerald-400">{formatTime(displayTime)}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-slate-400 text-xs">Live Pipeline</span>
          </div>
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs flex items-center justify-center transition-colors border border-white/10"
          >
            {isPlaying ? '⏸' : '▶'}
          </button>
        </div>
      </div>

      <svg
        ref={svgRef}
        width={width}
        height={height}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        className="cursor-crosshair relative z-10"
      >
        <defs>
          <filter id="softGlow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="cursorGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="white" stopOpacity="0.1" />
            <stop offset="100%" stopColor="white" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Sun phase subtle strips */}
        {sunPhases.map((phase, i) => {
          const x1 = margin.left + (phase.start / (24 * 60)) * chartWidth;
          const x2 = margin.left + (phase.end / (24 * 60)) * chartWidth;
          return (
            <rect key={`phase-bg-${i}`} x={x1} y={margin.top} width={x2 - x1} height={chartHeight} fill={phase.color} opacity="0.06" />
          );
        })}

        {/* Sun markers */}
        <g transform={`translate(${margin.left + (sunData.sunrise / (24 * 60)) * chartWidth}, ${margin.top + 15})`}>
          <text textAnchor="middle" fontSize="18">☀️</text>
          <text y="20" textAnchor="middle" fontSize="9" fill="#fbbf24" fontWeight="500">{formatTime(sunData.sunrise)}</text>
        </g>
        <g transform={`translate(${margin.left + (sunData.sunset / (24 * 60)) * chartWidth}, ${margin.top + 15})`}>
          <text textAnchor="middle" fontSize="18">🌅</text>
          <text y="20" textAnchor="middle" fontSize="9" fill="#fbbf24" fontWeight="500">{formatTime(sunData.sunset)}</text>
        </g>
        <g transform={`translate(${margin.left + ((sunData.nauticalDawn) / (24 * 60)) * chartWidth}, ${margin.top + 15})`}>
          <text textAnchor="middle" fontSize="14">🌙</text>
        </g>
        <g transform={`translate(${margin.left + ((sunData.nauticalDusk) / (24 * 60)) * chartWidth}, ${margin.top + 15})`}>
          <text textAnchor="middle" fontSize="14">🌙</text>
        </g>

        {/* Hour grid */}
        {Array.from({ length: 25 }, (_, i) => {
          const x = margin.left + (i / 24) * chartWidth;
          return (
            <g key={`hour-${i}`}>
              <line x1={x} y1={margin.top} x2={x} y2={margin.top + chartHeight} stroke="white" strokeOpacity="0.04" strokeWidth="1" />
              <text x={x} y={margin.top + chartHeight + 28} textAnchor="middle" fontSize="10" fill="#475569" fontFamily="monospace">
                {`${i.toString().padStart(2, '0')}h`}
              </text>
            </g>
          );
        })}

        {/* DT Tracks */}
        {DIGITAL_TWINS.map((dt, i) => {
          const trackY = margin.top + tracksOffset + i * trackHeight;
          const isHovered = hoverTime !== null && mouseY >= trackY - margin.top && mouseY < trackY - margin.top + trackHeight;
          const isSelected = selectedDT === dt.id;

          return (
            <g key={`track-${dt.id}`}>
              {/* Track background highlight */}
              {(isHovered || isSelected) && (
                <rect
                  x={margin.left - 10}
                  y={trackY - 5}
                  width={chartWidth + 20}
                  height={trackHeight}
                  rx="8"
                  fill={dt.color}
                  opacity="0.05"
                  stroke={dt.color}
                  strokeOpacity="0.2"
                  strokeWidth="1"
                />
              )}

              {/* Pipelines */}
              {getPipelineVisualization(dt, i)}

              {/* Data visualization */}
              {getDataVisualization(dt, i)}

              {/* DT Label */}
              <g transform={`translate(${margin.left - 24}, ${trackY + trackHeight / 2})`}>
                <text x="0" y="-6" textAnchor="end" fontSize="13" fontWeight="600" fill={dt.color} fontFamily="monospace">
                  {dt.shortName}
                </text>
                <text x="0" y="10" textAnchor="end" fontSize="9" fill="#475569" fontFamily="sans-serif">
                  {dt.description.length > 35 ? dt.description.slice(0, 35) + '...' : dt.description}
                </text>
              </g>

              {/* Clickable track area */}
              <rect
                x={margin.left}
                y={trackY}
                width={chartWidth}
                height={trackHeight}
                fill="transparent"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDTClick(dt.id);
                }}
                className="cursor-pointer"
              />
            </g>
          );
        })}

        {/* Time cursor */}
        <line
          x1={cursorX}
          y1={margin.top - 5}
          x2={cursorX}
          y2={margin.top + chartHeight + 5}
          stroke="white"
          strokeWidth="1.5"
          strokeOpacity="0.3"
          strokeDasharray="6 4"
        />
        <rect x={cursorX - 30} y={margin.top + chartHeight + 35} width="60" height="22" rx="6" fill="#0f172a" stroke="white" strokeOpacity="0.1" />
        <text x={cursorX} y={margin.top + chartHeight + 50} textAnchor="middle" fontSize="12" fontWeight="600" fill="white" fontFamily="monospace">
          {formatTime(displayTime)}
        </text>
        <g transform={`translate(${cursorX}, ${margin.top - 25})`}>
          <polygon points="-5,-6 5,-6 0,0" fill="#ef4444" />
          <text y="-10" textAnchor="middle" fontSize="9" fill="#ef4444" fontWeight="600">
            {isPlaying ? 'LIVE' : 'PAUSED'}
          </text>
        </g>

        {/* Hover cursor */}
        {hoverTime !== null && (
          <g>
            <line
              x1={margin.left + (hoverTime / (24 * 60)) * chartWidth}
              y1={margin.top}
              x2={margin.left + (hoverTime / (24 * 60)) * chartWidth}
              y2={margin.top + chartHeight}
              stroke="white"
              strokeWidth="1"
              strokeOpacity="0.15"
              strokeDasharray="3 3"
            />
            <text
              x={margin.left + (hoverTime / (24 * 60)) * chartWidth}
              y={margin.top - 12}
              textAnchor="middle"
              fontSize="10"
              fill="white"
              fontWeight="500"
              fontFamily="monospace"
            >
              {formatTime(hoverTime)}
            </text>
          </g>
        )}
      </svg>

      {/* Bottom legend */}
      <div className="absolute bottom-4 left-8 right-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {sunPhases
            .filter((p, i, arr) => arr.findIndex((a) => a.name === p.name) === i)
            .map((phase) => (
              <div key={phase.name} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: phase.color, opacity: 0.6 }} />
                <span className="text-slate-500 text-[10px]">{phase.name}</span>
              </div>
            ))}
        </div>
        <div className="flex items-center gap-2">
          {DIGITAL_TWINS.map((dt) => (
            <button
              key={dt.id}
              onClick={() => handleDTClick(dt.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all text-[11px] ${
                selectedDT === dt.id
                  ? 'bg-white/10 text-white border border-white/10'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
              }`}
            >
              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: dt.color }} />
              {dt.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Detail panel */}
      <AnimatePresence>
        {showDetail && selectedDTData && (
          <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute right-6 top-20 bottom-20 w-80 bg-[#0f172a]/95 backdrop-blur-xl border border-white/10 rounded-2xl p-5 z-40 shadow-2xl overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${selectedDTData.dt.color}20` }}>
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: selectedDTData.dt.color }} />
                </div>
                <div>
                  <h2 className="text-white font-semibold text-sm">{selectedDTData.dt.name}</h2>
                  <p className="text-slate-500 text-xs">{selectedDTData.dt.description}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowDetail(false);
                  setSelectedDT(null);
                }}
                className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Current value */}
            <div className="mb-5 p-4 rounded-xl bg-white/5 border border-white/5">
              <div className="text-slate-500 text-xs mb-1">Current Activity Level</div>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-bold text-white">{Math.round(selectedDTData.currentValue * 100)}%</span>
                <span className="text-slate-500 text-xs mb-1">at {formatTime(displayTime)}</span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${selectedDTData.currentValue * 100}%`, backgroundColor: selectedDTData.dt.color }}
                />
              </div>
            </div>

            {/* Data sources */}
            <div className="mb-5">
              <h3 className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-3">Data Sources</h3>
              <div className="space-y-2">
                {selectedDTData.dt.dataSources.map((source) => (
                  <div key={source.name} className="flex items-center gap-3 p-2.5 rounded-lg bg-white/5 hover:bg-white/8 transition-colors">
                    <span className="text-lg">{source.icon}</span>
                    <div className="flex-1">
                      <div className="text-white text-xs font-medium">{source.name}</div>
                      <div className="text-slate-500 text-[10px] capitalize">{source.type}</div>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-emerald-500 text-[10px]">Active</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Mini chart */}
            <div>
              <h3 className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-3">24h Overview</h3>
              <svg width="270" height="80" viewBox={`0 0 270 80`}>
                {selectedDTData.dt.pattern === 'pulse' && (
                  <>
                    {selectedDTData.data.slice(0, -1).map((d, i) => {
                      const x = (d.time / (24 * 60)) * 270;
                      const next = selectedDTData.data[i + 1];
                      const nextX = (next.time / (24 * 60)) * 270;
                      const y = 75 - d.value * 60;
                      const nextY = 75 - next.value * 60;
                      return (
                        <line key={`l-${i}`} x1={x} y1={y} x2={nextX} y2={nextY} stroke={selectedDTData.dt.color} strokeWidth="1.5" opacity="0.7" />
                      );
                    })}
                  </>
                )}
                {selectedDTData.dt.pattern === 'wave' && (
                  <>
                    <polyline
                      points={selectedDTData.data.map((d) => `${(d.time / (24 * 60)) * 270},${75 - d.value * 60}`).join(' ')}
                      fill="none"
                      stroke={selectedDTData.dt.color}
                      strokeWidth="2"
                      opacity="0.8"
                    />
                  </>
                )}
                {(selectedDTData.dt.pattern === 'bars' || selectedDTData.dt.pattern === 'blocks') && (
                  <>
                    {selectedDTData.data.map((d, i) => {
                      const x = (d.time / (24 * 60)) * 270;
                      const w = 270 / selectedDTData.data.length * 0.8;
                      const h = d.value * 60;
                      return <rect key={`r-${i}`} x={x - w / 2} y={75 - h} width={w} height={h} rx="2" fill={selectedDTData.dt.color} opacity="0.6" />;
                    })}
                  </>
                )}
                {/* Current time indicator on mini chart */}
                <line
                  x1={(displayTime / (24 * 60)) * 270}
                  y1="0"
                  x2={(displayTime / (24 * 60)) * 270}
                  y2="80"
                  stroke="white"
                  strokeWidth="1"
                  strokeDasharray="3 2"
                  opacity="0.5"
                />
              </svg>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
