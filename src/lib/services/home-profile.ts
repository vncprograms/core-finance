

import { SupabaseClient } from '@supabase/supabase-js';

export interface HomeProfile {
  id?: string;
  userId: string;
  homeCity?: string;
  homeRegion?: string;
  homeCountry?: string;
  homeLatitude?: number;
  homeLongitude?: number;
  homeRadiusMiles: number;
  lastComputedAt?: string;
  userOverride: boolean;
}

export class HomeProfileService {
  constructor(private supabase: SupabaseClient) {}

  
  async getHomeProfile(userId: string): Promise<HomeProfile | null> {
    const { data, error } = await this.supabase
      .from('home_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw new Error(`Failed to fetch home profile: ${error.message}`);
    }

    return {
      id: data.id,
      userId: data.user_id,
      homeCity: data.home_city,
      homeRegion: data.home_region,
      homeCountry: data.home_country,
      homeLatitude: data.home_latitude,
      homeLongitude: data.home_longitude,
      homeRadiusMiles: data.home_radius_miles,
      lastComputedAt: data.last_computed_at,
      userOverride: data.user_override,
    };
  }

  
  async computeHomeLocation(userId: string, days: number = 90): Promise<HomeProfile> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const { data: locationTags, error } = await this.supabase
      .from('transaction_location_tags')
      .select(`
        city,
        region,
        country,
        latitude,
        longitude,
        transaction_id,
        transactions!inner(date)
      `)
      .eq('user_id', userId)
      .gte('transactions.date', cutoffDate.toISOString().split('T')[0])
      .not('city', 'is', null)
      .not('latitude', 'is', null)
      .not('longitude', 'is', null);

    if (error) {
      throw new Error(`Failed to fetch location tags: ${error.message}`);
    }

    if (!locationTags || locationTags.length === 0) {
      throw new Error('No location data available to compute home location');
    }

    const clusters = new Map<string, { count: number; lat: number; lon: number; city: string; region: string }>();

    for (const tag of locationTags) {
      const key = `${tag.city || ''}_${tag.region || ''}`;
      if (!tag.latitude || !tag.longitude) continue;

      const existing = clusters.get(key);
      if (existing) {
        existing.count++;
        existing.lat = (existing.lat * (existing.count - 1) + tag.latitude) / existing.count;
        existing.lon = (existing.lon * (existing.count - 1) + tag.longitude) / existing.count;
      } else {
        clusters.set(key, {
          count: 1,
          lat: tag.latitude,
          lon: tag.longitude,
          city: tag.city || '',
          region: tag.region || '',
        });
      }
    }

    let topCluster = Array.from(clusters.values())[0];
    for (const cluster of clusters.values()) {
      if (cluster.count > topCluster.count) {
        topCluster = cluster;
      }
    }

    const topTag = locationTags.find(
      (t) => t.city === topCluster.city && t.region === topCluster.region
    );

    const homeProfile: HomeProfile = {
      userId,
      homeCity: topCluster.city,
      homeRegion: topCluster.region,
      homeCountry: topTag?.country || 'US',
      homeLatitude: topCluster.lat,
      homeLongitude: topCluster.lon,
      homeRadiusMiles: 30, // Default
      lastComputedAt: new Date().toISOString(),
      userOverride: false,
    };

    return homeProfile;
  }

  
  async setHomeProfile(
    userId: string,
    profile: Partial<HomeProfile>,
    userOverride: boolean = false
  ): Promise<HomeProfile> {
    const existing = await this.getHomeProfile(userId);

    const updatedProfile: HomeProfile = {
      userId,
      homeCity: profile.homeCity ?? existing?.homeCity,
      homeRegion: profile.homeRegion ?? existing?.homeRegion,
      homeCountry: profile.homeCountry ?? existing?.homeCountry ?? 'US',
      homeLatitude: profile.homeLatitude ?? existing?.homeLatitude,
      homeLongitude: profile.homeLongitude ?? existing?.homeLongitude,
      homeRadiusMiles: profile.homeRadiusMiles ?? existing?.homeRadiusMiles ?? 30,
      lastComputedAt: userOverride ? existing?.lastComputedAt : new Date().toISOString(),
      userOverride: userOverride || existing?.userOverride || false,
    };

    const { data, error } = await this.supabase
      .from('home_profiles')
      .upsert(
        {
          user_id: userId,
          home_city: updatedProfile.homeCity,
          home_region: updatedProfile.homeRegion,
          home_country: updatedProfile.homeCountry,
          home_latitude: updatedProfile.homeLatitude,
          home_longitude: updatedProfile.homeLongitude,
          home_radius_miles: updatedProfile.homeRadiusMiles,
          last_computed_at: updatedProfile.lastComputedAt,
          user_override: updatedProfile.userOverride,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: 'user_id',
        }
      )
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to save home profile: ${error.message}`);
    }

    return {
      id: data.id,
      userId: data.user_id,
      homeCity: data.home_city,
      homeRegion: data.home_region,
      homeCountry: data.home_country,
      homeLatitude: data.home_latitude,
      homeLongitude: data.home_longitude,
      homeRadiusMiles: data.home_radius_miles,
      lastComputedAt: data.last_computed_at,
      userOverride: data.user_override,
    };
  }

  
  async autoComputeHomeLocation(userId: string): Promise<HomeProfile> {
    const existing = await this.getHomeProfile(userId);

    if (existing?.userOverride) {
      return existing;
    }

    if (existing?.lastComputedAt) {
      const lastComputed = new Date(existing.lastComputedAt);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      if (lastComputed > thirtyDaysAgo) {
        return existing;
      }
    }

    const computed = await this.computeHomeLocation(userId);
    
    if (computed.homeCity || computed.homeLatitude) {
      return await this.setHomeProfile(userId, computed, false);
    }

    return existing || computed;
  }
}
