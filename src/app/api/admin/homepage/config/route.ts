export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import connectDB from '@/lib/mongodb';
import HomepageConfig from '@/features/shared/model/homepage-config';
import { getHomepageData } from '@/lib/homepage-data';

// ─── GET /api/admin/homepage/config ───────────────────────────────────────────
// Returns the full populated homepage config.

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await getHomepageData();
    return NextResponse.json({ success: true, data });
  } catch (err) {
    console.error('[Config GET]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// ─── PUT /api/admin/homepage/config ───────────────────────────────────────────
// Full upsert of homepage section assignments.
// Body: { orbitInner: string[], orbitOuter: string[], marqueeItems: string[], services: { title, tools: string[] }[] }

export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { orbitInner, orbitOuter, marqueeItems, services } = body;

    await connectDB();

    const config = await HomepageConfig.findOneAndUpdate(
      {},
      {
        $set: {
          orbitInner:   orbitInner   || [],
          orbitOuter:   orbitOuter   || [],
          marqueeItems: marqueeItems || [],
          services:     (services || []).map((s: { title: string; tools: string[] }) => ({
            title: s.title,
            tools: s.tools || [],
          })),
        },
      },
      { upsert: true, new: true, runValidators: true },
    );

    return NextResponse.json({ success: true, config });
  } catch (err) {
    console.error('[Config PUT]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
