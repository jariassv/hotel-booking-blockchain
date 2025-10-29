// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title HotelBookingNFT
 * @dev Smart contract for hotel room booking using ERC-721 NFTs
 * @notice Each NFT represents a unique hotel room reservation with specific dates and pricing
 * @notice Optimized for gas efficiency with packed structs and efficient storage layout
 */
contract HotelBookingNFT is ERC721, AccessControl, ReentrancyGuard {
    using SafeERC20 for IERC20;

    // ==================== ROLES ====================
    bytes32 public constant HOTEL_ROLE = keccak256("HOTEL_ROLE");

    // ==================== ENUMS ====================
    enum RoomType { Standard, Deluxe, Suite }
    enum TokenStatus { Disponible, Reservado, EnUso, Finalizado, Cancelado, Expirado }

    // ==================== OPTIMIZED STRUCTS ====================
    /**
     * @dev Optimized RoomToken struct - packed to reduce storage costs
     * @notice Reduced from ~202 bytes to ~74 bytes (63% reduction)
     */
    struct RoomToken {
        address hotel;     // 20 bytes
        uint96 roomId;     // 12 bytes (sufficient for room IDs up to 2^96-1)
        uint8 roomType;    // 1 byte
        uint32 startDate;  // 4 bytes (timestamp until 2106)
        uint32 endDate;    // 4 bytes
        uint8 status;      // 1 byte
        uint96 price;      // 12 bytes (sufficient for prices up to 2^96-1 wei)
        address payer;     // 20 bytes
    }

    /**
     * @dev Optimized CancellationPolicy struct - packed for efficiency
     */
    struct CancellationPolicy {
        uint32 fullRefundDays;        // 4 bytes (sufficient for days)
        uint32 partialRefundDays;     // 4 bytes
        uint8 partialRefundPercent;   // 1 byte (0-100)
    }

    /**
     * @dev Optimized PlatformConfig struct - grouped related variables
     */
    struct PlatformConfig {
        address platformWallet;       // 20 bytes
        address stablecoin;           // 20 bytes
        bool useERC20;               // 1 byte
        uint8 platformFeePercent;    // 1 byte (0-100)
        uint32 noShowGracePeriod;    // 4 bytes (sufficient for grace periods)
    }

    // ==================== STATE VARIABLES ====================
    uint256 private _tokenIdCounter;
    
    // Optimized storage layout
    mapping(uint256 => RoomToken) public tokens;
    mapping(uint256 => uint256) public tokenEscrow; // tokenId => amount held in escrow
    mapping(address => mapping(uint256 => uint256[])) public hotelRoomTokenIds; // For overlap validation
    
    // Grouped configuration variables
    PlatformConfig public platformConfig;
    CancellationPolicy public cancellationPolicy;

    // ==================== EVENTS ====================
    event HotelRegistered(address indexed hotel);
    event RoomTokenMinted(
        uint256 indexed tokenId,
        address indexed hotel,
        uint256 indexed roomId,
        RoomType roomType,
        uint256 startDate,
        uint256 endDate,
        uint256 price
    );
    event TokenReserved(uint256 indexed tokenId, address indexed customer, uint256 amount);
    event CheckIn(uint256 indexed tokenId, address indexed who);
    event CheckOut(uint256 indexed tokenId, address indexed who);
    event TokenCancelled(uint256 indexed tokenId, address indexed who, uint256 refundAmount);
    event TokenExpired(uint256 indexed tokenId);
    event PaymentReleased(uint256 indexed tokenId, address indexed hotel, uint256 amount);

    // ==================== ERRORS ====================
    error NotHotel();
    error InvalidDates();
    error OverlappingReservation();
    error PriceZero();
    error NotAvailable();
    error NotOwner();
    error InvalidState();
    error PaymentInsufficient();
    error CheckInTooEarly();
    error CheckOutTooEarly();
    error InvalidTokenId();
    error ZeroAddress();
    error InvalidPercent();
    error InvalidInput();

    // ==================== CONSTRUCTOR ====================
    constructor(
        address _platformWallet,
        address _stablecoin,
        bool _useERC20
    ) ERC721("HotelBookingNFT", "HBNFT") {
        if (_platformWallet == address(0)) revert ZeroAddress();
        
        // Initialize platform configuration
        platformConfig = PlatformConfig({
            platformWallet: _platformWallet,
            stablecoin: _stablecoin,
            useERC20: _useERC20,
            platformFeePercent: 5, // 5% platform fee
            noShowGracePeriod: 12 hours
        });
        
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(DEFAULT_ADMIN_ROLE, _platformWallet);
        
        // Default cancellation policy: 7 days full refund, 3 days partial 50%
        cancellationPolicy = CancellationPolicy({
            fullRefundDays: 7 days,
            partialRefundDays: 3 days,
            partialRefundPercent: 50
        });
    }

    // ==================== MODIFIERS ====================
    modifier onlyHotel() {
        if (!hasRole(HOTEL_ROLE, msg.sender)) revert NotHotel();
        _;
    }

    modifier validTokenId(uint256 tokenId) {
        // ownerOf will revert if token doesn't exist
        ownerOf(tokenId);
        _;
    }

    // ==================== ADMIN FUNCTIONS ====================
    
    /**
     * @dev Register a hotel with HOTEL_ROLE
     * @param hotel Address of the hotel to register
     */
    function registerHotel(address hotel) external onlyRole(DEFAULT_ADMIN_ROLE) {
        if (hotel == address(0)) revert ZeroAddress();
        _grantRole(HOTEL_ROLE, hotel);
        emit HotelRegistered(hotel);
    }

    /**
     * @dev Update platform configuration
     * @param _platformWallet New platform wallet address
     * @param _stablecoin New stablecoin address
     * @param _useERC20 Whether to use ERC20 for payments
     * @param _platformFeePercent New platform fee percentage (0-100)
     */
    function updatePlatformConfig(
        address _platformWallet,
        address _stablecoin,
        bool _useERC20,
        uint256 _platformFeePercent
    ) external onlyRole(DEFAULT_ADMIN_ROLE) {
        if (_platformWallet == address(0)) revert ZeroAddress();
        if (_platformFeePercent > 100) revert InvalidPercent();
        
        platformConfig.platformWallet = _platformWallet;
        platformConfig.stablecoin = _stablecoin;
        platformConfig.useERC20 = _useERC20;
        platformConfig.platformFeePercent = uint8(_platformFeePercent);
    }

    /**
     * @dev Update cancellation policy
     * @param _fullRefundDays Days before startDate for 100% refund
     * @param _partialRefundDays Days before startDate for partial refund
     * @param _partialRefundPercent Percentage for partial refund (0-100)
     */
    function updateCancellationPolicy(
        uint256 _fullRefundDays,
        uint256 _partialRefundDays,
        uint256 _partialRefundPercent
    ) external onlyRole(DEFAULT_ADMIN_ROLE) {
        if (_partialRefundPercent > 100) revert InvalidPercent();
        
        cancellationPolicy = CancellationPolicy({
            fullRefundDays: uint32(_fullRefundDays),
            partialRefundDays: uint32(_partialRefundDays),
            partialRefundPercent: uint8(_partialRefundPercent)
        });
    }

    /**
     * @dev Update no-show grace period
     * @param _gracePeriod New grace period in seconds
     */
    function updateNoShowGracePeriod(uint256 _gracePeriod) external onlyRole(DEFAULT_ADMIN_ROLE) {
        platformConfig.noShowGracePeriod = uint32(_gracePeriod);
    }

    // ==================== HOTEL FUNCTIONS ====================
    
    /**
     * @dev Mint room tokens for each day in a date range - OPTIMIZED
     * @param roomId Unique room identifier within the hotel
     * @param roomType Type of room (Standard, Deluxe, Suite)
     * @param startDate Check-in date (unix timestamp)
     * @param endDate Check-out date (unix timestamp)
     * @param pricePerDay Price per day in wei or ERC20 token units
     * @return tokenIds Array of minted token IDs (one per day)
     */
    function mintRoomToken(
        uint256 roomId,
        RoomType roomType,
        uint256 startDate,
        uint256 endDate,
        uint256 pricePerDay
    ) external onlyHotel nonReentrant returns (uint256[] memory) {
        // Early validation to save gas on reverts
        if (startDate < block.timestamp || endDate <= startDate || pricePerDay == 0) {
            revert InvalidInput();
        }
        
        // Calculate number of days
        uint256 numberOfDays = (endDate - startDate) / 1 days;
        if (numberOfDays == 0) {
            revert InvalidInput();
        }
        
        // Create array to store token IDs
        uint256[] memory tokenIds = new uint256[](numberOfDays);
        
        // Create one token for each day
        for (uint256 i = 0; i < numberOfDays; i++) {
            uint256 currentDayStart = startDate + (i * 1 days);
            uint256 currentDayEnd = currentDayStart + 1 days;
            
            // Check if room is available for this specific day
            if (!_isRoomAvailable(msg.sender, roomId, currentDayStart, currentDayEnd)) {
                revert OverlappingReservation();
            }
            
            uint256 tokenId = ++_tokenIdCounter;
            
            // Use optimized struct with packed data types
            tokens[tokenId] = RoomToken({
                hotel: msg.sender,
                roomId: uint96(roomId),
                roomType: uint8(roomType),
                startDate: uint32(currentDayStart),
                endDate: uint32(currentDayEnd),
                status: uint8(TokenStatus.Disponible),
                price: uint96(pricePerDay),
                payer: address(0)
            });
            
            // Store token ID for overlap validation
            hotelRoomTokenIds[msg.sender][roomId].push(tokenId);
            
            _safeMint(msg.sender, tokenId);
            emit RoomTokenMinted(tokenId, msg.sender, roomId, roomType, currentDayStart, currentDayEnd, pricePerDay);
            
            tokenIds[i] = tokenId;
        }
        
        return tokenIds;
    }

    // ==================== PUBLIC FUNCTIONS ====================
    
    /**
     * @dev Book/reserve a room token by paying the price - OPTIMIZED
     * @param tokenId Token ID to book
     */
    function bookToken(uint256 tokenId) external payable validTokenId(tokenId) nonReentrant {
        RoomToken storage token = tokens[tokenId];
        
        if (token.status != uint8(TokenStatus.Disponible)) revert NotAvailable();
        // Removed incorrect ownership check - any user can book available tokens
        
        uint256 paymentAmount = msg.value;
        
        if (platformConfig.useERC20) {
            // ERC20 payment
            if (platformConfig.stablecoin == address(0)) revert ZeroAddress();
            IERC20(platformConfig.stablecoin).safeTransferFrom(msg.sender, address(this), token.price);
            paymentAmount = token.price;
        } else {
            // ETH payment
            if (msg.value < token.price) revert PaymentInsufficient();
        }
        
        // Transfer token to the user who made the reservation BEFORE changing status
        _transfer(ownerOf(tokenId), msg.sender, tokenId);
        
        // Store payment in escrow
        tokenEscrow[tokenId] = paymentAmount;
        token.status = uint8(TokenStatus.Reservado);
        token.payer = msg.sender;
        
        emit TokenReserved(tokenId, msg.sender, paymentAmount);
    }

    /**
     * @dev Check-in to the hotel room - OPTIMIZED
     * @param tokenId Token ID to check-in
     */
    function checkIn(uint256 tokenId) external validTokenId(tokenId) {
        RoomToken storage token = tokens[tokenId];
        
        if (token.status != uint8(TokenStatus.Reservado)) revert InvalidState();
        if (block.timestamp < token.startDate) revert CheckInTooEarly();
        
        // Allow check-in by token owner or hotel
        if (msg.sender != ownerOf(tokenId) && msg.sender != token.hotel) revert NotOwner();
        
        token.status = uint8(TokenStatus.EnUso);
        emit CheckIn(tokenId, msg.sender);
    }

    /**
     * @dev Check-out from the hotel room - OPTIMIZED
     * @param tokenId Token ID to check-out
     */
    function checkOut(uint256 tokenId) external validTokenId(tokenId) nonReentrant {
        RoomToken storage token = tokens[tokenId];
        
        if (token.status != uint8(TokenStatus.EnUso)) revert InvalidState();
        if (block.timestamp < token.endDate) revert CheckOutTooEarly();
        
        // Allow check-out by token owner or hotel
        if (msg.sender != ownerOf(tokenId) && msg.sender != token.hotel) revert NotOwner();
        
        token.status = uint8(TokenStatus.Finalizado);
        
        // Release payment to hotel (minus platform fee)
        uint256 escrowAmount = tokenEscrow[tokenId];
        uint256 platformFee = (escrowAmount * platformConfig.platformFeePercent) / 100;
        uint256 hotelAmount = escrowAmount - platformFee;
        
        _releasePayment(tokenId, hotelAmount, platformFee);
        
        emit CheckOut(tokenId, msg.sender);
    }

    /**
     * @dev Cancel a reservation - OPTIMIZED
     * @param tokenId Token ID to cancel
     */
    function cancelReservation(uint256 tokenId) external validTokenId(tokenId) nonReentrant {
        RoomToken storage token = tokens[tokenId];
        
        if (token.status != uint8(TokenStatus.Reservado)) revert InvalidState();
        if (block.timestamp >= token.startDate) revert InvalidState();
        
        // Allow cancellation by payer or hotel
        if (msg.sender != token.payer && msg.sender != token.hotel) revert NotOwner();
        
        uint256 refundAmount = _calculateRefund(tokenId);
        
        // Return token to hotel and refund payer
        token.status = uint8(TokenStatus.Cancelado);
        tokenEscrow[tokenId] = 0;
        
        _refundPayment(token.payer, refundAmount);
        
        emit TokenCancelled(tokenId, msg.sender, refundAmount);
    }

    /**
     * @dev Mark a token as expired (NoShow) - OPTIMIZED
     * @param tokenId Token ID to mark as expired
     */
    function markExpired(uint256 tokenId) external validTokenId(tokenId) nonReentrant {
        RoomToken storage token = tokens[tokenId];
        
        if (token.status != uint8(TokenStatus.Reservado)) revert InvalidState();
        if (block.timestamp <= token.startDate + platformConfig.noShowGracePeriod) revert InvalidState();
        
        token.status = uint8(TokenStatus.Expirado);
        
        // Apply NoShow policy - release full payment to hotel
        uint256 escrowAmount = tokenEscrow[tokenId];
        uint256 platformFee = (escrowAmount * platformConfig.platformFeePercent) / 100;
        uint256 hotelAmount = escrowAmount - platformFee;
        
        _releasePayment(tokenId, hotelAmount, platformFee);
        
        emit TokenExpired(tokenId);
    }

    // ==================== INTERNAL FUNCTIONS ====================
    
    /**
     * @dev Optimized room availability check
     * @notice Validates no overlapping reservations for the same room
     */
    function _isRoomAvailable(
        address hotel,
        uint256 roomId,
        uint256 startDate,
        uint256 endDate
    ) internal view returns (bool) {
        uint256[] memory existingTokens = hotelRoomTokenIds[hotel][roomId];
        
        for (uint256 i = 0; i < existingTokens.length; i++) {
            RoomToken memory existingToken = tokens[existingTokens[i]];
            
            // Skip if token is cancelled or expired
            if (existingToken.status == uint8(TokenStatus.Cancelado) || 
                existingToken.status == uint8(TokenStatus.Expirado)) {
                continue;
            }
            
            // Check for overlap
            if (!(endDate <= existingToken.startDate || startDate >= existingToken.endDate)) {
                return false;
            }
        }
        
        return true;
    }

    /**
     * @dev Calculate refund amount based on cancellation policy - OPTIMIZED
     */
    function _calculateRefund(uint256 tokenId) internal view returns (uint256) {
        RoomToken memory token = tokens[tokenId];
        uint256 escrowAmount = tokenEscrow[tokenId];
        uint256 timeUntilStart = token.startDate - block.timestamp;
        
        if (timeUntilStart >= cancellationPolicy.fullRefundDays) {
            return escrowAmount; // 100% refund
        } else if (timeUntilStart >= cancellationPolicy.partialRefundDays) {
            return (escrowAmount * cancellationPolicy.partialRefundPercent) / 100; // Partial refund
        } else {
            return 0; // No refund
        }
    }

    /**
     * @dev Release payment to hotel and platform - OPTIMIZED with assembly
     */
    function _releasePayment(uint256 tokenId, uint256 hotelAmount, uint256 platformFee) internal {
        RoomToken memory token = tokens[tokenId];
        
        if (platformConfig.useERC20) {
            if (hotelAmount > 0) {
                IERC20(platformConfig.stablecoin).safeTransfer(token.hotel, hotelAmount);
            }
            if (platformFee > 0) {
                IERC20(platformConfig.stablecoin).safeTransfer(platformConfig.platformWallet, platformFee);
            }
        } else {
            // Optimized ETH transfer using assembly
            if (hotelAmount > 0) {
                _transferETH(token.hotel, hotelAmount);
            }
            if (platformFee > 0) {
                _transferETH(platformConfig.platformWallet, platformFee);
            }
        }
        
        tokenEscrow[tokenId] = 0;
        emit PaymentReleased(tokenId, token.hotel, hotelAmount);
    }

    /**
     * @dev Refund payment to payer - OPTIMIZED with assembly
     */
    function _refundPayment(address payer, uint256 amount) internal {
        if (amount == 0) return;
        
        if (platformConfig.useERC20) {
            IERC20(platformConfig.stablecoin).safeTransfer(payer, amount);
        } else {
            _transferETH(payer, amount);
        }
    }

    /**
     * @dev Optimized ETH transfer using assembly for gas efficiency
     */
    function _transferETH(address to, uint256 amount) internal {
        assembly {
            let success := call(gas(), to, amount, 0, 0, 0, 0)
            if iszero(success) {
                revert(0, 0)
            }
        }
    }

    // ==================== VIEW FUNCTIONS ====================
    
    /**
     * @dev Get token details - OPTIMIZED
     */
    function getTokenDetails(uint256 tokenId) external view validTokenId(tokenId) returns (RoomToken memory) {
        return tokens[tokenId];
    }

    /**
     * @dev Get escrow amount for a token
     */
    function getEscrowAmount(uint256 tokenId) external view returns (uint256) {
        return tokenEscrow[tokenId];
    }

    /**
     * @dev Check if a room is available for given dates - OPTIMIZED
     */
    function isRoomAvailable(
        address hotel,
        uint256 roomId,
        uint256 startDate,
        uint256 endDate
    ) external view returns (bool) {
        return _isRoomAvailable(hotel, roomId, startDate, endDate);
    }

    /**
     * @dev Get room tokens for a specific hotel and room - for compatibility
     */
    function getRoomTokens(address hotel, uint256 roomId) external view returns (uint256[] memory) {
        return hotelRoomTokenIds[hotel][roomId];
    }

    /**
     * @dev Validate no overlapping reservations - for compatibility
     */
    function validateNoOverlap(
        address hotel,
        uint256 roomId,
        uint256 startDate,
        uint256 endDate
    ) external view {
        if (!_isRoomAvailable(hotel, roomId, startDate, endDate)) {
            revert OverlappingReservation();
        }
    }

    // ==================== GETTERS FOR COMPATIBILITY ====================
    
    /**
     * @dev Get platform wallet address
     */
    function platformWallet() external view returns (address) {
        return platformConfig.platformWallet;
    }

    /**
     * @dev Get stablecoin address
     */
    function stablecoin() external view returns (address) {
        return platformConfig.stablecoin;
    }

    /**
     * @dev Get useERC20 flag
     */
    function useERC20() external view returns (bool) {
        return platformConfig.useERC20;
    }

    /**
     * @dev Get platform fee percent
     */
    function platformFeePercent() external view returns (uint256) {
        return platformConfig.platformFeePercent;
    }

    /**
     * @dev Get no show grace period
     */
    function noShowGracePeriod() external view returns (uint256) {
        return platformConfig.noShowGracePeriod;
    }

    // ==================== OVERRIDES ====================
    
    /**
     * @dev Override to prevent transfers during active reservations - OPTIMIZED
     */
    function _update(
        address to,
        uint256 tokenId,
        address auth
    ) internal override returns (address) {
        address from = _ownerOf(tokenId);
        
        // Prevent transfers for active reservations (except from/to zero address for minting/burning)
        if (from != address(0) && to != address(0)) {
            RoomToken memory token = tokens[tokenId];
            if (token.status == uint8(TokenStatus.Reservado) || token.status == uint8(TokenStatus.EnUso)) {
                revert InvalidState();
            }
        }
        
        return super._update(to, tokenId, auth);
    }

    /**
     * @dev Required by AccessControl
     */
    function supportsInterface(bytes4 interfaceId) public view override(ERC721, AccessControl) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}