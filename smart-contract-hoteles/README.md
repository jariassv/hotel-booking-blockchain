# HotelBookingNFT - Sistema de Reservas de Hotel con NFTs

## Descripción

HotelBookingNFT es un contrato inteligente basado en ERC-721 que permite a los hoteles emitir tokens NFT para representar reservas de habitaciones. Cada NFT representa una reserva única con fechas específicas, tipo de habitación y precio, proporcionando un sistema transparente y descentralizado para la gestión de reservas hoteleras.

## Características Principales

- **Tokens ERC-721**: Cada reserva es un NFT único
- **Control de Acceso**: Solo hoteles verificados pueden emitir tokens
- **Sistema de Pagos**: Soporte para ETH y tokens ERC-20 (stablecoins)
- **Estados de Reserva**: Disponible, Reservado, En Uso, Finalizado, Cancelado, Expirado
- **Políticas de Cancelación**: Reembolsos configurables según antelación
- **Prevención de Solapamientos**: No permite reservas superpuestas para la misma habitación
- **Sistema de Escrow**: Pagos retenidos hasta check-out o cancelación
- **Comisiones de Plataforma**: Configurables por el administrador

## Arquitectura Técnica

### Stack Tecnológico
- **Solidity**: ^0.8.19
- **Foundry**: Framework de desarrollo y testing
- **OpenZeppelin**: Contratos base (ERC721, AccessControl, ReentrancyGuard)

### Estructura del Contrato

```solidity
contract HotelBookingNFT is ERC721, AccessControl, ReentrancyGuard {
    // Enums
    enum RoomType { Standard, Deluxe, Suite }
    enum TokenStatus { Disponible, Reservado, EnUso, Finalizado, Cancelado, Expirado }
    
    // Estructura principal
    struct RoomToken {
        uint256 id;
        address hotel;
        uint256 roomId;
        RoomType roomType;
        uint256 startDate;
        uint256 endDate;
        TokenStatus status;
        uint256 price;
        address payer;
    }
}
```

## Instalación y Configuración

### Prerrequisitos
- Node.js (versión 16 o superior)
- Foundry instalado

### Instalación

```bash
# Clonar el repositorio
git clone <repository-url>
cd smart-contract-hoteles

# Instalar dependencias
forge install OpenZeppelin/openzeppelin-contracts

# Compilar contratos
forge build

# Ejecutar tests
forge test
```

## Uso del Contrato

### 1. Deployment

```solidity
// Deploy del contrato
HotelBookingNFT hotelBooking = new HotelBookingNFT(
    platformWallet,    // Dirección de la billetera de la plataforma
    stablecoinAddress,  // Dirección del token ERC-20 (opcional)
    useERC20           // true para usar ERC-20, false para ETH
);
```

### 2. Registro de Hoteles

```solidity
// Solo el administrador puede registrar hoteles
hotelBooking.registerHotel(hotelAddress);
```

### 3. Emisión de Tokens de Habitación

```solidity
// Solo hoteles registrados pueden emitir tokens
uint256 tokenId = hotelBooking.mintRoomToken(
    roomId,           // ID único de la habitación
    RoomType.Standard, // Tipo de habitación
    startDate,        // Fecha de check-in (timestamp)
    endDate,          // Fecha de check-out (timestamp)
    price             // Precio en wei o tokens ERC-20
);
```

### 4. Reserva de Habitación

```solidity
// Cliente reserva pagando el precio
hotelBooking.bookToken{value: price}(tokenId);

// Para ERC-20, primero aprobar y luego reservar
stablecoin.approve(address(hotelBooking), price);
hotelBooking.bookToken(tokenId);
```

### 5. Check-in y Check-out

```solidity
// Check-in (cliente o hotel)
hotelBooking.checkIn(tokenId);

// Check-out (cliente o hotel)
hotelBooking.checkOut(tokenId);
```

### 6. Cancelación

```solidity
// Cancelar reserva (cliente o hotel)
hotelBooking.cancelReservation(tokenId);
```

## Funciones Principales

### Para Administradores

- `registerHotel(address hotel)`: Registrar nuevo hotel
- `updatePlatformConfig(...)`: Actualizar configuración de la plataforma
- `updateCancellationPolicy(...)`: Actualizar política de cancelación
- `updateNoShowGracePeriod(uint256 period)`: Actualizar período de gracia para no-show

### Para Hoteles

- `mintRoomToken(...)`: Emitir token de habitación
- `checkIn(uint256 tokenId)`: Check-in de huésped
- `checkOut(uint256 tokenId)`: Check-out de huésped
- `cancelReservation(uint256 tokenId)`: Cancelar reserva

### Para Clientes

- `bookToken(uint256 tokenId)`: Reservar habitación
- `checkIn(uint256 tokenId)`: Check-in
- `cancelReservation(uint256 tokenId)`: Cancelar reserva

### Funciones de Consulta

