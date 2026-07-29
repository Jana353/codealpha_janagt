import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connection';
import Coupon from '@/lib/db/Coupon';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const { id } = await params;
    const body = await req.json();

    if (body.code) {
      body.code = body.code.toUpperCase();
      const existing = await Coupon.findOne({ code: body.code, _id: { $ne: id } });
      if (existing) {
        return NextResponse.json({ success: false, error: 'Coupon code already exists' }, { status: 400 });
      }
    }

    if (body.expiryDate) {
      body.expiryDate = new Date(body.expiryDate);
    }

    const updatedCoupon = await Coupon.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true, runValidators: true }
    );

    if (!updatedCoupon) {
      return NextResponse.json({ success: false, error: 'Coupon not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updatedCoupon });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const { id } = await params;

    const deleted = await Coupon.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Coupon not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Coupon deleted successfully' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
