import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '@database/database.service';
import { ProductEntity } from './entities/product.entity';
import { ProductQueryDto, ProductSortOption } from './dto/product-query.dto';

export interface ProductFilterMetadata {
  categories: Array<{ id: string; count: number }>;
  brands: Array<{ name: string; count: number }>;
  priceRange: { min: number; max: number };
  totalActive: number;
}

@Injectable()
export class ProductsRepository {
  private readonly logger = new Logger(ProductsRepository.name);

  constructor(private readonly db: DatabaseService) {}

  async findActive(
    query: ProductQueryDto,
  ): Promise<{ items: ProductEntity[]; total: number }> {
    const conditions: string[] = ['is_active = true'];
    const params: any[] = [];
    let paramIndex = 1;

    if (query.category) {
      conditions.push(`category = $${paramIndex++}`);
      params.push(query.category);
    }

    if (query.brand) {
      if (query.brand.includes(',')) {
        const brands = query.brand.split(',').map((b) => b.trim());
        conditions.push(`brand = ANY($${paramIndex++})`);
        params.push(brands);
      } else {
        conditions.push(`brand ILIKE $${paramIndex++}`);
        params.push(`%${query.brand}%`);
      }
    }

    if (query.search) {
      conditions.push(
        `(name ILIKE $${paramIndex} OR description ILIKE $${paramIndex} OR brand ILIKE $${paramIndex})`,
      );
      params.push(`%${query.search}%`);
      paramIndex++;
    }

    if (query.minPrice !== undefined && query.minPrice !== null) {
      conditions.push(`price >= $${paramIndex++}`);
      params.push(query.minPrice);
    }

    if (query.maxPrice !== undefined && query.maxPrice !== null) {
      conditions.push(`price <= $${paramIndex++}`);
      params.push(query.maxPrice);
    }

    if (query.inStockOnly === true || String(query.inStockOnly) === 'true') {
      conditions.push('stock_qty > 0');
    }

    const whereClause = conditions.join(' AND ');

    // 1. Count query
    const countSql = `SELECT COUNT(*)::int AS total FROM products WHERE ${whereClause}`;
    const countResult = await this.db.query<{ total: number }>(countSql, [...params]);
    const total = countResult.rows[0]?.total || 0;

    // 2. Sorting clause
    let orderBy = 'created_at DESC';
    if (query.sortBy === ProductSortOption.PRICE_ASC) {
      orderBy = 'price ASC, created_at DESC';
    } else if (query.sortBy === ProductSortOption.PRICE_DESC) {
      orderBy = 'price DESC, created_at DESC';
    } else if (query.sortBy === ProductSortOption.NAME_ASC) {
      orderBy = 'name ASC';
    }

    // 3. Data query
    const limit = query.limit || 20;
    const offset = query.offset || 0;
    const dataParams = [...params, limit, offset];
    const limitParam = `$${paramIndex++}`;
    const offsetParam = `$${paramIndex++}`;

    const dataSql = `
      SELECT 
        id, name, category, brand, description, dosage_info,
        price, mrp, stock_qty, hsn_code, gst_rate, image_urls,
        is_active, created_at, updated_at
      FROM products 
      WHERE ${whereClause}
      ORDER BY ${orderBy}
      LIMIT ${limitParam} OFFSET ${offsetParam}
    `;

    const dataResult = await this.db.query<ProductEntity>(dataSql, dataParams);
    return {
      items: dataResult.rows,
      total,
    };
  }

  async getFilterMetadata(): Promise<ProductFilterMetadata> {
    const categoriesSql = `
      SELECT category AS id, COUNT(*)::int AS count
      FROM products
      WHERE is_active = true
      GROUP BY category
      ORDER BY count DESC
    `;
    const brandsSql = `
      SELECT brand AS name, COUNT(*)::int AS count
      FROM products
      WHERE is_active = true
      GROUP BY brand
      ORDER BY count DESC, brand ASC
    `;
    const priceSql = `
      SELECT 
        COALESCE(MIN(price), 0)::float AS min_price,
        COALESCE(MAX(price), 5000)::float AS max_price,
        COUNT(*)::int AS total
      FROM products
      WHERE is_active = true
    `;

    const [catRes, brandRes, priceRes] = await Promise.all([
      this.db.query<{ id: string; count: number }>(categoriesSql),
      this.db.query<{ name: string; count: number }>(brandsSql),
      this.db.query<{ min_price: number; max_price: number; total: number }>(priceSql),
    ]);

    const priceRow = priceRes.rows[0] || { min_price: 0, max_price: 5000, total: 0 };

    return {
      categories: catRes.rows,
      brands: brandRes.rows,
      priceRange: {
        min: Math.floor(priceRow.min_price),
        max: Math.ceil(priceRow.max_price),
      },
      totalActive: priceRow.total,
    };
  }

  async findById(id: string): Promise<ProductEntity | null> {
    const sql = `
      SELECT 
        id, name, category, brand, description, dosage_info,
        price, mrp, stock_qty, hsn_code, gst_rate, image_urls,
        is_active, created_at, updated_at
      FROM products 
      WHERE id = $1 AND is_active = true
    `;
    const result = await this.db.query<ProductEntity>(sql, [id]);
    return result.rows[0] || null;
  }

  /**
   * Concurrency-safe atomic stock decrement per PRD Section 2.5.3
   * UPDATE products SET stock_qty = stock_qty - :qty WHERE id = :id AND stock_qty >= :qty
   */
  async atomicDecrementStock(id: string, qty: number): Promise<boolean> {
    const sql = `
      UPDATE products 
      SET stock_qty = stock_qty - $1, updated_at = NOW() 
      WHERE id = $2 AND stock_qty >= $1 AND is_active = true
      RETURNING id
    `;
    const result = await this.db.query(sql, [qty, id]);
    return (result.rowCount ?? 0) > 0;
  }
}
