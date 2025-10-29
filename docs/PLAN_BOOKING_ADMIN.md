# 📋 Plan de Trabajo - booking-admin

## 🎯 Descripción del Proyecto
**booking-admin** es el panel de administración que permite gestionar hoteles, habitaciones, tokens y supervisar el sistema completo de reservas.

## 🏗️ Arquitectura del Proyecto

### **Tecnologías Principales:**
- **Next.js 15** - Framework React
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Estilos
- **Ethers.js v6.15.0** - Interacción con blockchain
- **Wagmi** - Hooks para Web3
- **React Query** - Gestión de estado del servidor
- **React Hook Form** - Manejo de formularios

### **Estructura de Carpetas:**
```
booking-admin/
├── src/
│   ├── app/                    # Páginas de Next.js
│   │   ├── page.tsx           # Dashboard principal
│   │   ├── hotels/            # Gestión de hoteles
│   │   ├── rooms/             # Gestión de habitaciones
│   │   ├── tokens/            # Gestión de tokens
│   │   └── analytics/         # Analytics y reportes
│   ├── components/             # Componentes reutilizables
│   │   ├── ui/                # Componentes base
│   │   ├── forms/             # Formularios
│   │   ├── tables/            # Tablas de datos
│   │   └── charts/             # Gráficos y visualizaciones
│   ├── hooks/                 # Hooks personalizados
│   ├── services/              # Servicios de API
│   ├── config/                # Configuración
│   ├── lib/                   # Utilidades
│   └── types/                 # Tipos TypeScript
├── public/                     # Archivos estáticos
└── package.json               # Dependencias
```

## 🚀 Pasos para Reconstruir el Proyecto

### **1. Configuración Inicial**

#### **1.1 Crear el proyecto Next.js:**
```bash
npx create-next-app@latest booking-admin --typescript --tailwind --eslint --app
cd booking-admin
```

#### **1.2 Instalar dependencias principales:**
```bash
npm install ethers@^6.15.0
npm install wagmi@^2.0.0
npm install @tanstack/react-query@^5.0.0
npm install react-hook-form@^7.0.0
npm install @hookform/resolvers@^3.0.0
npm install zod@^3.0.0
npm install lucide-react@^0.400.0
npm install recharts@^2.0.0
npm install date-fns@^3.0.0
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
        primary: {
          50: '#eff6ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        danger: {
          50: '#fef2f2',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
        },
        success: {
          50: '#f0fdf4',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
        },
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
mkdir -p src/components/ui
mkdir -p src/components/forms
mkdir -p src/components/tables
mkdir -p src/components/charts
mkdir -p src/hooks
mkdir -p src/services
mkdir -p src/config
mkdir -p src/lib
mkdir -p src/types
mkdir -p src/app/hotels
mkdir -p src/app/rooms
mkdir -p src/app/tokens
mkdir -p src/app/analytics
```

### **4. Configuración del Contrato**

#### **4.1 Crear src/config/contract.ts:**
```typescript
export const CONTRACT_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
export const CONTRACT_ABI = [
  // ABI del contrato HotelBookingNFT
  // ... (copiar ABI completo del contrato)
];

export const ADMIN_ROLE = "0x0000000000000000000000000000000000000000000000000000000000000000";
export const HOTEL_ROLE = "0x0000000000000000000000000000000000000000000000000000000000000001";

export const formatDate = (date: string | number): string => {
  // Función para formatear fechas
};

export const formatPrice = (price: string): string => {
  // Función para formatear precios
};
```

### **5. Crear Tipos TypeScript**

#### **5.1 Crear src/types/admin.ts:**
```typescript
export interface AdminStats {
  totalHotels: number;
  totalRooms: number;
  totalTokens: number;
  activeReservations: number;
  totalRevenue: string;
  monthlyRevenue: string;
}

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
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Room {
  id: string;
  hotelId: string;
  type: number; // 0: Standard, 1: Deluxe, 2: Suite
  price: string;
  amenities: string[];
  maxOccupancy: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Token {
  tokenId: string;
  hotelId: string;
  roomId: string;
  roomType: number;
  price: string;
  startDate: string;
  endDate: string;
  status: number;
  owner: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  address: string;
  role: 'admin' | 'hotel' | 'user';
  isActive: boolean;
  createdAt: string;
  lastActivity: string;
}
```

