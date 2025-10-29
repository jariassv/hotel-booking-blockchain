## 🏨 PROYECTO-HOTELES

Sistema completo de reservas de hoteles impulsado por blockchain Ethereum y NFTs. Incluye aplicaciones para clientes, administradores y hoteles, además de los contratos inteligentes.

### 🧱 Arquitectura
- `booking-client`: Aplicación pública para usuarios finales (puerto 3002)
- `booking-admin`: Panel de administración del sistema (puerto 3000)
- `booking-hotel`: Panel de gestión para hoteles (puerto 3001)
- `smart-contract-hoteles`: Contratos inteligentes en Solidity (Foundry)
- `config/`: Archivos de ejemplo para variables de entorno
- `docs/`: Planes y documentación técnica

### 🏗️ Arquitectura general del sistema
- Frontend: `booking-client`, `booking-admin`, `booking-hotel` (Next.js App Router)
- Blockchain: `smart-contract-hoteles` (Foundry, Solidity) como fuente de verdad para reservas/tokenización
- Sincronización de datos: actualmente mock local para catálogos/estado visual; objetivo: backend con base de datos persistente
- Comunicación Web3: `ethers` + `wagmi` para lectura/escritura en el contrato `HotelBookingNFT`

Flujo resumido
1) Usuario navega en `booking-client` y consulta disponibilidad leyendo del contrato
2) Realiza reserva: transacción que emite/actualiza un NFT (token de reserva)
3) `booking-hotel` gestiona habitaciones/tokens/reservas por hotel (operaciones con rol HOTEL)
4) `booking-admin` administra el sistema (altas de hoteles, métricas, roles ADMIN)

Roles y permisos (on-chain)
- ADMIN: operaciones globales del sistema y gestión de hoteles
- HOTEL: gestión de sus habitaciones, emisión/gestión de tokens de reserva
- USUARIO: creación/gestión de sus reservas NFT

Ambientes
- Desarrollo local: Anvil (chainId 31337) + apps Next.js en puertos 3000–3002
- Otros entornos: ajustar `CONTRACT_ADDRESS`, `RPC_URL` y `CHAIN_ID` en `.env.local`

Dependencias clave
- UI/Estado: Tailwind, React Query, React Hook Form + Zod (admin/hotel)
- Web3: Ethers v6, Wagmi
- Gráficos (admin/hotel): Recharts

### 🛠️ Requisitos
- Node.js 18+
- npm 9+
- Git
- Foundry (forge, anvil, cast)

### 🚀 Inicio rápido
1) Instalar herramientas base y dependencias
```bash
# Instalar dependencias en cada app (ejecutar dentro de cada carpeta booking-*)
npm install
```

2) Variables de entorno
```bash
# Copiar ejemplos y completar valores
cp config/*.env.example .
# O crea .env.local en cada app con al menos:
# NEXT_PUBLIC_CONTRACT_ADDRESS, NEXT_PUBLIC_RPC_URL, NEXT_PUBLIC_CHAIN_ID
```

2.1) Configurar datos del contrato por aplicación
- booking-client (`booking-client/.env.local`):
```env
NEXT_PUBLIC_CONTRACT_ADDRESS=0x...      # Dirección del contrato desplegado (salida del paso 3)
NEXT_PUBLIC_RPC_URL=http://127.0.0.1:8545
NEXT_PUBLIC_CHAIN_ID=31337
```

- booking-admin (`booking-admin/.env.local`):
```env
NEXT_PUBLIC_CONTRACT_ADDRESS=0x...
NEXT_PUBLIC_RPC_URL=http://127.0.0.1:8545
NEXT_PUBLIC_CHAIN_ID=31337
NEXT_PUBLIC_ADMIN_ADDRESS=0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266  # (opcional) dirección que tendrá rol Admin
```

- booking-hotel (`booking-hotel/.env.local`):
```env
NEXT_PUBLIC_CONTRACT_ADDRESS=0x...
NEXT_PUBLIC_RPC_URL=http://127.0.0.1:8545
NEXT_PUBLIC_CHAIN_ID=31337
NEXT_PUBLIC_HOTEL_ADDRESS=0x70997970C51812dc3A010C7d01b50e0d17dc79C8   # (opcional) dirección del hotel
```

