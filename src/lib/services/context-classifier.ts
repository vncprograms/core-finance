

import { SupabaseClient } from '@supabase/supabase-js';
import { TransactionLocationTag } from './location-resolver';

export type TransactionContext = 'HOME' | 'TRAVEL' | 'SECONDARY';

export interface HomeProfile {
  userId: string;
  homeCity?: string;
  homeRegion?: string;
  homeCountry?: string;
  homeLatitude?: number;
  homeLongitude?: number;
  homeRadiusMiles: number;
}

export interface TransactionContextResult {
  transactionId: string;
  userId: string;
  context: TransactionContext;
  distanceFromHomeMiles?: number;
}

const TRAVEL_INDICATORS = [
  'airline',
  'airport',
  'hotel',
  'motel',
  'resort',
  'car rental',
  'rental car',
  'uber',
  'lyft',
  'taxi',
  'train',
  'bus station',
  'amtrak',
  'greyhound',
];

export class ContextClassifierService {
  constructor(private supabase: SupabaseClient) {}

  
  async classifyTransaction(
    transactionId: string,
    userId: string,
    locationTag: TransactionLocationTag,
    homeProfile: HomeProfile,
    merchantName?: string
  ): Promise<TransactionContextResult> {
    const distance = this.calculateDistance(
      locationTag.latitude,
      locationTag.longitude,
      homeProfile.homeLatitude,
      homeProfile.homeLongitude
    );

    if (distance !== null && distance <= homeProfile.homeRadiusMiles) {
      return {
        transactionId,
        userId,
        context: 'HOME',
        distanceFromHomeMiles: distance,
      };
    }

    if (merchantName && this.hasTravelIndicator(merchantName)) {
      return {
        transactionId,
        userId,
        context: 'TRAVEL',
        distanceFromHomeMiles: distance || undefined,
      };
    }

    const hasSustainedPattern = await this.checkSustainedAwayPattern(
      userId,
      locationTag,
      transactionId
    );

    if (hasSustainedPattern) {
      return {
        transactionId,
        userId,
        context: 'TRAVEL',
        distanceFromHomeMiles: distance || undefined,
      };
    }

    if (distance !== null && distance > 150) {
      const isIsolated = await this.isIsolatedTransaction(userId, locationTag, transactionId);
      if (!isIsolated) {
        return {
          transactionId,
          userId,
          context: 'TRAVEL',
          distanceFromHomeMiles: distance,
        };
      }
    }

    return {
      transactionId,
      userId,
      context: 'HOME',
      distanceFromHomeMiles: distance || undefined,
    };
  }

  
  private hasTravelIndicator(merchantName: string): boolean {
    const lowerName = merchantName.toLowerCase();
    return TRAVEL_INDICATORS.some((indicator) => lowerName.includes(indicator));
  }

  
  private async checkSustainedAwayPattern(
    userId: string,
    locationTag: TransactionLocationTag,
    transactionId: string
  ): Promise<boolean> {
    try {
      const { data: transaction, error: txError } = await this.supabase
        .from('transactions')
        .select('date')
        .eq('id', transactionId)
        .single();

      if (txError || !transaction) {
        return false;
      }

      const txDate = new Date(transaction.date);
      const twoDaysAgo = new Date(txDate);
      twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

      const { data: locationMatches, error: locError } = await this.supabase
        .from('transaction_location_tags')
        .select('transaction_id')
        .eq('user_id', userId)
        .or(
          locationTag.city && locationTag.region
            ? `city.eq.${locationTag.city},region.eq.${locationTag.region}`
            : locationTag.city
            ? `city.eq.${locationTag.city}`
            : `region.eq.${locationTag.region}`
        );

      if (locError || !locationMatches || locationMatches.length === 0) {
        return false;
      }

      const matchingTransactionIds = locationMatches.map(m => m.transaction_id);

      const { data: nearbyTransactions, error } = await this.supabase
        .from('transactions')
        .select('id, date')
        .eq('user_id', userId)
        .gte('date', twoDaysAgo.toISOString().split('T')[0])
        .lte('date', txDate.toISOString().split('T')[0])
        .neq('id', transactionId)
        .in('id', matchingTransactionIds);

      if (error || !nearbyTransactions || nearbyTransactions.length < 1) {
        return false;
      }

      const dates = nearbyTransactions.map((t) => new Date(t.date));
      const uniqueDays = new Set(dates.map((d) => d.toISOString().split('T')[0]));
      
      return uniqueDays.size >= 2;
    } catch (error) {
      console.error('Error checking sustained away pattern:', error);
      return false;
    }
  }

  
  private async isIsolatedTransaction(
    userId: string,
    locationTag: TransactionLocationTag,
    transactionId: string
  ): Promise<boolean> {
    try {
      let query = this.supabase
        .from('transaction_location_tags')
        .select('transaction_id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .neq('transaction_id', transactionId);

      if (locationTag.city && locationTag.region) {
        query = query.or(`city.eq.${locationTag.city},region.eq.${locationTag.region}`);
      } else if (locationTag.city) {
        query = query.eq('city', locationTag.city);
      } else if (locationTag.region) {
        query = query.eq('region', locationTag.region);
      } else {
        return true; // No location data, assume isolated
      }

      const { count, error } = await query;

      if (error) {
        console.error('Error checking isolation:', error);
        return true; // Assume isolated on error
      }

      return (count || 0) === 0;
    } catch (error) {
      console.error('Error in isolation check:', error);
      return true;
    }
  }

  
  private calculateDistance(
    lat1?: number,
    lon1?: number,
    lat2?: number,
    lon2?: number
  ): number | null {
    if (!lat1 || !lon1 || !lat2 || !lon2) {
      return null;
    }

    const R = 3959; // Earth radius in miles
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) *
        Math.cos(this.toRadians(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return distance;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  
  async saveContext(context: TransactionContextResult): Promise<void> {
    const { error } = await this.supabase
      .from('transaction_contexts')
      .upsert(
        {
          transaction_id: context.transactionId,
          user_id: context.userId,
          context: context.context,
          distance_from_home_miles: context.distanceFromHomeMiles,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: 'transaction_id',
        }
      );

    if (error) {
      console.error('Error saving transaction context:', error);
      throw new Error(`Failed to save transaction context: ${error.message}`);
    }
  }

  
  async getContext(transactionId: string): Promise<TransactionContextResult | null> {
    const { data, error } = await this.supabase
      .from('transaction_contexts')
      .select('*')
      .eq('transaction_id', transactionId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      console.error('Error fetching transaction context:', error);
      throw new Error(`Failed to fetch transaction context: ${error.message}`);
    }

    return {
      transactionId: data.transaction_id,
      userId: data.user_id,
      context: data.context,
      distanceFromHomeMiles: data.distance_from_home_miles,
    };
  }
}
