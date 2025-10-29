# Hotel Booking NFT - Panel del Hotel

Panel de gestión para hoteles en el sistema de reservas basado en NFTs. Este proyecto permite a los hoteles registrados gestionar sus habitaciones, crear tokens NFT por rango de fechas y monitorear el estado de sus reservas.

## 🚀 Características

- **Validación de Rol**: Verificación automática de permisos de hotel en el contrato inteligente
- **Creación de Habitaciones**: Interfaz intuitiva para crear tokens NFT de habitaciones
- **Dashboard Completo**: Vista general con estadísticas y información del hotel
- **Manejo de Errores Profesional**: Mensajes de error claros y estructurados
- **Gestión de Datos**: Información del hotel gestionada localmente (mock temporal)
- **Interfaz Responsiva**: Diseño moderno y amigable para dispositivos móviles y desktop

## 🛠️ Tecnologías

- **Next.js 15**: Framework de React con App Router
- **TypeScript**: Tipado estático para mayor robustez
- **Wagmi**: Biblioteca para interactuar con Ethereum
- **Tailwind CSS**: Framework de estilos utilitarios
- **Lucide React**: Iconos modernos y consistentes
- **Ethers.js**: Biblioteca para interactuar con contratos inteligentes

## 📋 Requisitos Previos

1. **Node.js** (versión 18 o superior)
2. **MetaMask** instalado en el navegador
3. **Red Anvil** ejecutándose en `http://localhost:8545`
4. **Contrato inteligente** desplegado y configurado
5. **Datos del hotel**: Información del hotel almacenada localmente (mock)

## 🚀 Instalación

1. **Instalar dependencias**:
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**:
   
   Copiar el ejemplo desde `config/`:
   ```bash
   cp ../../config/booking-hotel.env.example .env.local
   ```
   
   O crear `.env.local` manualmente:
   ```env
   NEXT_PUBLIC_CONTRACT_ADDRESS=0x...      # Dirección del contrato desplegado
   NEXT_PUBLIC_RPC_URL=http://127.0.0.1:8545
   NEXT_PUBLIC_CHAIN_ID=31337
   NEXT_PUBLIC_HOTEL_ADDRESS=0x70997970C51812dc3A010C7d01b50e0d17dc79C8
   ```

4. **Ejecutar en modo desarrollo**:
   ```bash
   npm run dev
   ```

5. **Abrir en el navegador**:
   ```
   http://localhost:3001
   ```

## 🏗️ Estructura del Proyecto

```
src/
├── app/                    # Páginas de Next.js
│   ├── layout.tsx         # Layout principal
│   └── page.tsx           # Dashboard principal
├── components/            # Componentes reutilizables
│   ├── ui/               # Componentes de UI base
│   ├── CreateRoomModal.tsx
│   ├── ErrorDisplay.tsx
│   └── SuccessDisplay.tsx
├── config/               # Configuración
│   └── contract.ts       # Configuración del contrato
├── hooks/                # Hooks personalizados
│   ├── useHotelBooking.ts
│   ├── useHotelRole.ts
│   ├── useHotelData.ts
│   └── useErrorHandler.ts
└── types/                # Definiciones de tipos
```

## 🔧 Funcionalidades Principales

### 1. Validación de Rol de Hotel
- Verificación automática de permisos en el contrato inteligente
- Mensajes claros para usuarios sin permisos
- Redirección apropiada según el estado de conexión

### 2. Creación de Habitaciones NFT
- Formulario intuitivo para crear tokens NFT
- Validación de fechas y precios
- Creación de tokens por rango de fechas (un token por día)
- Manejo de errores específicos de blockchain

### 3. Dashboard del Hotel
- **Estadísticas en tiempo real**:
  - Total de tokens NFT creados
  - Habitaciones disponibles
  - Habitaciones reservadas
  - Habitaciones en uso
- **Información del hotel**:
  - Datos de contacto
  - Ubicación
  - Descripción
  - Wallet del hotel

### 4. Lista de Habitaciones
- Vista detallada de todos los tokens NFT
- Estados visuales claros (Disponible, Reservada, En Uso, etc.)
- Información de precios y fechas
- Datos del cliente cuando aplica

## 🎨 Interfaz de Usuario

### Estados de la Aplicación
1. **No Conectado**: Solicita conexión de wallet
2. **Verificando Permisos**: Carga mientras verifica rol de hotel
3. **Acceso Denegado**: Usuario sin permisos de hotel
4. **Dashboard Activo**: Panel completo del hotel

### Componentes de Error
- **ErrorDisplay**: Muestra errores de manera profesional
- **SuccessDisplay**: Confirma acciones exitosas
- **Manejo de Errores**: Categorización y mensajes claros

## 🔐 Seguridad

- **Validación de Roles**: Solo hoteles registrados pueden acceder
- **Validación de Datos**: Verificación de fechas, precios y direcciones
- **Manejo de Errores**: No exposición de información sensible
- **Transacciones Seguras**: Uso de MetaMask para firmar transacciones

## 📱 Responsive Design

- **Mobile First**: Diseño optimizado para dispositivos móviles
- **Breakpoints**: Adaptación a tablets y desktop
- **Componentes Flexibles**: Grids y layouts responsivos

## 🚨 Manejo de Errores

### Tipos de Errores Manejados
- **Errores de Wallet**: Conexión, fondos insuficientes
- **Errores de Red**: Problemas de conectividad
- **Errores de Contrato**: Transacciones revertidas
- **Errores de Validación**: Datos incorrectos
- **Errores de Permisos**: Acceso denegado

### Mensajes de Error Profesionales
- Códigos de error específicos
- Descripciones claras del problema
- Sugerencias de solución
- Enlaces a soporte cuando aplica

## 🔄 Flujo de Trabajo

1. **Conexión**: Usuario conecta MetaMask
2. **Verificación**: Sistema verifica rol de hotel
3. **Dashboard**: Muestra información y estadísticas
4. **Creación**: Hotel crea habitaciones NFT
5. **Monitoreo**: Seguimiento del estado de reservas

## 🧪 Testing

Para probar la aplicación:

1. **Asegurar que Anvil esté ejecutándose**
2. **Conectar MetaMask a la red local**
3. **Registrar un hotel desde booking-admin**
4. **Acceder con la wallet del hotel**
5. **Crear habitaciones y verificar tokens**

