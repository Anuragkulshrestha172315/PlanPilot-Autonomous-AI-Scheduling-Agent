import {ChatGroq} from "@langchain/groq";
import {env} from "../../config/env.js";
import {systemMessage, humanMessage} from "langchain"
import * as z from "zod";

const chatGroq = new ChatGroq({
    model : "qwen/qwen3.8-27b",
    apiKey : env.GROQ_API_KEY
});

const structureModel = model.withStructuredOutput(z.object({
    title : z.string().min(5).max(60).describe("The title of the conversation, should on the basis of the user' message."),
}))


export async function generateTitle(message) {
    
    const systemMessage = new systemMessage(` 
        You are an AI assistant that generates a concise and relevant title for a conversation based on the user's message. 

        ## Follow these guidelines:
        - The title should be concise, relevant, to the user's message.
        - The title should be no longer than 60 characters.
        - Avoid using generic titles like 'Conversation' or 'Chat'.
        - Focus on the main topic or intent of the user's message.
    ` )
    const humanMessage = new humanMessage(message)

    const response = await structureModel.invoke([systemMessage, humanMessage])
    return response
}