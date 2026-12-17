import {Request, Response} from "express";
import { AppError } from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import env from "../config/env.js";
import { generateTitle } from "../services/ai/ai-title.services.js";
import { createConversation, findConversationByIdForUser } from "../DAO/conversation.dao.js"; 
import model from "../services/ai/main.services.js"


export async function handleMessage(req, res, next) {
    const { content, conversation: conversationId } = req.body;
    const user = req.user;

    let conversation = null;

    if (!conversationId) {
        const title = await generateTitle(content);
        conversation = await createConversation(user._id, title);
    } else {
        conversation = await findConversationByIdForUser(conversationId, user._id);
        if (!conversation) {
            return next(new AppError(404, "Conversation not found"));
        }
    }

    const responce = await model.invoke(content);
 
 }