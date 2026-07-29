import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connection';
import User from '@/lib/db/User';

export async function GET() {
  try {
    await dbConnect();
    const vendors = await User.find({
      vendorStatus: { $ne: 'none' }
    }).sort({ updatedAt: -1 });

    return NextResponse.json({ success: true, data: vendors });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    await dbConnect();
    const { userId, status, commissionRate } = await req.json();

    if (!userId || !status) {
      return NextResponse.json({ success: false, error: 'User ID and status are required' }, { status: 400 });
    }

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return NextResponse.json({ success: false, error: 'Invalid vendor status' }, { status: 400 });
    }

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    user.vendorStatus = status;
    if (status === 'approved') {
      user.role = 'vendor';
      if (commissionRate !== undefined) {
        user.vendorDetails = {
          ...user.vendorDetails,
          commissionRate: Number(commissionRate)
        };
      }
    } else if (status === 'rejected') {
      user.role = 'customer';
    }

    await user.save();

    return NextResponse.json({ success: true, data: user });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
