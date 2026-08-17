import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, phone, email, answers } = body;

    if (!name || !phone || !answers || typeof answers !== 'object') {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // 1. Fetch active config
    const activeConfigRecord = await prisma.config.findFirst({
      where: { active: true },
    });

    if (!activeConfigRecord) {
      return NextResponse.json({ error: 'Configuration error' }, { status: 500 });
    }

    const config = JSON.parse(activeConfigRecord.data);

    // 2. Perform server-side calculation
    // Validate inputs
    const roofArea = Number(answers.roof_area);
    if (isNaN(roofArea)) {
      return NextResponse.json({ error: 'Invalid roof area' }, { status: 400 });
    }

    const materialQ = config.questions.find((q: any) => q.key === 'material');
    const materialOption = materialQ?.options?.find((o: any) => o.value === answers.material);
    if (!materialOption) return NextResponse.json({ error: 'Invalid material' }, { status: 400 });
    const materialRate = Number(materialOption.rate_per_sqft);

    const layersQ = config.questions.find((q: any) => q.key === 'layers');
    const layersOption = layersQ?.options?.find((o: any) => o.value === answers.layers);
    if (!layersOption) return NextResponse.json({ error: 'Invalid layers' }, { status: 400 });
    const tearOffRate = Number(layersOption.tear_off_per_sqft);

    const pitchQ = config.questions.find((q: any) => q.key === 'pitch');
    const pitchOption = pitchQ?.options?.find((o: any) => o.value === answers.pitch);
    if (!pitchOption) return NextResponse.json({ error: 'Invalid pitch' }, { status: 400 });
    const pitchMultiplier = Number(pitchOption.multiplier);

    const storiesQ = config.questions.find((q: any) => q.key === 'stories');
    const storiesOption = storiesQ?.options?.find((o: any) => o.value === answers.stories);
    if (!storiesOption) return NextResponse.json({ error: 'Invalid stories' }, { status: 400 });
    const storiesMultiplier = Number(storiesOption.multiplier);

    // Calculate
    const baseCost = (roofArea * materialRate) + (roofArea * tearOffRate);
    const adjustedCost = baseCost * pitchMultiplier * storiesMultiplier;
    const wasteCost = adjustedCost * Number(config.modifiers.waste_factor);
    const totalExactCost = adjustedCost + wasteCost + Number(config.modifiers.permit_flat_fee);

    const spread = Number(config.modifiers.range_spread_pct) / 100;
    const spreadAmount = totalExactCost * (spread / 2);
    
    // Round to nearest 10 for cleaner numbers
    const estimateLow = Math.round((totalExactCost - spreadAmount) / 10) * 10;
    const estimateHigh = Math.round((totalExactCost + spreadAmount) / 10) * 10;

    // 3. Save Lead
    const lead = await prisma.lead.create({
      data: {
        id: crypto.randomUUID(),
        configVersion: config.config_version,
        name,
        phone,
        email: email || '',
        answers: JSON.stringify(answers),
        estimateLow,
        estimateHigh,
      }
    });

    return NextResponse.json({
      leadId: lead.id,
      estimateLow,
      estimateHigh
    });

  } catch (error) {
    console.error('Estimate error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
