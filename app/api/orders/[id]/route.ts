import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connection";
import Order from "@/lib/db/Order";

// GET /api/orders/[id] — get a single order by its _id
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;

    const order = await Order.findById(id).lean();
    if (!order) {
      return NextResponse.json({ message: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error("Order detail error:", error);
    return NextResponse.json(
      { message: "Failed to fetch order." },
      { status: 500 }
    );
  }
}
