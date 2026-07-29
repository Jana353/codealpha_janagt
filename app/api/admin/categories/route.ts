import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connection';
import Category from '@/lib/db/Category';

export async function GET() {
  try {
    await dbConnect();
    const categories = await Category.find({}).sort({ name: 1 });
    return NextResponse.json({ success: true, data: categories });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await dbConnect();
    const body = await req.json();
    const { name, slug, parentId, attributeSchema } = body;

    if (!name || !slug) {
      return NextResponse.json({ success: false, error: 'Name and slug are required' }, { status: 400 });
    }

    // Check if slug is unique
    const existing = await Category.findOne({ slug });
    if (existing) {
      return NextResponse.json({ success: false, error: 'Slug must be unique' }, { status: 400 });
    }

    let ancestors: any[] = [];
    if (parentId) {
      const parent = await Category.findById(parentId);
      if (!parent) {
        return NextResponse.json({ success: false, error: 'Parent category not found' }, { status: 400 });
      }
      ancestors = [
        ...parent.ancestors,
        { _id: parent._id, name: parent.name, slug: parent.slug }
      ];
    }

    const newCategory = await Category.create({
      name,
      slug,
      parentId: parentId || null,
      ancestors,
      attributeSchema: attributeSchema || []
    });

    return NextResponse.json({ success: true, data: newCategory }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
