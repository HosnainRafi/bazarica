import { Request, Response } from "express";
import { ObjectId } from "mongodb";
import multer from "multer";
import { storage } from "../../config/cloudinary.js";
import { AuthenticatedRequest } from "../../shared/types/express.js";
import * as productService from "./product.service.js";
import {
  flashsaleRequestCollection,
  productCollection,
} from "./product.service.js";

const upload = multer({ storage });

export const getAllProducts = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { category, random, search, limit } = req.query;
    const normalisedSearch = typeof search === "string" ? search.trim() : "";
    const parsedLimit =
      typeof limit === "string" ? Number.parseInt(limit, 10) : undefined;
    const filter = category
      ? { category: { $regex: new RegExp(category as string, "i") } }
      : {};

    const result = await productService.findAllApprovedProducts(
      filter,
      random === "true" && !normalisedSearch,
      normalisedSearch,
      Number.isFinite(parsedLimit) ? parsedLimit : undefined,
    );
    res.status(200).json(result);
  } catch (error: any) {
    console.error("Fetch Products error:", error.message);
    res.status(500).json({ error: "Failed to fetch products" });
  }
};

export const getAdminAllProducts = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { category } = req.query;
    const filter = category
      ? { category: { $regex: new RegExp(category as string, "i") } }
      : {};

    const result = await productService.findAllProducts(filter);
    res.status(200).json(result);
  } catch (error: any) {
    console.error("Fetch Products error:", error.message);
    res.status(500).json({ error: "Failed to fetch products" });
  }
};

export const getProductById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const result = await productService.findProductById(id);
    if (!result) {
      res.status(404).json({ message: "Product not found" });
      return;
    }
    res.status(200).json(result);
  } catch (error: any) {
    console.error("Get Product error:", error.message);
    res.status(500).json({ error: "Error fetching product" });
  }
};

export const addProduct = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  const uploader = upload.fields([
    { name: "image", maxCount: 1 },
    { name: "productImages", maxCount: 6 },
  ]);

  uploader(req as any, res as any, async function (err: any) {
    if (err instanceof multer.MulterError) {
      return res
        .status(400)
        .json({ errorCode: "UPLOAD_ERROR", message: err.message });
    }
    if (err) {
      return res.status(500).json({ error: `Upload error: ${err.message}` });
    }

    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      const image = files?.image?.[0];
      const productImages = files?.productImages || [];
      const productImageUrls = productImages.map((file) => (file as any).path);
      const body = req.body;

      const color = body.color?.trim() || undefined;
      const size = body.size?.trim() || undefined;

      if (!image) {
        return res.status(400).json({
          errorCode: "IMAGE_REQUIRED",
          message: "Thumbnail image is required",
        });
      }
      if (!body.name || !body.category || !body.brand) {
        return res.status(400).json({
          errorCode: "VALIDATION_FAILED",
          message: "Required basic fields missing",
        });
      }
      if (!body.price || parseFloat(body.price) <= 0) {
        return res.status(400).json({
          errorCode: "INVALID_PRICE",
          message: "Price must be greater than 0",
        });
      }
      if (!body.originalPrice || parseFloat(body.originalPrice) <= 0) {
        return res.status(400).json({
          errorCode: "INVALID_ORGINAL_PRICE",
          message: "Orginal Price must be greater than 0",
        });
      }
      if (!body.stock || parseInt(body.stock) < 0) {
        return res.status(400).json({
          errorCode: "INVALID_STOCK",
          message: "Stock must be valid number",
        });
      }
      if (!body.weight || parseFloat(body.weight) <= 0) {
        return res.status(400).json({
          errorCode: "INVALID_WEIGHT",
          message: "Weight must be greater than 0",
        });
      }
      if (!body.storeId) {
        return res.status(400).json({
          errorCode: "STORE_NOT_FOUND",
          message: "Vendor store not assigned",
        });
      }
      if (!body.areaId) {
        return res.status(400).json({
          errorCode: "AREA_NOT_ASSIGNED",
          message: "Delivery area not assigned",
        });
      }

      let dimensions: any = {};
      try {
        dimensions = JSON.parse(body.dimensions);
      } catch {
        console.warn("Invalid dimensions format, using empty object.");
      }

      const productData = {
        name: body.name,
        description: body.description,
        returnPolicy: body.returnPolicy,
        warntyPolicy: body.warntyPolicy,
        category: body.category,
        brand: body.brand,
        price: parseFloat(body.price),
        originalPrice: parseFloat(body.originalPrice),
        flashSalePrice: null,
        stock: parseInt(body.stock),
        sku: body.sku,
        color,
        size,
        model: body.model || "",
        rating: parseFloat(body.rating) || 0,
        weight: parseFloat(body.weight),
        dimensions: {
          width: parseFloat(dimensions.width),
          height: parseFloat(dimensions.height),
          depth: parseFloat(dimensions.depth),
        },
        vendorId: body.vendorId,
        vendorEmail: body.vendorEmail,
        vendorName: body.vendorName,
        storeId: body.storeId,
        areaId: body.areaId,
        cityId: body.cityId,
        vendorImage: body.vendorImage,
        imageUrl: (image as any).path,
        productImages: productImageUrls,
        status: "pending",
        createdAt: new Date(),
      };

      const result = await productService.insertProduct(productData);

      res.json({
        message: "Product added successfully!",
        insertedId: result.insertedId,
        imageUrl: (image as any).path,
      });
    } catch (err: any) {
      console.error("Server error after upload:", err);
      res.status(500).json({
        errorCode: "SERVER_ERROR",
        message: err.message || "Internal server error",
      });
    }
  });
};

