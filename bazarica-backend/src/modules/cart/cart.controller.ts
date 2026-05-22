import { Request, Response } from "express";
import * as cartService from "./cart.service.js";

export const addToCart = async (req: Request, res: Response): Promise<void> => {
  try {
    const data = req.body;
    const result = await cartService.insertCartItem(data);
    res.status(201).json({
      message: "Item added to cart successfully",
      insertedId: result.insertedId,
    });
  } catch (error: any) {
    console.error("Add to cart error:", error.message);
    res.status(500).json({ error: "Failed to add item to cart." });
  }
};

export const getMyCartData = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const email = req.query.email as string;
    const result = await cartService.findCartByEmail(email);
    res.status(200).json(result);
  } catch (error: any) {
    console.error("Cart fetch error:", error.message);
    res.status(500).json({ error: "Failed to get cart items." });
  }
};

export const getCartDetails = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const email = req.query.email as string;
    const result = await cartService.findCartDetailsWithProducts(email);
    res.send(result);
  } catch (err: any) {
    console.error("getCartDetails error:", err.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getCheckoutSummary = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { cartIds } = req.body;

    if (!Array.isArray(cartIds) || cartIds.length === 0) {
      res.status(400).json({ message: "cartIds required" });
      return;
    }

    const result = await cartService.findCheckoutSummary(cartIds);
    res.status(200).json(result);
  } catch (error: any) {
    console.error("checkout summary error:", error.message);
    res.status(500).json({ error: "Checkout summary failed" });
  }
};

export const deleteCartItem = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    await cartService.deleteCartItemById(id);
    res.status(200).json({ message: "Cart item deleted", deletedId: id });
  } catch (error: any) {
    console.error("Cart delete error:", error.message);
    res.status(500).json({ error: "Failed to delete item." });
  }
};

export const updateCartQuantity = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      res.status(400).json({ message: "Invalid quantity" });
      return;
    }

    const result = await cartService.updateQuantity(id, quantity);
    res.status(200).json({
      message: "Cart quantity updated",
      modifiedCount: result.modifiedCount,
    });
  } catch (error: any) {
    console.error("Update cart quantity error:", error.message);
    res.status(500).json({ message: "Failed to update cart quantity" });
  }
};

export const clearCartAfterCheckout = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { cartIds } = req.body;

    if (!Array.isArray(cartIds) || cartIds.length === 0) {
      res.status(400).json({ message: "cartIds required" });
      return;
    }

    const result = await cartService.deleteMultipleCartItems(cartIds);
    res.status(200).json({ success: true, deletedCount: result.deletedCount });
  } catch (error: any) {
    console.error("clearCartAfterCheckout error:", error.message);
    res.status(500).json({ message: "Failed to clear cart" });
  }
};

export const calculateDeliveryCharge = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { location, items } = req.body;

    if (!location || !items || items.length === 0) {
      res.status(400).json({ message: "Location and items are required" });
      return;
    }

    const vendorEmails = items.map((item: any) => item.vendorEmail);
    const vendors = await cartService.findVendorsByEmails(vendorEmails);

    const vendorMap: Record<string, any> = {};
    vendors.forEach((vendor: any) => {
      vendorMap[vendor.email] = vendor;
    });

    const enrichedItems = items.map((item: any) => {
      const vendor = vendorMap[item.vendorEmail];
      return {
        ...item,
        vendorLocation: vendor
          ? {
              city_id: vendor.city_id,
              zone_id: vendor.zone_id,
              area_id: vendor.area_id,
            }
          : null,
      };
    });

    let totalDeliveryCharge = 0;
    const vendorGroups: Record<string, any[]> = {};

    enrichedItems.forEach((item: any) => {
      const email = item.vendorEmail;
      if (!vendorGroups[email]) vendorGroups[email] = [];
      vendorGroups[email].push(item);
    });

    const breakdown: any[] = [];

    Object.entries(vendorGroups).forEach(([email, vendorItems]) => {
      let totalWeight = 0;
      const vendorCity = vendorItems[0].vendorLocation?.city_id;

      if (!vendorCity) {
        console.warn("Missing vendor location:", email);
        return;
      }

      const isSameCity = String(location.city_id) === String(vendorCity);
      const deliveryRange = isSameCity
        ? { min: 2, max: 3 }
        : { min: 4, max: 5 };

      const startDate = new Date(
        Date.now() + deliveryRange.min * 24 * 60 * 60 * 1000,
      );
      const endDate = new Date(
        Date.now() + deliveryRange.max * 24 * 60 * 60 * 1000,
      );

      const deliveryInfo = {
        days: deliveryRange,
        dateRange: { from: startDate, to: endDate },
      };

      vendorItems.forEach((item: any) => {
        totalWeight += item.weight * item.quantity;
      });

      let charge = isSameCity ? 70 : 130;

      if (totalWeight > 0.5 && totalWeight <= 1) {
        charge += isSameCity ? 20 : 30;
      } else if (totalWeight > 1 && totalWeight <= 2) {
        charge += isSameCity ? 60 : 80;
      } else if (totalWeight > 2) {
        charge += isSameCity ? 60 : 80;
        const extraKg = Math.ceil(totalWeight - 2);
        charge += extraKg * 25;
      }

      breakdown.push({
        vendorEmail: email,
        itemCount: vendorItems.length,
        totalWeight,
        deliveryCharge: charge,
        deliveryInfo,
      });

      totalDeliveryCharge += charge;
    });

    res
      .status(200)
      .json({ success: true, deliveryCharge: totalDeliveryCharge, breakdown });
  } catch (error: any) {
    console.error("calculateDeliveryCharge error:", error.message);
    res.status(500).json({ message: "Failed to calculate delivery charge" });
  }
};
