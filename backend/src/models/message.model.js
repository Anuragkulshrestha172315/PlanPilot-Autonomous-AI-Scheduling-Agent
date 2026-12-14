import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ["user", "assistant", "tool"], required: true },
  content: { type: String, required: true },
  conversation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Conversation",
    required: true,
    index: true,
  },
  createdAt: { type: Date, default: Date.now },
});

export const MessageModel = mongoose.model("Message", messageSchema);
