import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/db/connection";
import Order from "@/lib/db/Order";
import Product from "@/lib/db/Product";
import Coupon from "@/lib/db/Coupon";

export async function POST(req: Request) {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);
    const body = await req.json();

    const { items, email, shippingAddress, couponCode } = body;

    if (!items?.length || !email || !shippingAddress) {
      return NextResponse.json(
        { message: "Order items, email, and shipping address are required." },
        { status: 400 }
      );
    }

    // Validate items and check stock
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product || !product.isActive) {
        return NextResponse.json(
          { message: `Product "${item.name}" is no longer available.` },
          { status: 400 }
        );
      }

      const variant = product.variants.find(
        (v: any) => v._id.toString() === item.variantId
      );

      if (!variant) {
        return NextResponse.json(
          { message: `Variant not found for product "${item.name}".` },
          { status: 400 }
        );
      }

      if (variant.stock < item.qty) {
        return NextResponse.json(
          { message: `Insufficient stock for "${item.name}". Only ${variant.stock} available.` },
          { status: 400 }
        );
      }

      subtotal += variant.price * item.qty;
      orderItems.push({
        productId: product._id,
        productName: product.name,
        sku: variant.sku,
        variantId: variant._id,
        qty: item.qty,
        priceAtPurchase: variant.price,
        vendorId: product.vendorId,
      });
    }

    // Coupon discount calculation
    let discount = 0;
    if (couponCode) {
      const coupon = await Coupon.findOne({
        code: couponCode.toUpperCase(),
        isActive: true,
        expiryDate: { $gt: new Date() },
      }) as any;

      if (coupon && subtotal >= coupon.minCartValue) {
        if (coupon.type === 'percentage') {
          discount = parseFloat(((subtotal * coupon.value) / 100).toFixed(2));
        } else if (coupon.type === 'flat') {
          discount = Math.min(coupon.value, subtotal);
        }
        // Increment usage count
        await Coupon.findByIdAndUpdate(coupon._id, { $inc: { usageCount: 1 } });
      }
    }

    const taxRate = 0.08;
    const shippingFee = 15;
    const taxableAmount = subtotal - discount;
    const tax = parseFloat((taxableAmount * taxRate).toFixed(2));
    const total = parseFloat((taxableAmount + tax + shippingFee).toFixed(2));

    // Decrement stock for purchased variants
    for (const item of items) {
      await Product.updateOne(
        { _id: item.productId, "variants._id": item.variantId },
        { $inc: { "variants.$.stock": -item.qty } }
      );
    }

    // Create the order
    const newOrder = await Order.create({
      userId: session?.user ? (session.user as any).id : null,
      email,
      items: orderItems,
      subtotal,
      discount,
      tax,
      shippingFee,
      total,
      status: "confirmed",
      statusHistory: [{ status: "confirmed", comment: "Order placed successfully." }],
      paymentInfo: {
        gateway: "simulated",
        status: "paid",
      },
      shippingAddress,
      couponCode: couponCode || null,
    });

    return NextResponse.json(
      { message: "Order placed successfully.", orderId: newOrder._id },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Order creation error:", error);
    return NextResponse.json(
      { message: "Failed to create order. Please try again." },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const emailParam = searchParams.get("email");

    // Allow fetching by email param (for demo) or by session
    let filter: Record<string, any> = {};

    if (emailParam) {
      filter.email = emailParam;
    } else {
      const session = await getServerSession(authOptions);
      if (!session?.user) {
        return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
      }
      filter.userId = (session.user as any).id;
    }

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Order fetch error:", error);
    return NextResponse.json({ message: "Failed to fetch orders." }, { status: 500 });
  }
}

