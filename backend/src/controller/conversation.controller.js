import { AppError } from "../utils/AppError.js";
import { generateTitle } from "../services/ai/ai-title.services.js";
import {
    createConversation,
    deleteConversationForUser,
    findConversationByIdForUser,
    findConversationsByUserId,
    updateConversationForUser,
} from "../DAO/conversation.dao.js";
import {
    createMessage,
    deleteMessagesByConversationId,
    findMessagesByConversationId,
} from "../DAO/message.dao.js";
import model from "../services/ai/main.services.js";
import { AIMessage, HumanMessage } from "langchain";
import { sendSuccess } from "../utils/apiResponse.js";

function getTextContent(content) {
    if (typeof content === "string") return content;
    if (!Array.isArray(content)) return "";

    return content
        .map((block) => {
            if (typeof block === "string") return block;
            return typeof block?.text === "string" ? block.text : "";
        })
        .join("");
}

export async function handleMessage(req, res, next) {
    const { content, conversation: conversationId } = req.body;
    const user = req.user;

    let conversation = null;

    if (!conversationId) {
        const { title } = await generateTitle(content);
        conversation = await createConversation(user._id, title);
    } else {
        conversation = await findConversationByIdForUser(conversationId, user._id);
        if (!conversation) {
            return next(new AppError(404, "Conversation not found"));
        }
    }

    const messages = (await findMessagesByConversationId(conversation._id))
        .map((message) => {
            if (message.role === "user") {
                return new HumanMessage(message.content);
            }
            if (message.role === "assistant") {
                return new AIMessage(message.content);
            }
            return null;
        })
        .filter(Boolean);

    messages.push(new HumanMessage(content));

    await createMessage({
        role: "user",
        content,
        conversation: conversation._id,
    });

    const stream = await model.stream(messages);

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    res.write(`data: ${JSON.stringify({ conversationId: conversation._id, title: conversation.title })}\n\n`);

    let aiChunk = null;
    for await (const chunk of stream) {
        aiChunk = aiChunk === null ? chunk : aiChunk.concat(chunk);
        res.write(`data: ${JSON.stringify({ chunks: getTextContent(chunk.content) })}\n\n`);
    }

    const assistantContent = getTextContent(aiChunk?.content);

    await createMessage({
        role: "assistant",
        content: assistantContent,
        conversation: conversation._id,
    });

    await updateConversationForUser(conversation._id, user._id, {
        lastMessage: new Date(),
    });

    res.end();
}

export async function getallConversations(req, res, next) {
    const user = req.user;
    const conversations = await findConversationsByUserId(user._id);
    return sendSuccess(res, 200, "Conversations retrieved successfully", { conversations });
}

export async function getMessagesByConversationIdByUser(req, res, next) {
    const { conversationId } = req.params;
    const user = req.user;

    const conversation = await findConversationByIdForUser(conversationId, user._id);
    if (!conversation) {
        return next(new AppError(404, "Conversation not found"));
    }

    const messages = await findMessagesByConversationId(conversation._id);
    return sendSuccess(res, 200, "Messages retrieved successfully", { messages });
}

export async function deleteConversation(req, res, next) {
    const { conversationId } = req.params;
    const user = req.user;

    const conversation = await deleteConversationForUser(conversationId, user._id);
    if (!conversation) {
        return next(new AppError(404, "Conversation not found"));
    }

    await deleteMessagesByConversationId(conversation._id);
    return sendSuccess(res, 200, "Conversation deleted successfully", {});
}

export async function updateConversationTitle(req, res, next) {
    const { conversationId } = req.params;
    const conversation = await updateConversationForUser(
        conversationId,
        req.user._id,
        { title: req.body.title },
    );

    if (!conversation) {
        return next(new AppError(404, "Conversation not found"));
    }

    return sendSuccess(res, 200, "Conversation title updated", { conversation });
}