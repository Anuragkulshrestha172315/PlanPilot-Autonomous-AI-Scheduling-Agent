import {Request, Response} from "express";
import { AppError } from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import env from "../config/env.js";

export async function handleMessage(req, res) {
    const { content, conversation } = req.body;
    const user = req.user;

    if (!conversation) {
        
    }

}