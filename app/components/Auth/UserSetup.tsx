"use client";

import React, { useEffect } from "react";
import { db, id } from "../../../lib/instant";
import { useAuth, UserRole } from "../../contexts/AuthContext";

interface UserSetupProps {
  children: React.ReactNode;
}

export function UserSetup({ children }: UserSetupProps) {
  const { user: authUser } = db.useAuth();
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
    const createUserProfile = async () => {
      if (authUser && !userData?.users?.length) {
        // User is authenticated but doesn't have a profile in our database
        // Create a profile with default role 'translator'
        try {
          await db.transact([
            db.tx.users[id()].update({
              email: authUser.email,
              name: authUser.email.split("@")[0], // Use part before @ as default name
              role: "translator" as UserRole,
              createdAt: new Date(),
              updatedAt: new Date(),
            }),
          ]);
        } catch (error) {
          console.error("Failed to create user profile:", error);
        }
      }
    };

    createUserProfile();
  }, [authUser, userData]);

  return <>{children}</>;
}
