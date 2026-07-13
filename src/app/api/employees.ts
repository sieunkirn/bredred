import type { Employee } from "../types";
import { api, apiCall } from "./client";
import { mockStore } from "./mockStore";

export const employeesApi = {
  list: () =>
    apiCall(
      () => mockStore.getEmployees(),
      () => api.get<Employee[]>("/api/employees"),
    ),

  updateRelation: (id: string, relation?: string, relationName?: string) =>
    apiCall(
      () => mockStore.updateEmployeeRelation(id, relation, relationName),
      () => api.patch<Employee>(`/api/employees/${id}`, { relation, relationName }),
    ),
};
