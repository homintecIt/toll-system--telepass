const API_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:8080";

type UUID = string;

type TelepeageBigDecimal = number | string | Record<string, unknown>;

export type TelepeagePlanBillingCycle = "MONTHLY" | "YEARLY" | "PREPAID";

export type TelepeagePlanRequestDTO = {
  name?: string;
  billingCycle?: TelepeagePlanBillingCycle;
  signupFee?: TelepeageBigDecimal;
  recurringFee?: TelepeageBigDecimal;
  currency?: string;
};

export type TelepeagePlanResponseDTO = {
  id: UUID;
  name: string;
  billingCycle: TelepeagePlanBillingCycle;
  signupFee: TelepeageBigDecimal;
  recurringFee: TelepeageBigDecimal;
  currency: string;
  active: boolean;
};

export type TelepeageClientType = "INDIVIDUAL" | "COMPANY";

export type TelepeageClientRequestDTO = {
  type?: TelepeageClientType;
  fullName?: string;
  companyName?: string;
  phone?: string;
  email?: string;
  address?: string;
};

export type TelepeageClientResponseDTO = {
  id: UUID;
  type: TelepeageClientType;
  fullName?: string;
  companyName?: string;
  phone?: string;
  email?: string;
  address?: string;
  active: boolean;
};

export type TelepeageSubscriptionStatus = "ACTIVE" | "SUSPENDED" | "CANCELLED";

export type TelepeageSubscriptionCreateDTO = {
  clientId?: UUID;
  planId?: UUID;
};

export type TelepeageSubscriptionResponseDTO = {
  id: UUID;
  clientId: UUID;
  planId: UUID;
  status: TelepeageSubscriptionStatus;
  balance: TelepeageBigDecimal;
  currency: string;
  startedAt?: string;
  suspendedAt?: string;
  cancelledAt?: string;
};

export type TelepeageTagStatus = "AVAILABLE" | "ASSIGNED" | "LOST" | "DISABLED";

export type TelepeageTagCreateDTO = {
  tagId?: string;
};

export type TelepeageTagAssignDTO = {
  subscriptionId?: UUID;
};

export type TelepeageTagResponseDTO = {
  id: UUID;
  tagId: string;
  status: TelepeageTagStatus;
  subscriptionId?: UUID;
  assignedAt?: string;
};

export type TelepeageTopUpMethod =
  | "CARD"
  | "CASH"
  | "MOBILE_MONEY"
  | "TRANSFER";

export type TelepeageTopUpStatus = "PENDING" | "COMPLETED" | "FAILED";

export type TelepeageTopUpCreateDTO = {
  subscriptionId?: UUID;
  amount?: TelepeageBigDecimal;
  method?: TelepeageTopUpMethod;
  currency?: string;
  reference?: string;
};

export type TelepeageTopUpResponseDTO = {
  id: UUID;
  subscriptionId: UUID;
  amount: TelepeageBigDecimal;
  currency: string;
  method: TelepeageTopUpMethod;
  status: TelepeageTopUpStatus;
  reference?: string;
  completedAt?: string;
};

const buildUrl = (path: string) => {
  const base = API_URL.endsWith("/") ? API_URL.slice(0, -1) : API_URL;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
};

