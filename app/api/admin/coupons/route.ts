import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connection';
import Coupon from '@/lib/db/Coupon';

export async function GET() {
  try {
    await dbConnect();
    const coupons = await Coupon.find({}).sort({ expiryDate: -1 });
    return NextResponse.json({ success: true, data: coupons });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await dbConnect();
    const body = await req.json();
    const { code, type, value, minCartValue, categoryRestrictions, isActive, expiryDate, usageLimit } = body;

    if (!code || !type || value === undefined || !expiryDate) {
      return NextResponse.json({ success: false, error: 'Required fields: code, type, value, expiryDate' }, { status: 400 });
    }

    const existing = await Coupon.findOne({ code: code.toUpperCase() });
    if (existing) {
      return NextResponse.json({ success: false, error: 'Coupon code already exists' }, { status: 400 });
    }

    const newCoupon = await Coupon.create({
      code: code.toUpperCase(),
      type,
      value,
      minCartValue: minCartValue || 0,
      categoryRestrictions: categoryRestrictions || [],
      isActive: isActive !== undefined ? isActive : true,
      expiryDate: new Date(expiryDate),
      usageLimit: usageLimit !== undefined ? usageLimit : null
    });

    return NextResponse.json({ success: true, data: newCoupon }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
