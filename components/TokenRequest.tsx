'use client';

import { useState } from 'react';
import StatusMessage from './StatusMessage';

interface TokenRequestProps {
  address: string;
}

export default function TokenRequest({ address }: TokenRequestProps) {
  const [isRequesting, setIsRequesting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error' | 'info' | 'loading'; message: string } | null>(null);
  const [inputAddress, setInputAddress] = useState('');

  const checkEligibility = async (addr: string) => {
    try {
      const response = await fetch(`/api/request-tokens?address=${addr}`);
      const data = await response.json();
      return data;
    } catch (error) {
      return { eligible: false, message: 'Failed to check eligibility' };
    }
  };

  const requestTokens = async () => {
    const targetAddress = address || inputAddress;
    
    if (!targetAddress) {
      setStatus({ type: 'error', message: 'Please connect your wallet or enter an address' });
      return;
    }

    // Validate address format
    if (!targetAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
      setStatus({ type: 'error', message: 'Invalid Ethereum address format' });
      return;
    }

    setIsRequesting(true);
    setStatus({ type: 'loading', message: 'Requesting tokens...' });

    try {
      // Check eligibility first
      const eligibility = await checkEligibility(targetAddress);
      if (!eligibility.eligible) {
        setStatus({
          type: 'error',
          message: eligibility.message || `Rate limited. Try again in ${eligibility.hoursLeft} hours.`
        });
        setIsRequesting(false);
        return;
      }

      // Request tokens
      const response = await fetch('/api/request-tokens', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ address: targetAddress }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to request tokens');
      }

      // Check if balances changed
      let balanceMessage = '';
      if (data.balancesAfter) {
        const balances = data.balancesAfter;
        const tokens = [];
        if (balances.AlphaUSD && balances.AlphaUSD !== '0') tokens.push(`${balances.AlphaUSD} AlphaUSD`);
        if (balances.BetaUSD && balances.BetaUSD !== '0') tokens.push(`${balances.BetaUSD} BetaUSD`);
        if (balances.ThetaUSD && balances.ThetaUSD !== '0') tokens.push(`${balances.ThetaUSD} ThetaUSD`);
        
        if (tokens.length > 0) {
          balanceMessage = ` Current balances: ${tokens.join(', ')}`;
        } else {
          balanceMessage = ' Note: If tokens don\'t appear immediately, wait a few moments and refresh.';
        }
      }

      setStatus({
        type: 'success',
        message: `✅ Tokens requested successfully!${balanceMessage} Check your wallet or view on the block explorer.`
      });

      // Clear input if using manual address
      if (!address) {
        setInputAddress('');
      }

    } catch (error: any) {
      setStatus({
        type: 'error',
        message: error.message || 'Failed to request tokens. Please try again.'
      });
    } finally {
      setIsRequesting(false);
    }
  };

  const blockExplorerUrl = process.env.NEXT_PUBLIC_BLOCK_EXPLORER || 'https://explore.tempo.xyz';
  const displayAddress = address || inputAddress;

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
      <h2 className="text-2xl font-bold mb-4">Request Test Tokens</h2>
      
      {!address && (
        <div className="mb-4">
          <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
            Wallet Address
          </label>
          <input
            id="address"
            type="text"
            value={inputAddress}
            onChange={(e) => setInputAddress(e.target.value)}
            placeholder="0x..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-tempo-primary focus:border-transparent"
          />
          <p className="mt-1 text-sm text-gray-500">
            Or connect your MetaMask wallet above
          </p>
        </div>
      )}

      {address && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">Requesting tokens for:</p>
          <p className="font-mono text-sm mt-1 break-all">{address}</p>
        </div>
      )}

      {status && (
        <StatusMessage type={status.type} message={status.message} />
      )}

      <button
        onClick={requestTokens}
        disabled={isRequesting || (!address && !inputAddress)}
        className="w-full px-6 py-3 bg-tempo-secondary text-white rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isRequesting ? 'Requesting...' : 'Request Tokens'}
      </button>

      {displayAddress && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <a
            href={`${blockExplorerUrl}/address/${displayAddress}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-tempo-primary hover:underline flex items-center"
          >
            View on Block Explorer
            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>
      )}

      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> You can request tokens once every 24 hours per address. 
          The faucet provides AlphaUSD, BetaUSD, and ThetaUSD test tokens.
        </p>
      </div>
    </div>
  );
}
