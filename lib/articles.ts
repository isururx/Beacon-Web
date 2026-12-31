import { getAccessToken } from "@/lib/auth";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1").replace(/\/$/, "");

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getAccessToken();
  const response = await fetch(`${API_BASE}/articles${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
    cache: "no-store",
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.detail || "Article request failed");
  }
  return response.json();
}

export type Article = {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  content: string;
  cover_image_url?: string | null;
  category_id?: string | null;
  category_name?: string | null;
  tags?: ArticleTag[];
  author_name?: string | null;
  is_anonymous?: boolean;
  status: string;
  view_count: number;
  like_count: number;
  is_featured: boolean;
  review_feedback?: string | null;
  scheduled_at?: string | null;
  published_at?: string | null;
};
export type ArticleCategory = { id: string; name: string; slug: string };
export type ArticleTag = { id: string; name: string; slug: string };
export type ArticleComment = { id: string; parent_id?: string | null; body: string; author_id: string; author_name?: string; created_at?: string };
export type ArticleDraftPayload = {
  title: string;
  content: string;
  excerpt?: string;
  cover_image_url?: string;
  category_id?: string;
  is_anonymous?: boolean;
  tag_ids?: string[];
};

export const articleApi = {
  publicList: (filters: { q?: string; category_id?: string; featured?: boolean } = {}) => {
    const params = new URLSearchParams();
    if (filters.q) params.set("q", filters.q);
    if (filters.category_id) params.set("category_id", filters.category_id);
    if (filters.featured) params.set("featured", "true");
    const query = params.toString();
    return request<Article[]>(query ? `?${query}` : "");
  },
  categories: () => request<ArticleCategory[]>("/categories"),
  tags: () => request<ArticleTag[]>("/tags"),
  createTag: (name: string) =>
    request<ArticleTag>("/tags", { method: "POST", body: JSON.stringify({ name }) }),
  uploadMedia: async (file: File): Promise<{ url: string; path: string }> => {
    const token = await getAccessToken();
    const form = new FormData();
    form.append("file", file);
    const response = await fetch(`${API_BASE}/articles/media`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
      cache: "no-store",
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.detail || "Image upload failed");
    }
    return response.json();
  },
  createCategory: (name: string) =>
    request<ArticleCategory>("/categories", { method: "POST", body: JSON.stringify({ name }) }),
  mine: () => request<Article[]>("/mine"),
  save: (payload: ArticleDraftPayload) =>
    request<Article>("", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: ArticleDraftPayload) =>
    request<Article>(`/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  submit: (id: string) => request<Article>(`/${id}/submit`, { method: "POST" }),
  reviewQueue: () => request<{ pending_count: number; articles: Article[] }>("/review-queue"),
  claim: (id: string) => request<{ locked: boolean }>(`/${id}/claim`, { method: "POST" }),
  manage: (status?: string) => request<Article[]>(`/manage${status ? `?status=${encodeURIComponent(status)}` : ""}`),
  setFeatured: (id: string, is_featured: boolean) => request<Article>(`/${id}/featured`, { method: "PATCH", body: JSON.stringify({ is_featured }) }),
  unpublish: (id: string, reason: string) => request<Article>(`/${id}/unpublish`, { method: "POST", body: JSON.stringify({ reason }) }),
  like: (id: string) => request<{ liked: boolean; like_count: number }>(`/${id}/like`, { method: "POST" }),
  likeStatus: (id: string) => request<{ liked: boolean; like_count: number }>(`/${id}/like-status`),
  remove: (id: string) => request<{ deleted: boolean }>(`/${id}`, { method: "DELETE" }),
  comments: (id: string) => request<ArticleComment[]>(`/${id}/comments`),
  addComment: (id: string, body: string, parent_id?: string) => request<ArticleComment>(`/${id}/comments`, { method: "POST", body: JSON.stringify({ body, parent_id }) }),
  hideComment: (id: string, hidden: boolean) => request<{ id: string; hidden: boolean }>(`/comments/${id}/hide`, { method: "POST", body: JSON.stringify({ hidden }) }),
  decide: (id: string, payload: { decision: "approve" | "reject"; feedback?: string; content?: string; scheduled_at?: string }) =>
    request<Article>(`/${id}/decision`, { method: "POST", body: JSON.stringify(payload) }),
};
