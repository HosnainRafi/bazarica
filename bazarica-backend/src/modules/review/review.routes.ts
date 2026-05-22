import { Router } from "express";
import { verifyToken } from "../../shared/middlewares/verifyToken.js";
import * as reviewController from "./review.controller.js";

const router = Router();

router.get("/:id", reviewController.getReviews);
router.post("/", verifyToken, reviewController.postReview);

export default router;
