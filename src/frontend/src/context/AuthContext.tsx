import {
  type ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

export interface MockUser {
  name: string;
  email: string;
  contact: string;
  address: string;
}

interface AuthContextType {
  user: MockUser | null;
  login: (
    email: string,
    password: string,
  ) => { success: boolean; error?: string };
  register: (user: MockUser & { password: string }) => {
    success: boolean;
    error?: string;
  };
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = "yatrika_users";
const SESSION_KEY = "yatrika_session";

function getUsers(): Record<string, MockUser & { password: string }> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MockUser | null>(() => {
    try {
      const session = localStorage.getItem(SESSION_KEY);
      return session ? JSON.parse(session) : null;
    } catch {
      return null;
    }
  });

  const login = (email: string, password: string) => {
    const users = getUsers();
    const found = users[email.toLowerCase()];
    if (!found)
      return {
        success: false,
        error: "No account found with this email. Please register first.",
      };
    if (found.password !== password)
      return { success: false, error: "Incorrect password. Please try again." };
    const { password: _pw, ...userData } = found;
    setUser(userData);
    localStorage.setItem(SESSION_KEY, JSON.stringify(userData));
    return { success: true };
  };

  const register = (data: MockUser & { password: string }) => {
    const users = getUsers();
    const key = data.email.toLowerCase();
    if (users[key])
      return {
        success: false,
        error: "An account with this email already exists. Please login.",
      };
    users[key] = data;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
    const { password: _pw, ...userData } = data;
    setUser(userData);
    localStorage.setItem(SESSION_KEY, JSON.stringify(userData));
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
