import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // Fetch the currently active configuration
    const config = await prisma.config.findFirst({
      where: { active: true },
    });

    if (!config) {
      return NextResponse.json({ error: 'No active configuration found' }, { status: 404 });
    }

    // Ensure we parse the JSON data before sending
    return NextResponse.json(JSON.parse(config.data));
  } catch (error) {
    console.error('Failed to fetch config:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
