export type Role = 'visitor' | 'keeper';

export type ExhibitStatus = 'available' | 'exhibition' | 'restoration';

export interface User {
  id: number;
  email: string;
  name: string;
  role: Role;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface Category {
  id: number;
  name: string;
}

export interface Collection {
  id: number;
  keeper_id: number;
  name: string;
  description: string | null;
}

export interface Hall {
  id: number;
  name: string;
  floor: number | null;
  description: string | null;
}

export interface ExhibitImage {
  id: number;
  exhibit_id: number;
  file_url: string;
  mime_type: string;
  size_bytes: number;
  is_main: boolean;
}

export interface Exhibit {
  id: number;
  inventory_number: string;
  title: string;
  description: string | null;
  author: string | null;
  creation_year: number | null;
  material: string | null;
  status: ExhibitStatus;
  created_at: string;
  collection_id: number;
  category_id: number;
  hall_id: number;
  collection?: Collection | null;
  category?: Category | null;
  hall?: Hall | null;
  images?: ExhibitImage[];
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Exhibition {
  id: number;
  hall_id: number;
  hall?: Hall | null;
  title: string;
  description: string | null;
  starts_at: string;
  ends_at: string;
  poster_url: string | null;
  exhibitsCount?: number;
  exhibits?: Exhibit[];
}

export interface ExhibitQuery {
  search?: string;
  collectionId?: number;
  categoryId?: number;
  hallId?: number;
  yearFrom?: number;
  yearTo?: number;
  status?: ExhibitStatus;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  page?: number;
  limit?: number;
}