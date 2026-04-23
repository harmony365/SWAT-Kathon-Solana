# Solana Validator Globe - Installation Guide

## Features

✅ **Real-time Data**: Fetches validators directly from Solana mainnet RPC  
✅ **3D Visualization**: Interactive globe powered by Three.js  
✅ **Geolocation**: Shows real validator locations by country  
✅ **Cluster Detection**: Connects validators from the same cluster  
✅ **Hover Info**: Detailed info when hovering nodes  
✅ **Live Updates**: Auto-refresh every 30 seconds  
✅ **Dark Industrial Theme**: SWAT-compatible visual style  

---

## Installation

### 1. Copy-Paste Ready

The `SolanaValidatorGlobe.jsx` component is **100% standalone** and ready to copy/paste.

### 2. Minimum Requirements

```json
{
  "dependencies": {
    "react": "^18.0.0",
    "three": "^r128"
  }
}
```

### 3. Installation in your repo

#### Option A: Direct copy-paste
```bash
# 1. Copy the file
cp SolanaValidatorGlobe.jsx your-project/src/components/

# 2. Import in your app
import SolanaValidatorGlobe from './components/SolanaValidatorGlobe';

# 3. Use the component
<SolanaValidatorGlobe />
```

#### Option B: NPM (if you need it as a reusable package)
```bash
# In your project
npm install three

# Or yarn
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

### Full Page Layout (recommended)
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

The component fetches **real-time** data from:

1. **Solana RPC Mainnet**: `https://api.mainnet-beta.solana.com`
   - Endpoint: `getVoteAccounts`
   - Returns: current validators, delinquent validators, stake info
   - Update frequency: every 30 seconds (configurable)

2. **Geolocation**: `https://ip-api.com/json/`
   - Free tier: 45 requests/minute
   - Accuracy: city/region
   - Fallback: globally distributed locations

### Displayed data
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

### Change refresh frequency
```jsx
// In the component useEffect, around line ~300
const interval = setInterval(fetchValidators, 60000); // 60 seconds instead of 30
```

### Change RPC endpoint
```jsx
// If you use a custom RPC, replace:
const response = await fetch('https://api.mainnet-beta.solana.com', {
  // With:
  const response = await fetch('https://your-rpc-endpoint.com', {
```

### Adjust colors and theme
```jsx
// In the component, look for:
scene.background = new THREE.Color(0x0a0a0a); // Background
color: 0x00ff88 // SWAT green
color: 0xff6600 // Orange (delinquent)
```

---

## Performance Notes

- ✅ Optimized for 200+ validators
- ✅ WebGL rendering with antialiasing
- ✅ Efficient raycasting for interactivity
- ✅ No additional compilation required
- ✅ Works on desktop and tablets (mobile not optimized yet)

---

## Troubleshooting

### "Cannot find module 'three'"
```bash
npm install three
# Or for existing projects:
npm install three@r128
```

### RPC endpoint rate limiting
If you run frequent updates, you can:
1. Increase interval (`30000` -> `60000`)
2. Use a private RPC (QuickNode, Helius, etc.)
3. Cache data locally

### Slow geolocation
If `ip-api.com` is slow:
1. Replace with MaxMind Lite (local)
2. Cache locations in IndexedDB
3. Use approximate timezone-based location

---

## Integration with SWAT/SENTINEL

This component is designed to integrate with your stack:

### Option 1: Standalone dashboard
```jsx
// swat-dashboard/pages/network.tsx
import SolanaValidatorGlobe from '@/components/SolanaValidatorGlobe';

export default function NetworkPage() {
  return <SolanaValidatorGlobe />;
}
```

### Option 2: Embedded in your portal
```jsx
// Your current component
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

### Option 3: With your internal data
```jsx
// Modify to use your SENTINEL API data
const fetchValidators = async () => {
  // Replace with:
  const response = await fetch('/api/sentinel/validators');
  // The rest of parsing stays the same
}
```

---

## Future Extensions

Ideas to improve:
- [ ] Show validators by country/region
- [ ] Filter by minimum stake
- [ ] Relationship graph: who stakes to whom
- [ ] Validator performance history
- [ ] Integration with your SWAT scoring
- [ ] Export data to CSV/JSON
- [ ] Dark/light theme mode
- [ ] Mobile-optimized version

---

## License

MIT - Free to use in your projects.

---

## Support

If you need adjustments or have questions:
- Review comments in `SolanaValidatorGlobe.jsx`
- Check console for RPC errors
- Verify Three.js is correctly imported
