import React, {useEffect, useRef, useState} from 'react';
import {motion, useScroll, useSpring} from 'framer-motion';
import {ServiceIcon} from './AutomotiveIcons';
import type {ServiceIconKey} from '../data/galsonData';
import {ChevronLeft, ChevronRight} from 'lucide-react';

export function ScrollProgressBar() {
  const {scrollYProgress} = useScroll();
  const scaleX = useSpring(scrollYProgress, {stiffness: 180, damping: 28, restDelta: 0.001});
  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] bg-[#E40000] origin-left z-[60] pointer-events-none"
      style={{scaleX}}
    />
  );
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackIcon = 'engine',
  fallbackTitle = 'Galson Auto & Body',
  loading = 'lazy',
  objectPosition,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: ServiceIconKey;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
  objectPosition?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#16161A] text-[#858D96] border border-[#C4CBD1]/10 ${className}`}
        role="img"
        aria-label={alt}
      >
        <ServiceIcon name={fallbackIcon} className="w-10 h-10 text-[#C4CBD1]/50 mb-3" />
        <span className="text-xs tracking-wide text-[#C4CBD1]/70">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={objectPosition ? {objectPosition} : undefined}
      className={className}
    />
  );
}

export function MagneticButton({
  children,
  className = '',
  onClick,
  type = 'button',
  disabled = false,
  ariaLabel,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  ariaLabel?: string;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [offset, setOffset] = useState({x: 0, y: 0});

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || !ref.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
    const y = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
    setOffset({x: Math.max(-6, Math.min(6, x)), y: Math.max(-4, Math.min(4, y))});
  };

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={() => setOffset({x: 0, y: 0})}
      style={{transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`}}
      className={`transition-transform duration-150 ease-out ${className}`}
    >
      {children}
    </button>
  );
}

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel = 'Prep Bay · Damage Assessment',
  afterLabel = 'Downdraft Booth · PPG Refinish',
}: {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [viewMode, setViewMode] = useState<'slider' | 'side-by-side'>('slider');

  const updateFromClientX = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, pct)));
  };

  useEffect(() => {
    if (!dragging) return;
    const handleMove = (e: PointerEvent) => updateFromClientX(e.clientX);
    const handleUp = () => setDragging(false);
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [dragging]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center p-1 bg-[#16161A] border border-[#C4CBD1]/12 rounded-md">
          <button
            type="button"
            onClick={() => setViewMode('slider')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              viewMode === 'slider'
                ? 'bg-[#E40000] text-[#F5F7FA]'
                : 'text-[#858D96] hover:text-[#F5F7FA]'
            }`}
          >
            Interactive Comparison
          </button>
          <button
            type="button"
            onClick={() => setViewMode('side-by-side')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              viewMode === 'side-by-side'
                ? 'bg-[#E40000] text-[#F5F7FA]'
                : 'text-[#858D96] hover:text-[#F5F7FA]'
            }`}
          >
            Side-by-Side
          </button>
        </div>
        <p className="text-xs text-[#858D96]">
          Illustrative AI-generated demonstration scenes — not actual customer repair records.
        </p>
      </div>

      {viewMode === 'side-by-side' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <figure className="relative aspect-[16/9] overflow-hidden rounded-lg border border-[#C4CBD1]/12 bg-[#16161A]">
            <ResilientImage
              src={beforeSrc}
              alt="Illustrative example showing front fender collision damage in a prep bay"
              className="w-full h-full object-cover"
              fallbackIcon="collision"
              fallbackTitle="Damage Assessment"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D0D0F]/90 via-[#0D0D0F]/35 to-transparent p-4">
              <figcaption className="text-xs font-medium text-[#F5F7FA]">{beforeLabel}</figcaption>
            </div>
          </figure>
          <figure className="relative aspect-[16/9] overflow-hidden rounded-lg border border-[#C4CBD1]/12 bg-[#16161A]">
            <ResilientImage
              src={afterSrc}
              alt="Illustrative example showing flawless metallic silver refinish inside a downdraft paint booth"
              className="w-full h-full object-cover"
              fallbackIcon="paint"
              fallbackTitle="Downdraft Booth Refinish"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D0D0F]/90 via-[#0D0D0F]/35 to-transparent p-4">
              <figcaption className="text-xs font-medium text-[#F5F7FA]">{afterLabel}</figcaption>
            </div>
          </figure>
        </div>
      ) : (
        <div
          ref={containerRef}
          className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-[#C4CBD1]/14 bg-[#16161A] select-none touch-none cursor-ew-resize"
          onPointerDown={(e) => {
            setDragging(true);
            updateFromClientX(e.clientX);
          }}
        >
          {/* Base Layer: Restored */}
          <ResilientImage
            src={afterSrc}
            alt="Illustrative example showing flawlessly refinished vehicle in downdraft paint booth"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            fallbackIcon="paint"
            fallbackTitle="Restored Finish"
            loading="eager"
          />

          {/* Top Clipped Layer: Damaged Prep */}
          <div
            className="absolute inset-0 overflow-hidden pointer-events-none"
            style={{clipPath: `inset(0 ${100 - position}% 0 0)`}}
          >
            <ResilientImage
              src={beforeSrc}
              alt="Illustrative example showing front fender collision damage prior to repair"
              className="w-full h-full object-cover"
              fallbackIcon="collision"
              fallbackTitle="Prep Bay Assessment"
              loading="eager"
            />
          </div>

          {/* Gradient bottom captions */}
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0D0D0F]/85 to-transparent pointer-events-none flex items-end justify-between px-5 pb-4 text-xs font-medium text-[#F5F7FA]">
            <span>{beforeLabel}</span>
            <span>{afterLabel}</span>
          </div>

          {/* Slider divider & accessible range */}
          <div
            className="absolute top-0 bottom-0 w-px bg-[#F5F7FA] pointer-events-none"
            style={{left: `${position}%`}}
          >
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0D0D0F] border border-[#F5F7FA]/80 text-[#F5F7FA] flex items-center justify-center shadow-lg">
              <ChevronLeft className="w-4 h-4 -mr-1" />
              <ChevronRight className="w-4 h-4 -ml-1" />
            </div>
          </div>

          <input
            type="range"
            min={4}
            max={96}
            value={Math.round(position)}
            aria-label="Compare collision prep and finished paint booth scenes"
            onChange={(e) => setPosition(Number(e.target.value))}
            onPointerDown={(e) => e.stopPropagation()}
            className="sr-only"
          />
        </div>
      )}
    </div>
  );
}
