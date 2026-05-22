import { Response } from "express";
import { ObjectId } from "mongodb";
import { AuthenticatedRequest } from "../../shared/types/express.js";
import * as comboService from "./combo.service.js";

const canAccessVendorCombos = (req: AuthenticatedRequest, vendorId: string) =>
  req.user?.role === "admin" || req.user?.sub === vendorId;

export const getPublicCombos = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const parsedLimit = Number.parseInt(String(req.query.limit || "12"), 10);
    const combos = await comboService.findPublicCombos(parsedLimit);
    res.status(200).json(combos);
  } catch (error) {
    console.error("Get public combos error:", error);
    res.status(500).json({ message: "Failed to fetch combo offers" });
  }
};

export const getComboById = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;

    if (!ObjectId.isValid(id)) {
      res.status(400).json({ message: "Invalid combo id" });
      return;
    }

    const combo = await comboService.findComboById(id);

    if (!combo) {
      res.status(404).json({ message: "Combo offer not found" });
      return;
    }

    const canViewDraft =
      req.user?.role === "admin" || req.user?.sub === combo.vendorId;

    if ((!combo.isApproved || !combo.isActive) && !canViewDraft) {
      res.status(404).json({ message: "Combo offer not found" });
      return;
    }

    res.status(200).json(combo);
  } catch (error) {
    console.error("Get combo by id error:", error);
    res.status(500).json({ message: "Failed to fetch combo offer" });
  }
};

export const getVendorCombos = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const vendorId = req.params.vendorId as string;

    if (!canAccessVendorCombos(req, vendorId)) {
      res
        .status(403)
        .json({ message: "Not authorised to view these combo offers" });
      return;
    }

    const combos = await comboService.findVendorCombos(vendorId);
    res.status(200).json(combos);
  } catch (error) {
    console.error("Get vendor combos error:", error);
    res.status(500).json({ message: "Failed to fetch vendor combos" });
  }
};

export const getAdminCombos = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const combos = await comboService.findAdminCombos();
    res.status(200).json(combos);
  } catch (error) {
    console.error("Get admin combos error:", error);
    res.status(500).json({ message: "Failed to fetch combo offers" });
  }
};

export const createCombo = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const vendorId = req.user?.sub as string;
    const vendorEmail = req.user?.email as string;
    const { comboName, productIds, comboPrice } = req.body;

    if (!vendorId || !vendorEmail) {
      res.status(401).json({ message: "Unauthorised" });
      return;
    }

    const version = await comboService.buildComboVersionFromProducts(
      Array.isArray(productIds) ? productIds : [],
      String(comboName || ""),
      Number(comboPrice),
      vendorId,
    );

    const combo = {
      vendorId,
      vendorEmail,
      vendorName: version.items[0]?.vendorName || "Vendor",
      currentVersion: null,
      latestRequest: {
        type: "create" as const,
        status: "pending" as const,
        version,
        requestedStatus: "active" as const,
        requestedAt: new Date(),
        reviewedAt: null,
        rejectionReason: null,
      },
      isApproved: false,
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await comboService.createComboOffer(combo);
    res.status(201).json({
      success: true,
      message: "Combo offer request submitted for approval",
      insertedId: result.insertedId,
    });
  } catch (error: any) {
    console.error("Create combo error:", error);
    res
      .status(400)
      .json({ message: error.message || "Failed to create combo" });
  }
};

export const requestComboEdit = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const vendorId = req.user?.sub as string;
    const { comboName, productIds, comboPrice } = req.body;

    if (!ObjectId.isValid(id)) {
      res.status(400).json({ message: "Invalid combo id" });
      return;
    }

    const combo = await comboService.findComboById(id);

    if (!combo) {
      res.status(404).json({ message: "Combo offer not found" });
      return;
    }

    if (combo.vendorId !== vendorId) {
      res.status(403).json({ message: "Not authorised to edit this combo" });
      return;
    }

    if (combo.latestRequest?.status === "pending") {
      res
        .status(409)
        .json({ message: "Resolve the pending combo request first" });
      return;
    }

    const version = await comboService.buildComboVersionFromProducts(
      Array.isArray(productIds) ? productIds : [],
      String(comboName || combo.currentVersion?.comboName || ""),
      Number(comboPrice),
      vendorId,
    );

    const requestType = combo.currentVersion ? "edit" : "create";

    await comboService.updateComboOffer(id, {
      $set: {
        latestRequest: {
          type: requestType,
          status: "pending",
          version,
          requestedStatus: combo.isActive ? "active" : "inactive",
          requestedAt: new Date(),
          reviewedAt: null,
          rejectionReason: null,
        },
        updatedAt: new Date(),
      },
    });

    res.status(200).json({
      success: true,
      message: "Combo update request submitted for approval",
    });
  } catch (error: any) {
    console.error("Request combo edit error:", error);
    res
      .status(400)
      .json({ message: error.message || "Failed to update combo" });
  }
};

