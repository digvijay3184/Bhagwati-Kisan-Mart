import { apiRequest } from './client';
import { Product, ProductsResponse, ProductCategory } from './types';

export interface GetProductsParams {
  page?: number;
  limit?: number;
  category?: ProductCategory;
  brand?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  sortBy?: 'default' | 'price_asc' | 'price_desc' | 'name_asc';
}

export interface ProductFilterMeta {
  categories: Array<{ id: string; count: number }>;
  brands: Array<{ name: string; count: number }>;
  priceRange: { min: number; max: number };
  totalActive: number;
}

export const productsApi = {
  async getProducts(params: GetProductsParams = {}): Promise<ProductsResponse> {
    const query = new URLSearchParams();
    if (params.page) query.append('page', params.page.toString());
    if (params.limit) query.append('limit', params.limit.toString());
    if (params.category) query.append('category', params.category);
    if (params.brand) query.append('brand', params.brand);
    if (params.search) query.append('search', params.search);
    if (params.minPrice !== undefined && params.minPrice !== null) {
      query.append('minPrice', params.minPrice.toString());
    }
    if (params.maxPrice !== undefined && params.maxPrice !== null) {
      query.append('maxPrice', params.maxPrice.toString());
    }
    if (params.inStockOnly) query.append('inStockOnly', 'true');
    if (params.sortBy && params.sortBy !== 'default') {
      query.append('sortBy', params.sortBy);
    }

    const qs = query.toString();
    const endpoint = `/products${qs ? `?${qs}` : ''}`;
    return apiRequest<ProductsResponse>(endpoint, { requiresAuth: false });
  },

  async getFilters(): Promise<ProductFilterMeta> {
    return apiRequest<ProductFilterMeta>('/products/filters', { requiresAuth: false });
  },

  async getProductById(id: string): Promise<Product> {
    return apiRequest<Product>(`/products/${id}`, { requiresAuth: false });
  },
};
