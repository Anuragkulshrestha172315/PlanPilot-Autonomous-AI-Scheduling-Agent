import axios from "axios";

const client = axios.create({
  baseURL: "/api/v1/conversations",
  headers: { "Content-Type": "application/json" },
});

function authConfig(accessToken) {
  return { headers: { Authorization: `Bearer ${accessToken}` } };
}

export async function fetchConversations(accessToken) {
  const { data } = await client.get("/", authConfig(accessToken));
  return data.data.conversations.map((conversation) => ({
    id: conversation._id,
    title: conversation.title,
    messages: [],
  }));
}

export async function fetchConversationMessages(conversationId, accessToken) {
  const { data } = await client.get(
    `/messages/${conversationId}`,
    authConfig(accessToken),
  );
  return data.data.messages.map((message) => ({
    role: message.role,
    content: message.content,
  }));
}

export async function deleteConversation(conversationId, accessToken) {
  const { data } = await client.delete(`/${conversationId}`, authConfig(accessToken));
  return data;
}

export async function renameConversation(conversationId, title, accessToken) {
  const { data } = await client.patch(
    `/${conversationId}`,
    { title },
    authConfig(accessToken),
  );
  return data.data.conversation;
}

export function getConversationErrorMessage(error) {
  return error.response?.data?.message || "Unable to update conversation history.";
}
