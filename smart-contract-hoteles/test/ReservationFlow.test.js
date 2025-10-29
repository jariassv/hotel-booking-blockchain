const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("HotelBookingNFT - Reservation Flow", function () {
  let hotelBookingNFT;
  let owner, hotel, customer1, customer2;
  let tokenId;

  beforeEach(async function () {
    [owner, hotel, customer1, customer2] = await ethers.getSigners();

    // Deploy contract
    const HotelBookingNFT = await ethers.getContractFactory("HotelBookingNFT");
    hotelBookingNFT = await HotelBookingNFT.deploy();
    await hotelBookingNFT.waitForDeployment();

    // Register hotel
    await hotelBookingNFT.registerHotel(hotel.address);

    // Hotel mints a token
    const roomId = 1;
    const roomType = 0; // Standard
    const startDate = Math.floor(Date.now() / 1000) + 86400; // Tomorrow
    const endDate = startDate + 86400; // Day after tomorrow
    const pricePerDay = ethers.parseEther("0.1"); // 0.1 ETH

    const tx = await hotelBookingNFT.connect(hotel).mintRoomToken(
      roomId,
      roomType,
      startDate,
      endDate,
      pricePerDay
    );
    
    const receipt = await tx.wait();
    const event = receipt.logs.find(log => {
      try {
        const parsed = hotelBookingNFT.interface.parseLog(log);
        return parsed.name === "RoomTokenMinted";
      } catch (e) {
        return false;
      }
    });
    
    if (event) {
      const parsed = hotelBookingNFT.interface.parseLog(event);
      tokenId = parsed.args.tokenId;
    } else {
      // Fallback: assume first token has ID 1
      tokenId = 1;
    }
  });

  describe("Correct Reservation Flow", function () {
    it("Should allow any user to book an available token", async function () {
      // Verify token is owned by hotel initially
      expect(await hotelBookingNFT.ownerOf(tokenId)).to.equal(hotel.address);
      
      // Verify token is available
      const tokenDetails = await hotelBookingNFT.getTokenDetails(tokenId);
      expect(tokenDetails.status).to.equal(0); // Disponible
      
      // Customer books the token
      const price = await hotelBookingNFT.getTokenDetails(tokenId);
      const tx = await hotelBookingNFT.connect(customer1).bookToken(tokenId, {
        value: price.price
      });
      
      await expect(tx).to.emit(hotelBookingNFT, "TokenReserved")
        .withArgs(tokenId, customer1.address, price.price);
      
      // Verify token is now owned by customer
      expect(await hotelBookingNFT.ownerOf(tokenId)).to.equal(customer1.address);
      
      // Verify token status is reserved
      const updatedTokenDetails = await hotelBookingNFT.getTokenDetails(tokenId);
      expect(updatedTokenDetails.status).to.equal(1); // Reservado
      expect(updatedTokenDetails.payer).to.equal(customer1.address);
    });

    it("Should not allow booking an unavailable token", async function () {
      // First customer books the token
      const price = await hotelBookingNFT.getTokenDetails(tokenId);
      await hotelBookingNFT.connect(customer1).bookToken(tokenId, {
        value: price.price
      });
      
      // Second customer tries to book the same token
      await expect(
        hotelBookingNFT.connect(customer2).bookToken(tokenId, {
          value: price.price
        })
      ).to.be.revertedWithCustomError(hotelBookingNFT, "NotAvailable");
    });

    it("Should not allow booking with insufficient payment", async function () {
      const price = await hotelBookingNFT.getTokenDetails(tokenId);
      const insufficientPayment = price.price - ethers.parseEther("0.01");
      
      await expect(
        hotelBookingNFT.connect(customer1).bookToken(tokenId, {
          value: insufficientPayment
        })
      ).to.be.revertedWithCustomError(hotelBookingNFT, "PaymentInsufficient");
    });

    it("Should allow check-in after successful booking", async function () {
      // Customer books the token
      const price = await hotelBookingNFT.getTokenDetails(tokenId);
      await hotelBookingNFT.connect(customer1).bookToken(tokenId, {
        value: price.price
      });
      
      // Fast forward to check-in date
      const tokenDetails = await hotelBookingNFT.getTokenDetails(tokenId);
      const checkInTime = Number(tokenDetails.startDate);
      await ethers.provider.send("evm_setNextBlockTimestamp", [checkInTime]);
      await ethers.provider.send("evm_mine");
      
      // Customer checks in
      await expect(
        hotelBookingNFT.connect(customer1).checkIn(tokenId)
      ).to.emit(hotelBookingNFT, "CheckIn")
        .withArgs(tokenId, customer1.address);
      
      // Verify token status is now "En Uso"
      const updatedTokenDetails = await hotelBookingNFT.getTokenDetails(tokenId);
      expect(updatedTokenDetails.status).to.equal(2); // En Uso
    });

    it("Should allow check-out after check-in", async function () {
      // Complete booking and check-in
      const price = await hotelBookingNFT.getTokenDetails(tokenId);
      await hotelBookingNFT.connect(customer1).bookToken(tokenId, {
        value: price.price
      });
      
      // Fast forward to check-in date
      const tokenDetails = await hotelBookingNFT.getTokenDetails(tokenId);
      const checkInTime = Number(tokenDetails.startDate);
      await ethers.provider.send("evm_setNextBlockTimestamp", [checkInTime]);
      await ethers.provider.send("evm_mine");
      
      await hotelBookingNFT.connect(customer1).checkIn(tokenId);
      
      // Fast forward to check-out date
      const checkOutTime = Number(tokenDetails.endDate);
      await ethers.provider.send("evm_setNextBlockTimestamp", [checkOutTime]);
      await ethers.provider.send("evm_mine");
      
      // Customer checks out
      await expect(
        hotelBookingNFT.connect(customer1).checkOut(tokenId)
      ).to.emit(hotelBookingNFT, "CheckOut")
        .withArgs(tokenId, customer1.address);
      
      // Verify token status is now "Finalizado"
      const updatedTokenDetails = await hotelBookingNFT.getTokenDetails(tokenId);
      expect(updatedTokenDetails.status).to.equal(3); // Finalizado
    });

    it("Should allow cancellation before check-in date", async function () {
      // Customer books the token
      const price = await hotelBookingNFT.getTokenDetails(tokenId);
      await hotelBookingNFT.connect(customer1).bookToken(tokenId, {
        value: price.price
      });
      
      // Customer cancels before check-in date
      await expect(
        hotelBookingNFT.connect(customer1).cancelReservation(tokenId)
      ).to.emit(hotelBookingNFT, "TokenCancelled");
      
      // Verify token status is now "Cancelado"
      const updatedTokenDetails = await hotelBookingNFT.getTokenDetails(tokenId);
      expect(updatedTokenDetails.status).to.equal(4); // Cancelado
    });

    it("Should not allow cancellation after check-in date", async function () {
      // Customer books the token
      const price = await hotelBookingNFT.getTokenDetails(tokenId);
      await hotelBookingNFT.connect(customer1).bookToken(tokenId, {
        value: price.price
      });
      
      // Fast forward past check-in date
      const tokenDetails = await hotelBookingNFT.getTokenDetails(tokenId);
      const afterCheckInTime = Number(tokenDetails.startDate) + 3600; // 1 hour after check-in
      await ethers.provider.send("evm_setNextBlockTimestamp", [afterCheckInTime]);
      await ethers.provider.send("evm_mine");
      
      // Customer tries to cancel
      await expect(
        hotelBookingNFT.connect(customer1).cancelReservation(tokenId)
      ).to.be.revertedWithCustomError(hotelBookingNFT, "InvalidState");
    });
  });

  describe("Edge Cases", function () {
    it("Should handle multiple customers booking different tokens", async function () {
      // Hotel mints another token
      const roomId2 = 2;
      const startDate2 = Math.floor(Date.now() / 1000) + 172800; // Day after tomorrow
      const endDate2 = startDate2 + 86400;
      const pricePerDay = ethers.parseEther("0.1");
      
      await hotelBookingNFT.connect(hotel).mintRoomToken(
        roomId2,
        1, // Deluxe
        startDate2,
        endDate2,
        pricePerDay
      );
      
      const tokenId2 = 2; // Assuming second token has ID 2
      
      // Both customers book different tokens
      const price1 = await hotelBookingNFT.getTokenDetails(tokenId);
      const price2 = await hotelBookingNFT.getTokenDetails(tokenId2);
      
      await hotelBookingNFT.connect(customer1).bookToken(tokenId, {
        value: price1.price
      });
      
      await hotelBookingNFT.connect(customer2).bookToken(tokenId2, {
        value: price2.price
      });
      
      // Verify both tokens are owned by their respective customers
      expect(await hotelBookingNFT.ownerOf(tokenId)).to.equal(customer1.address);
      expect(await hotelBookingNFT.ownerOf(tokenId2)).to.equal(customer2.address);
    });

    it("Should maintain correct token ownership throughout the flow", async function () {
      // Initial state: hotel owns the token
      expect(await hotelBookingNFT.ownerOf(tokenId)).to.equal(hotel.address);
      
      // After booking: customer owns the token
      const price = await hotelBookingNFT.getTokenDetails(tokenId);
      await hotelBookingNFT.connect(customer1).bookToken(tokenId, {
        value: price.price
      });
      expect(await hotelBookingNFT.ownerOf(tokenId)).to.equal(customer1.address);
      
      // After check-in: customer still owns the token
      const tokenDetails = await hotelBookingNFT.getTokenDetails(tokenId);
      const checkInTime = Number(tokenDetails.startDate);
      await ethers.provider.send("evm_setNextBlockTimestamp", [checkInTime]);
      await ethers.provider.send("evm_mine");
      
      await hotelBookingNFT.connect(customer1).checkIn(tokenId);
      expect(await hotelBookingNFT.ownerOf(tokenId)).to.equal(customer1.address);
      
      // After check-out: customer still owns the token (as a record)
      const checkOutTime = Number(tokenDetails.endDate);
      await ethers.provider.send("evm_setNextBlockTimestamp", [checkOutTime]);
      await ethers.provider.send("evm_mine");
      
      await hotelBookingNFT.connect(customer1).checkOut(tokenId);
      expect(await hotelBookingNFT.ownerOf(tokenId)).to.equal(customer1.address);
    });
  });
});
