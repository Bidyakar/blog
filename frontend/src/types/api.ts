export interface PostAuthorBasic {
  name: string;
}

export interface AuthorItem {
  id?: string;
  name: string;
  role: string;
  bio: string;
  avatar?: string;
  postCount?: number;
}

export interface AuthorCreatePayload {
  name: string;
  role: string;
  bio: string;
  avatar_url?: string;
}

export interface AuthorUpdatePayload {
  name?: string;
  role?: string;
  bio?: string;
  avatar_url?: string;
}

export interface PostListItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string;
  category: string;
  author: PostAuthorBasic;
  date: string;
  readTime: string;
  featured: boolean;
  status?: string;
}

export interface PostDetail {
  id: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  excerpt: string;
  content: string[];
  coverImage: string;
  category: string;
  author: AuthorItem;
  date: string;
  readTime: string;
  tags: string[];
  featured: boolean;
  status?: string;
}

export interface PostAdminDetail {
  id: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  categoryId: number;
  author: AuthorItem;
  authorId: string;
  date: string;
  readTime: string;
  tags: string[];
  featured: boolean;
  status: string;
}

export interface PostListResponse {
  items: PostListItem[];
  total: int_or_number;
  limit: number;
  offset: number;
}

type int_or_number = number;

export interface CategoryItem {
  id: number;
  name: string;
  slug: string;
  postCount?: number;
}

export interface CategoryCreatePayload {
  name: string;
  slug: string;
}

export interface CategoryUpdatePayload {
  name?: string;
  slug?: string;
}

export interface TagItem {
  id: number;
  name: string;
  slug: string;
}

export interface TagCreatePayload {
  name: string;
  slug: string;
}

export interface TagUpdatePayload {
  name?: string;
  slug?: string;
}

export interface NewsletterSubscribeResponse {
  message: string;
  email: string;
}

export interface NewsletterSubscriberItem {
  id: string;
  email: string;
  is_active: boolean;
  subscribed_at: string;
}

export interface ContactCreateRequest {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

export interface ContactCreateResponse {
  message: string;
}

export interface ContactMessageItem {
  id: string;
  name: string;
  email: string;
  subject?: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
}

export interface AdminStats {
  posts_total: number;
  posts_published: number;
  posts_draft: number;
  categories_count: number;
  tags_count: number;
  authors_count: number;
  subscribers_count: number;
  messages_count: number;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user?: AdminUser;
}

export interface PostCreatePayload {
  title: string;
  slug?: string;
  subtitle?: string;
  excerpt: string;
  content: string[] | string;
  cover_image: string;
  category_id: number;
  author_id: string;
  tags?: string[];
  read_time?: string;
  featured?: boolean;
  status?: string;
}

export interface PostUpdatePayload {
  title?: string;
  slug?: string;
  subtitle?: string;
  excerpt?: string;
  content?: string[] | string;
  cover_image?: string;
  category_id?: number;
  author_id?: string;
  tags?: string[];
  read_time?: string;
  featured?: boolean;
  status?: string;
}
