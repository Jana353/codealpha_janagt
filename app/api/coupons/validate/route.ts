import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connection";
import Coupon from "@/lib/db/Coupon";

export async function GET(req: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const code = searchParams.get("code")?.toUpperCase();
    const subtotal = parseFloat(searchParams.get("subtotal") || "0");

    if (!code) {
      return NextResponse.json({ message: "Coupon code is required." }, { status: 400 });
    }

    const coupon = await Coupon.findOne({
      code,
      isActive: true,
      expiryDate: { $gt: new Date() },
    }).lean() as any;

    if (!coupon) {
      return NextResponse.json({ message: "Invalid or expired coupon." }, { status: 404 });
    }

    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      return NextResponse.json({ message: "This coupon has reached its usage limit." }, { status: 400 });
    }

    if (subtotal < coupon.minCartValue) {
      return NextResponse.json({
        message: `Minimum order value of $${coupon.minCartValue} required for this coupon.`
      }, { status: 400 });
    }

    const discountType = coupon.type === 'flat' ? 'fixed' : 'percentage';

    return NextResponse.json({
      coupon: {
        code: coupon.code,
        discountType,
        discountValue: coupon.value,
        minOrderAmount: coupon.minCartValue,
      }
    });
  } catch (error) {
    console.error("Coupon validation error:", error);
    return NextResponse.json({ message: "Failed to validate coupon." }, { status: 500 });
  }
}
