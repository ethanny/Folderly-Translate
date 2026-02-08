"use client";

import { Moon, Sun, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "../contexts/ThemeContext";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon">
          <Sun
            className="
              h-[1.2rem] w-[1.2rem]
              transition-all
              rotate-0 scale-100 dark:-rotate-90 dark:scale-0
            "
          />
          <Moon
            className="
              h-[1.2rem] w-[1.2rem]
              transition-all
              absolute rotate-90 scale-0 dark:rotate-0 dark:scale-100
            "
          />
          <span
            className="
              sr-only
            "
          >
            Toggle theme
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme("light")}>
          <Sun
            className="
              h-4 w-4
              mr-2
            "
          />
          <span>Light</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>
          <Moon
            className="
              h-4 w-4
              mr-2
            "
          />
          <span>Dark</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>
          <Monitor
            className="
              h-4 w-4
              mr-2
            "
          />
          <span>System</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
