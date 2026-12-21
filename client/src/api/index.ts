import axios from 'axios';
import type {
  AuthResponse,
  Category,
  Collection,
  Exhibition,
  Exhibit,
  ExhibitQuery,
  Hall,
  Paginated,
  User,
} from '../types';

export const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function setupAuthInterceptor(onUnauthorized: () => void) {
  api.interceptors.response.use(
    (res) => res,
    (error) => {
      if (error.response && error.response.status === 401) {
        onUnauthorized();
      }
      return Promise.reject(error);
    },
  );
}

function extractError(err: unknown): string {
  if (axios.isAxiosError(err) && err.response) {
    const data = err.response.data as { message?: string | string[] };
    if (Array.isArray(data.message)) return data.message.join('; ');
    if (data.message) return data.message;
  }
  return 'Неизвестная ошибка. Попробуйте ещё раз.';
}

export const authApi = {
  async register(payload: {
    email: string;
    name: string;
    password: string;
  }): Promise<AuthResponse> {
    try {
      const { data } = await api.post<AuthResponse>('/auth/register', payload);
      return data;
    } catch (e) {
      throw new Error(extractError(e));
    }
  },
  async login(payload: { email: string; password: string }): Promise<AuthResponse> {
    try {
      const { data } = await api.post<AuthResponse>('/auth/login', payload);
      return data;
    } catch (e) {
      throw new Error(extractError(e));
    }
  },
  async me(): Promise<User> {
    const { data } = await api.get<User>('/auth/profile');
    return data;
  },
};

export const categoriesApi = {
  async list(): Promise<Category[]> {
    const { data } = await api.get<Category[]>('/categories');
    return data;
  },
  async create(payload: { name: string }): Promise<Category> {
    const { data } = await api.post<Category>('/categories', payload);
    return data;
  },
  async update(id: number, payload: { name: string }): Promise<Category> {
    const { data } = await api.patch<Category>(`/categories/${id}`, payload);
    return data;
  },
  async remove(id: number): Promise<void> {
    await api.delete(`/categories/${id}`);
  },
};

export const exhibitsApi = {
  async list(query: ExhibitQuery): Promise<Paginated<Exhibit>> {
    const { data } = await api.get<Paginated<Exhibit>>('/exhibits', { params: query });
    return data;
  },
  async all(search?: string): Promise<Paginated<Exhibit>> {
    const { data } = await api.get<Paginated<Exhibit>>('/exhibits/all', {
      params: { search, limit: 1000 },
    });
    return data;
  },
  async get(id: number): Promise<Exhibit> {
    const { data } = await api.get<Exhibit>(`/exhibits/${id}`);
    return data;
  },
  async create(payload: Partial<Exhibit>): Promise<Exhibit> {
    const { data } = await api.post<Exhibit>('/exhibits', payload);
    return data;
  },
  async update(id: number, payload: Partial<Exhibit>): Promise<Exhibit> {
    const { data } = await api.patch<Exhibit>(`/exhibits/${id}`, payload);
    return data;
  },
  async remove(id: number): Promise<void> {
    await api.delete(`/exhibits/${id}`);
  },
};

export const collectionsApi = {
  async list(): Promise<Collection[]> {
    const { data } = await api.get<Collection[]>('/collections');
    return data;
  },
  async create(payload: { name: string; description?: string }): Promise<Collection> {
    const { data } = await api.post<Collection>('/collections', payload);
    return data;
  },
  async update(
    id: number,
    payload: { name?: string; description?: string },
  ): Promise<Collection> {
    const { data } = await api.patch<Collection>(`/collections/${id}`, payload);
    return data;
  },
  async remove(id: number): Promise<void> {
    await api.delete(`/collections/${id}`);
  },
};

export const hallsApi = {
  async list(): Promise<Hall[]> {
    const { data } = await api.get<Hall[]>('/halls');
    return data;
  },
  async create(payload: Partial<Hall>): Promise<Hall> {
    const { data } = await api.post<Hall>('/halls', payload);
    return data;
  },
  async update(id: number, payload: Partial<Hall>): Promise<Hall> {
    const { data } = await api.patch<Hall>(`/halls/${id}`, payload);
    return data;
  },
  async remove(id: number): Promise<void> {
    await api.delete(`/halls/${id}`);
  },
};

export const exhibitionsApi = {
  async list(): Promise<Exhibition[]> {
    const { data } = await api.get<Exhibition[]>('/exhibitions');
    return data;
  },
  async get(id: number): Promise<Exhibition> {
    const { data } = await api.get<Exhibition>(`/exhibitions/${id}`);
    return data;
  },
  async create(payload: {
    hall_id: number;
    title: string;
    description?: string;
    starts_at: string;
    ends_at: string;
    poster_url?: string;
    exhibitIds?: number[];
  }): Promise<Exhibition> {
    const { data } = await api.post<Exhibition>('/exhibitions', payload);
    return data;
  },
  async update(
    id: number,
    payload: {
      hall_id?: number;
      title?: string;
      description?: string;
      starts_at?: string;
      ends_at?: string;
      poster_url?: string;
    },
  ): Promise<Exhibition> {
    const { data } = await api.patch<Exhibition>(`/exhibitions/${id}`, payload);
    return data;
  },
  async linkExhibits(id: number, exhibitIds: number[]): Promise<Exhibition> {
    const { data } = await api.post<Exhibition>(`/exhibitions/${id}/exhibits`, {
      exhibitIds,
    });
    return data;
  },
  async unlinkExhibit(id: number, exhibitId: number): Promise<Exhibition> {
    const { data } = await api.delete<Exhibition>(
      `/exhibitions/${id}/exhibits/${exhibitId}`,
    );
    return data;
  },
  async remove(id: number): Promise<void> {
    await api.delete(`/exhibitions/${id}`);
  },
};

export const favoritesApi = {
  async list(): Promise<Exhibit[]> {
    const { data } = await api.get<Exhibit[]>('/favorites');
    return data;
  },
  async add(exhibitId: number): Promise<{ added: boolean; exhibitId: number }> {
    const { data } = await api.post<{ added: boolean; exhibitId: number }>(
      `/favorites/${exhibitId}`,
    );
    return data;
  },
  async remove(exhibitId: number): Promise<{ removed: boolean; exhibitId: number }> {
    const { data } = await api.delete<{ removed: boolean; exhibitId: number }>(
      `/favorites/${exhibitId}`,
    );
    return data;
  },
};

export const filesApi = {
  async uploadImage(exhibitId: number, file: File): Promise<unknown> {
    const form = new FormData();
    form.append('file', file);
    const { data } = await api.post(
      `/files/exhibits/${exhibitId}/images`,
      form,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      },
    );
    return data;
  },
  async removeImage(id: number): Promise<void> {
    await api.delete(`/files/images/${id}`);
  },
};

export { extractError };