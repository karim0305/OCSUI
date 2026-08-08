// api/products.ts
import axios from "axios";
import { ProductApi } from "./apis";

export type Product = {
  id: string;
  productName: string;
  brand: string;
  category: string;
  description: string;
  price: number;
  stockQty: number;
  sizes: string[];
  colors: string[];
  images: string[];
  isNewArrival: boolean;
  isFeatured: boolean;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};

export const getProducts = async (): Promise<Product[]> => {
  try {
    const res = await axios.get(ProductApi.getProducts);

    if (res.data.success) {
      return res.data.data.map((p: any, index: number) => ({
        id: p._id || index.toString(),
        productName: p.productName || "",
        brand: p.brand || "",
        category: p.category || "",
        description: p.description || "",
        price: p.price || 0,
        stockQty: p.stockQty || 0,
        sizes: Array.isArray(p.sizes) ? p.sizes : [],
        colors: Array.isArray(p.colors) ? p.colors : [],
        images: Array.isArray(p.images) ? p.images : [],
        isNewArrival: p.isNewArrival ?? false,
        isFeatured: p.isFeatured ?? false,
        isPublished: p.isPublished ?? false,
        createdAt: p.createdAt || "",
        updatedAt: p.updatedAt || "",
      }));
    }
    return [];
  } catch (err: any) {
    console.error("❌ Error fetching products:", err.message);
    return [];
  }
};
