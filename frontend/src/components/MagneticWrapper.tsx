import React, { useEffect, useRef, useState } from 'react';

interface MagneticWrapperProps {
  children: React.ReactNode;
  strength?: number;
  maxPull?: number;
  damping?: number;
  className?: string;
}

export const MagneticWrapper: React.FC<MagneticWrapperProps> = ({
  children,
  strength = 0.16,
  maxPull = 14,
  damping = 0.09,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);
  const [transformStyle, setTransformStyle] = useState('translate3d(0px, 0px, 0)');

  useEffect(() => {
    const animate = () => {
      const target = targetRef.current;
      const current = currentRef.current;

      current.x += (target.x - current.x) * damping;
      current.y += (target.y - current.y) * damping;

      if (Math.abs(current.x) < 0.04 && Math.abs(current.y) < 0.04 && target.x === 0 && target.y === 0) {
        current.x = 0;
        current.y = 0;
      }

      setTransformStyle(
        `translate3d(${current.x.toFixed(2)}px, ${current.y.toFixed(2)}px, 0)`
      );

      rafRef.current = window.requestAnimationFrame(animate);
    };

    rafRef.current = window.requestAnimationFrame(animate);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [damping]);

  const clamp = (val: number, limit: number) => Math.max(-limit, Math.min(limit, val));

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    targetRef.current = {
      x: clamp((e.clientX - centerX) * strength, maxPull),
      y: clamp((e.clientY - centerY) * strength, maxPull),
    };
  };

  const handleMouseLeave = () => {
    targetRef.current = { x: 0, y: 0 };
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: transformStyle,
        willChange: 'transform',
      }}
      className={className}
    >
      {children}
    </div>
  );
};