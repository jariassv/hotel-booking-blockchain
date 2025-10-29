// Configuración global del contrato para booking-admin
export const CONTRACT_CONFIG = {
  // Dirección del contrato desplegado
  ADDRESS: process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512',
  
  // Dirección del administrador
  ADMIN_ADDRESS: process.env.NEXT_PUBLIC_ADMIN_ADDRESS || '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
  
  // URL de la red local
  RPC_URL: process.env.NEXT_PUBLIC_RPC_URL || 'http://localhost:8545',
  
  // Chain ID de Anvil
  CHAIN_ID: parseInt(process.env.NEXT_PUBLIC_CHAIN_ID || '31337'),
  
  // ABI del contrato completo
  ABI: [
    // Funciones de roles (heredadas de AccessControl)
    'function hasRole(bytes32 role, address account) view returns (bool)',
    'function grantRole(bytes32 role, address account) external',
    'function revokeRole(bytes32 role, address account) external',
    
    // Funciones de administrador
    'function registerHotel(address hotel) external',
    
    // Funciones de hoteles
    'function isRoomAvailable(address hotel, uint256 roomId, uint256 startDate, uint256 endDate) view returns (bool)',
    'function getRoomTokens(address hotel, uint256 roomId) view returns (uint256[])',
    
    // Funciones de tokens
    'function mintRoomToken(uint256 roomId, uint8 roomType, uint256 startDate, uint256 endDate, uint256 pricePerDay) external returns (uint256[])',
    'function getTokenDetails(uint256 tokenId) view returns (tuple(address hotel, uint96 roomId, uint8 roomType, uint32 startDate, uint32 endDate, uint8 status, uint96 price, address payer))',
    'function totalSupply() view returns (uint256)',
    'function tokenURI(uint256 tokenId) view returns (string)',
    'function balanceOf(address owner) view returns (uint256)',
    'function ownerOf(uint256 tokenId) view returns (address)',
    
    // Eventos
    'event RoomTokenMinted(uint256 indexed tokenId, address indexed hotel, uint256 indexed roomId, uint8 roomType, uint256 startDate, uint256 endDate, uint256 price)',
    'event HotelRegistered(address indexed hotel)',
    'event TokenReserved(uint256 indexed tokenId, address indexed customer, uint256 amount)',
  ] as const,
} as const;

// Roles del contrato
export const ROLES = {
  HOTEL_ROLE: '0xd49d5dac48cd02d00c3c08dc59ad6d79d73fd0674b6b1a12ce63e5c9161e9b70',
  DEFAULT_ADMIN_ROLE: '0x0000000000000000000000000000000000000000000000000000000000000000',
} as const;

export const ADMIN_ROLE = ROLES.DEFAULT_ADMIN_ROLE;
export const HOTEL_ROLE = ROLES.HOTEL_ROLE;

