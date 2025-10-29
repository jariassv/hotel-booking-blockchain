# 📋 Plan de Trabajo - booking-client

## 🎯 Descripción del Proyecto
**booking-client** es la aplicación principal de reservas de hoteles que permite a los usuarios buscar, visualizar y reservar habitaciones usando NFTs en la blockchain.

## 🏗️ Arquitectura del Proyecto

### **Tecnologías Principales:**
- **Next.js 15** - Framework React
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Estilos
- **Ethers.js v6.15.0** - Interacción con blockchain
- **Wagmi** - Hooks para Web3
- **React Query** - Gestión de estado del servidor

### **Estructura de Carpetas:**
```
booking-client/
├── src/
│   ├── app/                    # Páginas de Next.js
│   │   ├── page.tsx           # Landing page
│   │   ├── hotel/[id]/        # Página de hotel individual
│   │   └── mis-reservas/      # Página de reservas del usuario
│   ├── components/             # Componentes reutilizables
│   ├── hooks/                 # Hooks personalizados
│   ├── config/                # Configuración del contrato
│   ├── lib/                   # Utilidades
│   └── types/                 # Tipos TypeScript
├── public/                     # Archivos estáticos
└── package.json               # Dependencias
```

## 🚀 Pasos para Reconstruir el Proyecto

### **1. Configuración Inicial**

#### **1.1 Crear el proyecto Next.js:**
```bash
npx create-next-app@latest booking-client --typescript --tailwind --eslint --app
cd booking-client
```

#### **1.2 Instalar dependencias principales:**
```bash
npm install ethers@^6.15.0
npm install wagmi@^2.0.0
npm install @tanstack/react-query@^5.0.0
npm install lucide-react@^0.400.0
npm install framer-motion@^11.0.0
```

#### **1.3 Instalar dependencias de desarrollo:**
```bash
npm install -D @types/node
```

### **2. Configuración de Archivos Base**

#### **2.1 Configurar next.config.ts:**
```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    appDir: true,
  },
  images: {
    domains: ['localhost'],
  },
};

export default nextConfig;
```

#### **2.2 Configurar tailwind.config.ts:**
```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
      },
    },
  },
  plugins: [],
};
export default config;
```

### **3. Crear Estructura de Carpetas**

#### **3.1 Crear directorios:**
```bash
mkdir -p src/components
mkdir -p src/hooks
mkdir -p src/config
mkdir -p src/lib
mkdir -p src/types
mkdir -p src/app/hotel/[id]
mkdir -p src/app/mis-reservas
```

### **4. Configuración del Contrato**

#### **4.1 Crear src/config/contract.ts:**
```typescript
export const CONTRACT_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
export const CONTRACT_ABI = [
  // ABI del contrato HotelBookingNFT
  // ... (copiar ABI completo del contrato)
];

export const formatDate = (date: string | number): string => {
  // Función para formatear fechas
};

export const formatPrice = (price: string): string => {
  // Función para formatear precios
};
```

### **5. Crear Tipos TypeScript**

#### **5.1 Crear src/types/hotel.ts:**
```typescript
export interface Hotel {
  id: string;
  name: string;
  description: string;
  location: {
    city: string;
    country: string;
    address: string;
  };
  starRating: number;
  amenities: string[];
  images: string[];
  rooms: Room[];
}

export interface Room {
  id: string;
  type: number; // 0: Standard, 1: Deluxe, 2: Suite
  price: string;
  amenities: string[];
  maxOccupancy: number;
}

export interface TokenDetails {
  tokenId: string;
  roomType: number;
  price: string;
  startDate: string;
  endDate: string;
  status: number;
  owner: string;
  hotel?: Hotel;
  roomId?: string;
  payer?: string;
}
```

#### **5.2 Crear src/types/ethereum.d.ts:**
```typescript
interface Window {
  ethereum?: {
    isMetaMask?: boolean;
    request: (args: { method: string; params?: any[] }) => Promise<any>;
  };
}
```

### **6. Crear Hooks Personalizados**

#### **6.1 Crear src/hooks/useEthersConnection.ts:**
```typescript
import { useState, useEffect } from 'react';

export function useEthersConnection() {
  const [isConnected, setIsConnected] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);

  // Lógica de conexión con MetaMask
  // ... (implementar lógica completa)
}
```

