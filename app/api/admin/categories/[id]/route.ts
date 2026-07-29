import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connection';
import Category from '@/lib/db/Category';
import Product from '@/lib/db/Product';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const { id } = await params;
    const body = await req.json();
    const { name, slug, parentId, attributeSchema } = body;

    const category = await Category.findById(id);
    if (!category) {
      return NextResponse.json({ success: false, error: 'Category not found' }, { status: 404 });
    }

    if (slug && slug !== category.slug) {
      const existing = await Category.findOne({ slug });
      if (existing) {
        return NextResponse.json({ success: false, error: 'Slug must be unique' }, { status: 400 });
      }
    }

    const parentChanged = parentId !== undefined && String(parentId || '') !== String(category.parentId || '');

    category.name = name || category.name;
    category.slug = slug || category.slug;
    category.attributeSchema = attributeSchema || category.attributeSchema;

    if (parentChanged) {
      let ancestors: any[] = [];
      if (parentId) {
        const parent = await Category.findById(parentId);
        if (!parent) {
          return NextResponse.json({ success: false, error: 'Parent category not found' }, { status: 400 });
        }
        if (parentId === id || parent.ancestors.some((a: any) => String(a._id) === id)) {
          return NextResponse.json({ success: false, error: 'Cannot set parent to self or a sub-category' }, { status: 400 });
        }
        ancestors = [
          ...parent.ancestors,
          { _id: parent._id, name: parent.name, slug: parent.slug }
        ];
      }
      category.parentId = parentId || null;
      category.ancestors = ancestors;
    }

    await category.save();

    if (parentChanged || name !== category.name || slug !== category.slug) {
      const subCategories = await Category.find({ 'ancestors._id': id });
      for (const sub of subCategories) {
        const parent = await Category.findById(sub.parentId);
        if (parent) {
          sub.ancestors = [
            ...parent.ancestors,
            { _id: parent._id, name: parent.name, slug: parent.slug }
          ];
          await sub.save();
        }
      }
    }

    return NextResponse.json({ success: true, data: category });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const { id } = await params;

    const hasChildren = await Category.findOne({ parentId: id });
    if (hasChildren) {
      return NextResponse.json({ success: false, error: 'Cannot delete category with sub-categories' }, { status: 400 });
    }

    const hasProducts = await Product.findOne({ categoryId: id });
    if (hasProducts) {
      return NextResponse.json({ success: false, error: 'Cannot delete category with linked products' }, { status: 400 });
    }

    await Category.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: 'Category deleted successfully' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