export const getSuggestProduct = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { category, productId } = req.query;
    const result = await productService.findSuggestedProducts(
      category as string,
      productId as string,
    );
    res.send(result);
  } catch (error) {
    console.error("Failed to get suggested products:", error);
    res.status(500).send({ error: "Internal server error" });
  }
};

export const getOfferedProduct = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { limit } = req.query;
    const result = await productService.findFlashSaleProducts(
      parseInt(limit as string) || 20,
    );
    res.send(result);
  } catch (error) {
    console.error("Error in flash sale:", error);
    res.status(500).send({ error: "Internal Server Error" });
  }
};

export const getJustForYouProduct = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 30;
    const products = await productService.findRandomProducts(limit);
    res.status(200).json({ success: true, products });
  } catch (error) {
    console.error("JustForYou error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const deleteProduct = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const result = await productService.deleteProductById(id);
    if (result.deletedCount === 0) {
      res.status(404).json({ message: "Product not found" });
      return;
    }
    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting product:", error);
    res
      .status(500)
      .json({ message: "Failed to delete product", error: error.message });
  }
};

export const getVendorProducts = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const vendorId = req.params.vendorId as string;
    const result = await productService.findVendorProducts(vendorId);
    if (result.length === 0) {
      res.status(404).json({ message: "No products found for this vendor." });
      return;
    }
    res.status(200).json(result);
  } catch (err) {
    console.error("Error fetching vendor products:", err);
    res
      .status(500)
      .json({ error: "Server error while fetching vendor products" });
  }
};

export const adminUpdateProductStatus = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { status, startAt, endAt, flashSalePrice } = req.body;

    const updateDoc: any = {
      $set: { status, updatedAt: new Date() },
    };

    if (status === "flashSale") {
      updateDoc.$set.flashSaleApprovedAt = new Date();
      if (startAt && endAt) {
        updateDoc.$set.flashSale = {
          startAt: new Date(startAt),
          endAt: new Date(endAt),
        };
      }
    }

    if (status === "approved") {
      updateDoc.$unset = {
        flashSale: "",
        flashSaleApprovedAt: "",
        flashSaleRequestedAt: "",
      };
    }

    const result = await productService.updateProductStatus(id, updateDoc);

    if (result.matchedCount === 0) {
      res.status(404).json({ message: "Product not found" });
      return;
    }

    // Flash sale request collection updates
    try {
      if (status === "flashSale") {
        await flashsaleRequestCollection.updateOne(
          { productId: new ObjectId(id), status: "requested" },
          { $set: { status: "approved", approvedAt: new Date() } },
        );
      }
      if (status === "approved") {
        await flashsaleRequestCollection.updateOne(
          { productId: new ObjectId(id) },
          { $set: { status: "reverted" } },
        );
      }
    } catch (err) {
      console.error("Archive status update failed:", err);
    }

    // Archive insert for flash sale
    try {
      if (status === "flashSale") {
        const product = await productService.findProductById(id);
        if (product) {
          await flashsaleRequestCollection.updateOne(
            { productId: product._id },
            {
              $set: {
                name: product.name,
                brand: (product as any).brand,
                imageUrl: (product as any).imageUrl,
                price: product.price,
                flashSalePrice: Number(
                  flashSalePrice || (product as any).flashSalePrice || 0,
                ),
                vendorId: product.vendorId,
                status: "live",
                updatedAt: new Date(),
              },
              $setOnInsert: { createdAt: new Date() },
            },
            { upsert: true },
          );
        }
      }
    } catch (err) {
      console.error("Archive insert failed:", err);
    }

    res.status(200).json({ message: `Status updated to ${status}` });
  } catch (err) {
    console.error("Update Status Error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

export const getFlashSaleArchive = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const archiveData = await flashsaleRequestCollection
      .find({ status: { $ne: "requested" } })
      .sort({ createdAt: -1 })
      .toArray();

    const liveProducts = await productCollection
      .find({ status: "flashSale" })
      .project({ _id: 1 })
      .toArray();

    const liveIds = liveProducts.map((p) => p._id!.toString());

    const filtered = archiveData.filter(
      (item) => !liveIds.includes(item.productId!.toString()),
    );

    res.status(200).json(filtered);
  } catch (err) {
    console.error("Archive fetch error:", err);
    res.status(500).json({ error: "Failed to fetch archive" });
  }
};

