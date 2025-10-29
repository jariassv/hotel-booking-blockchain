const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("HotelBookingNFT - End-to-End Flow", function () {
  let hotelBookingNFT;
  let owner, hotel, customer;
  let tokenId;

  beforeEach(async function () {
    [owner, hotel, customer] = await ethers.getSigners();

    // Deploy contract
    const HotelBookingNFT = await ethers.getContractFactory("HotelBookingNFT");
    hotelBookingNFT = await HotelBookingNFT.deploy();
    await hotelBookingNFT.waitForDeployment();

    // Register hotel
    await hotelBookingNFT.registerHotel(hotel.address);
  });

  describe("Complete Hotel Booking Flow", function () {
    it("Should complete the entire booking flow successfully", async function () {
      console.log("🏨 Starting complete booking flow test...");
      
      // Step 1: Hotel creates a token
      console.log("📝 Step 1: Hotel creates token...");
      const roomId = 1;
      const roomType = 0; // Standard
      const startDate = Math.floor(Date.now() / 1000) + 86400; // Tomorrow
      const endDate = startDate + 86400; // Day after tomorrow
      const pricePerDay = ethers.parseEther("0.1"); // 0.1 ETH

      const mintTx = await hotelBookingNFT.connect(hotel).mintRoomToken(
        roomId,
        roomType,
        startDate,
        endDate,
        pricePerDay
      );
      
      const mintReceipt = await mintTx.wait();
      const mintEvent = mintReceipt.logs.find(log => {
        try {
          const parsed = hotelBookingNFT.interface.parseLog(log);
          return parsed.name === "RoomTokenMinted";
        } catch (e) {
          return false;
        }
      });
      
      if (mintEvent) {
        const parsed = hotelBookingNFT.interface.parseLog(mintEvent);
        tokenId = parsed.args.tokenId;
      } else {
        tokenId = 1; // Fallback
      }
      
      console.log(`✅ Token created with ID: ${tokenId}`);
      
      // Verify initial state
      expect(await hotelBookingNFT.ownerOf(tokenId)).to.equal(hotel.address);
      const initialDetails = await hotelBookingNFT.getTokenDetails(tokenId);
      expect(initialDetails.status).to.equal(0); // Disponible
      console.log("✅ Initial state verified: Hotel owns token, status is Disponible");
      
      // Step 2: Customer sees token as available
      console.log("👀 Step 2: Customer sees token as available...");
      const tokenDetails = await hotelBookingNFT.getTokenDetails(tokenId);
      expect(tokenDetails.status).to.equal(0); // Disponible
      expect(tokenDetails.hotel).to.equal(hotel.address);
      expect(tokenDetails.price).to.equal(pricePerDay);
      console.log("✅ Token appears as available to customer");
      
      // Step 3: Customer reserves the token
      console.log("💳 Step 3: Customer reserves the token...");
      const reservationTx = await hotelBookingNFT.connect(customer).bookToken(tokenId, {
        value: pricePerDay
      });
      
      await expect(reservationTx).to.emit(hotelBookingNFT, "TokenReserved")
        .withArgs(tokenId, customer.address, pricePerDay);
      
      // Verify token is now owned by customer
      expect(await hotelBookingNFT.ownerOf(tokenId)).to.equal(customer.address);
      console.log("✅ Token successfully transferred to customer");
      
      // Verify token status is reserved
      const reservedDetails = await hotelBookingNFT.getTokenDetails(tokenId);
      expect(reservedDetails.status).to.equal(1); // Reservado
      expect(reservedDetails.payer).to.equal(customer.address);
      console.log("✅ Token status updated to Reservado");
      
      // Step 4: Customer checks in
      console.log("🚪 Step 4: Customer checks in...");
      const checkInTime = Number(reservedDetails.startDate);
      await ethers.provider.send("evm_setNextBlockTimestamp", [checkInTime]);
      await ethers.provider.send("evm_mine");
      
      const checkInTx = await hotelBookingNFT.connect(customer).checkIn(tokenId);
      await expect(checkInTx).to.emit(hotelBookingNFT, "CheckIn")
        .withArgs(tokenId, customer.address);
      
      const checkedInDetails = await hotelBookingNFT.getTokenDetails(tokenId);
      expect(checkedInDetails.status).to.equal(2); // En Uso
      console.log("✅ Customer successfully checked in, status is En Uso");
      
      // Step 5: Customer checks out
      console.log("🚪 Step 5: Customer checks out...");
      const checkOutTime = Number(reservedDetails.endDate);
      await ethers.provider.send("evm_setNextBlockTimestamp", [checkOutTime]);
      await ethers.provider.send("evm_mine");
      
      const checkOutTx = await hotelBookingNFT.connect(customer).checkOut(tokenId);
      await expect(checkOutTx).to.emit(hotelBookingNFT, "CheckOut")
        .withArgs(tokenId, customer.address);
      
      const checkedOutDetails = await hotelBookingNFT.getTokenDetails(tokenId);
      expect(checkedOutDetails.status).to.equal(3); // Finalizado
      console.log("✅ Customer successfully checked out, status is Finalizado");
      
      // Verify final state
      expect(await hotelBookingNFT.ownerOf(tokenId)).to.equal(customer.address);
      console.log("✅ Final state: Customer still owns the token as a record");
      
      console.log("🎉 Complete booking flow test passed!");
    });

    it("Should handle cancellation flow correctly", async function () {
      console.log("🏨 Starting cancellation flow test...");
      
      // Create token
      const roomId = 1;
      const roomType = 0;
      const startDate = Math.floor(Date.now() / 1000) + 86400;
      const endDate = startDate + 86400;
      const pricePerDay = ethers.parseEther("0.1");

      await hotelBookingNFT.connect(hotel).mintRoomToken(
        roomId,
        roomType,
        startDate,
        endDate,
        pricePerDay
      );
      
      const tokenId = 1;
      
      // Customer books token
      console.log("💳 Customer books token...");
      await hotelBookingNFT.connect(customer).bookToken(tokenId, {
        value: pricePerDay
      });
      
      expect(await hotelBookingNFT.ownerOf(tokenId)).to.equal(customer.address);
      console.log("✅ Token booked and transferred to customer");
      
      // Customer cancels before check-in
      console.log("❌ Customer cancels reservation...");
      const cancelTx = await hotelBookingNFT.connect(customer).cancelReservation(tokenId);
      await expect(cancelTx).to.emit(hotelBookingNFT, "TokenCancelled");
      
      const cancelledDetails = await hotelBookingNFT.getTokenDetails(tokenId);
      expect(cancelledDetails.status).to.equal(4); // Cancelado
      console.log("✅ Reservation successfully cancelled");
      
      console.log("🎉 Cancellation flow test passed!");
    });

    it("Should handle multiple customers booking different tokens", async function () {
      console.log("🏨 Starting multi-customer booking test...");
      
      // Create multiple tokens
      const tokens = [];
      for (let i = 0; i < 3; i++) {
        const roomId = i + 1;
        const startDate = Math.floor(Date.now() / 1000) + (i + 1) * 86400;
        const endDate = startDate + 86400;
        const pricePerDay = ethers.parseEther("0.1");

        await hotelBookingNFT.connect(hotel).mintRoomToken(
          roomId,
          i, // Different room types
          startDate,
          endDate,
          pricePerDay
        );
        
        tokens.push(i + 1);
      }
      
      console.log(`✅ Created ${tokens.length} tokens`);
      
      // Multiple customers book different tokens
      const customers = await ethers.getSigners();
      const customer1 = customers[2];
      const customer2 = customers[3];
      const customer3 = customers[4];
      
      // Customer 1 books token 1
      console.log("👤 Customer 1 books token 1...");
      await hotelBookingNFT.connect(customer1).bookToken(1, {
        value: ethers.parseEther("0.1")
      });
      expect(await hotelBookingNFT.ownerOf(1)).to.equal(customer1.address);
      console.log("✅ Customer 1 owns token 1");
      
      // Customer 2 books token 2
      console.log("👤 Customer 2 books token 2...");
      await hotelBookingNFT.connect(customer2).bookToken(2, {
        value: ethers.parseEther("0.1")
      });
      expect(await hotelBookingNFT.ownerOf(2)).to.equal(customer2.address);
      console.log("✅ Customer 2 owns token 2");
      
      // Customer 3 books token 3
      console.log("👤 Customer 3 books token 3...");
      await hotelBookingNFT.connect(customer3).bookToken(3, {
        value: ethers.parseEther("0.1")
      });
      expect(await hotelBookingNFT.ownerOf(3)).to.equal(customer3.address);
      console.log("✅ Customer 3 owns token 3");
      
      // Verify all tokens have correct owners
      expect(await hotelBookingNFT.ownerOf(1)).to.equal(customer1.address);
      expect(await hotelBookingNFT.ownerOf(2)).to.equal(customer2.address);
      expect(await hotelBookingNFT.ownerOf(3)).to.equal(customer3.address);
      
      console.log("🎉 Multi-customer booking test passed!");
    });
  });
});
