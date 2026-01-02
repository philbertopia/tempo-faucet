# Tempo Testnet Faucet

A Next.js-based web application for requesting test tokens on the Tempo testnet. Users can connect their MetaMask wallet or manually enter an address to receive AlphaUSD, BetaUSD, and ThetaUSD test tokens.

## Features

- 🔗 **MetaMask Integration** - Connect wallet and automatically switch to Tempo testnet
- 🚰 **Token Requests** - Request test tokens via Tempo's RPC faucet
- ⏱️ **Rate Limiting** - 24-hour cooldown per address to prevent abuse
- 📱 **Responsive Design** - Works on desktop and mobile devices
- ✨ **Modern UI** - Clean, professional interface with Tailwind CSS
- 🔍 **Block Explorer Links** - Quick access to view transactions

## Prerequisites

- Node.js 18+ and npm
- MetaMask browser extension (for wallet connection)
- Access to Tempo testnet

## Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd tempo-faucet
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_TEMPO_RPC_URL=https://rpc.testnet.tempo.xyz
   NEXT_PUBLIC_BLOCK_EXPLORER=https://explore.tempo.xyz
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

### For Users

1. **Connect MetaMask:**
   - Click "Connect MetaMask" button
   - Approve the connection request
   - The app will automatically add Tempo testnet if not already added

2. **Request Tokens:**
   - Once connected, click "Request Tokens"
   - Wait for the transaction to process
   - Check your wallet or the block explorer to verify

3. **Manual Address Entry:**
   - If you prefer not to connect MetaMask, enter an address manually
   - Click "Request Tokens" to send tokens to that address

### Rate Limiting

- Each address can request tokens once every 24 hours
- The app will show how many hours remain if you're rate limited
- Rate limiting is stored in-memory (resets on server restart)

## Project Structure

```
tempo-faucet/
├── app/
│   ├── api/
│   │   └── request-tokens/
│   │       └── route.ts          # API endpoint for token requests
│   ├── page.tsx                   # Main faucet page
│   ├── layout.tsx                 # Root layout
│   └── globals.css                # Global styles
├── components/
│   ├── WalletConnect.tsx          # MetaMask connection component
│   ├── TokenRequest.tsx           # Token request form
│   └── StatusMessage.tsx          # Status/error messages
├── lib/
│   ├── tempo.ts                   # Tempo RPC utilities
│   └── rateLimit.ts               # Rate limiting logic
└── package.json
```

## API Endpoints

### POST `/api/request-tokens`

Request tokens for an address.

**Request Body:**
```json
{
  "address": "0x..."
}
```

**Success Response:**
```json
{
  "success": true,
  "message": "Tokens requested successfully",
  "result": "...",
  "address": "0x..."
}
```

**Error Response:**
```json
{
  "error": "Error message",
  "success": false
}
```

### GET `/api/request-tokens?address=0x...`

Check eligibility for an address.

**Response:**
```json
{
  "eligible": true,
  "hoursLeft": 0,
  "message": "Eligible for tokens"
}
```

## Development

### Build for Production

```bash
npm run build
npm start
```

### Run Linter

```bash
npm run lint
```

## Tempo Testnet Details

- **Network Name:** Tempo Testnet (Andantino)
- **Chain ID:** 42429
- **RPC URL:** https://rpc.testnet.tempo.xyz
- **Block Explorer:** https://explore.tempo.xyz
- **Currency Symbol:** USD

## Available Test Tokens

- **AlphaUSD:** `0x20c0000000000000000000000000000000000001`
- **BetaUSD:** `0x20c0000000000000000000000000000000000002`
- **ThetaUSD:** `0x20c0000000000000000000000000000000000003`

## Troubleshooting

### MetaMask Not Connecting

- Ensure MetaMask is installed and unlocked
- Check that you're allowing the site to connect
- Try refreshing the page

### Network Not Switching

- The app will automatically add Tempo testnet if it's not in your MetaMask
- If it fails, manually add the network using the details above

### Rate Limited

- Each address can only request tokens once per 24 hours
- Wait for the cooldown period or use a different address

### Tokens Not Appearing

- Check the block explorer to verify the transaction
- Ensure you're on Tempo testnet in MetaMask
- Wait a few moments for the transaction to process

## Future Enhancements

- [ ] Database-backed rate limiting (persistent across restarts)
- [ ] Transaction history display
- [ ] Multiple token selection
- [ ] Analytics dashboard
- [ ] Admin panel
- [ ] CAPTCHA integration
- [ ] Email notifications

## Contributing

This is a community project for the Tempo ecosystem. Feel free to submit issues or pull requests!

## License

MIT

## Links

- [Tempo Documentation](https://docs.tempo.xyz)
- [Tempo Block Explorer](https://explore.tempo.xyz)
- [Tempo Website](https://tempo.xyz)
