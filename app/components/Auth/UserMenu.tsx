"use client";

import React, { useState } from "react";
import { Button } from "../../../components/ui/button";
import { Badge } from "../../../components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../../components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "../../contexts/AuthContext";
import { LogOut, Settings, Shield, User, Users } from "lucide-react";
import { UserManagement } from "../Admin/UserManagement";
import { Input } from "../../../components/ui/input";
import { db } from "../../../lib/instant";

interface User {
  id: string;
  email: string;
  name?: string;
  role: string;
  createdAt: Date;
  updatedAt: Date;
}

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User;
}

function SettingsDialog({ open, onOpenChange, user }: SettingsDialogProps) {
  const [name, setName] = useState(user.name || "");
  const [isLoading, setIsLoading] = useState(false);

  // Update name when user prop changes
  React.useEffect(() => {
    setName(user.name || "");
  }, [user.name]);

  const handleSave = async () => {
    if (name.trim() === user.name) {
      onOpenChange(false);
      return;
    }

    setIsLoading(true);
    try {
      await db.transact([
        db.tx.users[user.id].update({
          name: name.trim(),
          updatedAt: new Date(),
        }),
      ]);
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to update user name:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent
        className="
          max-w-md
        "
      >
        <AlertDialogHeader>
          <AlertDialogTitle
            className="
              flex
              items-center gap-2
            "
          >
            <Settings
              className="
                h-5 w-5
              "
            />
            Settings
          </AlertDialogTitle>
        </AlertDialogHeader>
        <div
          className="
            space-y-4 py-4
          "
        >
          <div
            className="
              space-y-2
            "
          >
            <label
              htmlFor="name"
              className="
                text-sm font-medium
              "
            >
              Display Name
            </label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              disabled={isLoading}
            />
          </div>
          <div
            className="
              space-y-2
            "
          >
            <label
              className="
                text-sm font-medium
              "
            >
              Email
            </label>
            <Input value={user.email} disabled />
          </div>
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleSave} disabled={isLoading}>
            {isLoading ? "Saving..." : "Save"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function UserMenu() {
  const { user, signOut } = useAuth();
  const [showUserManagement, setShowUserManagement] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  if (!user) return null;

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error("Failed to sign out:", error);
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
      default:
        return null;
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="secondary"
          className="
            h-8 w-8
            rounded-full
            relative
          "
        >
          <User
            className="
              h-4 w-4
            "
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        forceMount
        className="
          w-56
        "
      >
        <DropdownMenuLabel
          className="
            font-normal
          "
        >
          <div
            className="
              flex flex-col
              space-y-1
            "
          >
            <p
              className="
                text-sm font-medium leading-none
              "
            >
              {user.name || user.email || "User"}
            </p>
            <p
              className="
                text-xs leading-none text-muted-foreground
              "
            >
              {user.email}
            </p>
            <div
              className="
                flex
                mt-2
                items-center gap-1
              "
            >
              <Badge
                variant={getRoleBadgeVariant(user.role)}
                className="
                  text-xs
                "
              >
                {getRoleIcon(user.role)}
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
              </Badge>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => setShowSettings(true)}>
          <Settings
            className="
              h-4 w-4
              mr-2
            "
          />
          <span>Settings</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {user.role === "admin" && (
          <>
            <DropdownMenuItem onClick={() => setShowUserManagement(true)}>
              <Users
                className="
                  h-4 w-4
                  mr-2
                "
              />
              <span>User Management</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem onClick={handleSignOut}>
          <LogOut
            className="
              h-4 w-4
              mr-2
            "
          />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>

      <Dialog open={showUserManagement} onOpenChange={setShowUserManagement}>
        <DialogContent
          className="
            overflow-y-auto
            max-w-4xl max-h-[80vh] w-[90vw]
          "
        >
          <DialogHeader>
            <DialogTitle
              className="
                flex
                items-center gap-2
              "
            >
              <Users
                className="
                  h-5 w-5
                "
              />
              User Management
            </DialogTitle>
          </DialogHeader>
          <UserManagement />
        </DialogContent>
      </Dialog>

      <SettingsDialog
        open={showSettings}
        onOpenChange={setShowSettings}
        user={user}
      />
    </DropdownMenu>
  );
}
