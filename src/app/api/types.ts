export interface ConfirmArticlePayload {
  finalScore: number;
  votes: number[];
  isRereview?: boolean;
}

export interface ExcludeDuplicatePayload {
  keepId: string;
  excludeId: string;
}

export interface SendChatPayload {
  message: string;
}

export class ApiError extends Error {
  constructor(message: string, public status: number, public code?: string) {
    super(message);
    this.name = "ApiError";
  }
}

export interface ApiResult<T> {
  data: T;
}