#### **5.2 Crear src/types/forms.ts:**
```typescript
import { z } from 'zod';

export const hotelFormSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  description: z.string().min(1, 'La descripción es requerida'),
  city: z.string().min(1, 'La ciudad es requerida'),
  country: z.string().min(1, 'El país es requerido'),
  address: z.string().min(1, 'La dirección es requerida'),
  starRating: z.number().min(1).max(5),
  amenities: z.array(z.string()),
  images: z.array(z.string()),
});

export const roomFormSchema = z.object({
  hotelId: z.string().min(1, 'El hotel es requerido'),
  type: z.number().min(0).max(2),
  price: z.string().min(1, 'El precio es requerido'),
  amenities: z.array(z.string()),
  maxOccupancy: z.number().min(1),
});

export const tokenFormSchema = z.object({
  hotelId: z.string().min(1, 'El hotel es requerido'),
  roomId: z.string().min(1, 'La habitación es requerida'),
  price: z.string().min(1, 'El precio es requerido'),
  startDate: z.string().min(1, 'La fecha de inicio es requerida'),
  endDate: z.string().min(1, 'La fecha de fin es requerida'),
});
```

### **6. Crear Hooks Personalizados**

#### **6.1 Crear src/hooks/useAdminRole.ts:**
```typescript
import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI, ADMIN_ROLE } from '@/config/contract';

export function useAdminRole() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Lógica para verificar rol de administrador
  // ... (implementar lógica completa)
}
```

#### **6.2 Crear src/hooks/useHotelOperations.ts:**
```typescript
import { useState, useCallback } from 'react';
import { ethers } from 'ethers';
import { Hotel } from '@/types/admin';

export function useHotelOperations() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createHotel = useCallback(async (hotelData: Partial<Hotel>) => {
    // Lógica para crear hotel
  }, []);

  const updateHotel = useCallback(async (hotelId: string, hotelData: Partial<Hotel>) => {
    // Lógica para actualizar hotel
  }, []);

  const deleteHotel = useCallback(async (hotelId: string) => {
    // Lógica para eliminar hotel
  }, []);

  return {
    createHotel,
    updateHotel,
    deleteHotel,
    isLoading,
    error,
  };
}
```

#### **6.3 Crear src/hooks/useRoomManagement.ts:**
```typescript
import { useState, useCallback } from 'react';
import { Room } from '@/types/admin';

export function useRoomManagement() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createRoom = useCallback(async (roomData: Partial<Room>) => {
    // Lógica para crear habitación
  }, []);

  const updateRoom = useCallback(async (roomId: string, roomData: Partial<Room>) => {
    // Lógica para actualizar habitación
  }, []);

  const deleteRoom = useCallback(async (roomId: string) => {
    // Lógica para eliminar habitación
  }, []);

  return {
    createRoom,
    updateRoom,
    deleteRoom,
    isLoading,
    error,
  };
}
```

#### **6.4 Crear src/hooks/useTokenCreation.ts:**
```typescript
import { useState, useCallback } from 'react';
import { Token } from '@/types/admin';

export function useTokenCreation() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createToken = useCallback(async (tokenData: Partial<Token>) => {
    // Lógica para crear token
  }, []);

  const updateToken = useCallback(async (tokenId: string, tokenData: Partial<Token>) => {
    // Lógica para actualizar token
  }, []);

  const deleteToken = useCallback(async (tokenId: string) => {
    // Lógica para eliminar token
  }, []);

  return {
    createToken,
    updateToken,
    deleteToken,
    isLoading,
    error,
  };
}
```

#### **6.5 Crear src/hooks/useAdminStats.ts:**
```typescript
import { useState, useEffect } from 'react';
import { AdminStats } from '@/types/admin';

export function useAdminStats() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Lógica para cargar estadísticas de administrador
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
- `table.tsx`
- `pagination.tsx`
- `alert.tsx`
- `spinner.tsx`

#### **7.2 Crear src/components/forms/HotelForm.tsx:**
```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { hotelFormSchema } from '@/types/forms';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Formulario de hotel
// ... (implementar lógica completa)
```

#### **7.3 Crear src/components/forms/RoomForm.tsx:**
```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { roomFormSchema } from '@/types/forms';

// Formulario de habitación
// ... (implementar lógica completa)
```

#### **7.4 Crear src/components/forms/TokenForm.tsx:**
```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { tokenFormSchema } from '@/types/forms';

// Formulario de token
// ... (implementar lógica completa)
```

### **8. Crear Componentes de Tablas**

#### **8.1 Crear src/components/tables/HotelsTable.tsx:**
```typescript
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Hotel } from '@/types/admin';

// Tabla de hoteles
// ... (implementar lógica completa)
```

#### **8.2 Crear src/components/tables/RoomsTable.tsx:**
```typescript
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Room } from '@/types/admin';

// Tabla de habitaciones
// ... (implementar lógica completa)
```

#### **8.3 Crear src/components/tables/TokensTable.tsx:**
```typescript
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Token } from '@/types/admin';