const getAuthHeaders = () => {
  const token = localStorage.getItem("authToken");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

async function requestJson<T>(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(input, init);

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    const message =
      errorData?.message ||
      errorData?.error ||
      `Erreur HTTP ${response.status}`;
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export const telepeagePlanService = {
  async list(): Promise<TelepeagePlanResponseDTO[]> {
    return requestJson(buildUrl("/api/telepeage/plans"), {
      method: "GET",
      headers: getAuthHeaders(),
    });
  },

  async create(payload: TelepeagePlanRequestDTO): Promise<TelepeagePlanResponseDTO> {
    return requestJson(buildUrl("/api/telepeage/plans"), {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
  },

  async update(id: UUID, payload: TelepeagePlanRequestDTO): Promise<TelepeagePlanResponseDTO> {
    return requestJson(buildUrl(`/api/telepeage/plans/${id}`), {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
  },

  async activate(id: UUID): Promise<TelepeagePlanResponseDTO> {
    return requestJson(buildUrl(`/api/telepeage/plans/${id}/activate`), {
      method: "PATCH",
      headers: getAuthHeaders(),
    });
  },
};

export const telepeageClientService = {
  async list(): Promise<TelepeageClientResponseDTO[]> {
    return requestJson(buildUrl("/api/telepeage/clients"), {
      method: "GET",
      headers: getAuthHeaders(),
    });
  },

  async create(payload: TelepeageClientRequestDTO): Promise<TelepeageClientResponseDTO> {
    return requestJson(buildUrl("/api/telepeage/clients"), {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
  },

  async update(id: UUID, payload: TelepeageClientRequestDTO): Promise<TelepeageClientResponseDTO> {
    return requestJson(buildUrl(`/api/telepeage/clients/${id}`), {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
  },

  async activate(id: UUID): Promise<TelepeageClientResponseDTO> {
    return requestJson(buildUrl(`/api/telepeage/clients/${id}/activate`), {
      method: "PATCH",
      headers: getAuthHeaders(),
    });
  },

  async deactivate(id: UUID): Promise<TelepeageClientResponseDTO> {
    return requestJson(buildUrl(`/api/telepeage/clients/${id}/deactivate`), {
      method: "PATCH",
      headers: getAuthHeaders(),
    });
  },
};

export const telepeageSubscriptionService = {
  async list(filters?: {
    clientId?: UUID;
    status?: TelepeageSubscriptionStatus;
  }): Promise<TelepeageSubscriptionResponseDTO[]> {
    const params = new URLSearchParams();
    if (filters?.clientId) params.set("clientId", filters.clientId);
    if (filters?.status) params.set("status", filters.status);

    const query = params.toString();
    return requestJson(
      buildUrl(`/api/telepeage/subscriptions${query ? `?${query}` : ""}`),
      {
        method: "GET",
        headers: getAuthHeaders(),
      }
    );
  },

  async create(
    payload: TelepeageSubscriptionCreateDTO
  ): Promise<TelepeageSubscriptionResponseDTO> {
    return requestJson(buildUrl("/api/telepeage/subscriptions"), {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
  },

  async activate(id: UUID): Promise<TelepeageSubscriptionResponseDTO> {
    return requestJson(buildUrl(`/api/telepeage/subscriptions/${id}/activate`), {
      method: "PATCH",
      headers: getAuthHeaders(),
    });
  },

  async suspend(id: UUID): Promise<TelepeageSubscriptionResponseDTO> {
    return requestJson(buildUrl(`/api/telepeage/subscriptions/${id}/suspend`), {
      method: "PATCH",
      headers: getAuthHeaders(),
    });
  },

  async cancel(id: UUID): Promise<TelepeageSubscriptionResponseDTO> {
    return requestJson(buildUrl(`/api/telepeage/subscriptions/${id}/cancel`), {
      method: "PATCH",
      headers: getAuthHeaders(),
    });
  },
};

export const telepeageTagService = {
  async list(filters?: {
    status?: TelepeageTagStatus;
    subscriptionId?: UUID;
  }): Promise<TelepeageTagResponseDTO[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.set("status", filters.status);
    if (filters?.subscriptionId) params.set("subscriptionId", filters.subscriptionId);

    const query = params.toString();
    return requestJson(
      buildUrl(`/api/telepeage/tags${query ? `?${query}` : ""}`),
      {
        method: "GET",
        headers: getAuthHeaders(),
      }
    );
  },

  async create(payload: TelepeageTagCreateDTO): Promise<TelepeageTagResponseDTO> {
    return requestJson(buildUrl("/api/telepeage/tags"), {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
  },

  async assign(id: UUID, payload: TelepeageTagAssignDTO): Promise<TelepeageTagResponseDTO> {
    return requestJson(buildUrl(`/api/telepeage/tags/${id}/assign`), {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
  },

  async unassign(id: UUID): Promise<TelepeageTagResponseDTO> {
    return requestJson(buildUrl(`/api/telepeage/tags/${id}/unassign`), {
      method: "POST",
      headers: getAuthHeaders(),
    });
  },

  async lost(id: UUID): Promise<TelepeageTagResponseDTO> {
    return requestJson(buildUrl(`/api/telepeage/tags/${id}/lost`), {
      method: "PATCH",
      headers: getAuthHeaders(),
    });
  },

  async disable(id: UUID): Promise<TelepeageTagResponseDTO> {
    return requestJson(buildUrl(`/api/telepeage/tags/${id}/disable`), {
      method: "PATCH",
      headers: getAuthHeaders(),
    });
  },
};

export const telepeageTopUpService = {
  async list(filters?: {
    subscriptionId?: UUID;
    status?: TelepeageTopUpStatus;
  }): Promise<TelepeageTopUpResponseDTO[]> {
    const params = new URLSearchParams();
    if (filters?.subscriptionId) params.set("subscriptionId", filters.subscriptionId);
    if (filters?.status) params.set("status", filters.status);

    const query = params.toString();
    return requestJson(
      buildUrl(`/api/telepeage/topups${query ? `?${query}` : ""}`),
      {
        method: "GET",
        headers: getAuthHeaders(),
      }
    );
  },

  async create(payload: TelepeageTopUpCreateDTO): Promise<TelepeageTopUpResponseDTO> {
    return requestJson(buildUrl("/api/telepeage/topups"), {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
  },
};
