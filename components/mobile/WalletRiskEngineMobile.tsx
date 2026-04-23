// Descripcion: components/mobile/WalletRiskEngineMobile.tsx - codigo del sistema SWAT Protocol Web3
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

import SolanaRiskEngine from '../WalletRiskEngine';
import MobileScaledView from './MobileScaledView';

type WalletRiskEngineMobileProps = {
  onBack: () => void;
};

export default function WalletRiskEngineMobile({ onBack }: WalletRiskEngineMobileProps) {
  return (
    <MobileScaledView scale={0.6}>
      <SolanaRiskEngine onBack={onBack} />
    </MobileScaledView>
  );
}