#### **6.2 Crear src/hooks/useHotels.ts:**
```typescript
import { useState, useEffect } from 'react';
import { Hotel } from '@/types/hotel';

export function useHotels() {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Lógica para cargar hoteles desde localStorage
  // ... (implementar lógica completa)
}
```

#### **6.3 Crear src/hooks/useHotelContract.ts:**
```typescript
import { useState, useCallback } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/config/contract';

export function useHotelContract() {
  const [contract, setContract] = useState<ethers.Contract | null>(null);
  
  // Lógica para interactuar con el contrato
  // ... (implementar lógica completa)
}
```

#### **6.4 Crear src/hooks/useUserTokensSimple.ts:**
```typescript
import { useState, useRef } from 'react';
import { TokenDetails } from '@/types/hotel';

export function useUserTokensSimple() {
  const [userTokens, setUserTokens] = useState<TokenDetails[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loadingRef = useRef(false);

  // Lógica para cargar tokens del usuario
  // ... (implementar lógica completa)
}
```

#### **6.5 Crear src/hooks/useReservation.ts:**
```typescript
import { useState } from 'react';
import { ethers } from 'ethers';

export function useReservation() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Lógica para procesar reservas
  // ... (implementar lógica completa)
}
```

#### **6.6 Crear src/hooks/useCheckIn.ts:**
```typescript
import { useState } from 'react';

export function useCheckIn() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Lógica para check-in, check-out y cancelación
  // ... (implementar lógica completa)
}
```

### **7. Crear Componentes Base**

#### **7.1 Crear src/components/ui/ (componentes base):**
- `button.tsx`
- `card.tsx`
- `input.tsx`
- `badge.tsx`
- `dialog.tsx`
- `select.tsx`
- `textarea.tsx`
- `tabs.tsx`
- `checkbox.tsx`
- `label.tsx`

#### **7.2 Crear src/components/AppProvider.tsx:**
```typescript
'use client';

import { createContext, useContext, ReactNode } from 'react';
import { useToast, ToastContainer } from '@/components/Toast';

// Lógica del provider principal
// ... (implementar lógica completa)
```

#### **7.3 Crear src/components/Toast.tsx:**
```typescript
import { useState, useEffect } from 'react';
import { Button } from '@/components/button';

// Componente de notificaciones toast
// ... (implementar lógica completa)
```

### **8. Crear Componentes de Página**

#### **8.1 Crear src/components/Header.tsx:**
```typescript
import { useEthersConnection } from '@/hooks/useEthersConnection';
import { ErrorDisplay } from '@/components/ErrorDisplay';
import { DatabaseSyncStatus } from '@/components/DatabaseSyncStatus';

// Header principal con navegación
// ... (implementar lógica completa)
```

#### **8.2 Crear src/components/HeroSection.tsx:**
```typescript
import { Button } from '@/components/button';

// Sección hero de la landing page
// ... (implementar lógica completa)
```

#### **8.3 Crear src/components/HotelShowcase.tsx:**
```typescript
import { Card, CardContent } from '@/components/card';
import { Button } from '@/components/button';
import { Badge } from '@/components/badge';

// Carousel de hoteles destacados
// ... (implementar lógica completa)
```

#### **8.4 Crear src/components/HotelsSection.tsx:**
```typescript
import { HotelCard } from '@/components/HotelCard';
import { Button } from '@/components/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/select';
import { Badge } from '@/components/badge';

// Sección de listado de hoteles
// ... (implementar lógica completa)
```

#### **8.5 Crear src/components/FeaturesSection.tsx:**
```typescript
import { Card, CardContent, CardHeader, CardTitle } from '@/components/card';

// Sección de características
// ... (implementar lógica completa)
```

#### **8.6 Crear src/components/Footer.tsx:**
```typescript
// Footer de la página
// ... (implementar lógica completa)
```

### **9. Crear Componentes de Hotel**

#### **9.1 Crear src/components/HotelCard.tsx:**
```typescript
import { Card, CardContent, CardHeader } from '@/components/card';
import { Badge } from '@/components/badge';
import { Button } from '@/components/button';

// Tarjeta de hotel individual
// ... (implementar lógica completa)
```

