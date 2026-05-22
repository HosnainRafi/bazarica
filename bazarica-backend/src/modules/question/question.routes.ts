import { Router } from "express";
import { verifyToken } from "../../shared/middlewares/verifyToken.js";
import * as questionController from "./question.controller.js";

const router = Router();

router.get("/:id", questionController.getQuestions);
router.post("/", verifyToken, questionController.askQuestion);
router.put("/:id/reply", verifyToken, questionController.replyQuestion);
router.get("/questions/my", verifyToken, questionController.getMyQuestions);
router.patch("/questions/:id/seen", verifyToken, questionController.markQuestionSeen);

export default router;
