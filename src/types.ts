export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  area?: string;
  role: 'user' | 'admin';
}

export interface HelpRequest {
  id: number;
  user_id: number;
  user_name?: string;
  title: string;
  description: string;
  category: string;
  location: string;
  urgency: 'Low' | 'Medium' | 'High';
  datetime: string;
  status: 'open' | 'accepted' | 'completed';
  created_at: string;
}

export interface Service {
  id: number;
  user_id: number;
  user_name?: string;
  title: string;
  description: string;
  category: string;
  availability_days: string;
  availability_time: string;
  location: string;
  price?: number;
  created_at: string;
}

export interface Message {
  id: number;
  sender_id: number;
  receiver_id: number;
  content: string;
  timestamp: string;
}

export const CATEGORIES = [
  "Grocery Pickup",
  "Elderly Assistance",
  "Tutoring",
  "Home Repairs",
  "Medical Help",
  "Pet Care",
  "Event Support",
  "Transportation",
  "Others"
];
