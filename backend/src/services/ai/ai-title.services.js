import { SystemMessage, HumanMessage } from "langchain";
import * as z from "zod";
import model from "./main.services.js";

const structuredModel = model.withStructuredOutput(z.object({
    title : z.string().min(5).max(60).describe("The title of the conversation, should on the basis of the user' message."),
}))

export async function generateTitle(message) {
    const systemPrompt = new SystemMessage(`
        You are an AI assistant that generates a concise and relevant title for a conversation based on the user's message. 
        ## Follow these guidelines:
        - The title should be concise, relevant, to the user's message.
        - The title should be no longer than 60 characters.
        - Avoid using generic titles like 'Conversation' or 'Chat'.
        - Focus on the main topic or intent of the user's message.
    `);
    const humanPrompt = new HumanMessage(message);

    return structuredModel.invoke([systemPrompt, humanPrompt]);
}