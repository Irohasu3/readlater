"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useToast } from "@/hooks/use-toast";

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Bookmark {
  id: string;
  title: string;
  url: string;
  description?: string;
  category?: string;
  createdAt: string;
}

interface AppContextType {
  user: User | null;
  bookmarks: Bookmark[];
  login: (user: User, token?: string) => void;
  logout: () => void;
  fetchBookmarks: () => Promise<void>;
  addBookmark: (data: Omit<Bookmark, "id" | "createdAt">) => Promise<void>;
  updateBookmark: (id: string, data: Partial<Bookmark>) => Promise<void>;
  deleteBookmark: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const { toast } = useToast();

  const getToken = () => localStorage.getItem("readlater_token");
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  // Load saved user + fetch bookmarks
  useEffect(() => {
    const savedUser = localStorage.getItem("readlater_user");
    if (savedUser) {
      const parsed: User = JSON.parse(savedUser);
      setUser(parsed);
      fetchBookmarks();
    }
  }, []);

  const login = (user: User, token?: string) => {
    setUser(user);
    localStorage.setItem("readlater_user", JSON.stringify(user));
    if (token) localStorage.setItem("readlater_token", token);

    toast({ title: "Welcome!", description: `Signed in as ${user.email}` });
  };

  const logout = () => {
    setUser(null);
    setBookmarks([]);
    localStorage.removeItem("readlater_user");
    localStorage.removeItem("readlater_token");

    toast({ title: "Signed out", description: "See you next time!" });
  };

  const fetchBookmarks = async () => {
    const token = getToken();
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/bookmarks`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setBookmarks(data);
    } catch (err) {
      console.error("Fetch bookmarks failed:", err);
    }
  };

  const addBookmark = async (data: Omit<Bookmark, "id" | "createdAt">) => {
    const token = getToken();
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/bookmarks`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data),
      });
      const newBookmark = await res.json();
      if (!res.ok) throw new Error();

      setBookmarks([newBookmark, ...bookmarks]);
      toast({ title: "Bookmark added!", description: "Saved to your collection." });
    } catch {
      toast({ title: "Error", description: "Failed to add bookmark.", variant: "destructive" });
    }
  };

  const updateBookmark = async (id: string, data: Partial<Bookmark>) => {
    const token = getToken();
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/bookmarks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data),
      });
      const updated = await res.json();
      if (!res.ok) throw new Error();

      setBookmarks(bookmarks.map((b) => (b.id === id ? { ...b, ...updated } : b)));
      toast({ title: "Bookmark updated", description: "Changes saved." });
    } catch {
      toast({ title: "Update failed", variant: "destructive" });
    }
  };

  const deleteBookmark = async (id: string) => {
    const token = getToken();
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/bookmarks/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();

      setBookmarks(bookmarks.filter((b) => b.id !== id));
      toast({ title: "Bookmark removed", variant: "destructive" });
    } catch {
      toast({ title: "Delete failed", description: "Try again later.", variant: "destructive" });
    }
  };

  return (
    <AppContext.Provider value={{ user, bookmarks, login, logout, fetchBookmarks, addBookmark, updateBookmark, deleteBookmark }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within an AppProvider");
  return context;
}
