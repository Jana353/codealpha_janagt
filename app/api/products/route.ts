import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connection";
import Product from "@/lib/db/Product";
import Category from "@/lib/db/Category";

export async function GET(req: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);

    const q = searchParams.get("q") || "";
    const category = searchParams.get("category") || "";
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "12", 10);
    const skip = (page - 1) * limit;

    const filter: Record<string, any> = { isActive: true };

    if (q) {
      filter.$text = { $search: q };
    }

    if (category) {
      const cat = await Category.findOne({ slug: category });
      if (cat) {
        // Find all descendant categories (children, grandchildren, etc.)
        const descendants = await Category.find({
          "ancestors._id": cat._id,
        }).select("_id").lean();

        const categoryIds = [cat._id, ...descendants.map((d: any) => d._id)];
        filter.categoryId = { $in: categoryIds };
      }
    }

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("categoryId", "name slug")
        .select("name slug brand images variants ratingsAverage ratingsCount categoryId")
        .sort({ ratingsAverage: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return NextResponse.json({ products, total, page, limit });
  } catch (error) {
    console.error("Products API error:", error);
    return NextResponse.json({ message: "Failed to fetch products." }, { status: 500 });
  }
}
