export interface User {
  id: string;
  firstName: string;
  lastName: string;
  age: number;
  email: string;
  countryCode: string;
  phone: string;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  age: number;
  email: string;
  countryCode: string;
  phone: string;
  password: string;
}
