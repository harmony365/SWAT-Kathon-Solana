// Descripcion: components/mobile/SolanaValidatorGlobeMobile.tsx - codigo del sistema SWAT Protocol Web3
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

import SolanaValidatorGlobe from '../SolanaValidatorGlobe';
import MobileScaledView from './MobileScaledView';

type SolanaValidatorGlobeMobileProps = {
  onBack: () => void;
};

export default function SolanaValidatorGlobeMobile({ onBack }: SolanaValidatorGlobeMobileProps) {
  return (
    <MobileScaledView scale={0.56}>
      <SolanaValidatorGlobe onBack={onBack} />
    </MobileScaledView>
  );
}
