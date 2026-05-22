import { Request, Response } from "express";
import { ObjectId } from "mongodb";
import client from "../../config/db.js";
import { AuthenticatedRequest } from "../../shared/types/express.js";
import * as orderService from "./order.service.js";
import { handlePathaoEvent } from "./pathao-webhook.service.js";

const PATHAO_INTEGRATION_SECRET = "f3992ecc-59da-4cbe-a049-a13da2018d51";

export const checkoutOrder = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const orderData = req.body;

    if (!orderData?.items || orderData.items.length === 0) {
      res
        .status(400)
        .json({ success: false, message: "Order items are required" });
      return;
    }

    const vendorEmails = [
      ...new Set(orderData.items.map((i: any) => i.vendorEmail)),
    ] as string[];
    const vendors = await orderService.findVendorsByEmails(vendorEmails);

    const vendorMap: Record<string, any> = {};
    vendors.forEach((v: any) => {
      vendorMap[v.email] = v;
    });

    const updatedItems = await Promise.all(
      orderData.items.map(async (item: any) => {
        const vendor = vendorMap[item.vendorEmail];
        if (!vendor) throw new Error(`Vendor not found: ${item.vendorEmail}`);

        const product = await orderService.findProductById(item.productId);
        if (!product || (product as any).vendorEmail !== item.vendorEmail) {
          throw new Error("Invalid product/vendor mismatch");
        }

        return { ...item, storeId: vendor.storeId };
      }),
    );

    const finalOrder = {
      ...orderData,
      items: updatedItems,
      status: "pending",
      adminMessage: null,
      createdAt: new Date(),
    };

    const result = await orderService.insertOrder(finalOrder);

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      orderId: result.insertedId,
    });
  } catch (error: any) {
    console.error("Order Error:", error);
    res
      .status(500)
      .json({ success: false, message: error.message || "Order failed" });
  }
};

export const getMyOrders = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { email } = req.query;
    if (!email) {
      res.status(400).json({ success: false, message: "Email is required" });
      return;
    }

    const orders = await orderService.findOrdersByCustomerEmail(
      email as string,
    );
    res.status(200).json({ success: true, orders });
  } catch (error: any) {
    console.error("getMyOrders error:", error.message);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const getVendorOrders = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const vendorId = req.params.vendorId as string;

    if (!vendorId) {
      res.status(400).json({ success: false, message: "vendorId is required" });
      return;
    }

    const orders = await orderService.orderCollection
      .aggregate([
        { $match: { "items.vendorId": vendorId } },
        {
          $addFields: {
            vendorItems: {
              $filter: {
                input: "$items",
                as: "item",
                cond: { $eq: ["$$item.vendorId", vendorId] },
              },
            },
          },
        },
        {
          $addFields: {
            vendorEmail: { $arrayElemAt: ["$vendorItems.vendorEmail", 0] },
          },
        },
        {
          $addFields: {
            matchedDelivery: {
              $filter: {
                input: "$delivery.breakdown",
                as: "bd",
                cond: { $eq: ["$$bd.vendorEmail", "$vendorEmail"] },
              },
            },
          },
        },
        {
          $addFields: {
            vendorDeliveryCharge: {
              $ifNull: [
                { $arrayElemAt: ["$matchedDelivery.deliveryCharge", 0] },
                0,
              ],
            },
          },
        },
        {
          $addFields: {
            vendorSubtotal: {
              $sum: {
                $map: {
                  input: "$vendorItems",
                  as: "vi",
                  in: { $multiply: ["$$vi.price", "$$vi.quantity"] },
                },
              },
            },
          },
        },
        {
          $addFields: {
            vendorTotal: { $add: ["$vendorSubtotal", "$vendorDeliveryCharge"] },
            isDeliveryIncluded: { $gt: ["$vendorDeliveryCharge", 0] },
          },
        },
        {
          $addFields: {
            vendorShipment: {
              $filter: {
                input: "$shipments",
                as: "s",
                cond: { $eq: ["$$s.vendorEmail", "$vendorEmail"] },
              },
            },
          },
        },
        {
          $addFields: {
            vendorShipment: { $arrayElemAt: ["$vendorShipment", 0] },
          },
        },
        {
          $addFields: {
            vendorStatus: { $arrayElemAt: ["$vendorItems.orderStatus", 0] },
            vendorTrackingId: { $arrayElemAt: ["$vendorItems.trackingId", 0] },
          },
        },
        {
          $addFields: {
            vendorStatus: {
              $ifNull: ["$vendorShipment.status", "$vendorStatus"],
            },
            vendorTrackingId: {
              $ifNull: [
                "$vendorShipment.pathao.consignmentId",
                "$vendorTrackingId",
              ],
            },
          },
        },
        { $project: { items: 0, firstVendorId: 0 } },
        { $sort: { createdAt: -1 } },
      ])
      .toArray();

    res.status(200).json({ success: true, orders });
  } catch (error: any) {
    console.error("getVendorOrders error:", error.message);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch vendor orders" });
  }
};

