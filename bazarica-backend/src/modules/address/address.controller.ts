import { Response } from "express";
import { AuthenticatedRequest } from "../../shared/types/express.js";
import * as addressService from "./address.service.js";

export const createAddress = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const userId = req.user!.sub;
    const data = req.body;

    const result = await addressService.createAddress(userId, data);
    res.status(201).json(result);
  } catch (error: any) {
    console.error("Create address error:", error.message);
    res.status(500).json({ message: "Create failed" });
  }
};

export const getUserAddresses = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const userId = req.user!.sub;
    const addresses = await addressService.getUserAddresses(userId);
    res.status(200).json(addresses);
  } catch (error: any) {
    console.error("Get addresses error:", error.message);
    res.status(500).json({ message: "Failed to fetch addresses" });
  }
};

export const getAllAddresses = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const addresses = await addressService.getAllAddresses();
    res.status(200).json(addresses);
  } catch (error: any) {
    console.error("Get ALL addresses error:", error.message);
    res.status(500).json({ message: "Failed to fetch all addresses" });
  }
};

export const updateAddress = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const userId = req.user!.sub;
    const data = req.body;

    const result = await addressService.updateAddress(id, userId, data);

    if (!result) {
      res.status(404).json({ message: "Address not found" });
      return;
    }

    res.json(result);
  } catch (error: any) {
    console.error("Update address error:", error.message);
    res.status(500).json({ message: "Update failed" });
  }
};

export const deleteAddress = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const userId = req.user!.sub;

    const result = await addressService.deleteAddress(id, userId);

    if (result.deletedCount === 0) {
      res.status(404).json({ message: "Not found" });
      return;
    }

    res.json({ message: "Deleted successfully" });
  } catch (error: any) {
    console.error("Delete address error:", error.message);
    res.status(500).json({ message: "Delete failed" });
  }
};
