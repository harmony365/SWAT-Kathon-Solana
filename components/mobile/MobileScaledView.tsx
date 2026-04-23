// Descripcion: components/mobile/MobileScaledView.tsx - codigo del sistema SWAT Protocol Web3
// Autor: Moises J. Ramos Z.
// Correo: moisesiberico@gmail.com
// X: moisesiberico
// IG: moisesiberico
// Telegram: moisesiberico
// Discord: moisesiberico
// LinkedIn: linkedin.com/in/moisesjesusramoszabala
// Fecha de creacion: 2026-03-23
// Fecha ultima modificacion: 2026-04-23
// ---------
// Colaborador:
//
'use client';

import { ReactNode, useEffect, useRef } from 'react';

type MobileScaledViewProps = {
  children: ReactNode;
  scale?: number;
};

export default function MobileScaledView({ children, scale = 0.62 }: MobileScaledViewProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const widthPct = `${Math.round((1 / scale) * 100)}%`;
  const minHeight = `calc(100dvh / ${scale})`;

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
      scrollRef.current.scrollLeft = 0;
    }
  }, []);

  return (
    <div
      ref={scrollRef}
      style={{
        minHeight: '100dvh',
        overflow: 'auto',
        background: '#030712',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
      }}
    >
      <div
        style={{
          width: widthPct,
          minHeight,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
      >
        {children}
      </div>
    </div>
  );
}
