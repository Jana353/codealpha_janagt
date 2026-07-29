import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connection';
import Product from '@/lib/db/Product';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const { id } = await params;
    const body = await req.json();

    const product = await Product.findById(id);
    if (!product) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    if (body.slug && body.slug !== product.slug) {
      const existingSlug = await Product.findOne({ slug: body.slug });
      if (existingSlug) {
        return NextResponse.json({ success: false, error: 'Slug is already in use by another product' }, { status: 400 });
      }
    }

    if (body.variants && body.variants.length > 0) {
      for (const variant of body.variants) {
        if (!variant.sku) {
          return NextResponse.json({ success: false, error: 'Variants must contain a SKU' }, { status: 400 });
        }
        const existingSku = await Product.findOne({
          _id: { $ne: id },
          'variants.sku': variant.sku
        });
        if (existingSku) {
          return NextResponse.json({ success: false, error: `SKU '${variant.sku}' is already in use by another product` }, { status: 400 });
        }
      }
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true, runValidators: true }
    );

    return NextResponse.json({ success: true, data: updatedProduct });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const { id } = await params;

    const deletedProduct = await Product.findByIdAndDelete(id);
    if (!deletedProduct) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Product deleted successfully' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
