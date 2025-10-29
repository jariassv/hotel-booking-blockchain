// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script, console} from "forge-std/Script.sol";
import {HotelBookingNFT_Minimal} from "../src/HotelBookingNFT_Minimal.sol";

contract RegisterHotelScript is Script {
    function run() external {
        address contractAddress = 0x5FbDB2315678afecb367f032d93F642f64180aa3;
        address hotelAddress = 0x70997970C51812dc3A010C7d01b50e0d17dc79C8;
        uint256 privateKey = vm.envUint("PRIVATE_KEY");

        vm.startBroadcast(privateKey);

        HotelBookingNFT_Minimal hotelContract = HotelBookingNFT_Minimal(contractAddress);

        bool hasRole = hotelContract.hasRole(hotelContract.HOTEL_ROLE(), hotelAddress);

        if (hasRole) {
            console.log("Hotel already registered:", hotelAddress);
        } else {
            hotelContract.registerHotel(hotelAddress);
            console.log("Hotel registered successfully:", hotelAddress);
        }

        vm.stopBroadcast();
    }
}
