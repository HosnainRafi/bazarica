import { Request, Response } from "express";
import * as contactService from "./contact.service.js";

export const postContactMessage = async (req: Request, res: Response): Promise<void> => {
  try {
    const data = { ...req.body, createdAt: new Date() };
    const result = await contactService.insertContactMessage(data);
    res.status(201).json({ message: "Message sent", insertedId: result.insertedId });
  } catch (error) {
    console.error("Contact message error:", error);
    res.status(500).json({ error: "Failed to send message" });
  }
};

export const getAllContactMessages = async (req: Request, res: Response): Promise<void> => {
  try {
    const messages = await contactService.findAllContactMessages();
    res.status(200).json(messages);
  } catch (error) {
    console.error("Get contact messages error:", error);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
};
