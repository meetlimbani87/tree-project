import React, { createContext, useContext, useState } from 'react';
import { addVerifiedEmail, isEmailVerified as checkEmailVerified } from '../utils/emailApi';

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'customer';
  companyName?: string;
  phone?: string;
  businessType?: string;
  lastNameChange?: string;
}

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  isAuthenticated: boolean;
  changeAdminPasswordWithCurrent: (currentPw: string, newPw: string) => boolean;
  changeAdminPassword: (newPassword: string) => void;
  changeUsername: (newName: string) => string | null;
  nameChangeCooldownDays: () => number;
  changeUserPasswordWithCurrent: (currentPw: string, newPw: string) => boolean;
  changeUserPassword: (newPw: string) => void;
  userLogin: (identifier: string, password: string) => boolean;
  userSignup: (username: string, email: string, password: string, extraData?: any) => boolean;
  logout: () => void;
  markEmailVerified: (email: string) => void;
  isEmailVerified: (email: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const NAME_CHANGE_DAYS = 14;

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try { return JSON.parse(localStorage.getItem('tree_design_user') || 'null'); } catch { return null; }
  });
  const [registeredUsers, setRegisteredUsers] = useState<any[]>(() => {
    try { return JSON.parse(localStorage.getItem('tree_design_all_users') || '[]'); } catch { return []; }
  });
  const [adminPassword, setAdminPassword] = useState(
    () => localStorage.getItem('tree_design_admin_pw') || 'admin123'
  );

  const persistUser  = (u: User) => { setUser(u); localStorage.setItem('tree_design_user', JSON.stringify(u)); };
  const persistUsers = (users: any[]) => { setRegisteredUsers(users); localStorage.setItem('tree_design_all_users', JSON.stringify(users)); };

  const changeAdminPasswordWithCurrent = (cur: string, nw: string): boolean => {
    if (cur !== adminPassword) return false;
    setAdminPassword(nw); localStorage.setItem('tree_design_admin_pw', nw); return true;
  };
  const changeAdminPassword = (nw: string) => { setAdminPassword(nw); localStorage.setItem('tree_design_admin_pw', nw); };

  const nameChangeCooldownDays = (): number => {
    if (!user?.lastNameChange) return 0;
    const diff = (Date.now() - new Date(user.lastNameChange).getTime()) / (86400000);
    const rem = NAME_CHANGE_DAYS - diff;
    return rem > 0 ? Math.ceil(rem) : 0;
  };

  const changeUsername = (newName: string): string | null => {
    if (!user || user.role === 'admin') return 'Not available for this account';
    if (!newName.trim() || newName.trim().length < 2) return 'Name must be at least 2 characters';
    const cd = nameChangeCooldownDays();
    if (cd > 0) return `Name can only be changed every ${NAME_CHANGE_DAYS} days. ${cd} day${cd > 1 ? 's' : ''} remaining.`;
    const now = new Date().toISOString();
    const updated: User = { ...user, username: newName.trim(), lastNameChange: now };
    persistUser(updated);
    persistUsers(registeredUsers.map((u) => u.id === user.id ? { ...u, username: newName.trim(), lastNameChange: now } : u));
    return null;
  };

  const changeUserPasswordWithCurrent = (cur: string, nw: string): boolean => {
    if (!user || user.role === 'admin') return false;
    const stored = registeredUsers.find((u) => u.id === user.id);
    if (!stored || stored.password !== cur) return false;
    persistUsers(registeredUsers.map((u) => u.id === user.id ? { ...u, password: nw } : u));
    return true;
  };

  const changeUserPassword = (nw: string) => {
    if (!user || user.role === 'admin') return;
    persistUsers(registeredUsers.map((u) => u.id === user.id ? { ...u, password: nw } : u));
  };

  const markEmailVerified = (email: string) => addVerifiedEmail(email);
  const isEmailVerified   = (email: string) => checkEmailVerified(email);

  const userLogin = (identifier: string, password: string): boolean => {
    if (identifier === 'admin' || identifier === 'admin@treedesign.com') {
      if (password !== adminPassword) return false;
      persistUser({ id: 'admin', username: 'Administrator', email: 'admin@treedesign.com', role: 'admin' });
      return true;
    }
    const found = registeredUsers.find((u) => (u.email === identifier || u.username === identifier) && u.password === password);
    if (!found) return false;
    persistUser({ id: found.id, username: found.username, email: found.email, role: 'customer', companyName: found.companyName, phone: found.phone, businessType: found.businessType, lastNameChange: found.lastNameChange });
    return true;
  };

  const userSignup = (username: string, email: string, password: string, extraData: any = {}): boolean => {
    if (username.toLowerCase() === 'admin' || email.toLowerCase() === 'admin@treedesign.com') return false;
    if (registeredUsers.some((u) => u.email === email || u.username === username)) return false;
    const newUser = { id: Math.random().toString(36).substr(2, 9), username, email, password, ...extraData };
    persistUsers([...registeredUsers, newUser]);
    persistUser({ id: newUser.id, username, email, role: 'customer', companyName: extraData.companyName, phone: extraData.phone, businessType: extraData.businessType });
    return true;
  };

  const logout = () => { setUser(null); localStorage.removeItem('tree_design_user'); };

  return (
    <AuthContext.Provider value={{
      user, isAdmin: user?.role === 'admin', isAuthenticated: !!user,
      changeAdminPasswordWithCurrent, changeAdminPassword,
      changeUsername, nameChangeCooldownDays,
      changeUserPasswordWithCurrent, changeUserPassword,
      userLogin, userSignup, logout, markEmailVerified, isEmailVerified,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
