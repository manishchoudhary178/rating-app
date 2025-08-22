import { db } from '../db';
import { ratings, stores, users } from '../db/schema';
import { desc, eq, and, inArray, count, avg } from 'drizzle-orm';
import { ApiResponse } from '../utils/apiResponse';
import { response } from 'express';

export const ratingModel = {
  // Submit or update rating
  async submitRating(userId: string, storeId: string, ratingValue: number) {
    try {
      const store = await db.query.stores.findFirst({
        where: eq(stores.id, storeId),
      });

      if (!store) {
        return ApiResponse.error('Store not found');
      }

      const existingRating = await db.query.ratings.findFirst({
        where: and(eq(ratings.userId, userId), eq(ratings.storeId, storeId)),
      });

      if (existingRating) {
        // Update existing rating
        const [updatedRating] = await db
          .update(ratings)
          .set({
            rating: ratingValue,
            updatedAt: new Date(),
          })
          .where(and(eq(ratings.userId, userId), eq(ratings.storeId, storeId)))
          .returning();

        return ApiResponse.success('Rating updated successfully', updatedRating);
      } else {
        // Create new rating
        const [newRating] = await db
          .insert(ratings)
          .values({
            userId,
            storeId,
            rating: ratingValue,
          })
          .returning();

        return ApiResponse.success('Rating submitted successfully', newRating);
      }
    } catch (error) {
      console.error('Error submitting rating:', error);
      return ApiResponse.error('Failed to submit rating');
    }
  },

  // Get user's rating for a store
  async getUserRatingForStore(userId: string, storeId: string) {
    try {
      const rating = await db.query.ratings.findFirst({
        where: and(eq(ratings.userId, userId), eq(ratings.storeId, storeId)),
      });

      return ApiResponse.success('Rating retrieved successfully', rating || null);
    } catch (error) {
      console.error('Error getting user rating:', error);
      return ApiResponse.error('Failed to retrieve rating');
    }
  },

  // Get ratings for a store
  async getStoreRatings(storeId: string) {
    try {
      const storeRatings = await db.query.ratings.findMany({
        where: eq(ratings.storeId, storeId),
        with: {
          user: {
            columns: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: [ratings.createdAt],
      });

      return ApiResponse.success('Ratings retrieved successfully', storeRatings);
    } catch (error) {
      console.error('Error getting store ratings:', error);
      return ApiResponse.error('Failed to retrieve ratings');
    }
  },

  async getRecentRatingsForStores(storeIds: string[]): Promise<ApiResponse<any>> {
    try {
      if (storeIds.length === 0) {
        return ApiResponse.success('No ratings found', []);
      }

      const recentRatings = await db
        .select({
          id: ratings.id,
          rating: ratings.rating,
          comment: ratings.comment,
          createdAt: ratings.createdAt,
          user: {
            id: users.id,
            name: users.name,
            email: users.email,
          },
          store: {
            id: stores.id,
            name: stores.name,
          },
        })
        .from(ratings)
        .innerJoin(users, eq(ratings.userId, users.id))
        .innerJoin(stores, eq(ratings.storeId, stores.id))
        .where(inArray(ratings.storeId, storeIds))
        .orderBy(desc(ratings.createdAt))
        .limit(20);

      return ApiResponse.success('Recent ratings retrieved successfully', recentRatings);
    } catch (error) {
      console.error('Error getting recent ratings:', error);
      return ApiResponse.error('Failed to retrieve recent ratings');
    }
  },
  async getRatingCount(): Promise<number> {
    try {
      const result = await db.select({ count: count() }).from(ratings);
      return result[0].count;
    } catch (error) {
      console.error('Error getting rating count:', error);
      return 0;
    }
  },

  // Get recent ratings
  async getRecentRatings(limit: number = 5): Promise<any[]> {
    try {
      // Instead of using relations with 'with', we'll manually join the tables
      const recentRatings = await db
        .select({
          id: ratings.id,
          rating: ratings.rating,
          comment: ratings.comment,
          createdAt: ratings.createdAt,
          storeId: ratings.storeId,
          storeName: stores.name,
          userId: ratings.userId,
          userName: users.name,
        })
        .from(ratings)
        .leftJoin(stores, eq(ratings.storeId, stores.id))
        .leftJoin(users, eq(ratings.userId, users.id))
        .orderBy(desc(ratings.createdAt))
        .limit(limit);

      return recentRatings;
    } catch (error) {
      console.error('Error getting recent ratings:', error);
      return [];
    }
  },

  // models/rating.model.ts - Add these methods
  async getUserRatingsCount(userId: string): Promise<number> {
    try {
      const result = await db.select({ count: count() }).from(ratings).where(eq(ratings.userId, userId));

      return result[0].count;
    } catch (error) {
      console.error('Error getting user ratings count:', error);
      return 0;
    }
  },

  async getUserAverageRating(userId: string): Promise<number> {
    try {
      const result = await db
        .select({ avg: avg(ratings.rating) })
        .from(ratings)
        .where(eq(ratings.userId, userId));
      return Number(result[0].avg) || 0;
    } catch (error) {
      console.error('Error getting user average rating:', error);
      return 0;
    }
  },

  async getUserRecentRatings(userId: string, limit: number = 5): Promise<any[]> {
    try {
      const recentRatings = await db
        .select({
          id: ratings.id,
          rating: ratings.rating,
          comment: ratings.comment,
          createdAt: ratings.createdAt,
          storeId: ratings.storeId,
          storeName: stores.name,
        })
        .from(ratings)
        .leftJoin(stores, eq(ratings.storeId, stores.id))
        .where(eq(ratings.userId, userId))
        .orderBy(desc(ratings.createdAt))
        .limit(limit);

      return recentRatings;
    } catch (error) {
      console.error('Error getting user recent ratings:', error);
      return [];
    }
  },
};
