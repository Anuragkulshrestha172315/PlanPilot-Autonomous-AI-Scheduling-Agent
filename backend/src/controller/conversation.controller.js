import {Request, Response} from "express";
import { AppError } from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import env from "../config/env.js";
import { generateTitle } from "../services/ai/ai-title.services.js";

export async function handleMessage(req, res) {
    const { content, conversation: conversationId } = req.body;
    const user = req.user;

    let conversation = null;

    if (!conversationId) {
        const title = await generateTitle(content);
    }

}