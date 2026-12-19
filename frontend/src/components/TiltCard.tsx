import React, { useRef, useState } from 'react';

interface Props {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}

/**
 * Smooth GPU-accelerated 3D tilt wrapper.
 * Activates subtle perspective tilt on hover-capable devices (laptop/desktop)
 * while staying silky-smooth and responsive on touch screens (iPhone/Android/iPad).
 */
export const TiltCard: React.FC<Props> = ({ children, className = '', maxTilt = 5.5 }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({});

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rx = (-py * maxTilt * 2).toFixed(2);
    const ry = (px * maxTilt * 2).toFixed(2);
    setStyle({
      transform: `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(6px)`,
    });
  };

  const onLeave = () => {
    setStyle({
      transform: 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0px)',
    });
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={style}
      className={`tilt-shell ${className}`}
    >
      {children}
    </div>
  );
};
