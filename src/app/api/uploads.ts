import type { UploadedFile } from "../types";
import { api, apiCall } from "./client";
import { mockStore } from "./mockStore";

export const uploadsApi = {
  list: () =>
    apiCall(
      () => mockStore.getUploads(),
      () => api.get<UploadedFile[]>("/api/uploads"),
    ),

  create: (name: string, size: number, edition?: number) =>
    apiCall(
      () => mockStore.createUpload(name, size, edition),
      () => api.post<UploadedFile>("/api/uploads", { name, size, edition }),
    ),

  remove: (id: string) =>
    apiCall(
      () => mockStore.deleteUpload(id),
      () => api.delete<void>(`/api/uploads/${id}`),
    ),
};
