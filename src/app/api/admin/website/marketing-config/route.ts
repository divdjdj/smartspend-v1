import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import MarketingConfig from '@/features/shared/model/marketing-config';
import { getMarketingConfig, DEFAULT_MARKETING_CONFIG } from '@/lib/marketing-data';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import connectToDatabase from '@/lib/mongodb';

// ─── GET /api/admin/website/marketing-config ──────────────────────────────────
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const config = await getMarketingConfig();
    return NextResponse.json({ config });
  } catch (err) {
    console.error('Error fetching marketing config:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Helper function to recursively populate missing fields from a default source object
function deepPopulateDefaults(
  target: Record<string, unknown>,
  source: Record<string, unknown>
) {
  Object.keys(source).forEach((key) => {
    const sourceVal = source[key];
    if (sourceVal && typeof sourceVal === 'object' && !Array.isArray(sourceVal)) {
      if (!target[key]) {
        target[key] = JSON.parse(JSON.stringify(sourceVal));
      } else {
        const targetVal = target[key];
        if (targetVal && typeof targetVal === 'object' && !Array.isArray(targetVal)) {
          deepPopulateDefaults(
            targetVal as Record<string, unknown>,
            sourceVal as Record<string, unknown>
          );
        }
      }
    } else {
      if (target[key] === undefined || target[key] === null) {
        target[key] = sourceVal;
      }
    }
  });
}

// ─── PUT /api/admin/website/marketing-config ──────────────────────────────────
export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();
    const body = await req.json();

    // Check if reset action is requested
    if (body.action === 'reset' && body.tab) {
      const tab = body.tab as keyof typeof DEFAULT_MARKETING_CONFIG;
      if (!DEFAULT_MARKETING_CONFIG[tab]) {
        return NextResponse.json({ error: 'Invalid tab to reset' }, { status: 400 });
      }
      
      const config = await MarketingConfig.findOne();
      if (!config) {
        return NextResponse.json({ error: 'Config not found' }, { status: 404 });
      }

      // Ensure any newly added sections/fields from DEFAULT_MARKETING_CONFIG are populated
      deepPopulateDefaults(config as unknown as Record<string, unknown>, DEFAULT_MARKETING_CONFIG as unknown as Record<string, unknown>);

      // @ts-expect-error Mongoose document index signature
      config[tab] = DEFAULT_MARKETING_CONFIG[tab];
      await config.save();
      return NextResponse.json({ success: true, config });
    }

    // Normal update
    let config = await MarketingConfig.findOne();
    if (!config) {
      config = new MarketingConfig(DEFAULT_MARKETING_CONFIG);
    } else {
      // Ensure any newly added sections/fields from DEFAULT_MARKETING_CONFIG are populated
      deepPopulateDefaults(config as unknown as Record<string, unknown>, DEFAULT_MARKETING_CONFIG as unknown as Record<string, unknown>);
    }

    // Recursively assign body to config
    // We only assign fields that are provided in the body
    Object.keys(body).forEach((key) => {
      if (key !== 'action' && key !== 'tab') {
        // @ts-expect-error Mongoose document index signature
        config[key] = body[key];
      }
    });

    await config.save();

    return NextResponse.json({ success: true, config });
  } catch (err) {
    console.error('Error updating marketing config:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
