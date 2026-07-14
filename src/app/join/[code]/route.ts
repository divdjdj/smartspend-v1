import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import ReferralCode from '@/features/shared/model/referral-code';

export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code } = await params;
    const redirectUrl = new URL('/', req.url);

    if (!code) {
      return NextResponse.redirect(redirectUrl);
    }

    // Split by '-' in case they visited /join/code-random (e.g., satish50-a4b1)
    const cleanCode = code.split("-")[0].trim().toUpperCase();

    await connectDB();

    const referralCodeDoc = await ReferralCode.findOne({
      code: cleanCode,
      is_active: true,
      $or: [
        { expires_at: { $exists: false } },
        { expires_at: { $gt: new Date() } }
      ]
    });

    if (!referralCodeDoc) {
      return NextResponse.redirect(redirectUrl);
    }

    const response = NextResponse.redirect(redirectUrl);

    // Set referral code cookie for 30 days
    response.cookies.set('referral_code', referralCodeDoc.code, {
      path: '/',
      maxAge: 30 * 24 * 60 * 60, // 30 days
      sameSite: 'lax',
      httpOnly: false // Accessible by client-side signup/enquiry scripts
    });

    return response;
  } catch (error) {
    console.error('Join redirect error:', error);
    return NextResponse.redirect(new URL('/', req.url));
  }
}
