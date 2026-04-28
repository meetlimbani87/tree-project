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
}

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  isAuthenticated: boolean;
  /** Change password after verifying the current one — returns false if currentPw is wrong */
  changeAdminPasswordWithCurrent: (currentPw: string, newPw: string) => boolean;
  /** Change password directly (call only after OTP has been verified by the backend) */
  changeAdminPassword: (newPassword: string) => void;
  userLogin: (identifier: string, password: string) => boolean;
  userSignup: (username: string, email: string, password: string, extraData?: any) => boolean;
  logout: () => void;
  markEmailVerified: (email: string) => void;
  isEmailVerified: (email: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('tree_design_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [registeredUsers, setRegisteredUsers] = useState<any[]>(() => {
    const saved = localStorage.getItem('tree_design_all_users');
    return saved ? JSON.parse(saved) : [];
  });

  const [adminPassword, setAdminPassword] = useState(() => {
    return localStorage.getItem('tree_design_admin_pw') || 'admin123';
  });

  // ── Password helpers ───────────────────────────────────────────────────────

  /** Requires the correct current password before setting a new one */
  const changeAdminPasswordWithCurrent = (currentPw: string, newPw: string): boolean => {
    if (currentPw !== adminPassword) return false;
    setAdminPassword(newPw);
    localStorage.setItem('tree_design_admin_pw', newPw);
    return true;
  };

  /** Directly set a new password — use only after backend OTP verification */
  const changeAdminPassword = (newPassword: string): void => {
    setAdminPassword(newPassword);
    localStorage.setItem('tree_design_admin_pw', newPassword);
  };

  // ── Email verification helpers ─────────────────────────────────────────────

  const markEmailVerified = (email: string): void => {
    addVerifiedEmail(email);
  };

  const isEmailVerified = (email: string): boolean => {
    return checkEmailVerified(email);
  };

  // ── Auth ───────────────────────────────────────────────────────────────────

  const userLogin = (identifier: string, password: string): boolean => {
    if (identifier === 'admin' || identifier === 'admin@treedesign.com') {
      if (password === adminPassword) {
        const adminUser: User = {
          id: 'admin',
          username: 'Administrator',
          email: 'admin@treedesign.com',
          role: 'admin',
        };
        setUser(adminUser);
        localStorage.setItem('tree_design_user', JSON.stringify(adminUser));
        return true;
      }
      return false;
    }

    const foundUser = registeredUsers.find(
      (u) => (u.email === identifier || u.username === identifier) && u.password === password
    );
    if (foundUser) {
      const authUser: User = {
        id: foundUser.id,
        username: foundUser.username,
        email: foundUser.email,
        role: 'customer',
        companyName: foundUser.companyName,
        phone: foundUser.phone,
        businessType: foundUser.businessType,
      };
      setUser(authUser);
      localStorage.setItem('tree_design_user', JSON.stringify(authUser));
      return true;
    }
    return false;
  };

  const userSignup = (username: string, email: string, password: string, extraData: any = {}): boolean => {
    if (username.toLowerCase() === 'admin' || email.toLowerCase() === 'admin@treedesign.com') return false;
    if (registeredUsers.some((u) => u.email === email || u.username === username)) return false;

    const newUser = {
      id: Math.random().toString(36).substr(2, 9),
      username,
      email,
      password,
      ...extraData,
    };
    const updatedUsers = [...registeredUsers, newUser];
    setRegisteredUsers(updatedUsers);
    localStorage.setItem('tree_design_all_users', JSON.stringify(updatedUsers));

    const authUser: User = {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      role: 'customer',
      companyName: extraData.companyName,
      phone: extraData.phone,
      businessType: extraData.businessType,
    };
    setUser(authUser);
    localStorage.setItem('tree_design_user', JSON.stringify(authUser));
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('tree_design_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin: user?.role === 'admin',
        isAuthenticated: !!user,
        changeAdminPasswordWithCurrent,
        changeAdminPassword,
        userLogin,
        userSignup,
        logout,
        markEmailVerified,
        isEmailVerified,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
