import {Request, Response} from "express";
import { AppError } from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import env from "../config/env.js";
import { generateTitle } from "../services/ai/ai-title.services.js";
import { createConversation, findConversationByIdForUser,  } from "../DAO/conversation.dao.js"; 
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

    const message = await findMessageByIdForConversation(conversation._id)
    .map(msg => {
        if (msg.role === "user") {
            return new humanMessage(msg.content);
        }else if (msg.role === "assistant") {
            return new assistantMessage(msg.content);
        }
        return null;
    }).filter(Boolean);

    message.push(new humanMessage(content));

    await createMessage({
        role : "user",
        content : content,
        conversation : conversation._id,
    })

    const steam = await model.steam(message);

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");


    res.write(`data: ${json.stringify({ conversationId: conversation._id, title: conversation.title })}\n\n`);




    const aiChunk = null;
    for await (const chunk of steam) {
        if (aiChunk === null){
            aiChunk = chunk;
        } else {
            aiChunk = aiChunk.concat(chunk);
        }
        res.write(`data: ${json.stringify({ chunks: chunk.content })}\n\n`);
    }
    res.end();

    await createMessage({
        role : "assistant",
        content : aiChunk.content,
        conversation : conversation._id,
    })
 }