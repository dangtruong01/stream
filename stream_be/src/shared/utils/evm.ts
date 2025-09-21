import { verifyMessage } from 'ethers';

export async function verifySignature(
    address: string,
    message: string,
    signature: string,
): Promise<boolean> {
    try {
        const recoveredAddress = verifyMessage(message, signature);
        return address.toLowerCase() === recoveredAddress.toLowerCase();
    } catch (e) {
        throw new Error('Failed to verify signature');
    }
}

export function buildContractTarget(address: string, functionName: string): string {
    return `${address}::${functionName}`;
}