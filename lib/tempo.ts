import { JsonRpcProvider, Contract } from 'ethers';

const RPC_URL = process.env.NEXT_PUBLIC_TEMPO_RPC_URL || 'https://rpc.testnet.tempo.xyz';
const provider = new JsonRpcProvider(RPC_URL);

/**
 * Request testnet tokens from Tempo faucet
 * @param address - Ethereum address to fund
 * @returns Transaction hash or result from RPC
 */
export async function requestTokens(address: string): Promise<string> {
  try {
    // Validate address format
    if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
      throw new Error('Invalid Ethereum address format');
    }
    
    console.log(`[Faucet] Requesting tokens for address: ${address}`);
    
    // Call Tempo's faucet RPC method
    const result = await provider.send('tempo_fundAddress', [address]);
    
    console.log(`[Faucet] RPC response:`, result);
    
    // The result might be a transaction hash, success message, or null
    if (result) {
      return typeof result === 'string' ? result : JSON.stringify(result);
    }
    
    return 'success';
  } catch (error: any) {
    console.error('[Faucet] Error details:', {
      message: error.message,
      code: error.code,
      data: error.data,
      error: error
    });
    
    // Handle specific error cases
    if (error.message?.includes('rate limit') || error.message?.includes('too soon')) {
      throw new Error('Rate limited. Please try again later.');
    }
    
    if (error.message?.includes('network') || error.code === 'NETWORK_ERROR') {
      throw new Error('Network error. Please check your connection and try again.');
    }
    
    // Check for RPC errors
    if (error.code === -32603 || error.code === -32000) {
      throw new Error(`RPC Error: ${error.message || 'Unknown RPC error'}`);
    }
    
    // Generic error
    throw new Error(error.message || 'Failed to request tokens. Please try again.');
  }
}

/**
 * Get token balance for an address
 * @param address - Ethereum address to check
 * @param tokenAddress - Token contract address (optional, defaults to native)
 * @returns Balance as formatted string
 */
export async function getBalance(address: string, tokenAddress?: string): Promise<string> {
  try {
    if (tokenAddress) {
      // ERC20 token balance using contract call
      const ERC20_ABI = [
        "function balanceOf(address owner) view returns (uint256)",
        "function decimals() view returns (uint8)",
        "function symbol() view returns (string)"
      ];
      const token = new Contract(tokenAddress, ERC20_ABI, provider);
      const balance = await token.balanceOf(address);
      const decimals = await token.decimals();
      const formatted = balance / BigInt(10 ** Number(decimals));
      return formatted.toString();
    } else {
      // Native balance
      const balance = await provider.getBalance(address);
      return balance.toString();
    }
  } catch (error: any) {
    throw new Error(`Failed to get balance: ${error.message}`);
  }
}

/**
 * Get balances for all Tempo test tokens
 * @param address - Ethereum address to check
 * @returns Object with token balances
 */
export async function getAllTokenBalances(address: string): Promise<{
  AlphaUSD: string;
  BetaUSD: string;
  ThetaUSD: string;
  native: string;
}> {
  const STABLECOINS = {
    AlphaUSD: '0x20c0000000000000000000000000000000000001',
    BetaUSD: '0x20c0000000000000000000000000000000000002',
    ThetaUSD: '0x20c0000000000000000000000000000000000003'
  };

  try {
    const [alpha, beta, theta, native] = await Promise.all([
      getBalance(address, STABLECOINS.AlphaUSD).catch(() => '0'),
      getBalance(address, STABLECOINS.BetaUSD).catch(() => '0'),
      getBalance(address, STABLECOINS.ThetaUSD).catch(() => '0'),
      getBalance(address).catch(() => '0')
    ]);

    return {
      AlphaUSD: alpha,
      BetaUSD: beta,
      ThetaUSD: theta,
      native: native
    };
  } catch (error: any) {
    console.error('Error getting token balances:', error);
    return {
      AlphaUSD: '0',
      BetaUSD: '0',
      ThetaUSD: '0',
      native: '0'
    };
  }
}

export { provider };
