"use client";

import { createContext, useContext, useEffect, useState } from "react";

const ProductCompareContext = createContext(null);
const STORAGE_KEY = "bazarica-compare-items";
const MAX_COMPARE_ITEMS = 4;

const stripHtml = (value = "") =>
  value
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const getVendorName = (product) => {
  if (!product) {
    return "Unknown store";
  }

  return (
    product.vendor?.shopName ||
    product.vendor?.name ||
    product.vendorName ||
    product.shopName ||
    "Unknown store"
  );
};

export const createCompareItem = (product) => {
  const id = String(product?._id || product?.id || "");

  return {
    id,
    name: product?.name || "Unnamed product",
    imageUrl: product?.imageUrl || "/logo/Logo1.png",
    href: `/products/${id}`,
    price: Number(product?.flashSalePrice || product?.price || 0),
    originalPrice: Number(product?.originalPrice || 0),
    rating: Number(product?.rating || 0),
    category: product?.category || "-",
    brand: product?.brand || "-",
    vendorName: getVendorName(product),
    stock: product?.stock ?? null,
    freeDelivery: Boolean(product?.freeDelivery?.isActive),
    description: stripHtml(product?.description || "").slice(0, 220),
  };
};

export function ProductCompareProvider({ children }) {
  const [items, setItems] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const storedItems = window.localStorage.getItem(STORAGE_KEY);
      if (storedItems) {
        const parsedItems = JSON.parse(storedItems);
        if (Array.isArray(parsedItems)) {
          setItems(parsedItems);
        }
      }
    } catch (error) {
      console.error("Failed to restore compare items:", error);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [hydrated, items]);

  const addItem = (product) => {
    const compareItem = createCompareItem(product);

    if (!compareItem.id) {
      return { ok: false, reason: "invalid" };
    }

    const alreadyAdded = items.some((item) => item.id === compareItem.id);
    if (alreadyAdded) {
      return { ok: false, reason: "exists" };
    }

    if (items.length >= MAX_COMPARE_ITEMS) {
      return { ok: false, reason: "limit" };
    }

    setItems((currentItems) => [...currentItems, compareItem]);
    return { ok: true, item: compareItem };
  };

  const removeItem = (productId) => {
    setItems((currentItems) =>
      currentItems.filter((item) => item.id !== String(productId)),
    );
  };

  const clearItems = () => {
    setItems([]);
  };

  const isCompared = (productId) =>
    items.some((item) => item.id === String(productId));

  const value = {
    items,
    maxItems: MAX_COMPARE_ITEMS,
    addItem,
    removeItem,
    clearItems,
    isCompared,
    hydrated,
  };

  return (
    <ProductCompareContext.Provider value={value}>
      {children}
    </ProductCompareContext.Provider>
  );
}

export function useProductCompare() {
  const context = useContext(ProductCompareContext);

  if (!context) {
    throw new Error(
      "useProductCompare must be used inside ProductCompareProvider",
    );
  }

  return context;
}