Notas:
- La `NEXT_PUBLIC_CONTRACT_ADDRESS` proviene del despliegue en el paso 3 (mira la salida de forge script).
- En red local (Anvil) el `CHAIN_ID` es 31337 y el `RPC_URL` es `http://127.0.0.1:8545`.
- Si usas otra red, ajusta estos valores según el endpoint y chainId correspondiente.

3) Red local y despliegue de contratos
```bash
cd smart-contract-hoteles
anvil &                # Red local de Ethereum
sleep 3
forge script script/DeployComplete.s.sol \
  --rpc-url http://127.0.0.1:8545 \
  --broadcast
```
Guarda la dirección desplegada y actualízala en las `.env.local` de las apps.

4) Levantar aplicaciones
```bash
# En terminales separadas
cd booking-admin && npm run dev   # http://localhost:3000
cd booking-hotel && npm run dev   # http://localhost:3001
cd booking-client && npm run dev  # http://localhost:3002
```

### 🌐 URLs locales
- Admin: http://localhost:3000
- Hotel: http://localhost:3001
- Client: http://localhost:3002

### 🔑 Cuentas de prueba (Anvil)
```
Admin:   0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
Hotel:   0x70997970C51812dc3A010C7d01b50e0d17dc79C8
Cliente: 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC
```

---

## 🧭 Resumen de proyectos

### booking-client (App pública)
- Búsqueda y visualización de hoteles y habitaciones
- Reserva mediante interacción con contrato NFT
- Gestión de "Mis reservas" (check-in, check-out, cancelación)
- Stack: Next.js 15, TypeScript, Tailwind, Ethers.js, Wagmi, React Query, Framer Motion
- Rutas clave: `page.tsx`, `hotel/[id]`, `mis-reservas`

### booking-admin (Panel administrador)
- Gestión global: hoteles, habitaciones, tokens, analytics
- Dashboard con métricas y gráficos (Recharts)
- Validación de formularios con React Hook Form + Zod
- Stack: Next.js 15, TypeScript, Tailwind, Ethers.js, Wagmi, React Query
- Secciones: `hotels`, `rooms`, `tokens`, `analytics`

### booking-hotel (Panel hotel)
- Gestión específica por hotel: habitaciones, tokens, reservas y ajustes
- Dashboard con ingresos, ocupación y reservas recientes
- Subida de archivos/imágenes y formularios validados (Zod)
- Stack: Next.js 15, TypeScript, Tailwind, Ethers.js, Wagmi, React Query
- Secciones: `rooms`, `tokens`, `reservations`, `settings`

### smart-contract-hoteles (Solidity)
- Contrato principal `HotelBookingNFT` con roles (Admin/Hotel/Usuario)
- Reserva mediante emisión y estado de NFTs
- Scripts de despliegue (Foundry) y test end-to-end
- Herramientas: Foundry (forge, anvil), Solidity 0.8.24

---

## 📚 Documentación
Los planes detallados de cada app y del proyecto completo están en `docs/`:
- `docs/PLAN_PROYECTO_COMPLETO.md`: visión, stack, flujos, scripts y CI/CD
- `docs/PLAN_BOOKING_CLIENT.md`: arquitectura de la app pública y pasos de reconstrucción
- `docs/PLAN_BOOKING_ADMIN.md`: módulos de administración y estructura
- `docs/PLAN_BOOKING_HOTEL.md`: flujos de gestión para hoteles

---

## 🧪 Desarrollo y testing
```bash
# Contratos
cd smart-contract-hoteles
forge build
forge test

# Aplicaciones
cd booking-client && npm run dev
cd booking-admin && npm run dev
cd booking-hotel && npm run dev
```

---

## 📝 Mejoras pendientes
- Persistencia real: backend (REST/GraphQL) con PostgreSQL + ORM (p.ej. Prisma) sustituyendo localStorage
- Indexación off-chain: listeners de eventos y sincronía a DB (The Graph/Subgraph o servicio propio)
- Media e imágenes: almacenamiento en S3/IPFS, gestión desde admin/hotel, y optimización de imágenes
- Personalización de hoteles: branding (logo/colores), galerías, amenities extendidas y descripciones ricas
- Experiencia de usuario: estado transaccional unificado, reintentos y mensajes claros de error Web3
- Costes on-chain: revisión de gas y posibles optimizaciones en funciones críticas