export const toggleProductVisibility = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { isHidden } = req.body;

    if (req.user?.role !== "seller") {
      res.status(403).json({ message: "Only vendor can change visibility" });
      return;
    }

    const result = await productService.toggleVisibility(id, isHidden);

    if (result.matchedCount === 0) {
      res.status(404).json({ message: "Product not found" });
      return;
    }

    res
      .status(200)
      .json({ message: `Product ${isHidden ? "hidden" : "visible"}` });
  } catch (err) {
    console.error("Toggle visibility error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

export const requestFlashSale = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { flashSalePrice } = req.body;

    const result = await productCollection.updateOne(
      { _id: new ObjectId(id), status: "approved" },
      {
        $set: {
          status: "flashSaleRequest",
          flashSaleRequestedAt: new Date(),
          flashSalePrice: Number(flashSalePrice),
        },
      },
    );

    if (result.matchedCount === 0) {
      res.status(404).json({
        message: "Product not found or already requested for flash sale",
      });
      return;
    }

    res.status(200).json({
      message: "Flash sale request sent successfully",
      modifiedCount: result.modifiedCount,
    });
  } catch (err) {
    console.error("Error requesting flash sale:", err);
    res.status(500).json({ error: "Server error while requesting flash sale" });
  }
};

export const cancelFlashSaleRequest = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;

    const result = await productCollection.updateOne(
      { _id: new ObjectId(id), status: "flashSaleRequest" },
      { $set: { status: "approved", flashSaleRequestedAt: null } },
    );

    if (result.matchedCount === 0) {
      res.status(404).json({
        message:
          "Product not found or it is not in a pending flash sale request.",
      });
      return;
    }

    res
      .status(200)
      .json({ message: "Flash sale request cancelled successfully" });
  } catch (err) {
    console.error("Error cancelling flash sale request:", err);
    res.status(500).json({ error: "Server error while cancelling flash sale" });
  }
};

export const clearExpiredFlashSales = async (): Promise<void> => {
  try {
    const result = await productService.clearExpiredFlashSalesDB();
    if (result.modifiedCount > 0) {
      console.log(`Flash sale expired. Product reverted to normal price.`);
    }
  } catch (err) {
    console.error("Flash sale cleanup error:", err);
  }
};

