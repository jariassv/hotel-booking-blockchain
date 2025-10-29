// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script, console} from "forge-std/Script.sol";
import {HotelBookingNFT} from "../src/HotelBookingNFT.sol";

contract CreateTokensCompleteScript is Script {
    function run() external {
        // Dirección del contrato desplegado
        address contractAddress = 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512;
        
        // Dirección del hotel (segunda cuenta de Anvil)
        address hotelAddress = 0x70997970C51812dc3A010C7d01b50e0d17dc79C8;

        // Clave privada del hotel
        uint256 privateKey = 0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d;

        vm.startBroadcast(privateKey);

        HotelBookingNFT hotelNFT = HotelBookingNFT(contractAddress);

        // Crear tokens para habitación 1 (Standard) - 3 días
        uint256 startDate = block.timestamp + 1 days; // Mañana
        uint256 endDate = startDate + 3 days; // 3 días después
        
        console.log("Creating tokens for room 1 (Standard)...");
        console.log("Start date:", startDate);
        console.log("End date:", endDate);
        
        uint256[] memory tokenIds = hotelNFT.mintRoomToken(
            1, // roomId
            HotelBookingNFT.RoomType.Standard, // roomType
            startDate, // startDate
            endDate, // endDate
            0.1 ether // pricePerDay (0.1 ETH)
        );
        
        console.log("Created", tokenIds.length, "tokens for room 1");
        for (uint i = 0; i < tokenIds.length; i++) {
            console.log("Token ID:", tokenIds[i]);
        }

        // Crear tokens para habitación 2 (Deluxe) - 2 días
        startDate = block.timestamp + 2 days; // En 2 días
        endDate = startDate + 2 days; // 2 días después
        
        console.log("Creating tokens for room 2 (Deluxe)...");
        
        tokenIds = hotelNFT.mintRoomToken(
            2, // roomId
            HotelBookingNFT.RoomType.Deluxe, // roomType
            startDate, // startDate
            endDate, // endDate
            0.2 ether // pricePerDay (0.2 ETH)
        );
        
        console.log("Created", tokenIds.length, "tokens for room 2");
        for (uint i = 0; i < tokenIds.length; i++) {
            console.log("Token ID:", tokenIds[i]);
        }

        vm.stopBroadcast();
        
        console.log("Token creation completed successfully!");
    }
}
