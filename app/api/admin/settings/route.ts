import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connection';
import SiteConfig from '@/lib/db/SiteConfig';

export async function GET() {
  try {
    await dbConnect();
    let config = await SiteConfig.findOne({ key: 'global_config' });
    if (!config) {
      config = await SiteConfig.create({
        key: 'global_config',
        siteName: 'AuraShop',
        logo: '',
        currency: 'USD',
        taxRate: 0,
        shippingZones: []
      });
    }
    return NextResponse.json({ success: true, data: config });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    await dbConnect();
    const body = await req.json();
    
    const config = await SiteConfig.findOneAndUpdate(
      { key: 'global_config' },
      { $set: body },
      { new: true, upsert: true }
    );
    
    return NextResponse.json({ success: true, data: config });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
