import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { io } from "socket.io-client";
import { API_BASE_URL, authApi, profileApi } from "../services/api";
import { useToast } from "./ToastContext";

const AuthContext = createContext({
  user: null,
  loading: true,
  isAuthenticated: false,
  notifications: [],
  unreadCount: 0,
  refreshProfile: async () => null,
  setUser: () => {},
  logout: () => {},
  markNotificationRead: () => {},
  clearNotifications: () => {},
  pushNotification: () => {},
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const { showToast } = useToast();

  const pushNotification = useCallback((n) => {
    const item = {
      ...n,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      read: false,
    };
    setNotifications((prev) => [item, ...prev]);
  }, []);

  const refreshProfile = useCallback(async () => {
    localStorage.removeItem("hirenfix_demo_mode");
    localStorage.removeItem("hirenfix_demo_role");

    try {
      const data = await profileApi.getProfile();
      setUser(data);
      return data;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  useEffect(() => {
    if (!user) return;

    const socketUrl = API_BASE_URL || window.location.origin;
    const socket = io(socketUrl, {
      withCredentials: true,
      transports: ["websocket", "polling"],
    });

    socket.on("connect", () => {
      socket.emit("register", user._id);
    });

    socket.on("notification", (payload) => {
      const msg = payload?.message || "New activity update";
      pushNotification({
        type: payload?.type || "booking_update",
        message: msg,
        meta: payload?.meta,
      });
      showToast(msg, "info");
    });

    return () => {
      socket.disconnect();
    };
  }, [user?._id, pushNotification, showToast]);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear local session state even if network request fails
    }
    setUser(null);
    setNotifications([]);
    showToast("Signed out of your session", "info");
  }, [showToast]);

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        notifications,
        unreadCount,
        refreshProfile,
        setUser,
        logout,
        markNotificationRead,
        clearNotifications,
        pushNotification,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
