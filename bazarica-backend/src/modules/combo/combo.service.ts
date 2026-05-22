import { Collection, ObjectId } from "mongodb";
import client from "../../config/db.js";
import { Product } from "../product/product.interface.js";
import { findProductsByIds } from "../product/product.service.js";
import { ComboOffer, ComboOfferVersion } from "./combo.interface.js";

const db = client.db("Bazarica");

export const comboCollection: Collection<ComboOffer> =
  db.collection("combo-offers");

const getEffectiveProductPrice = (product: Product) => {
  if (product.status === "flashSale" && product.flashSalePrice) {
    return Number(product.flashSalePrice);
  }

  return Number(product.price || 0);
};

export const buildComboVersionFromProducts = async (
  productIds: string[],
  comboName: string,
  comboPrice: number,
  vendorId: string,
): Promise<ComboOfferVersion> => {
  const uniqueProductIds = Array.from(
    new Set(productIds.filter((id) => ObjectId.isValid(id))),
  );

  if (uniqueProductIds.length < 3) {
    throw new Error("Select at least 3 valid products for a combo offer");
  }

  const products = await findProductsByIds(uniqueProductIds);

  if (products.length !== uniqueProductIds.length) {
    throw new Error("One or more selected products could not be found");
  }

  const invalidProduct = products.find(
    (product) =>
      product.vendorId !== vendorId ||
      !["approved", "flashSale"].includes(product.status) ||
      product.isHidden === true,
  );

  if (invalidProduct) {
    throw new Error(
      "Combo offers can only include your own approved visible products",
    );
  }

  const items = uniqueProductIds.map((productId) => {
    const product = products.find(
      (entry) => entry._id?.toString() === productId,
    );

    if (!product) {
      throw new Error("Selected combo product is missing");
    }

    const effectivePrice = getEffectiveProductPrice(product);

    return {
      productId,
      name: product.name,
      imageUrl: product.image || (product as any).imageUrl,
      areaId: (product as any).areaId,
      vendorId: product.vendorId,
      vendorEmail: product.vendorEmail,
      vendorName: product.vendorName,
      brand: (product as any).brand,
      category: product.category,
      weight: product.weight,
      originalPrice: Number(product.price || 0),
      effectivePrice,
      flashSalePrice: product.flashSalePrice ?? null,
    };
  });

  const totalOriginalPrice = items.reduce(
    (sum, item) => sum + Number(item.effectivePrice || 0),
    0,
  );

  if (!comboName.trim()) {
    throw new Error("Combo name is required");
  }

  if (!Number.isFinite(comboPrice) || comboPrice <= 0) {
    throw new Error("Combo price must be greater than 0");
  }

  if (comboPrice >= totalOriginalPrice) {
    throw new Error(
      "Combo price must be lower than the combined product price",
    );
  }

  return {
    comboName: comboName.trim(),
    productIds: uniqueProductIds,
    items,
    totalOriginalPrice,
    comboPrice,
    savings: Number((totalOriginalPrice - comboPrice).toFixed(2)),
  };
};

export const createComboOffer = async (data: ComboOffer) => {
  return comboCollection.insertOne(data);
};

export const findComboById = async (id: string) => {
  return comboCollection.findOne({ _id: new ObjectId(id) });
};

export const findVendorCombos = async (vendorId: string) => {
  return comboCollection.find({ vendorId }).sort({ updatedAt: -1 }).toArray();
};

export const findAdminCombos = async () => {
  return comboCollection.find({}).sort({ updatedAt: -1 }).toArray();
};

export const findPublicCombos = async (limit?: number) => {
  const cursor = comboCollection
    .find({ isApproved: true, isActive: true, currentVersion: { $ne: null } })
    .sort({ updatedAt: -1 });

  if (limit && Number.isFinite(limit) && limit > 0) {
    cursor.limit(limit);
  }

  return cursor.toArray();
};

export const updateComboOffer = async (
  id: string,
  update: Record<string, unknown>,
) => {
  return comboCollection.updateOne({ _id: new ObjectId(id) }, update);
};
