import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";
import { HomeProfileService } from "@/lib/services/home-profile";

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const service = new HomeProfileService(supabase);
    const profile = await service.getHomeProfile(user.id);

    if (!profile) {
      try {
        const computed = await service.autoComputeHomeLocation(user.id);
        return NextResponse.json({ profile: computed });
      } catch (error) {
        return NextResponse.json({ profile: null });
      }
    }

    return NextResponse.json({ profile });
  } catch (error: any) {
    console.error('Error fetching home profile:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch home profile' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { homeCity, homeRegion, homeCountry, homeLatitude, homeLongitude, homeRadiusMiles, userOverride } = body;

    const service = new HomeProfileService(supabase);
    
    let profile;
    if (userOverride) {
      profile = await service.setHomeProfile(user.id, {
        homeCity,
        homeRegion,
        homeCountry,
        homeLatitude,
        homeLongitude,
        homeRadiusMiles,
      }, true);
    } else {
      profile = await service.autoComputeHomeLocation(user.id);
    }

    return NextResponse.json({ profile });
  } catch (error: any) {
    console.error('Error setting home profile:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to set home profile' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { homeCity, homeRegion, homeCountry, homeLatitude, homeLongitude, homeRadiusMiles } = body;

    const service = new HomeProfileService(supabase);
    const profile = await service.setHomeProfile(user.id, {
      homeCity,
      homeRegion,
      homeCountry,
      homeLatitude,
      homeLongitude,
      homeRadiusMiles,
    }, true); // User override

    return NextResponse.json({ profile });
  } catch (error: any) {
    console.error('Error updating home profile:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update home profile' },
      { status: 500 }
    );
  }
}