export const requestComboStatus = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const vendorId = req.user?.sub as string;
    const requestedStatus = req.body?.requestedStatus as "active" | "inactive";

    if (!ObjectId.isValid(id)) {
      res.status(400).json({ message: "Invalid combo id" });
      return;
    }

    if (!["active", "inactive"].includes(requestedStatus)) {
      res
        .status(400)
        .json({ message: "requestedStatus must be active or inactive" });
      return;
    }

    const combo = await comboService.findComboById(id);

    if (!combo) {
      res.status(404).json({ message: "Combo offer not found" });
      return;
    }

    if (combo.vendorId !== vendorId) {
      res.status(403).json({ message: "Not authorised to update this combo" });
      return;
    }

    if (!combo.currentVersion || !combo.isApproved) {
      res
        .status(400)
        .json({ message: "Combo must be approved before changing status" });
      return;
    }

    if (combo.latestRequest?.status === "pending") {
      res
        .status(409)
        .json({ message: "Resolve the pending combo request first" });
      return;
    }

    if ((requestedStatus === "active") === combo.isActive) {
      res.status(400).json({ message: `Combo is already ${requestedStatus}` });
      return;
    }

    await comboService.updateComboOffer(id, {
      $set: {
        latestRequest: {
          type: requestedStatus === "active" ? "activate" : "deactivate",
          status: "pending",
          version: combo.currentVersion,
          requestedStatus,
          requestedAt: new Date(),
          reviewedAt: null,
          rejectionReason: null,
        },
        updatedAt: new Date(),
      },
    });

    res.status(200).json({
      success: true,
      message: `Combo ${requestedStatus} request submitted for approval`,
    });
  } catch (error: any) {
    console.error("Request combo status error:", error);
    res
      .status(400)
      .json({ message: error.message || "Failed to submit status request" });
  }
};

export const adminUpdateCombo = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const action = req.body?.action as
      | "approve"
      | "reject"
      | "activate"
      | "deactivate";
    const reason = req.body?.reason ? String(req.body.reason) : null;

    if (!ObjectId.isValid(id)) {
      res.status(400).json({ message: "Invalid combo id" });
      return;
    }

    if (!["approve", "reject", "activate", "deactivate"].includes(action)) {
      res.status(400).json({ message: "Invalid action" });
      return;
    }

    const combo = await comboService.findComboById(id);

    if (!combo) {
      res.status(404).json({ message: "Combo offer not found" });
      return;
    }

    if (action === "approve") {
      if (combo.latestRequest?.status !== "pending") {
        res
          .status(400)
          .json({ message: "No pending combo request to approve" });
        return;
      }

      const requestType = combo.latestRequest.type;
      const nextVersion =
        combo.latestRequest.version || combo.currentVersion || null;
      const nextStatus = combo.latestRequest.requestedStatus;

      await comboService.updateComboOffer(id, {
        $set: {
          currentVersion:
            requestType === "create" || requestType === "edit"
              ? nextVersion
              : combo.currentVersion,
          isApproved: true,
          isActive:
            requestType === "deactivate"
              ? false
              : requestType === "activate"
                ? true
                : nextStatus === "inactive"
                  ? false
                  : true,
          latestRequest: {
            ...combo.latestRequest,
            status: "approved",
            reviewedAt: new Date(),
            rejectionReason: null,
          },
          updatedAt: new Date(),
        },
      });

      res
        .status(200)
        .json({ success: true, message: "Combo request approved" });
      return;
    }

    if (action === "reject") {
      if (combo.latestRequest?.status !== "pending") {
        res.status(400).json({ message: "No pending combo request to reject" });
        return;
      }

      await comboService.updateComboOffer(id, {
        $set: {
          latestRequest: {
            ...combo.latestRequest,
            status: "rejected",
            reviewedAt: new Date(),
            rejectionReason: reason,
          },
          updatedAt: new Date(),
        },
      });

      res
        .status(200)
        .json({ success: true, message: "Combo request rejected" });
      return;
    }

    if (!combo.currentVersion || !combo.isApproved) {
      res
        .status(400)
        .json({ message: "Only approved combos can be toggled directly" });
      return;
    }

    await comboService.updateComboOffer(id, {
      $set: {
        isActive: action === "activate",
        updatedAt: new Date(),
      },
    });

    res.status(200).json({
      success: true,
      message: `Combo ${action}d successfully`.replace(
        "deactivated",
        "deactivated successfully",
      ),
    });
  } catch (error: any) {
    console.error("Admin update combo error:", error);
    res
      .status(400)
      .json({ message: error.message || "Failed to update combo" });
  }
};
