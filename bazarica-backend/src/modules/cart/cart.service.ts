import { Collection, ObjectId } from "mongodb";
import client from "../../config/db.js";
import { ComboOffer } from "../combo/combo.interface.js";
import { CartItem } from "./cart.interface.js";

const db = client.db("Bazarica");

export const cartCollection: Collection<CartItem> = db.collection("all-cart");
const productCollection = db.collection("all-product");
const comboCollection: Collection<ComboOffer> = db.collection("combo-offers");
const usersCollection = db.collection("users");

export const insertCartItem = async (data: Record<string, any>) => {
  return cartCollection.insertOne({ createdAt: new Date(), ...data } as any);
};

export const findCartByEmail = async (email: string) => {
  return cartCollection.find({ userEmail: email }).toArray();
};

export const findCartDetailsWithProducts = async (email: string) => {
  const cartItems = await cartCollection.find({ userEmail: email }).toArray();

  const productIds = cartItems
    .filter(
      (item) => (item.cartType || "product") === "product" && item.productId,
    )
    .map((item) => item.productId as string)
    .filter((id) => ObjectId.isValid(id));

  const products = productIds.length
    ? await productCollection
        .find({ _id: { $in: productIds.map((id) => new ObjectId(id)) } })
        .toArray()
    : [];

  const productMap = new Map(
    products.map((product: any) => [product._id.toString(), product]),
  );

  return cartItems
    .map((item) => {
      if ((item.cartType || "product") === "combo") {
        return {
          ...item,
          cartType: "combo",
          combo: {
            _id: item.comboId,
            comboName: item.comboName,
            comboPrice: item.comboPrice,
            totalOriginalPrice: item.comboOriginalTotal,
            savings: item.comboSavings,
            items: item.comboItems || [],
            vendorId: item.vendorId || item.comboItems?.[0]?.vendorId,
            vendorEmail: item.vendorEmail || item.comboItems?.[0]?.vendorEmail,
            vendorName: item.vendorName || item.comboItems?.[0]?.vendorName,
            imageUrl: item.imageUrl || item.comboItems?.[0]?.imageUrl,
          },
        };
      }

      const product = item.productId ? productMap.get(item.productId) : null;

      if (!product) {
        return null;
      }

      return {
        ...item,
        cartType: "product",
        product,
      };
    })
    .filter(Boolean);
};

export const findCheckoutSummary = async (cartIds: string[]) => {
  const objectIds = cartIds.map((id) => new ObjectId(id));
  const cartItems = await cartCollection
    .find({ _id: { $in: objectIds } })
    .toArray();

  const productIds = cartItems
    .filter(
      (item) => (item.cartType || "product") === "product" && item.productId,
    )
    .map((item) => item.productId as string)
    .filter((id) => ObjectId.isValid(id));
  const comboIds = cartItems
    .filter((item) => item.cartType === "combo" && item.comboId)
    .map((item) => item.comboId as string)
    .filter((id) => ObjectId.isValid(id));

  const [products, combos] = await Promise.all([
    productIds.length
      ? productCollection
          .find({ _id: { $in: productIds.map((id) => new ObjectId(id)) } })
          .toArray()
      : Promise.resolve([]),
    comboIds.length
      ? comboCollection
          .find({
            _id: { $in: comboIds.map((id) => new ObjectId(id)) },
            isApproved: true,
            isActive: true,
          })
          .toArray()
      : Promise.resolve([]),
  ]);

  const productMap = new Map(
    products.map((product: any) => [product._id.toString(), product]),
  );
  const comboMap = new Map(
    combos.map((combo) => [combo._id?.toString(), combo]),
  );

  return cartItems
    .map((item) => {
      if (item.cartType === "combo") {
        const combo = item.comboId ? comboMap.get(item.comboId) : null;

        if (!combo?.currentVersion) {
          throw new Error("One of your combo offers is no longer available");
        }

        return {
          _id: item._id,
          cartType: "combo",
          quantity: item.quantity,
          combo: {
            _id: combo._id,
            comboName: combo.currentVersion.comboName,
            comboPrice: combo.currentVersion.comboPrice,
            totalOriginalPrice: combo.currentVersion.totalOriginalPrice,
            savings: combo.currentVersion.savings,
            items: combo.currentVersion.items,
            vendorId: combo.vendorId,
            vendorEmail: combo.vendorEmail,
            vendorName: combo.vendorName,
          },
        };
      }

      const product = item.productId ? productMap.get(item.productId) : null;

      if (!product) {
        throw new Error("One of your cart products is no longer available");
      }

      return {
        _id: item._id,
        cartType: "product",
        quantity: item.quantity,
        selectedColor: item.selectedColor,
        selectedSize: item.selectedSize,
        product: {
          _id: product._id,
          name: product.name,
          price: product.price,
          status: product.status,
          flashSalePrice: product.flashSalePrice,
          weight: product.weight,
          brand: product.brand,
          warntyPolicy: product.warntyPolicy,
          returnPolicy: product.returnPolicy,
          imageUrl: product.imageUrl,
          category: product.category,
          vendorId: product.vendorId,
          vendorEmail: product.vendorEmail,
          vendorName: product.vendorName,
          storeId: product.storeId,
          areaId: product.areaId,
        },
      };
    })
    .filter(Boolean);
};

export const deleteCartItemById = async (id: string) => {
  return cartCollection.deleteOne({ _id: new ObjectId(id) });
};

export const updateQuantity = async (id: string, quantity: number) => {
  return cartCollection.updateOne(
    { _id: new ObjectId(id) },
    { $set: { quantity } },
  );
};

export const deleteMultipleCartItems = async (cartIds: string[]) => {
  const objectIds = cartIds.map((id) => new ObjectId(id));
  return cartCollection.deleteMany({ _id: { $in: objectIds } });
};

export const findVendorsByEmails = async (emails: string[]) => {
  return usersCollection.find({ email: { $in: emails } }).toArray();
};
