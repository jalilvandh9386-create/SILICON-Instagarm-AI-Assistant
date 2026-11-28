import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Instagram, MessageCircle, Sparkles } from 'lucide-react';
import type { AppRoute, InstagramConnectionStatus } from '../../types';

interface SiliconAICoreProps {
  readinessPercent: number;
  assistantName: string;
  isAssistantActive: boolean;
  instagramStatus: InstagramConnectionStatus;
  onNavigate?: (route: AppRoute) => void;
  compact?: boolean;
}

interface CoreNode {
  id: 'dm' | 'story' | 'tone' | 'knowledge';
  label: string;
  detail: string;
  route: AppRoute;
  positionClass: string;
  Icon: React.FC<{ size?: number; className?: string }>;
}

const CORE_NODES: CoreNode[] = [
  {
    id: 'dm',
    label: 'دایرکت اینستاگرام',
    detail: 'پاسخ‌گویی آنی و محترمانه در پیام‌های مستقیم',
    route: 'instagram',
    positionClass: 'top-[6%] right-[12%]',
    Icon: Instagram,
  },
  {
    id: 'story',
    label: 'واکنش به استوری',
    detail: 'تبدیل ریپلای‌های استوری به گفتگوی هدفمند',
    route: 'instagram',
    positionClass: 'bottom-[12%] right-[6%]',
    Icon: MessageCircle,
  },
  {
    id: 'tone',
    label: 'شخصیت و لحن',
    detail: 'تنظیم رسمیت، صمیمیت و شیوه بیان دستیار',
    route: 'personality',
    positionClass: 'top-[12%] left-[6%]',
    Icon: Sparkles,
  },
  {
    id: 'knowledge',
    label: 'حافظه کسب‌وکار',
    detail: 'پاسخ دقیق بر پایه محصولات، قوانین و سوالات متداول',
    route: 'business',
    positionClass: 'bottom-[8%] left-[12%]',
    Icon: BookOpen,
  },
];

function toPersianDigits(num: number): string {
  const map = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(num).replace(/\d/g, (d) => map[Number(d)]);
}