// Tabla de tokens
// ... (implementar lógica completa)
```

### **9. Crear Componentes de Gráficos**

#### **9.1 Crear src/components/charts/RevenueChart.tsx:**
```typescript
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Gráfico de ingresos
// ... (implementar lógica completa)
```

#### **9.2 Crear src/components/charts/ReservationsChart.tsx:**
```typescript
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Gráfico de reservas
// ... (implementar lógica completa)
```

#### **9.3 Crear src/components/charts/HotelsChart.tsx:**
```typescript
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

// Gráfico de hoteles
// ... (implementar lógica completa)
```

### **10. Crear Componentes de Dashboard**

#### **10.1 Crear src/components/DashboardStats.tsx:**
```typescript
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AdminStats } from '@/types/admin';

// Estadísticas del dashboard
// ... (implementar lógica completa)
```

#### **10.2 Crear src/components/RecentActivity.tsx:**
```typescript
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// Actividad reciente
// ... (implementar lógica completa)
```

#### **10.3 Crear src/components/QuickActions.tsx:**
```typescript
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

// Acciones rápidas
// ... (implementar lógica completa)
```

### **11. Crear Páginas**

#### **11.1 Crear src/app/layout.tsx:**
```typescript
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AdminProvider } from '@/components/AdminProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Admin Panel - Hotel Booking',
  description: 'Panel de administración del sistema de reservas de hoteles',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className={inter.className}>
        <AdminProvider>
          {children}
        </AdminProvider>
      </body>
    </html>
  );
}
```

#### **11.2 Crear src/app/page.tsx:**
```typescript
import { useAdminStats } from '@/hooks/useAdminStats';
import { DashboardStats } from '@/components/DashboardStats';
import { RecentActivity } from '@/components/RecentActivity';
import { QuickActions } from '@/components/QuickActions';
import { RevenueChart } from '@/components/charts/RevenueChart';
import { ReservationsChart } from '@/components/charts/ReservationsChart';

// Dashboard principal
// ... (implementar lógica completa)
```

#### **11.3 Crear src/app/hotels/page.tsx:**
```typescript
import { useHotelOperations } from '@/hooks/useHotelOperations';
import { HotelsTable } from '@/components/tables/HotelsTable';
import { HotelForm } from '@/components/forms/HotelForm';

// Página de gestión de hoteles
// ... (implementar lógica completa)
```

#### **11.4 Crear src/app/rooms/page.tsx:**
```typescript
import { useRoomManagement } from '@/hooks/useRoomManagement';
import { RoomsTable } from '@/components/tables/RoomsTable';
import { RoomForm } from '@/components/forms/RoomForm';

// Página de gestión de habitaciones
// ... (implementar lógica completa)
```

#### **11.5 Crear src/app/tokens/page.tsx:**
```typescript
import { useTokenCreation } from '@/hooks/useTokenCreation';
import { TokensTable } from '@/components/tables/TokensTable';
import { TokenForm } from '@/components/forms/TokenForm';

// Página de gestión de tokens
// ... (implementar lógica completa)
```

#### **11.6 Crear src/app/analytics/page.tsx:**
```typescript
import { RevenueChart } from '@/components/charts/RevenueChart';
import { ReservationsChart } from '@/components/charts/ReservationsChart';
import { HotelsChart } from '@/components/charts/HotelsChart';

// Página de analytics
// ... (implementar lógica completa)
```

### **12. Crear Servicios**

#### **12.1 Crear src/services/adminService.ts:**
```typescript
export class AdminService {
  static async getStats(): Promise<AdminStats> {
    // Lógica para obtener estadísticas
  }

  static async getHotels(): Promise<Hotel[]> {
    // Lógica para obtener hoteles
  }

  static async getRooms(): Promise<Room[]> {
    // Lógica para obtener habitaciones
  }

  static async getTokens(): Promise<Token[]> {
    // Lógica para obtener tokens
  }
}
```

#### **12.2 Crear src/services/blockchainService.ts:**
```typescript
import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/config/contract';

export class BlockchainService {
  static async createHotel(hotelData: Partial<Hotel>): Promise<string> {
    // Lógica para crear hotel en blockchain
  }

  static async createRoom(roomData: Partial<Room>): Promise<string> {
    // Lógica para crear habitación en blockchain
  }

  static async createToken(tokenData: Partial<Token>): Promise<string> {
    // Lógica para crear token en blockchain
  }
}
```

### **13. Crear Utilidades**

#### **13.1 Crear src/lib/utils.ts:**
```typescript
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: string): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(parseFloat(amount));
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date));
}
```

#### **13.2 Crear src/lib/validations.ts:**
```typescript
import { z } from 'zod';

