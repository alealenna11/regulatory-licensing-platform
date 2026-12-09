
import api from './client';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: 'OPERATOR' | 'OFFICER' | 'ADMIN';
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'OPERATOR' | 'OFFICER' | 'ADMIN';
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: AuthUser;
  };
}

export const login = async (
  credentials: LoginCredentials
): Promise<AuthResponse> => {
  const response = await api.post('/auth/login', credentials);

  const authData: AuthResponse = response.data;

  localStorage.setItem('token', authData.data.token);
  localStorage.setItem('user', JSON.stringify(authData.data.user));

  return authData;
};

export const register = async (data: RegisterData) => {
  const response = await api.post('/auth/register', data);
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};
