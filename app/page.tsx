"use client";

import { XCStringsEditor } from "./components/XCStringsEditor";
import { LoginForm } from "./components/Auth/LoginForm";
import { UserMenu } from "./components/Auth/UserMenu";
import { ThemeToggle } from "./components/ThemeToggle";
import { ExportButton } from "./components/ExportButton";
import { RoleGuard } from "./components/Auth/RoleGuard";
import { useAuth } from "./contexts/AuthContext";
import { Languages } from "lucide-react";
import Image from "next/image";

export default function Home() {
  const { isSignedIn, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div
        className="
          flex
          min-h-screen
          items-center justify-center
        "
      >
        <div
          className="
            text-center
          "
        >
          <div
            className="
              h-8 w-8
              mx-auto
              rounded-full border-b-2 border-primary
              animate-spin
            "
          ></div>
          <p
            className="
              mt-2
              text-sm text-muted-foreground
            "
          >
            Loading...
          </p>
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return <LoginForm />;
  }

  return (
    <div
      className="
        min-h-screen
      "
    >
      <header
        className="
          z-50
          bg-background/95
          border-b border-border
          sticky top-0 backdrop-blur supports-[backdrop-filter]:bg-background/80
        "
      >
        <div
          className="
            container
            mx-auto p-4
            sm:px-6
            lg:px-8
          "
        >
          <div
            className="
              flex
              justify-between items-center
            "
          >
            <div
              className="
                flex
                space-x-2
                items-center
              "
            >
              <Image
                src="/Folderly.png"
                alt="Folderly Logo"
                width={40}
                height={40}
                className="
                  object-contain
                "
              />
              <h1
                className="
                  text-2xl font-semibold
                "
              >
                Folderly Translate
              </h1>
            </div>
            
            <div
              className="
                flex
                items-center gap-2
              "
            >
              <ThemeToggle />
              <UserMenu />
            </div>
          </div>
        </div>
      </header>

      <main
        className="
          container
          mx-auto px-4 py-8
          sm:px-6
          lg:px-8
        "
      >
        <XCStringsEditor />
      </main>
    </div>
  );
}