#### **9.2 Crear src/components/EnhancedRoomDisplay.tsx:**
```typescript
import { Card, CardContent, CardHeader, CardTitle } from '@/components/card';
import { Button } from '@/components/button';
import { Badge } from '@/components/badge';

// Display mejorado de habitaciones
// ... (implementar lógica completa)
```

#### **9.3 Crear src/components/SidebarFilters.tsx:**
```typescript
import { Card, CardContent, CardHeader, CardTitle } from '@/components/card';
import { Button } from '@/components/button';
import { Input } from '@/components/input';
import { Badge } from '@/components/badge';

// Filtros laterales
// ... (implementar lógica completa)
```

#### **9.4 Crear src/components/ReservationModal.tsx:**
```typescript
import { Card, CardContent, CardHeader, CardTitle } from '@/components/card';
import { Button } from '@/components/button';
import { Badge } from '@/components/badge';

// Modal de reserva
// ... (implementar lógica completa)
```

#### **9.5 Crear src/components/RoomCard.tsx:**
```typescript
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/card';
import { Button } from '@/components/button';
import { Badge } from '@/components/badge';

// Tarjeta de habitación
// ... (implementar lógica completa)
```

#### **9.6 Crear src/components/RoomDetailsModal.tsx:**
```typescript
import { Button } from '@/components/button';
import { Badge } from '@/components/badge';
import { Card, CardContent } from '@/components/card';

// Modal de detalles de habitación
// ... (implementar lógica completa)
```

### **10. Crear Utilidades**

#### **10.1 Crear src/lib/database.ts:**
```typescript
export const saveHotelsToDatabase = (hotels: Hotel[]) => {
  // Lógica para guardar hoteles en localStorage
};

export const loadHotelsFromDatabase = (): Hotel[] => {
  // Lógica para cargar hoteles desde localStorage
};
```

#### **10.2 Crear src/lib/seedHotels.ts:**
```typescript
import { Hotel } from '@/types/hotel';

export const seedHotels = (): Hotel[] => {
  // Datos de hoteles de ejemplo
  // ... (implementar datos de ejemplo)
};
```

#### **10.3 Crear src/lib/utils.ts:**
```typescript
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

### **11. Crear Páginas**

#### **11.1 Crear src/app/layout.tsx:**
```typescript
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/components/AppProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Hotel Booking - Reservas de Hoteles',
  description: 'Sistema de reservas de hoteles con NFTs en la blockchain',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className={inter.className}>
        <AppProvider>
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
```

#### **11.2 Crear src/app/page.tsx:**
```typescript
import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { HotelShowcase } from '@/components/HotelShowcase';
import { HotelsSection } from '@/components/HotelsSection';
import { FeaturesSection } from '@/components/FeaturesSection';
import { Footer } from '@/components/Footer';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <Header />
      <main>
        <HeroSection />
        <HotelShowcase />
        <HotelsSection />
        <FeaturesSection />
      </main>
      <Footer />
    </div>
  );
}
```

#### **11.3 Crear src/app/hotel/[id]/page.tsx:**
```typescript
import { useParams } from 'next/navigation';
import { useHotels } from '@/hooks/useHotels';
import { useHotelContract } from '@/hooks/useHotelContract';
import { EnhancedRoomDisplay } from '@/components/EnhancedRoomDisplay';
import { SidebarFilters } from '@/components/SidebarFilters';
import { ReservationModal } from '@/components/ReservationModal';

// Página de hotel individual
// ... (implementar lógica completa)
```

#### **11.4 Crear src/app/mis-reservas/page.tsx:**
```typescript
import { useUserTokensSimple } from '@/hooks/useUserTokensSimple';
import { useCheckIn } from '@/hooks/useCheckIn';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/card';
import { Button } from '@/components/button';
import { Badge } from '@/components/badge';

// Página de reservas del usuario
// ... (implementar lógica completa)
```

### **12. Configuración de Estilos**

#### **12.1 Crear src/app/globals.css:**
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --background: #ffffff;
  --foreground: #171717;
}

@media (prefers-color-scheme: dark) {
  :root {
    --background: #0a0a0a;
    --foreground: #ededed;
  }
}

body {
  color: var(--foreground);
  background: var(--background);
  font-family: Arial, Helvetica, sans-serif;
}

@layer utilities {
  .text-balance {
    text-wrap: balance;
  }
}
```