- `getTokenDetails(uint256 tokenId)`: Obtener detalles del token
- `getRoomTokens(address hotel, uint256 roomId)`: Obtener tokens de una habitación
- `isRoomAvailable(...)`: Verificar disponibilidad de habitación
- `getEscrowAmount(uint256 tokenId)`: Obtener cantidad en escrow

## Estados del Token

1. **Disponible**: Token creado, disponible para reserva
2. **Reservado**: Pagado y reservado por un cliente
3. **En Uso**: Cliente ha hecho check-in
4. **Finalizado**: Cliente ha hecho check-out, pago liberado
5. **Cancelado**: Reserva cancelada, reembolso procesado
6. **Expirado**: No-show, pago liberado al hotel

## Políticas de Cancelación

El contrato implementa una política de cancelación configurable:

- **Reembolso Completo**: Cancelación con suficiente antelación (configurable, default 7 días)
- **Reembolso Parcial**: Cancelación con antelación media (configurable, default 3 días, 50%)
- **Sin Reembolso**: Cancelación tardía (menos de 3 días por defecto)

## Eventos Emitidos

```solidity
event HotelRegistered(address indexed hotel);
event RoomTokenMinted(uint256 indexed tokenId, address indexed hotel, ...);
event TokenReserved(uint256 indexed tokenId, address indexed customer, uint256 amount);
event CheckIn(uint256 indexed tokenId, address indexed who);
event CheckOut(uint256 indexed tokenId, address indexed who);
event TokenCancelled(uint256 indexed tokenId, address indexed who, uint256 refundAmount);
event TokenExpired(uint256 indexed tokenId);
event PaymentReleased(uint256 indexed tokenId, address indexed hotel, uint256 amount);
```

## Seguridad

### Medidas Implementadas

- **ReentrancyGuard**: Protección contra ataques de reentrancy
- **AccessControl**: Control de roles y permisos
- **Validación de Inputs**: Verificación de fechas, precios y estados
- **Prevención de Solapamientos**: No permite reservas superpuestas
- **Transferencias Seguras**: Uso de SafeERC20 para tokens ERC-20

### Consideraciones de Seguridad

- Los pagos se mantienen en escrow hasta check-out o cancelación
- Solo hoteles verificados pueden emitir tokens
- Las transferencias están restringidas durante reservas activas
- Validación estricta de fechas y estados

## Testing

El proyecto incluye una suite completa de tests que cubre:

- **Registro y Permisos**: Tests A1-A2
- **Emisión de Tokens**: Tests B1-B5
- **Reservas**: Tests C1-C3
- **Check-in**: Tests D1-D3
- **Check-out**: Tests E1-E3
- **Cancelaciones**: Tests F1-F3
- **Expiración**: Tests G1-G2
- **Transferencias**: Tests H1-H2
- **Casos Edge**: Tests I1-I3

### Ejecutar Tests

```bash
# Todos los tests
forge test

# Tests específicos
forge test --match-test test_A1_AdminRegistersHotel

# Tests con verbosidad
forge test -vvv

# Tests con gas reporting
forge test --gas-report
```

## Gas Optimization

El contrato está optimizado para eficiencia de gas:

- Uso de custom errors en lugar de strings
- Mapeos eficientes para búsquedas
- Evita bucles largos en operaciones críticas
- Uso de SafeERC20 para transferencias seguras

## Deployment

### Red Local (Anvil)

```bash
# Iniciar nodo local
anvil

# Deploy en red local
forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --private-key $PRIVATE_KEY --broadcast
```

### Red de Test (Sepolia)

```bash
forge script script/Deploy.s.sol --rpc-url $SEPOLIA_RPC_URL --private-key $PRIVATE_KEY --broadcast --verify
```

## Configuración de Variables de Entorno

Crear archivo `.env`:

```bash
PRIVATE_KEY=your_private_key
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/your_project_id
ETHERSCAN_API_KEY=your_etherscan_api_key
```

## Estructura del Proyecto

```
smart-contract-hoteles/
├── src/
│   ├── HotelBookingNFT.sol    # Contrato principal
│   └── MockERC20.sol          # Token mock para testing
├── test/
│   └── HotelBookingNFT.t.sol  # Tests completos
├── script/
│   └── Deploy.s.sol           # Script de deployment
├── lib/
│   └── openzeppelin-contracts/ # Dependencias
└── foundry.toml               # Configuración de Foundry
```

## Contribución

1. Fork del repositorio
2. Crear rama feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -m 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crear Pull Request

## Licencia

MIT License - ver archivo LICENSE para detalles.

## Contacto

Para preguntas o soporte, contactar a [email@ejemplo.com]

## Changelog

### v1.0.0
- Implementación inicial del sistema de reservas
- Soporte para ETH y ERC-20
- Sistema completo de testing
- Documentación completa

---

**Nota**: Este contrato está diseñado para uso en mainnet después de auditorías de seguridad exhaustivas. Se recomienda realizar auditorías independientes antes del deployment en producción.