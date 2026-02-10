"use client";

import React, { useState } from "react";
import { db } from "../../../lib/instant";
import { UserRole } from "../../contexts/AuthContext";
import { Badge } from "../../../components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { Shield, User } from "lucide-react";

export function UserManagement() {
  const [isUpdating, setIsUpdating] = useState<string | null>(null);

  const { data: usersData, isLoading } = db.useQuery({
    users: {},
  });

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    setIsUpdating(userId);
    try {
      await db.transact([
        db.tx.users[userId].update({
          role: newRole,
          updatedAt: new Date(),
        }),
      ]);
    } catch (error) {
      console.error("Failed to update user role:", error);
    } finally {
      setIsUpdating(null);
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "admin":
        return "destructive" as const;
      case "translator":
        return "secondary" as const;
      default:
        return "outline" as const;
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin":
        return (
          <Shield
            className="
              h-3 w-3
            "
          />
        );
      case "translator":
        return (
          <User
            className="
              h-3 w-3
            "
          />
        );
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div
        className="
          flex
          p-8
          items-center justify-center
        "
      >
        <div
          className="
            h-8 w-8
            rounded-full border-b-2 border-primary
            animate-spin
          "
        ></div>
      </div>
    );
  }

  const users = [...(usersData?.users || [])].sort((a, b) => {
    const roleOrder: Record<string, number> = { admin: 0, translator: 1 };
    const aOrder = roleOrder[a.role ?? ''] ?? 2;
    const bOrder = roleOrder[b.role ?? ''] ?? 2;
    return aOrder - bOrder;
  });

  return (
    <div>
      <div
        className="
          mb-4
        "
      >
        <p
          className="
            text-sm text-muted-foreground
          "
        >
          Manage user roles and permissions
        </p>
      </div>
      <div>
        {users.length === 0 ? (
          <div
            className="
              py-8
              text-center text-muted-foreground
            "
          >
            No users found
          </div>
        ) : (
          <div
            className="
              rounded-md border
            "
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  {/* <TableHead>Joined</TableHead> */}
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div
                        className="
                          flex flex-col
                        "
                      >
                        <div
                          className="
                            font-medium
                          "
                        >
                          {user.name || user.email || "Unnamed User"}
                        </div>
                        <div
                          className="
                            text-sm text-muted-foreground
                          "
                        >
                          {user.email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={getRoleBadgeVariant(user.role || "translator")}
                        className="
                          gap-1
                        "
                      >
                        {getRoleIcon(user.role || "translator")}
                        {user.role
                          ? user.role.charAt(0).toUpperCase() +
                            user.role.slice(1)
                          : "No Role"}
                      </Badge>
                    </TableCell>
                    {/* <TableCell
                      className="
                        text-sm text-muted-foreground
                      "
                    >
                      {new Date(user.createdAt).toLocaleDateString()}
                    </TableCell> */}
                    <TableCell>
                      <Select
                        value={user.role}
                        onValueChange={(value: UserRole) =>
                          handleRoleChange(user.id, value)
                        }
                        disabled={isUpdating === user.id}
                      >
                        <SelectTrigger
                          className="

                          "
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="translator">
                            <div
                              className="
                                flex
                                items-center gap-2
                              "
                            >
                              <User
                                className="
                                  h-3 w-3
                                "
                              />
                              Translator
                            </div>
                          </SelectItem>
                          <SelectItem value="admin">
                            <div
                              className="
                                flex
                                items-center gap-2
                              "
                            >
                              <Shield
                                className="
                                  h-3 w-3
                                "
                              />
                              Admin
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