### **13. Configuración de Archivos de Configuración**

#### **13.1 Crear components.json:**
```json
{
  "style": "default",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.ts",
    "css": "src/app/globals.css",
    "baseColor": "slate",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils"
  }
}
```

#### **13.2 Crear tsconfig.json:**
```json
{
  "compilerOptions": {
    "target": "es5",
    "lib": ["dom", "dom.iterable", "es6"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### **14. Scripts de Desarrollo**

#### **14.1 Actualizar package.json:**
```json
{
  "name": "booking-client",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "ethers": "^6.15.0",
    "wagmi": "^2.0.0",
    "@tanstack/react-query": "^5.0.0",
    "lucide-react": "^0.400.0",
    "framer-motion": "^11.0.0",
    "next": "15.0.0",
    "react": "^18.0.0",
    "react-dom": "^18.0.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/react": "^18.0.0",
    "@types/react-dom": "^18.0.0",
    "eslint": "^8.0.0",
    "eslint-config-next": "15.0.0",
    "postcss": "^8.0.0",
    "tailwindcss": "^3.0.0",
    "typescript": "^5.0.0"
  }
}
```

### **15. Comandos de Desarrollo**

#### **15.1 Instalar dependencias:**
```bash
npm install
```

#### **15.2 Ejecutar en desarrollo:**
```bash
npm run dev
```

#### **15.3 Construir para producción:**
```bash
npm run build
```

#### **15.4 Ejecutar en producción:**
```bash
npm start
```

### **16. Configuración de Variables de Entorno**

#### **16.1 Crear .env.local:**
```env
NEXT_PUBLIC_CONTRACT_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
NEXT_PUBLIC_RPC_URL=http://localhost:8545
NEXT_PUBLIC_CHAIN_ID=31337
```

### **17. Funcionalidades Principales**

#### **17.1 Landing Page:**
- Header con navegación
- Hero section con características
- Showcase de hoteles destacados
- Listado de hoteles con filtros
- Sección de características
- Footer

#### **17.2 Página de Hotel:**
- Información del hotel
- Display de habitaciones agrupadas por tipo
- Filtros laterales (precio, fecha, tipo de habitación)
- Modal de reserva
- Integración con contrato inteligente

#### **17.3 Página de Mis Reservas:**
- Dashboard con estadísticas
- Listado de reservas en dos columnas
- Botones de gestión (check-in, check-out, cancelar)
- Información detallada de cada reserva

### **18. Integración con Blockchain**

#### **18.1 Conexión con MetaMask:**
- Detección automática de wallet
- Manejo de cambios de cuenta
- Validación de red (Anvil local)

#### **18.2 Interacción con Contrato:**
- Carga de tokens disponibles
- Proceso de reserva
- Gestión de estados de tokens
- Manejo de errores de transacción

### **19. Características Técnicas**

#### **19.1 Responsive Design:**
- Mobile-first approach
- Breakpoints: sm, md, lg, xl, 2xl
- Grid system para layout de dos columnas

#### **19.2 Estado de la Aplicación:**
- Context API para estado global
- Hooks personalizados para lógica de negocio
- LocalStorage para persistencia de datos

#### **19.3 Manejo de Errores:**
- Toast notifications
- Error boundaries
- Validación de formularios
- Manejo de errores de blockchain

### **20. Optimizaciones**

#### **20.1 Performance:**
- Lazy loading de componentes
- Memoización con useCallback y useMemo
- Optimización de re-renders
- Compresión de imágenes

#### **20.2 SEO:**
- Metadata dinámica
- Open Graph tags
- Structured data
- Sitemap automático

---

## 🎯 Resumen de Pasos Críticos

1. **Configuración inicial** con Next.js y TypeScript
2. **Instalación de dependencias** principales
3. **Creación de estructura** de carpetas
4. **Configuración del contrato** y tipos
5. **Desarrollo de hooks** personalizados
6. **Creación de componentes** base y de página
7. **Implementación de páginas** principales
8. **Configuración de estilos** y responsive design
9. **Integración con blockchain** y MetaMask
10. **Testing y optimización** final

Este plan permite reconstruir completamente el proyecto `booking-client` desde cero manteniendo todas las funcionalidades y características actuales.

