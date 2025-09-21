import { Wallet } from 'ethers';
import 'dotenv/config';

async function main(message: string) {
    const privateKey = process.env.PRIVATE_KEY;

    if (!privateKey) {
        throw new Error('PRIVATE_KEY environment variable is required');
    }

    const wallet = new Wallet(privateKey);
    console.log(`Public address: ${wallet.address}`);

    const signature = await wallet.signMessage(message);
    console.log(`Signature: ${signature}`);
}

// Get the message from command line arguments
const message = process.argv[2];
if (!message) {
    console.error('Please provide a message to sign.');
    process.exit(1);
}

main(message).catch(console.error);