export const SiliconAICore: React.FC<SiliconAICoreProps> = ({
  readinessPercent,
  assistantName,
  isAssistantActive,
  instagramStatus,
  onNavigate,
  compact = false,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);
  const [activeNodeId, setActiveNodeId] = useState<CoreNode['id'] | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(media.matches);
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || reducedMotion) {
      if (el) {
        el.style.setProperty('--px', '0');
        el.style.setProperty('--py', '0');
      }
      return;
    }

    let isRunning = true;
    const tick = () => {
      if (!isRunning) return;
      const cur = currentRef.current;
      const tgt = targetRef.current;
      cur.x += (tgt.x - cur.x) * 0.1;
      cur.y += (tgt.y - cur.y) * 0.1;

      el.style.setProperty('--px', cur.x.toFixed(4));
      el.style.setProperty('--py', cur.y.toFixed(4));

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      isRunning = false;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [reducedMotion]);

  const updatePointer = (clientX: number, clientY: number) => {
    if (reducedMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((clientY - rect.top) / rect.height) * 2 - 1;
    targetRef.current = {
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    };
  };

  const resetPointer = () => {
    targetRef.current = { x: 0, y: 0 };
  };

  const activeNode = CORE_NODES.find((n) => n.id === activeNodeId) ?? null;

  // Progress arc geometry for inner core ring
  const ringRadius = 92;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset =
    ringCircumference - (Math.max(0, Math.min(100, readinessPercent)) / 100) * ringCircumference;

  return (
    <div
      ref={stageRef}
      onPointerMove={(e) => updatePointer(e.clientX, e.clientY)}
      onPointerLeave={resetPointer}
      onTouchStart={(e) => {
        if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      }}
      onTouchMove={(e) => {
        if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      }}
      onTouchEnd={resetPointer}
      style={
        {
          '--px': '0',
          '--py': '0',
          perspective: '1100px',
          touchAction: 'pan-y',
        } as React.CSSProperties
      }
      className={`relative mx-auto select-none flex items-center justify-center ${
        compact ? 'w-[280px] h-[280px]' : 'w-[310px] h-[310px] sm:w-[390px] sm:h-[390px] xl:w-[420px] xl:h-[420px]'
      }`}
    >
      {/* Layer 0: Deep atmospheric aura — subtle lavender, dusty rose & champagne gold glow */}
      <div
        aria-hidden="true"
        style={{
          transform:
            'translate3d(calc(var(--px) * -10px), calc(var(--py) * -10px), 0)',
        }}
        className="absolute inset-4 rounded-full pointer-events-none transition-opacity duration-300"
      >
        <div
          className="w-full h-full rounded-full opacity-85"
          style={{
            background:
              'radial-gradient(circle at 38% 35%, rgba(183, 231, 208, 0.48) 0%, rgba(101, 198, 160, 0.28) 42%, rgba(35, 148, 119, 0.16) 68%, transparent 76%)',
            filter: 'blur(26px)',
          }}
        />
      </div>

      {/* 3D Tilt Wrapper */}
      <div
        style={{
          transformStyle: 'preserve-3d',
          transform:
            'rotateY(calc(var(--px) * 9deg)) rotateX(calc(var(--py) * -9deg))',
        }}
        className="relative w-full h-full flex items-center justify-center"
      >
        {/* Layer 1: Outer Orbital Telemetry Track & Subtle Radial Labels (like the reference outer ring) */}
        <div
          aria-hidden="true"
          style={{
            transform:
              'translate3d(calc(var(--px) * 6px), calc(var(--py) * 6px), -20px)',
          }}
          className="absolute inset-0 pointer-events-none"
        >
          <svg viewBox="0 0 420 420" className="w-full h-full overflow-visible">
            <defs>
              <linearGradient id="silicon-outer-ring" x1="0" y1="0" x2="420" y2="420">
                <stop offset="0%" stopColor="rgba(255,255,255,0.75)" />
                <stop offset="50%" stopColor="rgba(197,164,103,0.55)" />
                <stop offset="100%" stopColor="rgba(24,30,52,0.22)" />
              </linearGradient>
            </defs>
            <circle
              cx="210"
              cy="210"
              r="186"
              fill="none"
              stroke="url(#silicon-outer-ring)"
              strokeWidth="1"
            />
            <circle
              cx="210"
              cy="210"
              r="166"
              fill="none"
              stroke="rgba(255, 255, 255, 0.48)"
              strokeWidth="0.9"
              strokeDasharray="3 7"
            />
          </svg>

          {/* Clean unboxed radial ring labels echoing the reference image */}
          {!compact && (
            <>
              <span className="absolute top-1.5 left-1/2 -translate-x-1/2 text-[10px] font-medium text-[#4A516B] tracking-wide whitespace-nowrap">
                دایرکت هوشمند
              </span>
              <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 text-[10px] font-medium text-[#4A516B] tracking-wide whitespace-nowrap">
                پاسخ ۲۴ ساعته
              </span>
              <span className="hidden sm:block absolute top-1/2 -right-3 -translate-y-1/2 text-[10px] font-medium text-[#4A516B] whitespace-nowrap">
                لحن برند
              </span>
              <span className="hidden sm:block absolute top-1/2 -left-3 -translate-y-1/2 text-[10px] font-medium text-[#4A516B] whitespace-nowrap">
                دانش کسب‌وکار
              </span>
            </>
          )}
        </div>

        {/* Layer 2: Multi-layered Glassmorphic Communication Wreath & Synaptic Filaments */}
        <div
          aria-hidden="true"
          style={{
            transform:
              'translate3d(calc(var(--px) * 14px), calc(var(--py) * 14px), 18px)',
          }}
          className="absolute inset-5 pointer-events-none"
        >
          <svg viewBox="0 0 380 380" className="w-full h-full">
            <defs>
              <linearGradient id="petal-lavender" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgba(255, 253, 250, 0.84)" />
                <stop offset="50%" stopColor="rgba(189, 179, 217, 0.65)" />
                <stop offset="100%" stopColor="rgba(24, 30, 52, 0.16)" />
              </linearGradient>
              <linearGradient id="petal-rose" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="rgba(255, 252, 250, 0.85)" />
                <stop offset="55%" stopColor="rgba(217, 172, 181, 0.68)" />
                <stop offset="100%" stopColor="rgba(197, 164, 103, 0.35)" />
              </linearGradient>
              <linearGradient id="petal-champagne" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(223, 198, 148, 0.72)" />
                <stop offset="100%" stopColor="rgba(255, 253, 250, 0.88)" />
              </linearGradient>
              <linearGradient id="filament-teal" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgba(59, 107, 112, 0.55)" />
                <stop offset="100%" stopColor="rgba(197, 164, 103, 0.65)" />
              </linearGradient>
            </defs>

            {/* Slow rotating geometric message planes wreath */}
            <g className={reducedMotion ? '' : 'animate-orbit-slow origin-center'} style={{ transformOrigin: '190px 190px' }}>
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle, idx) => {
                const fill =
                  idx % 3 === 0
                    ? 'url(#petal-lavender)'
                    : idx % 3 === 1
                    ? 'url(#petal-rose)'
                    : 'url(#petal-champagne)';
                const rx = idx % 2 === 0 ? 34 : 26;
                const ry = idx % 2 === 0 ? 15 : 12;
                const dist = idx % 2 === 0 ? 124 : 114;
                return (
                  <g key={angle} transform={`rotate(${angle} 190 190)`}>
                    <rect
                      x={190 - rx}
                      y={190 - dist - ry}
                      width={rx * 2}
                      height={ry * 2}
                      rx={ry}
                      fill={fill}
                      stroke="rgba(255, 255, 255, 0.72)"
                      strokeWidth="0.9"
                      opacity={0.86}
                    />
                  </g>
                );
              })}
            </g>

            {/* Counter-rotating fine crystalline message facets */}
            <g className={reducedMotion ? '' : 'animate-orbit-reverse origin-center'} style={{ transformOrigin: '190px 190px' }}>
              {[15, 75, 135, 195, 255, 315].map((angle) => (
                <g key={angle} transform={`rotate(${angle} 190 190)`}>
                  <path
                    d="M182 50 Q190 42 198 50 L204 68 Q190 74 176 68 Z"
                    fill="rgba(255, 253, 250, 0.54)"
                    stroke="rgba(255, 255, 255, 0.85)"
                    strokeWidth="0.8"
                  />
                  {/* Subtle message line motif inside facet */}
                  <line
                    x1="184"
                    y1="57"
                    x2="196"
                    y2="57"
                    stroke="rgba(24, 30, 52, 0.35)"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                </g>
              ))}
            </g>

            {/* Synaptic Bezier filaments connecting outer nodes to core */}
            <path
              d="M190 190 C 240 155, 275 110, 305 76"
              fill="none"
              stroke={activeNodeId === 'dm' ? '#181E34' : 'url(#filament-teal)'}
              strokeWidth={activeNodeId === 'dm' ? '1.8' : '1.1'}
              strokeDasharray="4 4"
            />
            <path
              d="M190 190 C 250 215, 285 255, 314 296"
              fill="none"
              stroke={activeNodeId === 'story' ? '#181E34' : 'url(#filament-teal)'}
              strokeWidth={activeNodeId === 'story' ? '1.8' : '1.1'}
              strokeDasharray="4 4"
            />
            <path
              d="M190 190 C 135 155, 95 115, 68 82"
              fill="none"
              stroke={activeNodeId === 'tone' ? '#181E34' : 'url(#filament-teal)'}
              strokeWidth={activeNodeId === 'tone' ? '1.8' : '1.1'}
              strokeDasharray="4 4"
            />
            <path
              d="M190 190 C 138 220, 102 260, 74 300"
              fill="none"
              stroke={activeNodeId === 'knowledge' ? '#181E34' : 'url(#filament-teal)'}
              strokeWidth={activeNodeId === 'knowledge' ? '1.8' : '1.1'}
              strokeDasharray="4 4"
            />
          </svg>
        </div>

        {/* Layer 3: Central Luminous Frosted Glass Core Disc */}
        <div
          style={{
            transform:
              'translate3d(calc(var(--px) * 20px), calc(var(--py) * 20px), 42px)',
          }}
          className={`relative rounded-full flex items-center justify-center shadow-[0_24px_48px_-14px_rgba(24,30,52,0.22),inset_0_2px_4px_rgba(255,255,255,0.88)] border border-white/80 backdrop-blur-2xl ${
            compact ? 'w-[152px] h-[152px]' : 'w-[196px] h-[196px] sm:w-[216px] sm:h-[216px]'
          }`}
        >
          {/* Dynamic gradient surface & moving specular sheen */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full overflow-hidden pointer-events-none"
            style={{
              background:
                'linear-gradient(145deg, rgba(255, 255, 255, 0.96) 0%, rgba(237, 245, 239, 0.92) 52%, rgba(183, 231, 208, 0.78) 100%)',
            }}
          >
            <div
              className="absolute -inset-6 opacity-75"
              style={{
                transform:
                  'translate3d(calc(var(--px) * -18px), calc(var(--py) * -18px), 0)',
                background:
                  'radial-gradient(circle at 35% 28%, rgba(255, 255, 255, 0.92) 0%, rgba(223, 198, 148, 0.25) 35%, transparent 65%)',
              }}
            />
          </div>

          {/* Inner Readiness Arc SVG */}
          <svg
            viewBox="0 0 216 216"
            className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
            aria-hidden="true"
          >
            <circle
              cx="108"
              cy="108"
              r={ringRadius}
              fill="none"
              stroke="rgba(24, 30, 52, 0.08)"
              strokeWidth="3.5"
            />
            <circle
              cx="108"
              cy="108"
              r={ringRadius}
              fill="none"
              stroke={isAssistantActive ? '#239477' : '#103B2E'}
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-[stroke-dashoffset] duration-700 ease-out"
            />
          </svg>

          {/* Core Readout */}
          <div className="relative z-10 text-center px-5 space-y-1">
            {activeNode ? (
              <div className="space-y-1 animate-page-enter">
                <p className="text-[11px] font-semibold text-[#3B6B70]">{activeNode.label}</p>
                <p className="text-xs text-[#181E34] leading-relaxed font-medium">
                  {activeNode.detail}
                </p>
              </div>
            ) : (
              <>
                <div className="text-4xl sm:text-[44px] font-bold tracking-tight text-[#181E34] tabular-nums leading-none">
                  {toPersianDigits(readinessPercent)}٪
                </div>
                <p className="text-xs font-semibold text-[#181E34]/85 pt-1">
                  {isAssistantActive
                    ? `دستیار «${assistantName}» فعال`
                    : instagramStatus === 'connected'
                    ? 'آماده فعال‌سازی'
                    : 'آمادگی راه‌اندازی'}
                </p>
                {!compact && (
                  <p className="text-[11px] text-[#4A516B]">
                    هسته ارتباطی سیلیکون
                  </p>
                )}
              </>
            )}
          </div>
        </div>

        {/* Layer 4: Interactive Connected Communication Nodes */}
        {!compact &&
          CORE_NODES.map((node) => {
            const Icon = node.Icon;
            const isActive = activeNodeId === node.id;
            return (
              <button
                key={node.id}
                type="button"
                onMouseEnter={() => setActiveNodeId(node.id)}
                onMouseLeave={() => setActiveNodeId(null)}
                onFocus={() => setActiveNodeId(node.id)}
                onBlur={() => setActiveNodeId(null)}
                onClick={() => onNavigate?.(node.route)}
                style={{
                  transform:
                    'translate3d(calc(var(--px) * 26px), calc(var(--py) * 26px), 56px)',
                }}
                aria-label={`${node.label}: ${node.detail}`}
                className={`absolute ${node.positionClass} z-20 group flex items-center gap-2 px-3 py-2 rounded-2xl border transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-[#103B2E] text-white border-[#103B2E] shadow-[0_12px_26px_-10px_rgba(7,31,24,0.35)] scale-105'
                    : 'bg-white/92 text-[#222D28] border-[#103B2E]/10 shadow-[0_10px_24px_-10px_rgba(7,31,24,0.16)] hover:bg-[#EDF5EF] hover:scale-105'
                }`}
              >
                <Icon
                  size={15}
                  className={isActive ? 'text-[#DFC694]' : 'text-[#3B6B70]'}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold whitespace-nowrap">{node.label}</span>
              </button>
            );
          })}
      </div>
    </div>
  );
};