export const updatedProduct = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;

    const allowedFields = [
      "name",
      "description",
      "price",
      "originalPrice",
      "stock",
      "color",
      "size",
      "imageUrl",
      "brand",
      "weight",
      "returnPolicy",
      "warntyPolicy",
    ];

    const updateData: Record<string, any> = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updateData[key] = req.body[key];
      }
    }

    if (Object.keys(updateData).length === 0) {
      res.status(400).json({ message: "No valid fields to update" });
      return;
    }

    // Store as pending update for admin review instead of applying directly
    const result = await productService.submitPendingUpdate(id, updateData);

    if (result.matchedCount === 0) {
      res.status(404).json({ message: "Product not found or unauthorized" });
      return;
    }

    res.status(200).json({
      message: "Update submitted for admin review",
      pending: true,
    });
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const requestFreeDeliveryStatus = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const requestedStatus = req.body?.requestedStatus as
      | "active"
      | "inactive"
      | undefined;

    if (!ObjectId.isValid(id)) {
      res.status(400).json({ message: "Invalid product id" });
      return;
    }

    if (requestedStatus !== "active" && requestedStatus !== "inactive") {
      res
        .status(400)
        .json({ message: "requestedStatus must be active or inactive" });
      return;
    }

    const product = await productService.findProductById(id);

    if (!product) {
      res.status(404).json({ message: "Product not found" });
      return;
    }

    if (req.user?.role !== "seller" || product.vendorEmail !== req.user.email) {
      res.status(403).json({ message: "You can only manage your own product" });
      return;
    }

    await productService.updateProductFields(id, {
      freeDelivery: {
        requestedStatus,
        requestStatus: "pending",
        isActive: product.freeDelivery?.isActive ?? false,
        requestedAt: new Date(),
        reviewedAt: product.freeDelivery?.reviewedAt ?? null,
        lastUpdatedBy: "vendor",
        lastAutoDisabledAt: product.freeDelivery?.lastAutoDisabledAt ?? null,
        lastAutoDisabledReason:
          requestedStatus === "active"
            ? null
            : (product.freeDelivery?.lastAutoDisabledReason ?? null),
      },
    });

    res.status(200).json({
      message:
        requestedStatus === "active"
          ? "Free delivery activation request submitted"
          : "Free delivery deactivation request submitted",
    });
  } catch (error) {
    console.error("Free delivery request error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const adminUpdateFreeDeliveryStatus = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const action = req.body?.action as
      | "approve"
      | "reject"
      | "activate"
      | "deactivate"
      | undefined;

    if (!ObjectId.isValid(id)) {
      res.status(400).json({ message: "Invalid product id" });
      return;
    }

    if (!action) {
      res.status(400).json({ message: "Action is required" });
      return;
    }

    const product = await productService.findProductById(id);

    if (!product) {
      res.status(404).json({ message: "Product not found" });
      return;
    }

    const currentFreeDelivery = product.freeDelivery ?? {
      requestStatus: "none",
      requestedStatus: null,
      isActive: false,
    };

    const wantsActivation =
      action === "activate" ||
      (action === "approve" &&
        currentFreeDelivery.requestedStatus === "active");

    if (wantsActivation) {
      const wallet = await productService.getVendorWalletWithFreeDelivery(
        product.vendorId,
      );

      if (!wallet.canUseFreeDelivery) {
        res.status(400).json({
          message: `Vendor balance must stay at or above ৳${productService.FREE_DELIVERY_MIN_BALANCE} to activate free delivery`,
        });
        return;
      }
    }

    let nextFreeDelivery = {
      requestedStatus: currentFreeDelivery.requestedStatus ?? null,
      requestStatus: currentFreeDelivery.requestStatus ?? "none",
      isActive: currentFreeDelivery.isActive ?? false,
      requestedAt: currentFreeDelivery.requestedAt ?? null,
      reviewedAt: new Date(),
      lastUpdatedBy: "admin" as const,
      lastAutoDisabledAt: currentFreeDelivery.lastAutoDisabledAt ?? null,
      lastAutoDisabledReason:
        currentFreeDelivery.lastAutoDisabledReason ?? null,
    };

    if (action === "approve") {
      const shouldActivate = currentFreeDelivery.requestedStatus === "active";
      nextFreeDelivery = {
        ...nextFreeDelivery,
        requestStatus: "approved",
        isActive: shouldActivate,
        lastAutoDisabledReason: shouldActivate
          ? null
          : (currentFreeDelivery.lastAutoDisabledReason ?? null),
      };
    }

    if (action === "reject") {
      nextFreeDelivery = {
        ...nextFreeDelivery,
        requestStatus: "rejected",
      };
    }

    if (action === "activate") {
      nextFreeDelivery = {
        ...nextFreeDelivery,
        requestedStatus: "active",
        requestStatus: "approved",
        isActive: true,
        lastAutoDisabledReason: null,
      };
    }

    if (action === "deactivate") {
      nextFreeDelivery = {
        ...nextFreeDelivery,
        requestedStatus: "inactive",
        requestStatus: "approved",
        isActive: false,
      };
    }

    await productService.updateProductFields(id, {
      freeDelivery: nextFreeDelivery,
    });

    res.status(200).json({
      message: `Free delivery ${action}d successfully`.replace(
        "rejectd",
        "rejected",
      ),
    });
  } catch (error) {
    console.error("Admin free delivery update error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
