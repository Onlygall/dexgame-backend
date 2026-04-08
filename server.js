require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { ethers } = require('ethers');

const app = express();
app.use(cors()); // Allow React to access this server
app.use(express.json());

// Load the Signer wallet from the Private Key in the .env file
const privateKey = process.env.PRIVATE_KEY;
if (!privateKey) {
    console.error("ERROR: PRIVATE_KEY not found in the .env file!");
    process.exit(1);
}
const signerWallet = new ethers.Wallet(privateKey);

console.log(`Server using Signer Account: ${signerWallet.address}`);

// Endpoint to request a Signature
app.post('/api/get-signature', async (req, res) => {
    try {
        // Receive the winning player's wallet address from the Frontend (React)
        const { userAddress } = req.body;
        
        if (!userAddress) {
            return res.status(400).json({ error: "Player wallet address is missing!" });
        }

        console.log(`Creating signature for winner: ${userAddress}`);

        // 1. Match the hashing format with "keccak256(abi.encodePacked(msg.sender))" in Solidity
        const messageHash = ethers.solidityPackedKeccak256(["address"], [userAddress]);

        // 2. The Signer signs the hash 
        // (the signMessage function automatically adds the "toEthSignedMessageHash" prefix like in Solidity)
        const signature = await signerWallet.signMessage(ethers.getBytes(messageHash));

        // 3. Send the signature back to React
        res.json({ 
            success: true, 
            signature: signature 
        });

    } catch (error) {
        console.error("Failed to generate signature:", error);
        res.status(500).json({ error: "An error occurred on the signer server." });
    }
});

// Run the server on port 3001
const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Signer Server is running and ready on port ${PORT} 🚀`);
});