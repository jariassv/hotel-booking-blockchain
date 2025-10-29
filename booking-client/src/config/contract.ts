// Configuración del contrato HotelBookingNFT
export const CONTRACT_CONFIG = {
  // Dirección del contrato desplegado (debe coincidir con booking-hotel y booking-admin)
  ADDRESS: '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512',
  
  // ABI del contrato HotelBookingNFT
  ABI: [
    // Funciones de lectura
    "function getRoomTokens(address hotel, uint256 roomId) external view returns (uint256[] memory)",
    "function getTokenDetails(uint256 tokenId) external view returns (tuple(address hotel, uint96 roomId, uint8 roomType, uint32 startDate, uint32 endDate, uint8 status, uint96 price, address payer))",
    "function ownerOf(uint256 tokenId) external view returns (address)",
    "function balanceOf(address owner) external view returns (uint256)",
    "function tokenURI(uint256 tokenId) external view returns (string memory)",
    "function totalSupply() external view returns (uint256)",
    "function tokenByIndex(uint256 index) external view returns (uint256)",
    
    // Funciones de escritura
    "function bookToken(uint256 tokenId) external payable",
    "function checkIn(uint256 tokenId) external",
    "function checkOut(uint256 tokenId) external",
    "function cancelReservation(uint256 tokenId) external",
    "function markExpired(uint256 tokenId) external",
    
    // Funciones de hotel
    "function mintRoomToken(uint256 roomId, uint8 roomType, uint256 startDate, uint256 endDate, uint256 pricePerDay) external returns (uint256[] memory)",
    
    // Funciones de utilidad
    "function isRoomAvailable(address hotel, uint256 roomId, uint256 startDate, uint256 endDate) external view returns (bool)",
    "function getEscrowAmount(uint256 tokenId) external view returns (uint256)",
    
    // Eventos
    "event HotelRegistered(address indexed hotel)",
    "event RoomTokenMinted(uint256 indexed tokenId, address indexed hotel, uint256 indexed roomId, uint8 roomType, uint256 startDate, uint256 endDate, uint256 price)",
    "event TokenReserved(uint256 indexed tokenId, address indexed customer, uint256 amount)",
    "event CheckIn(uint256 indexed tokenId, address indexed who)",
    "event CheckOut(uint256 indexed tokenId, address indexed who)",
    "event TokenCancelled(uint256 indexed tokenId, address indexed who, uint256 refundAmount)",
    "event TokenExpired(uint256 indexed tokenId)",
    "event PaymentReleased(uint256 indexed tokenId, address indexed hotel, uint256 amount)"
  ],
  
  // Configuración de red
  NETWORK: {
    chainId: 31337, // Anvil local
    name: 'Anvil Local',
    rpcUrl: 'http://localhost:8545'
  },
  
  // Configuración de gas
  GAS_CONFIG: {
    gasLimit: 500000,
    gasPrice: '20000000000' // 20 gwei
  },
  
  // Configuración de pagos
  PAYMENT_CONFIG: {
    useERC20: false, // Usar ETH por defecto
    stablecoin: '0x0000000000000000000000000000000000000000', // No stablecoin por defecto
    platformFeePercent: 5 // 5% fee
  }
};

// Tipos de habitación
export const ROOM_TYPES = {
  0: 'Standard',
  1: 'Deluxe', 
  2: 'Suite'
} as const;

// Estados de tokens
export const TOKEN_STATUS = {
  0: 'Disponible',
  1: 'Reservado',
  2: 'En Uso',
  3: 'Finalizado',
  4: 'Cancelado',
  5: 'Expirado'
} as const;

// Colores para estados
export const STATUS_COLORS = {
  0: 'bg-green-100 text-green-800', // Disponible
  1: 'bg-blue-100 text-blue-800',   // Reservado
  2: 'bg-yellow-100 text-yellow-800', // En Uso
  3: 'bg-gray-100 text-gray-800',   // Finalizado
  4: 'bg-red-100 text-red-800',     // Cancelado
  5: 'bg-orange-100 text-orange-800' // Expirado
} as const;

// Configuración de búsqueda de tokens
export const TOKEN_SEARCH_CONFIG = {
  MAX_TOKENS_TO_CHECK: 100, // Límite razonable para buscar tokens
  BATCH_SIZE: 10, // Procesar tokens en lotes
  RETRY_ATTEMPTS: 3, // Reintentos en caso de error
  TIMEOUT: 30000 // 30 segundos timeout
};

// URLs de exploradores de blockchain
export const EXPLORER_URLS = {
  LOCAL: 'http://localhost:8545',
  ETHERSCAN: 'https://etherscan.io',
  POLYGON: 'https://polygonscan.com'
};

// Utilidades para formateo
export const FORMAT_UTILS = {
  formatPrice: (price: string | number): string => {
    const numPrice = typeof price === 'string' ? parseFloat(price) : price;
    return `${numPrice.toFixed(3)} ETH`;
  },
  
  formatDate: (timestamp: number | string): string => {
    try {
      // Convertir a número si es string
      const timestampNum = typeof timestamp === 'string' ? parseInt(timestamp) : timestamp;
      
      // Verificar si el timestamp es válido
      if (isNaN(timestampNum) || timestampNum <= 0) {
        console.warn('⚠️ Timestamp inválido:', timestamp);
        return 'Fecha inválida';
      }
      
      // Crear fecha - los timestamps de blockchain suelen estar en segundos
      const date = new Date(timestampNum * 1000);
      
      // Verificar si la fecha es válida
      if (isNaN(date.getTime())) {
        console.warn('⚠️ Fecha inválida creada desde timestamp:', timestamp);
        return 'Fecha inválida';
      }
      
      return date.toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      console.error('❌ Error formateando fecha:', error, 'Timestamp:', timestamp);
      return 'Fecha inválida';
    }
  },
  
  formatAddress: (address: string): string => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  }
};

// Configuración de errores
export const ERROR_MESSAGES = {
  CONTRACT_NOT_AVAILABLE: 'Contrato no disponible',
  WALLET_NOT_CONNECTED: 'Wallet no conectada',
  INSUFFICIENT_FUNDS: 'Fondos insuficientes',
  TRANSACTION_FAILED: 'Transacción falló',
  TOKEN_NOT_FOUND: 'Token no encontrado',
  ROOM_NOT_AVAILABLE: 'Habitación no disponible',
  INVALID_DATES: 'Fechas inválidas',
  UNAUTHORIZED: 'No autorizado'
};

// Configuración de debugging
export const DEBUG_CONFIG = {
  ENABLE_LOGS: process.env.NODE_ENV === 'development',
  LOG_LEVEL: 'info' as 'debug' | 'info' | 'warn' | 'error',
  ENABLE_CONTRACT_DEBUG: true
};
