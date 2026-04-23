# 🌍 Solana Validator Globe - Installation Guide

## Features

✅ **Real-time Data**: Obtiene validadores directamente desde el RPC de Solana mainnet  
✅ **3D Visualization**: Globo interactivo con Three.js  
✅ **Geolocalización**: Muestra ubicaciones reales de validadores por país  
✅ **Cluster Detection**: Conecta validadores del mismo cluster  
✅ **Hover Info**: Información detallada al pasar mouse sobre nodos  
✅ **Live Updates**: Se actualiza automáticamente cada 30 segundos  
✅ **Dark Industrial Theme**: Estética SWAT-compatible  

---

## Installation

### 1. Copy-Paste Ready

El componente `SolanaValidatorGlobe.jsx` es **100% standalone** y listo para copiar/pegar.

### 2. Requisitos Mínimos

```json
{
  "dependencies": {
    "react": "^18.0.0",
    "three": "^r128"
  }
}
```

### 3. Instalación en tu repo

#### Opción A: Copy-Paste directo
```bash
# 1. Copiar el archivo
cp SolanaValidatorGlobe.jsx tu-proyecto/src/components/

# 2. Importar en tu aplicación
import SolanaValidatorGlobe from './components/SolanaValidatorGlobe';

# 3. Usar el componente
<SolanaValidatorGlobe />
```

#### Opción B: NPM (si lo necesitas como paquete reutilizable)
```bash
# En tu proyecto
npm install three

# O yarn
yarn add three
```

---

## Usage

### Basic Usage
```jsx
import SolanaValidatorGlobe from './components/SolanaValidatorGlobe';

function App() {
  return (
    <div>
      <SolanaValidatorGlobe />
    </div>
  );
}
```

### Full Page Layout (recomendado)
```jsx
export default function Dashboard() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <SolanaValidatorGlobe />
    </div>
  );
}
```

---

## Data Source

El componente obtiene datos en **tiempo real** desde:

1. **Solana RPC Mainnet**: `https://api.mainnet-beta.solana.com`
   - Endpoint: `getVoteAccounts`
   - Devuelve: Current validators, delinquent validators, stake info
   - Actualización: Cada 30 segundos (configurable)

2. **Geolocalización**: `https://ip-api.com/json/`
   - Free tier: 45 requests/minuto
   - Precisión: Ciudad/región
   - Fallback: Ubicaciones distribuidas globalmente

### Datos que se muestran
```javascript
{
  pubkey: "string",                    // Validator public key (truncated)
  stake: number,                       // Amount staked in SOL
  isActive: boolean,                   // Active vs delinquent
  location: {
    lat: number,
    lon: number,
    country: string,
    city: string
  },
  cluster: string,                     // Cluster name
  commission: number,                  // Validator commission %
  epochCredits: number                 // Epoch credits earned
}
```

---

## Configuration

### Cambiar frecuencia de actualización
```jsx
// En el useEffect dentro del componente, línea ~300
const interval = setInterval(fetchValidators, 60000); // 60 segundos en lugar de 30
```

### Cambiar RPC Endpoint
```jsx
// Si usas un RPC custom, reemplaza:
const response = await fetch('https://api.mainnet-beta.solana.com', {
  // Con:
  const response = await fetch('https://tu-rpc-endpoint.com', {
```

### Ajustar colores y tema
```jsx
// En el componente, busca:
scene.background = new THREE.Color(0x0a0a0a); // Fondo
color: 0x00ff88 // Verde SWAT
color: 0xff6600 // Naranja (delinquent)
```

---

## Performance Notes

- ✅ Optimizado para 200+ validadores
- ✅ WebGL rendering con antialiasing
- ✅ Raycasting eficiente para interactividad
- ✅ No requiere compilación adicional
- ✅ Works on desktop y tablets (no mobile optimizado yet)

---

## Troubleshooting

### "Cannot find module 'three'"
```bash
npm install three
# O para proyectos existentes:
npm install three@r128
```

### RPC Endpoint rate limiting
Si usas muchas actualizaciones rápidas, puedes:
1. Aumentar el intervalo (`30000` → `60000`)
2. Usar un RPC private (QuickNode, Helius, etc.)
3. Hacer caching local de datos

### Geolocalización slow
Si `ip-api.com` es lento:
1. Reemplazar con MaxMind Lite (local)
2. Cachear ubicaciones en IndexedDB
3. Usar ubicación aproximada por zona horaria

---

## Integration with SWAT/SENTINEL

Este componente está diseñado para integrarse con tu stack:

### Opción 1: Standalone dashboard
```jsx
// swat-dashboard/pages/network.tsx
import SolanaValidatorGlobe from '@/components/SolanaValidatorGlobe';

export default function NetworkPage() {
  return <SolanaValidatorGlobe />;
}
```

### Opción 2: Embebido en tu portal
```jsx
// Tu componente actual
import SolanaValidatorGlobe from '@/validators/SolanaValidatorGlobe';

export function SWATDashboard() {
  return (
    <div className="swat-layout">
      <Header />
      <SolanaValidatorGlobe />
      <RiskArenaPanel />
    </div>
  );
}
```

### Opción 3: Con tus datos internos
```jsx
// Modificar para usar datos de tu SENTINEL API
const fetchValidators = async () => {
  // Reemplazar con:
  const response = await fetch('/api/sentinel/validators');
  // El resto del parsing continúa igual
}
```

---

## Extensiones Futuras

Ideas para mejorar:
- [ ] Mostrar validadores por país/región
- [ ] Filtrar por stake mínimo
- [ ] Grafo de relaciones: quién stake a quién
- [ ] Historial de performance por validador
- [ ] Integración con tu scoring de SWAT
- [ ] Exportar datos a CSV/JSON
- [ ] Modo dark/light theme
- [ ] Mobile-optimized version

---

## License

MIT - Úsalo libremente en tus proyectos.

---

## Support

Si necesitas ajustes o tienes preguntas:
- Revisa los comentarios en `SolanaValidatorGlobe.jsx`
- Checkea la consola para errores de RPC
- Verifica que Three.js esté correctamente importado

¡Que funcione! 🚀
