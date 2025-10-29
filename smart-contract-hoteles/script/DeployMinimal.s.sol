// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script, console} from "forge-std/Script.sol";
import {HotelBookingNFT_Minimal} from "../src/HotelBookingNFT_Minimal.sol";

contract DeployMinimalScript is Script {
    function run() external {
        // Usar clave privada por defecto de Anvil si no se encuentra PRIVATE_KEY
        uint256 privateKey;
        try vm.envUint("PRIVATE_KEY") returns (uint256 key) {
            privateKey = key;
        } catch {
            // Clave privada por defecto de Anvil (cuenta 0)
            privateKey = 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80;
        }
        address admin = vm.addr(privateKey);
        
        console.log("Admin address:", admin);
        console.log("Admin balance:", admin.balance);
        
        vm.startBroadcast(privateKey);
        
        HotelBookingNFT_Minimal hotelContract = new HotelBookingNFT_Minimal(
            "Hotel Booking NFT",
            "HBN",
            admin
        );
        
        console.log("HotelBookingNFT_Minimal deployed at:", address(hotelContract));
        
        vm.stopBroadcast();
    }
}
