// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script, console} from "forge-std/Script.sol";
import {HotelBookingNFT} from "../src/HotelBookingNFT.sol";
import {MockERC20} from "../src/MockERC20.sol";

contract DeployCompleteScript is Script {
    function run() external {
        // Usar la clave privada por defecto de Anvil (primera cuenta)
        uint256 privateKey = 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80;
        address admin = vm.addr(privateKey);
        
        console.log("Deploying contracts with admin:", admin);
        console.log("Admin balance:", admin.balance);
        
        vm.startBroadcast(privateKey);
        
        // Deploy MockERC20 token
        MockERC20 mockToken = new MockERC20("Mock USDC", "USDC");
        console.log("MockERC20 deployed at:", address(mockToken));
        
        // Deploy HotelBookingNFT with platform wallet as admin
        HotelBookingNFT hotelNFT = new HotelBookingNFT(
            admin,           // platform wallet
            address(mockToken), // stablecoin
            false            // useERC20 = false (use ETH instead)
        );
        
        console.log("HotelBookingNFT deployed at:", address(hotelNFT));
        
        // Register the hotel (second account from Anvil)
       // address hotelAddress = 0x70997970C51812dc3A010C7d01b50e0d17dc79C8;
        //hotelNFT.registerHotel(hotelAddress);
        //console.log("Hotel registered:", hotelAddress);
        
        vm.stopBroadcast();
        
        console.log("Deployment completed successfully!");
        console.log("HotelBookingNFT:", address(hotelNFT));
        console.log("MockERC20:", address(mockToken));
        //console.log("Hotel:", hotelAddress);
    }
}
