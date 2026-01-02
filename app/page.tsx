'use client';

import { useState } from 'react';
import WalletConnect from '@/components/WalletConnect';
import TokenRequest from '@/components/TokenRequest';

export default function Home() {
  const [connectedAddress, setConnectedAddress] = useState<string>('');

  const handleConnect = (address: string) => {
    setConnectedAddress(address);
  };

  const handleDisconnect = () => {
    setConnectedAddress('');
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🚰 Tempo Testnet Faucet
          </h1>
          <p className="text-lg text-gray-600">
            Get free test tokens for Tempo testnet development
          </p>
        </div>

        {/* Main Content */}
        <div className="space-y-6">
          {/* Wallet Connection */}
          <div>
            <h2 className="text-xl font-semibold mb-4 text-gray-800">
              Connect Your Wallet
            </h2>
            <WalletConnect 
              onConnect={handleConnect} 
              onDisconnect={handleDisconnect}
            />
          </div>

          {/* Token Request */}
          <div>
            <TokenRequest address={connectedAddress} />
          </div>

          {/* Info Section */}
          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              About Tempo Testnet
            </h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Network: Tempo Testnet (Andantino)</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Chain ID: 42429</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>RPC URL: https://rpc.testnet.tempo.xyz</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Block Explorer: <a href="https://explore.tempo.xyz" target="_blank" rel="noopener noreferrer" className="text-tempo-primary hover:underline">explore.tempo.xyz</a></span>
              </li>
            </ul>
          </div>

          {/* Available Tokens */}
          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              Available Test Tokens
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-3 bg-purple-50 rounded-lg">
                <p className="font-semibold text-purple-900">AlphaUSD</p>
                <p className="text-xs text-purple-700 font-mono mt-1">0x20c0...0001</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="font-semibold text-blue-900">BetaUSD</p>
                <p className="text-xs text-blue-700 font-mono mt-1">0x20c0...0002</p>
              </div>
              <div className="p-3 bg-indigo-50 rounded-lg">
                <p className="font-semibold text-indigo-900">ThetaUSD</p>
                <p className="text-xs text-indigo-700 font-mono mt-1">0x20c0...0003</p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center text-sm text-gray-500 pt-4">
            <p>
              Built for the Tempo ecosystem •{' '}
              <a 
                href="https://docs.tempo.xyz" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-tempo-primary hover:underline"
              >
                Documentation
              </a>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
