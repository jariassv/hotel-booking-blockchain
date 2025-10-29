# 🏨 booking-client - Aplicación Pública de Reservas

Aplicación web pública para usuarios finales del sistema de reservas de hoteles basado en blockchain. Permite buscar, visualizar y reservar habitaciones usando NFTs en la blockchain Ethereum.

## 🚀 Características

- **Búsqueda de Hoteles**: Explorar hoteles disponibles con filtros avanzados
- **Visualización de Habitaciones**: Ver habitaciones disponibles agrupadas por tipo
- **Reserva con NFTs**: Reservar habitaciones mediante interacción con contrato inteligente
- **Gestión de Reservas**: Ver y gestionar reservas propias (check-in, check-out, cancelación)
- **Integración Web3**: Conexión con MetaMask y interacción con blockchain
- **Diseño Moderno**: UI/UX profesional con animaciones y responsive design
- **Sincronización Off-chain**: Datos de hoteles almacenados localmente para mejor rendimiento

## 🛠️ Tecnologías

- **Next.js 15**: Framework React con App Router
- **TypeScript**: Tipado estático
- **Tailwind CSS**: Estilos utilitarios
- **Ethers.js v6**: Interacción con blockchain
- **Wagmi**: Hooks para Web3
- **React Query**: Gestión de estado del servidor
- **Framer Motion**: Animaciones fluidas
- **Lucide React**: Iconos modernos

## 📋 Requisitos Previos

1. **Node.js** (versión 18 o superior)
2. **MetaMask** instalado en el navegador
3. **Anvil** ejecutándose en `http://localhost:8545`
4. **Contrato inteligente** desplegado (ver [README principal](../../README.md))
5. **Fondos en ETH**: Para pagar reservas y gas fees

## 🚀 Instalación

1. **Instalar dependencias**:
   ```bash
   cd booking-client
   npm install
   ```

2. **Configurar variables de entorno**:
   
   Copiar el ejemplo desde `config/`:
   ```bash
   cp ../../config/booking-client.env.example .env.local
   ```
   
   O crear `.env.local` manualmente:
   ```env
   NEXT_PUBLIC_CONTRACT_ADDRESS=0x...      # Dirección del contrato desplegado
   NEXT_PUBLIC_RPC_URL=http://127.0.0.1:8545
   NEXT_PUBLIC_CHAIN_ID=31337
   ```

3. **Ejecutar en modo desarrollo**:
   ```bash
   npm run dev
   ```

4. **Abrir en el navegador**:
   ```
   http://localhost:3002
   ```

## 🏗️ Estructura del Proyecto

```
booking-client/
├── src/
│   ├── app/                    # Páginas de Next.js
│   │   ├── layout.tsx         # Layout principal con providers
│   │   ├── page.tsx           # Landing page
│   │   ├── hotel/[id]/        # Página de hotel individual
│   │   └── mis-reserv中学生as/ # Página de reservas del usuario
│   ├── components/             # Componentes reutilizables
│   │   ├── ui/                # Componentes base (shadcn/ui)
│   │   ├── Header.tsx         # Navegación principal
│   │   ├── HotelCard.tsx      # Tarjeta de hotel
│   │   ├── RoomCard.tsx       # Tarjeta de habitación
│   │   ├── ReservationModal.tsx
│   │   └── ...
│   ├── hooks/                 # Hooks personalizados
│   │   ├── useHotels.ts
│   │   ├── useReservation.ts
│   │   ├── useCheckIn.ts
│   │   └── useUserTokensSimple.ts
│   ├── config/                # Configuración
│   │   └── contract.ts        # ABI y configuración del contrato
│   ├── lib/                   # Utilidades
│   │   └── database.ts        # Gestión de datos locales
│   └── types/                 # Tipos TypeScript
└── public/                     # Archivos estáticos
```

## 🔧 Funcionalidades Principales

### Landing Page
- **Hero Section**: Presentación visual del servicio
- **Hotel Showcase**: Carrusel de hoteles destacados
- **Hotels Section**: Listado completo con búsqueda y filtros
- **Features Section**: Características principales del sistema
- **Footer**: Información y enlaces

### Página de Hotel Individual
- Información detallada del hotel
- Galería de imágenes
- Listado de habitaciones agrupadas por tipo
- **Filtros Laterales**:
  - Precio (rango)
  - Fecha (check-in/check-out)
  - Tipo de habitación
- **Modal de Reserva**: Proceso de reserva con confirmación

### Página de Mis Reservas
- Dashboard con estadísticas
- Listado de todas las reservas del usuario
- **Acciones por Reserva**:
  - Check-in (cuando corresponde)
  - Check-out
  - Cancelación
- Información detallada de cada reserva

## 🔐 Seguridad y Web3

- **Conexión con MetaMask**: Validación de red y cuenta
- **Validación de Transacciones**: Verificación antes de enviar
- **Manejo de Errores**: Mensajes claros para errores de blockchain
- **Confirmaciones**: Feedback visual de transacciones

## 📱 Responsive Design

- Diseño mobile-first
- Breakpoints optimizados
- Navegación adaptativa
- Componentes flexibles

## 🔄 Flujo de Usuario

1. **Exploración**: Usuario navega hoteles sin necesidad de conexión
2. **Conexión**: Conecta MetaMask al buscar reservar
3. **Selección**: Elige hotel y habitación disponible
4. **Reserva**: Confirma transacción en MetaMask
5. **Gestión**: Accede a "Mis Reservas" para gestionar

## 🧪 Testing

Para probar la aplicación:

1. Asegurar que Anvil esté ejecutándose
2. Desplegar el contrato (ver [README principal](../../README.md))
3. Registrar hoteles desde booking-admin
4. Crear tokens de habitación desde booking-hotel
5. Conectar MetaMask a la red local (chainId: 31337)
6. Acceder a http://localhost:3002
7. Explorar, buscar y reservar
