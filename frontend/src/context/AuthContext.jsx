import { createContext, useCallback, useContext, useEffect, useState } from "react";
import apiClient, {
  getStoredSession,
  SESSION_STORAGE_KEY
} from "../api/apiClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(getStoredSession);

  const clearSession = useCallback(() => {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    setSession(null);
  }, []);

  useEffect(() => {
    if (!session?.token) {
      return;
    }

    let cancelled = false;
    apiClient.get("/auth/me").catch((err) => {
      if (!cancelled && err?.response?.status === 401) {
        clearSession();
      }
    });

    return () => {
      cancelled = true;
    };
  }, [session?.token, clearSession]);

  const login = async (email, password) => {
    try {
      const response = await apiClient.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password
      });

      const nextSession = {
        token: response.data.token,
        user: response.data.user
      };

      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
      setSession(nextSession);

      return { success: true, user: nextSession.user };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        (err?.response
          ? "Invalid email or password"
          : "Unable to connect to the server. Please make sure the backend is running.");
      return { success: false, error: message };
    }
  };

  const signup = async ({ name, email, password }) => {
    try {
      await apiClient.post("/auth/signup", {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password
      });
      return { success: true };
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        (err?.response
          ? "Signup failed. Please check your details."
          : "Unable to connect to the server. Please make sure the backend is running.");
      return { success: false, error: message };
    }
  };

  const logout = () => {
    const activeToken = session?.token;
    clearSession();
    if (activeToken) {
      apiClient
        .post("/auth/logout", null, {
          headers: { Authorization: `Bearer ${activeToken}` }
        })
        .catch(() => {});
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user: session?.user || null,
        token: session?.token || null,
        isAuthenticated: Boolean(session?.token && session?.user),
        login,
        signup,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
