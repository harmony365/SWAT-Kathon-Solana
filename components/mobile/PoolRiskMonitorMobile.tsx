// Descripcion: components/mobile/PoolRiskMonitorMobile.tsx - codigo del sistema SWAT Protocol Web3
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

import PoolRiskMonitor from '../PoolRiskMonitor';
import MobileScaledView from './MobileScaledView';

type PoolRiskMonitorMobileProps = {
  onBack: () => void;
};

export default function PoolRiskMonitorMobile({ onBack }: PoolRiskMonitorMobileProps) {
  return (
    <MobileScaledView scale={0.58}>
      <PoolRiskMonitor onBack={onBack} />
    </MobileScaledView>
  );
}
