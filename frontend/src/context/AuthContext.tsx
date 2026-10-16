import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import authApi from "../api/authApi";
import { queryClient } from "../lib/queryClient";
import { queryKeys } from "../lib/queryKeys";
import type {
  User,
  LoginCredentials,
  RegisterData,
  AuthResponse,
  AuthContextValue,
} from "../types";

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem("user");
    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
    // Évite d'afficher les données du compte précédent au prochain login
    queryClient.clear();
  };

  // Vérifier la session au démarrage si un token existe
  useEffect(() => {
    async function verifyToken() {
      const storedToken = localStorage.getItem("token");
      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        // fetchQuery mutualise les appels simultanés : en dev, StrictMode lance
        // cet effet deux fois mais une seule requête /auth/me part
        const data = await queryClient.fetchQuery({
          queryKey: queryKeys.auth.me,
          queryFn: authApi.getMe,
        });
        setUser(data.user);
        localStorage.setItem("user", JSON.stringify(data.user));
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : "Unknown error";
        console.warn("Session expirée ou invalide :", message);
        logout();
      } finally {
        setLoading(false);
      }
    }

    verifyToken();
  }, []);

  const login = async (
    credentials: LoginCredentials,
  ): Promise<AuthResponse> => {
    const data = await authApi.login(credentials);
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const register = async (userData: RegisterData): Promise<AuthResponse> => {
    const data = await authApi.register(userData);
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const updateUser = (userData: User) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const value: AuthContextValue = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    loading,
    login,
    register,
    updateUser,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export default AuthContext;
