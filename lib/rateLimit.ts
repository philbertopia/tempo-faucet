// In-memory rate limiting for faucet requests
// 24-hour cooldown per address

const RATE_LIMIT_MS = 24 * 60 * 60 * 1000; // 24 hours
const requestHistory = new Map<string, number>();

/**
 * Check if an address is eligible to request tokens
 * @param address - Ethereum address to check
 * @returns Object with eligibility status and time remaining
 */
export function checkEligibility(address: string): {
  eligible: boolean;
  hoursLeft: number;
  message: string;
} {
  const lastRequest = requestHistory.get(address.toLowerCase());
  
  if (!lastRequest) {
    return {
      eligible: true,
      hoursLeft: 0,
      message: 'Eligible for tokens'
    };
  }
  
  const timeSince = Date.now() - lastRequest;
  const eligible = timeSince >= RATE_LIMIT_MS;
  const hoursLeft = eligible ? 0 : Math.ceil((RATE_LIMIT_MS - timeSince) / (1000 * 60 * 60));
  
  return {
    eligible,
    hoursLeft,
    message: eligible 
      ? 'Eligible for tokens' 
      : `Rate limited. Try again in ${hoursLeft} hour${hoursLeft !== 1 ? 's' : ''}`
  };
}

/**
 * Record a token request for an address
 * @param address - Ethereum address that requested tokens
 */
export function recordRequest(address: string): void {
  requestHistory.set(address.toLowerCase(), Date.now());
  
  // Optional: Clean up old entries (older than 48 hours)
  const cleanupThreshold = Date.now() - (48 * 60 * 60 * 1000);
  for (const [addr, timestamp] of requestHistory.entries()) {
    if (timestamp < cleanupThreshold) {
      requestHistory.delete(addr);
    }
  }
}

/**
 * Get request history for an address (for debugging/admin)
 * @param address - Ethereum address to check
 * @returns Last request timestamp or null
 */
export function getLastRequest(address: string): number | null {
  return requestHistory.get(address.toLowerCase()) || null;
}
