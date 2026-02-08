"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { db } from "../../lib/instant";

export type UserRole = "admin" | "translator";

export interface User {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isSignedIn: boolean;
  signInWithMagicCode: (code: string, email: string) => Promise<void>;
  signOut: () => Promise<void>;
  sendMagicCode: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const { isLoading: authLoading, user: authUser, error } = db.useAuth();
  const { data: userData } = db.useQuery({
    users: {
      $: {
        where: {
          email: authUser?.email,
        },
      },
    },
  });

  useEffect(() => {
    if (!authLoading) {
      if (authUser && userData?.users?.[0]) {
        const dbUser = userData.users[0];
        console.log("Debug - Auth User:", authUser);
        console.log("Debug - DB User:", dbUser);
        console.log("Debug - User Role:", dbUser.role);
        setUser({
          id: dbUser.id,
          email: dbUser.email,
          name: dbUser.name,
          role: dbUser.role as UserRole,
          createdAt: new Date(dbUser.createdAt),
          updatedAt: new Date(dbUser.updatedAt),
        });
      } else {
        console.log("Debug - No user found:", { authUser, userData });
        setUser(null);
      }
      setIsLoading(false);
    }
  }, [authLoading, authUser, userData]);

  const sendMagicCode = async (email: string) => {
    try {
      console.log("Attempting to send magic code to:", email);
      const result = await db.auth.sendMagicCode({ email });
      console.log("Magic code send result:", result);
    } catch (error) {
      console.error("Failed to send magic code:", error);
      console.error("Error type:", typeof error);
      console.error("Error details:", JSON.stringify(error, null, 2));
      throw error;
    }
  };

  const signInWithMagicCode = async (code: string, email: string) => {
    try {
      console.log(
        "Attempting to sign in with code:",
        code,
        "and email:",
        email,
      );
      // InstantDB magic code auth - pass both code and email
      await db.auth.signInWithMagicCode({ code, email });
      console.log("Sign in successful");
    } catch (error) {
      console.error("Failed to sign in with magic code:", error);
      // Log more details about the error
      console.error("Error details:", error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await db.auth.signOut();
      setUser(null);
    } catch (error) {
      console.error("Failed to sign out:", error);
      throw error;
    }
  };

  const isSignedIn = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isSignedIn,
        signInWithMagicCode,
        signOut,
        sendMagicCode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