export const getAllOrders = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { status, search } = req.query;
    const query: any = {};

    if (status) query.status = status;
    if (search) {
      query.$or = [
        { "customer.email": { $regex: search, $options: "i" } },
        { trackingId: { $regex: search, $options: "i" } },
      ];
    }

    const orders = await orderService.findAllOrders(query);
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ error: "Error fetching orders" });
  }
};

export const updateStatus = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { vendorEmail, shipmentUpdate, status, adminMessage } = req.body;
    const isAdminAction = !vendorEmail;

    // Admin message save
    if (isAdminAction && adminMessage) {
      await orderService.orderCollection.updateOne(
        { _id: new ObjectId(id) },
        {
          $set: {
            adminMessage: { text: adminMessage, createdAt: new Date() },
            updatedAt: new Date(),
          },
        },
      );
      res.status(200).json({ success: true, message: "Admin message saved" });
      return;
    }

    if (!status) {
      res
        .status(400)
        .json({
          success: false,
          message: "status is required (accepted/rejected)",
        });
      return;
    }

    const order = (await orderService.findOrderById(id)) as any;

    // Admin full order reject
    if (isAdminAction && status === "rejected") {
      await orderService.orderCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: { status: "rejected", updatedAt: new Date() } },
      );
      if (order?.shipments?.length > 0) {
        await orderService.orderCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: { "shipments.$[].status": "rejected" } },
        );
      }
      res
        .status(200)
        .json({ success: true, message: "Order rejected by admin" });
      return;
    }

    if (!order) {
      res.status(404).json({ success: false, message: "Order not found" });
      return;
    }

    // Find existing shipment
    const existingShipment = (order.shipments || []).find(
      (s: any) => s.vendorEmail === vendorEmail,
    );

    // Create shipment
    if (!existingShipment) {
      const vendorItems = order.items.filter(
        (item: any) => item.vendorEmail === vendorEmail,
      );
      if (vendorItems.length === 0) {
        res
          .status(400)
          .json({ success: false, message: "No items found for this vendor" });
        return;
      }

      await orderService.orderCollection.updateOne(
        { _id: new ObjectId(id) },
        {
          $push: {
            shipments: {
              vendorEmail,
              items: vendorItems,
              status,
              pathao: shipmentUpdate || null,
              createdAt: new Date(),
            },
          } as any,
        },
      );
    } else {
      await orderService.orderCollection.updateOne(
        { _id: new ObjectId(id), "shipments.vendorEmail": vendorEmail },
        {
          $set: {
            "shipments.$.status": status,
            ...(shipmentUpdate && { "shipments.$.pathao": shipmentUpdate }),
            "shipments.$.updatedAt": new Date(),
          },
        },
      );
    }

    // Stock update when accepted
    if (status === "accepted" && existingShipment?.status !== "accepted") {
      const shipmentItems =
        existingShipment?.items ||
        order.items.filter((item: any) => item.vendorEmail === vendorEmail);
      for (const item of shipmentItems) {
        await orderService.decrementStock(item.productId, item.quantity);
      }
    }

    // Recalculate order status
    const updatedOrder = (await orderService.findOrderById(id)) as any;
    const shipments = updatedOrder?.shipments || [];
    const totalVendors = [
      ...new Set(updatedOrder.items.map((i: any) => i.vendorEmail)),
    ].length;
    const acceptedCount = shipments.filter(
      (s: any) => s.status === "accepted",
    ).length;
    const rejectedCount = shipments.filter(
      (s: any) => s.status === "rejected",
    ).length;

    let orderStatus = "pending";
    if (acceptedCount === totalVendors) orderStatus = "accepted";
    else if (rejectedCount === totalVendors) orderStatus = "rejected";
    else if (acceptedCount > 0) orderStatus = "partially_accepted";
    else if (rejectedCount > 0) orderStatus = "processing";

    await orderService.orderCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { status: orderStatus, updatedAt: new Date() } },
    );

    res
      .status(200)
      .json({
        success: true,
        message: "Order & shipment updated successfully",
      });
  } catch (error) {
    console.error("ERROR:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

export const getVendorWallet = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const vendorId = req.params.vendorId as string;
    const sixDaysAgo = new Date();
    sixDaysAgo.setDate(sixDaysAgo.getDate() - 6);

    const withdrawRequestCol = client
      .db("Bazarica")
      .collection("withdraw-requests");

    const withdrawData = await withdrawRequestCol
      .aggregate([
        { $match: { vendorId } },
        {
          $group: {
            _id: null,
            totalApproved: {
              $sum: {
                $cond: [{ $eq: ["$status", "approved"] }, "$requestAmount", 0],
              },
            },
            totalPending: {
              $sum: {
                $cond: [{ $eq: ["$status", "pending"] }, "$requestAmount", 0],
              },
            },
          },
        },
      ])
      .toArray();

    const paidAmount = withdrawData[0]?.totalApproved || 0;
    const pendingAmount = withdrawData[0]?.totalPending || 0;

    const walletSummary = await orderService.orderCollection
      .aggregate([
        { $unwind: "$shipments" },
        { $unwind: "$shipments.items" },
        {
          $match: {
            "shipments.items.vendorId": vendorId,
            "shipments.items.payoutStatus": { $exists: true },
          },
        },
        {
          $group: {
            _id: null,
            totalGross: {
              $sum: {
                $multiply: [
                  "$shipments.items.price",
                  "$shipments.items.quantity",
                ],
              },
            },
            withdrawableLimit: {
              $sum: {
                $cond: [
                  { $lte: ["$shipments.items.deliveredAt", sixDaysAgo] },
                  {
                    $multiply: [
                      {
                        $multiply: [
                          "$shipments.items.price",
                          "$shipments.items.quantity",
                        ],
                      },
                      0.86,
                    ],
                  },
                  0,
                ],
              },
            },
            upcoming: {
              $sum: {
                $cond: [
                  { $gt: ["$shipments.items.deliveredAt", sixDaysAgo] },
                  {
                    $multiply: [
                      {
                        $multiply: [
                          "$shipments.items.price",
                          "$shipments.items.quantity",
                        ],
                      },
                      0.86,
                    ],
                  },
                  0,
                ],
              },
            },
          },
        },
      ])
      .toArray();

    const result = walletSummary[0] || {
      totalGross: 0,
      withdrawableLimit: 0,
      upcoming: 0,
    };
    const currentWithdrawable =
      result.withdrawableLimit - (paidAmount + pendingAmount);

    res.status(200).json({
      success: true,
      wallet: {
        totalGrossSales: Math.round(result.totalGross),
        totalPlatformCharge: Math.round(result.totalGross * 0.14),
        pendingInOrders: Math.round(result.upcoming),
        alreadyWithdrawn: Math.round(paidAmount),
        pendingWithdrawRequest: Math.round(pendingAmount),
        withdrawableBalance: Math.max(0, Math.round(currentWithdrawable)),
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getAllVendorsWalletSummary = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const sixDaysAgo = new Date();
    sixDaysAgo.setDate(sixDaysAgo.getDate() - 6);

    const vendors = await orderService.transactionCollection.find({}).toArray();
    const withdrawRequestCol = client
      .db("Bazarica")
      .collection("withdraw-requests");

    const summary = await Promise.all(
      vendors.map(async (vendor: any) => {
        const vId = vendor.vendorId;

        const withdrawData = await withdrawRequestCol
          .aggregate([
            { $match: { vendorId: vId } },
            {
              $group: {
                _id: null,
                totalPaid: {
                  $sum: {
                    $cond: [
                      { $eq: ["$status", "approved"] },
                      "$requestAmount",
                      0,
                    ],
                  },
                },
                totalPendingReq: {
                  $sum: {
                    $cond: [
                      { $eq: ["$status", "pending"] },
                      "$requestAmount",
                      0,
                    ],
                  },
                },
              },
            },
          ])
          .toArray();

        const paidAmount = withdrawData[0]?.totalPaid || 0;
        const pendingRequestAmount = withdrawData[0]?.totalPendingReq || 0;

        const salesSummary = await orderService.orderCollection
          .aggregate([
            { $unwind: "$shipments" },
            { $unwind: "$shipments.items" },
            {
              $match: {
                "shipments.items.vendorId": vId,
                "shipments.items.payoutStatus": { $exists: true },
              },
            },
            {
              $group: {
                _id: null,
                totalGross: {
                  $sum: {
                    $multiply: [
                      "$shipments.items.price",
                      "$shipments.items.quantity",
                    ],
                  },
                },
                withdrawableLimit: {
                  $sum: {
                    $cond: [
                      { $lte: ["$shipments.items.deliveredAt", sixDaysAgo] },
                      {
                        $multiply: [
                          {
                            $multiply: [
                              "$shipments.items.price",
                              "$shipments.items.quantity",
                            ],
                          },
                          0.86,
                        ],
                      },
                      0,
                    ],
                  },
                },
              },
            },
          ])
          .toArray();

        const sales = salesSummary[0] || {
          totalGross: 0,
          withdrawableLimit: 0,
        };
        const currentBalance =
          sales.withdrawableLimit - (paidAmount + pendingRequestAmount);

        return {
          vendorId: vId,
          vendorName:
            vendor.details?.name || vendor.vendorName || "Unknown Vendor",
          payoutMethod: {
            type: vendor.methodType,
            number:
              vendor.details?.phoneNumber || vendor.details?.accountNumber,
            bankName: vendor.details?.bankName || "N/A",
            branch: vendor.details?.branchName || "N/A",
          },
          stats: {
            totalGrossSales: Math.round(sales.totalGross),
            totalCommission: Math.round(sales.totalGross * 0.14),
            alreadyPaid: Math.round(paidAmount),
            pendingWithdrawal: Math.round(pendingRequestAmount),
            availableToWithdraw: Math.max(0, Math.round(currentBalance)),
          },
        };
      }),
    );

    const platformTotal = summary.reduce(
      (acc, curr) => ({
        totalGross: acc.totalGross + curr.stats.totalGrossSales,
        totalCommission: acc.totalCommission + curr.stats.totalCommission,
        totalPaid: acc.totalPaid + curr.stats.alreadyPaid,
        totalPending: acc.totalPending + curr.stats.pendingWithdrawal,
      }),
      { totalGross: 0, totalCommission: 0, totalPaid: 0, totalPending: 0 },
    );

    res
      .status(200)
      .json({ success: true, platformTotal, vendorWiseSummary: summary });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const patchExistingOrders = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const result = await orderService.orderCollection.updateMany(
      {
        $or: [
          { "productDetails.status": "delivered" },
          { "productDetails.status": "cash-received" },
          { "productDetails.status": "delivery-payment-sent" },
        ],
        payoutStatus: { $exists: false },
      },
      [
        {
          $set: {
            payoutStatus: "pending_6_days",
            deliveredAt: {
              $convert: {
                input: { $arrayElemAt: ["$statusHistory.time", 0] },
                to: "date",
                onError: new Date(),
                onNull: new Date(),
              },
            },
          },
        },
      ],
    );

    res
      .status(200)
      .json({
        success: true,
        message: `${result.modifiedCount} orders updated.`,
      });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const pathaoWebhookController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const signature = req.headers["x-pathao-signature"] as string;

    if (!signature || signature !== process.env.PATHAO_WEBHOOK_SECRET) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const data = req.body;

    if (!data || !data.event) {
      res.status(400).json({ message: "Invalid webhook payload" });
      return;
    }

    if (data.event === "webhook_integration") {
      res
        .status(202)
        .set(
          "X-Pathao-Merchant-Webhook-Integration-Secret",
          PATHAO_INTEGRATION_SECRET,
        )
        .json({ success: true });
      return;
    }

    handlePathaoEvent(data).catch((err) => {
      console.error("Webhook handler error:", err);
    });

    res.status(202).json({ success: true });
  } catch (error) {
    console.error("Webhook controller error:", error);
    res.status(202).json({ success: false });
  }
};
