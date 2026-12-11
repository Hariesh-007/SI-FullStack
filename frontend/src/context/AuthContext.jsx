import { createContext, useContext, useState } from 'react';
import API from '../api/axiosConfig';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('si_gemini_user');
    return saved ? JSON.parse(saved) : null;
  });

  const login = async (email, password, role) => {
    const { data } = await API.post('/auth/login', { email, password, role });
    localStorage.setItem('si_gemini_user', JSON.stringify(data));
    setUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('si_gemini_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);