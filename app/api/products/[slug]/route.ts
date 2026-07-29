import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connection";
import Product from "@/lib/db/Product";

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    await dbConnect();
    const { slug } = await params;
    const product = await Product.findOne({ slug, isActive: true })
      .populate("categoryId", "name slug")
      .lean();

    if (!product) {
      return NextResponse.json({ message: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ product });
  } catch (error) {
    console.error("Product detail API error:", error);
    return NextResponse.json({ message: "Failed to fetch product." }, { status: 500 });
  }
}
