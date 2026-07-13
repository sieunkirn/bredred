import type { ChatMessage } from "../types";
import type { SendChatPayload } from "./types";
import { api, apiCall } from "./client";
import { mockStore } from "./mockStore";

export const chatApi = {
  getPreset: () =>
    apiCall(
      () => mockStore.getPresetChat(),
      () => api.get<ChatMessage[]>("/api/chat/preset"),
    ),

  send: (payload: SendChatPayload) =>
    apiCall(
      () => mockStore.sendChat(payload.message),
      () => api.post<ChatMessage>("/api/chat", payload),
    ),
};
