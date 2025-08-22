import { db } from '../db';
import { stores, ratings, users } from '../db/schema';
import { eq, desc, sql, and, count, avg, ilike } from 'drizzle-orm';
import { ApiResponse } from '../utils/apiResponse';

export const storeModel = {
  // Create new store
  async createStore(storeData: {
    name: string;
    address: string;
    description?: string;
    ownerId: string;
  }): Promise<ApiResponse<any>> {
    try {
      const [newStore] = await db
        .insert(stores)
        .values({
          name: storeData.name,
          description: storeData.description,
          address: storeData.address,
          ownerId: storeData.ownerId,
        })
        .returning();

      console.log('Store created successfully ! ');
      return ApiResponse.success('Store created successfully', newStore);
    } catch (error) {
      console.error('Error creating store:', error);
      return ApiResponse.error('Failed to create store');
    }
  },

  // Get all stores with average ratings
  async getAllStores(filters?: { name?: string; address?: string }) {
    try {
      const conditions = [];

      if (filters?.name) {
        conditions.push(ilike(stores.name, `%${filters.name}%`));
      }
      if (filters?.address) {
        conditions.push(ilike(stores.address, `%${filters.address}%`));
      }

      const storesWithRatings = await db
        .select({
          id: stores.id,
          name: stores.name,
          address: stores.address,
          ownerId: stores.ownerId,
          createdAt: stores.createdAt,
          updatedAt: stores.updatedAt,
          description: stores.description,
          averageRating: sql<number>`COALESCE(AVG(${ratings.rating}), 0)`,
          totalRatings: count(ratings.rating),
        })
        .from(stores)
        .leftJoin(ratings, eq(stores.id, ratings.storeId))
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .groupBy(
          stores.id,
          stores.name,
          stores.address,
          stores.ownerId,
          stores.createdAt,
          stores.updatedAt,
          stores.description
        )
        .orderBy(desc(stores.createdAt));

      return ApiResponse.success('Stores retrieved successfully', storesWithRatings);
    } catch (error) {
      console.error('Error getting stores:', error);
      return ApiResponse.error('Failed to retrieve stores');
    }
  },

  // Get store by ID with details
  async getStoreById(storeId: string) {
    try {
      const store = await db.query.stores.findFirst({
        where: eq(stores.id, storeId),
        with: {
          ratings: {
            with: {
              user: {
                columns: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
            orderBy: [desc(ratings.createdAt)],
          },
        },
      });

      if (!store) {
        return ApiResponse.error('Store not found');
      }

      // Calculate average rating
      const avgResult = await db
        .select({ averageRating: avg(ratings.rating) })
        .from(ratings)
        .where(eq(ratings.storeId, storeId));

      const storeWithStats = {
        ...store,
        averageRating: avgResult[0]?.averageRating ? Number(avgResult[0].averageRating) : 0,
        totalRatings: (store.ratings as (typeof ratings.$inferSelect)[]).length,
      };

      return ApiResponse.success('Store retrieved successfully', storeWithStats);
    } catch (error) {
      console.error('Error getting store:', error);
      return ApiResponse.error('Failed to retrieve store');
    }
  },

  async getStoresByOwner(ownerId: string) {
    try {
      const ownerStores = await db
        .select({
          id: stores.id,
          name: stores.name,
          address: stores.address,
          description: stores.description,
          averageRating: sql<number>`COALESCE(ROUND(AVG(${ratings.rating})::numeric, 1), 0)`,
          totalRatings: count(ratings.rating),
        })
        .from(stores)
        .leftJoin(ratings, eq(stores.id, ratings.storeId))
        .where(eq(stores.ownerId, ownerId))
        .groupBy(stores.id)
        .orderBy(desc(stores.createdAt));

      return ApiResponse.success('Stores retrieved successfully', ownerStores);
    } catch (error) {
      console.error('Error getting owner stores:', error);
      return ApiResponse.error('Failed to retrieve stores');
    }
  },
  async getStoreCount(): Promise<number> {
    try {
      const result = await db.select({ count: count() }).from(stores);
      return result[0].count;
    } catch (error) {
      console.error('Error getting store count:', error);
      return 0;
    }
  },
};
