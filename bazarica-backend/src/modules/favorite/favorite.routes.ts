import { Router } from "express";
import { verifyToken } from "../../shared/middlewares/verifyToken.js";
import { authorizeRole } from "../../shared/middlewares/authorizeRole.js";
import * as favoriteController from "./favorite.controller.js";

const router = Router();

router.post("/toggle", verifyToken, authorizeRole("user"), favoriteController.toggleFavorite);
router.get("/", verifyToken, authorizeRole("user"), favoriteController.getUserFavorites);

export default router;
