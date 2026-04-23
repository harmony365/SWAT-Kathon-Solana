// Descripcion: components/SectionObserver.tsx - codigo del sistema SWAT Protocol Web3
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

import { useEffect } from 'react';

export default function SectionObserver() {
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(x => {
        if (x.isIntersecting) {
          x.target.classList.add('vis');
        }
      });
    }, { threshold: 0.22 });

    const cards = document.querySelectorAll('.card');
    cards.forEach(c => io.observe(c));

    return () => {
      cards.forEach(c => io.unobserve(c));
    };
  }, []);

  return null;
}
