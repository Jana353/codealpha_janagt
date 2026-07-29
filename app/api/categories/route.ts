import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connection";
import Category from "@/lib/db/Category";

export async function GET() {
  try {
    await dbConnect();
    const categories = await Category.find({ parentId: null })
      .select("name slug")
      .sort({ name: 1 })
      .lean();
    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Categories API error:", error);
    return NextResponse.json({ message: "Failed to fetch categories." }, { status: 500 });
  }
}
