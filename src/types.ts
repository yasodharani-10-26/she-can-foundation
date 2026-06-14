export interface Submission {
  id: string;
  name: string;
  email: string;
  message: string;
  category: string;
  submittedAt: string;
  status: 'unread' | 'read';
  notes?: string;
}

export interface Stats {
  total: number;
  unread: number;
  read: number;
  byCategory: Record<string, number>;
}
