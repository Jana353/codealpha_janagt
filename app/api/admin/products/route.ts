import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connection';
import Product from '@/lib/db/Product';
import Category from '@/lib/db/Category';

export async function GET(req: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const page = parseInt(searchParams.get('page') || '1');
    const skip = (page - 1) * limit;

    const products = await Product.find({})
      .populate('categoryId', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Product.countDocuments({});

    return NextResponse.json({
      success: true,
      data: products,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await dbConnect();
    const body = await req.json();
    const {
      name,
      slug,
      description,
      categoryId,
      brand,
      images,
      variants,
      attributes,
      tags,
      seo,
      vendorId,
      isActive
    } = body;

    // Validation
    if (!name || !slug || !description || !categoryId || !brand) {
      return NextResponse.json({ success: false, error: 'Required fields: name, slug, description, categoryId, brand' }, { status: 400 });
    }

    // Unique slug check
    const existingSlug = await Product.findOne({ slug });
    if (existingSlug) {
      return NextResponse.json({ success: false, error: 'Product slug must be unique' }, { status: 400 });
    }

    // Verify category exists
    const category = await Category.findById(categoryId);
    if (!category) {
      return NextResponse.json({ success: false, error: 'Category not found' }, { status: 400 });
    }

    // SKU uniqueness check for variants
    if (variants && variants.length > 0) {
      for (const variant of variants) {
        if (!variant.sku || variant.price === undefined || variant.stock === undefined) {
          return NextResponse.json({ success: false, error: 'Each variant must have a SKU, price, and stock' }, { status: 400 });
        }
        const existingSku = await Product.findOne({ 'variants.sku': variant.sku });
        if (existingSku) {
          return NextResponse.json({ success: false, error: `SKU '${variant.sku}' is already in use by another product` }, { status: 400 });
        }
      }
    }

    const newProduct = await Product.create({
      name,
      slug,
      description,
      categoryId,
      brand,
      images: images || [],
      variants: variants || [],
      attributes: attributes || {},
      tags: tags || [],
      seo: seo || { metaTitle: name, metaDescription: description.substring(0, 160) },
      vendorId: vendorId || null,
      isActive: isActive !== undefined ? isActive : true
    });

    return NextResponse.json({ success: true, data: newProduct }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
