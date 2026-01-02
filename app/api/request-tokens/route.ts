import { NextRequest, NextResponse } from 'next/server';
import { requestTokens, getAllTokenBalances } from '@/lib/tempo';
import { checkEligibility, recordRequest } from '@/lib/rateLimit';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { address } = body;

    // Validate address is provided
    if (!address) {
      return NextResponse.json(
        { error: 'Address is required' },
        { status: 400 }
      );
    }

    // Validate Ethereum address format
    if (!address.match(/^0x[a-fA-F0-9]{40}$/)) {
      return NextResponse.json(
        { error: 'Invalid Ethereum address format' },
        { status: 400 }
      );
    }

    // Check rate limiting
    const eligibility = checkEligibility(address);
    if (!eligibility.eligible) {
      return NextResponse.json(
        { 
          error: eligibility.message,
          hoursLeft: eligibility.hoursLeft,
          eligible: false
        },
        { status: 429 }
      );
    }

    // Get balances before funding
    const balancesBefore = await getAllTokenBalances(address);
    console.log(`[API] Balances before funding for ${address}:`, balancesBefore);

    // Request tokens from Tempo faucet
    const result = await requestTokens(address);

    // Wait a moment for the transaction to process
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Get balances after funding
    const balancesAfter = await getAllTokenBalances(address);
    console.log(`[API] Balances after funding for ${address}:`, balancesAfter);

    // Record the request
    recordRequest(address);

    return NextResponse.json({
      success: true,
      message: 'Tokens requested successfully',
      result,
      address,
      balancesBefore,
      balancesAfter
    });

  } catch (error: any) {
    console.error('Error requesting tokens:', error);
    
    return NextResponse.json(
      { 
        error: error.message || 'Failed to request tokens. Please try again.',
        success: false
      },
      { status: 500 }
    );
  }
}

// GET endpoint to check eligibility
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get('address');

    if (!address) {
      return NextResponse.json(
        { error: 'Address parameter is required' },
        { status: 400 }
      );
    }

    if (!address.match(/^0x[a-fA-F0-9]{40}$/)) {
      return NextResponse.json(
        { error: 'Invalid Ethereum address format' },
        { status: 400 }
      );
    }

    const eligibility = checkEligibility(address);

    return NextResponse.json({
      eligible: eligibility.eligible,
      hoursLeft: eligibility.hoursLeft,
      message: eligibility.message
    });

  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to check eligibility' },
      { status: 500 }
    );
  }
}
