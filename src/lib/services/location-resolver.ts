

import { SupabaseClient } from '@supabase/supabase-js';

export interface TransactionLocationTag {
  id?: string;
  transactionId: string;
  userId: string;
  city?: string;
  region?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  confidence: number; // 0-1
  derivedFrom: 'MERCHANT_ADDRESS' | 'MERCHANT_META' | 'CLUSTERING' | 'HOME_FALLBACK';
}

export interface Transaction {
  id: string;
  userId: string;
  merchantName?: string;
  name: string;
  date: string;
  amount: number;
  category?: string[];
  merchantCity?: string;
  merchantRegion?: string;
  merchantAddress?: string;
  merchantLatitude?: number;
  merchantLongitude?: number;
}

export interface HomeProfile {
  userId: string;
  homeCity?: string;
  homeRegion?: string;
  homeCountry?: string;
  homeLatitude?: number;
  homeLongitude?: number;
}

export class LocationResolverService {
  constructor(private supabase: SupabaseClient) {}

  
  async resolveTransactionLocation(
    transaction: Transaction,
    homeProfile?: HomeProfile
  ): Promise<TransactionLocationTag> {
    let tag: TransactionLocationTag | null = null;

    if (transaction.merchantLatitude && transaction.merchantLongitude) {
      tag = {
        transactionId: transaction.id,
        userId: transaction.userId,
        latitude: transaction.merchantLatitude,
        longitude: transaction.merchantLongitude,
        confidence: 0.9,
        derivedFrom: 'MERCHANT_ADDRESS',
      };
    } else if (transaction.merchantAddress) {
      const addressParts = this.parseAddress(transaction.merchantAddress);
      if (addressParts.city || addressParts.region) {
        tag = {
          transactionId: transaction.id,
          userId: transaction.userId,
          city: addressParts.city,
          region: addressParts.region,
          country: addressParts.country || 'US',
          confidence: 0.8,
          derivedFrom: 'MERCHANT_ADDRESS',
        };
      }
    }

    if (!tag && (transaction.merchantCity || transaction.merchantRegion)) {
      tag = {
        transactionId: transaction.id,
        userId: transaction.userId,
        city: transaction.merchantCity,
        region: transaction.merchantRegion,
        country: 'US',
        confidence: 0.7,
        derivedFrom: 'MERCHANT_META',
      };
    }

    if (!tag) {
      const clusterTag = await this.resolveByClustering(transaction);
      if (clusterTag) {
        tag = clusterTag;
      }
    }

    if (!tag && homeProfile) {
      tag = {
        transactionId: transaction.id,
        userId: transaction.userId,
        city: homeProfile.homeCity,
        region: homeProfile.homeRegion,
        country: homeProfile.homeCountry || 'US',
        latitude: homeProfile.homeLatitude,
        longitude: homeProfile.homeLongitude,
        confidence: 0.3,
        derivedFrom: 'HOME_FALLBACK',
      };
    }

    if (!tag) {
      tag = {
        transactionId: transaction.id,
        userId: transaction.userId,
        country: 'US',
        confidence: 0.1,
        derivedFrom: 'HOME_FALLBACK',
      };
    }

    return tag;
  }

  
  private async resolveByClustering(
    transaction: Transaction
  ): Promise<TransactionLocationTag | null> {
    try {
      const twoDaysAgo = new Date(transaction.date);
      twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

      const { data: matchingTransactions } = await this.supabase
        .from('transactions')
        .select('transaction_id')
        .eq('user_id', transaction.userId)
        .gte('date', twoDaysAgo.toISOString().split('T')[0])
        .lte('date', transaction.date)
        .like('merchant_name', `%${transaction.merchantName || transaction.name}%`);

      if (!matchingTransactions || matchingTransactions.length === 0) {
        return null;
      }

      const transactionIds = matchingTransactions.map(t => t.transaction_id);

      const { data: recentTransactions, error } = await this.supabase
        .from('transaction_location_tags')
        .select('city, region, country, latitude, longitude, confidence')
        .eq('user_id', transaction.userId)
        .in('transaction_id', transactionIds)
        .not('city', 'is', null)
        .order('confidence', { ascending: false })
        .limit(1);

      if (error) {
        console.error('Error clustering transactions:', error);
        return null;
      }

      if (recentTransactions && recentTransactions.length > 0) {
        const bestMatch = recentTransactions[0];
        return {
          transactionId: transaction.id,
          userId: transaction.userId,
          city: bestMatch.city,
          region: bestMatch.region,
          country: bestMatch.country || 'US',
          latitude: bestMatch.latitude,
          longitude: bestMatch.longitude,
          confidence: Math.max(0.5, bestMatch.confidence * 0.8), // Slightly lower confidence
          derivedFrom: 'CLUSTERING',
        };
      }
    } catch (error) {
      console.error('Error in clustering resolution:', error);
    }

    return null;
  }

  
  private parseAddress(address: string): {
    city?: string;
    region?: string;
    country?: string;
  } {
    const parts = address.split(',').map((p) => p.trim());
    const result: { city?: string; region?: string; country?: string } = {};

    if (parts.length >= 1) {
      result.city = parts[0];
    }
    if (parts.length >= 2) {
      result.region = parts[1];
    }
    if (parts.length >= 3) {
      result.country = parts[2];
    }

    return result;
  }

  
  async saveLocationTag(tag: TransactionLocationTag): Promise<void> {
    const { error } = await this.supabase
      .from('transaction_location_tags')
      .upsert(
        {
          transaction_id: tag.transactionId,
          user_id: tag.userId,
          city: tag.city,
          region: tag.region,
          country: tag.country,
          latitude: tag.latitude,
          longitude: tag.longitude,
          confidence: tag.confidence,
          derived_from: tag.derivedFrom,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: 'transaction_id',
        }
      );

    if (error) {
      console.error('Error saving location tag:', error);
      throw new Error(`Failed to save location tag: ${error.message}`);
    }
  }

  
  async resolveBatch(
    transactions: Transaction[],
    homeProfile?: HomeProfile
  ): Promise<TransactionLocationTag[]> {
    const tags: TransactionLocationTag[] = [];

    for (const transaction of transactions) {
      try {
        const tag = await this.resolveTransactionLocation(transaction, homeProfile);
        tags.push(tag);
        await this.saveLocationTag(tag);
      } catch (error) {
        console.error(`Error resolving location for transaction ${transaction.id}:`, error);
      }
    }

    return tags;
  }

  
  async getLocationTag(transactionId: string): Promise<TransactionLocationTag | null> {
    const { data, error } = await this.supabase
      .from('transaction_location_tags')
      .select('*')
      .eq('transaction_id', transactionId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      console.error('Error fetching location tag:', error);
      throw new Error(`Failed to fetch location tag: ${error.message}`);
    }

    return {
      id: data.id,
      transactionId: data.transaction_id,
      userId: data.user_id,
      city: data.city,
      region: data.region,
      country: data.country,
      latitude: data.latitude,
      longitude: data.longitude,
      confidence: data.confidence,
      derivedFrom: data.derived_from,
    };
  }
}
