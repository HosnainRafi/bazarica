import { Request, Response } from "express";
import { AuthenticatedRequest } from "../../shared/types/express.js";
import * as favoriteService from "./favorite.service.js";

export const toggleFavorite = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { userEmail, productId } = req.body;

    const existing = await favoriteService.findFavorite(userEmail, productId);

    if (existing) {
      await favoriteService.removeFavorite(userEmail, productId);
      res.status(200).json({ message: "Removed from favorites", isFavorite: false });
    } else {
      await favoriteService.insertFavorite(userEmail, productId);
      res.status(201).json({ message: "Added to favorites", isFavorite: true });
    }
  } catch (error) {
    console.error("Toggle favorite error:", error);
    res.status(500).json({ error: "Failed to toggle favorite" });
  }
};

export const getUserFavorites = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const email = req.user!.email;
    const favorites = await favoriteService.findUserFavoritesWithProducts(email);
    res.status(200).json(favorites);
  } catch (error) {
    console.error("Get favorites error:", error);
    res.status(500).json({ error: "Failed to fetch favorites" });
  }
};