export const emailSchema = z.string().email('Email inválido');
export const phoneSchema = z.string().regex(/^\+?[\d\s-()]+$/, 'Teléfono inválido');
export const urlSchema = z.string().url('URL inválida');
```

### **14. Configuración de Estilos**

#### **14.1 Crear src/app/globals.css:**
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --background: #ffffff;
  --foreground: #171717;
  --primary: #3b82f6;
  --primary-foreground: #ffffff;
  --secondary: #f1f5f9;
  --secondary-foreground: #0f172a;
  --muted: #f8fafc;
  --muted-foreground: #64748b;
  --accent: #f1f5f9;
  --accent-foreground: #0f172a;
  --destructive: #ef4444;
  --destructive-foreground: #ffffff;
  --border: #e2e8f0;
  --input: #e2e8f0;
  --ring: #3b82f6;
  --radius: 0.5rem;
}

@media (prefers-color-scheme: dark) {
  :root {
    --background: #0a0a0a;
    --foreground: #ededed;
    --primary: #3b82f6;
    --primary-foreground: #ffffff;
    --secondary: #1e293b;
    --secondary-foreground: #f8fafc;
    --muted: #1e293b;
    --muted-foreground: #94a3b8;
    --accent: #1e293b;
    --accent-foreground: #f8fafc;
    --destructive: #ef4444;
    --destructive-foreground: #ffffff;
    --border: #334155;
    --input: #334155;
    --ring: #3b82f6;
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

### **15. Configuración de Archivos de Configuración**

#### **15.1 Crear components.json:**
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

#### **15.2 Crear tsconfig.json:**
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

### **16. Scripts de Desarrollo**

#### **16.1 Actualizar package.json:**
```json
{
  "name": "booking-admin",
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
    "react-hook-form": "^7.0.0",
    "@hookform/resolvers": "^3.0.0",
    "zod": "^3.0.0",
    "lucide-react": "^0.400.0",
    "recharts": "^2.0.0",
    "date-fns": "^3.0.0",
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

### **17. Comandos de Desarrollo**

#### **17.1 Instalar dependencias:**
```bash
npm install
```

#### **17.2 Ejecutar en desarrollo:**
```bash
npm run dev
```

#### **17.3 Construir para producción:**
```bash
npm run build
```

#### **17.4 Ejecutar en producción:**
```bash
npm start
```

### **18. Configuración de Variables de Entorno**

#### **18.1 Crear .env.local:**
```env
NEXT_PUBLIC_CONTRACT_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
NEXT_PUBLIC_RPC_URL=http://localhost:8545
NEXT_PUBLIC_CHAIN_ID=31337
NEXT_PUBLIC_ADMIN_ADDRESS=0x...
```

### **19. Funcionalidades Principales**

#### **19.1 Dashboard:**
- Estadísticas generales del sistema
- Gráficos de ingresos y reservas
- Actividad reciente
- Acciones rápidas

#### **19.2 Gestión de Hoteles:**
- CRUD completo de hoteles
- Formularios de validación
- Tablas con paginación
- Búsqueda y filtros

#### **19.3 Gestión de Habitaciones:**
- CRUD completo de habitaciones
- Asociación con hoteles
- Gestión de precios y amenidades
- Validación de datos

#### **19.4 Gestión de Tokens:**
- Creación de tokens NFT
- Asociación con habitaciones
- Gestión de fechas y precios
- Estados de tokens

#### **19.5 Analytics:**
- Gráficos de ingresos
- Estadísticas de reservas
- Análisis de hoteles
- Reportes exportables

### **20. Características Técnicas**

#### **20.1 Autenticación:**
- Verificación de rol de administrador
- Validación de permisos
- Manejo de sesiones

#### **20.2 Formularios:**
- Validación con Zod
- Manejo de errores
- Formularios reactivos
- Validación en tiempo real

#### **20.3 Tablas:**
- Paginación
- Ordenamiento
- Filtros
- Búsqueda

#### **20.4 Gráficos:**
- Responsive design
- Interactividad
- Exportación de datos
- Múltiples tipos de gráficos

### **21. Optimizaciones**

#### **21.1 Performance:**
- Lazy loading de componentes
- Memoización con useCallback y useMemo
- Optimización de re-renders
- Caching de datos

#### **21.2 UX:**
- Loading states
- Error handling
- Toast notifications
- Confirmaciones de acciones

---

## 🎯 Resumen de Pasos Críticos

1. **Configuración inicial** con Next.js y TypeScript
2. **Instalación de dependencias** principales y de desarrollo
3. **Creación de estructura** de carpetas
4. **Configuración del contrato** y tipos
5. **Desarrollo de hooks** personalizados para administración
6. **Creación de componentes** base, formularios y tablas
7. **Implementación de páginas** principales
8. **Configuración de gráficos** y analytics
9. **Integración con blockchain** y verificación de roles
10. **Testing y optimización** final

Este plan permite reconstruir completamente el proyecto `booking-admin` desde cero manteniendo todas las funcionalidades de administración y características actuales.

