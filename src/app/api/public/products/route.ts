import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import ProductIcon from '@/features/shared/model/product-icon';
 
export const dynamic = 'force-dynamic';
 
export async function GET() {
  try {
    await connectDB();
    const products = await ProductIcon.find().sort({ order: 1, name: 1 }).lean();
    return NextResponse.json({ success: true, products });
  } catch (err) {
    console.error('[Public Products GET]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
