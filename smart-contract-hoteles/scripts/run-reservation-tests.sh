#!/bin/bash

echo "🧪 Running Hotel Booking NFT Reservation Flow Tests"
echo "=================================================="

# Check if we're in the correct directory
if [ ! -f "hardhat.config.js" ] && [ ! -f "hardhat.config.ts" ]; then
    echo "❌ Error: Please run this script from the smart-contract-hoteles directory"
    exit 1
fi

echo "📋 Test Files to Run:"
echo "  - test/ReservationFlow.test.js"
echo "  - test/EndToEndFlow.test.js"
echo "  - test/TransferOrder.test.js"
echo ""

# Run the tests
echo "🚀 Starting tests..."
npx hardhat test test/ReservationFlow.test.js test/EndToEndFlow.test.js test/TransferOrder.test.js --network localhost

# Check exit status
if [ $? -eq 0 ]; then
    echo ""
    echo "✅ All tests passed successfully!"
    echo "🎉 The corrected reservation flow is working correctly!"
else
    echo ""
    echo "❌ Some tests failed. Please check the output above."
    exit 1
fi
