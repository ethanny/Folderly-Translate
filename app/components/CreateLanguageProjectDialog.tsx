"use client";

import React, { useState } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from "../../components/ui/alert-dialog";
import { Input } from "../../components/ui/input";
import { Globe } from "lucide-react";
import { Label } from "@/components/ui/label";

interface CreateLanguageProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateProject: (name: string, languageCode: string, color: string) => void;
  isLoading: boolean;
  availableLanguages?: string[];
}

export function CreateLanguageProjectDialog({
  open,
  onOpenChange,
  onCreateProject,
  isLoading,
  availableLanguages = [],
}: CreateLanguageProjectDialogProps) {
  const [projectName, setProjectName] = useState("");
  const [languageCode, setLanguageCode] = useState("");
  const [selectedColor, setSelectedColor] = useState("#3b82f6");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (projectName.trim() && languageCode.trim()) {
      onCreateProject(projectName.trim(), languageCode.trim(), selectedColor);
      // Reset form
      setProjectName("");
      setLanguageCode("");
      setSelectedColor("#3b82f6");
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    // Reset form when closing
    setProjectName("");
    setLanguageCode("");
    setSelectedColor("#3b82f6");
  };

  return (
    <AlertDialog open={open} onOpenChange={handleClose}>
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
            <Globe
              className="
                h-5 w-5
              "
            />
            New Localization Project
          </AlertDialogTitle>
          <AlertDialogDescription>
            Create a new localization project using the uploaded string keys.
          </AlertDialogDescription>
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
            <Label htmlFor="project-name">Project Name</Label>
            <Input
              id="project-name"
              placeholder="e.g., Spanish Translation"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          <div
            className="
              space-y-2
            "
          >
            <Label htmlFor="language-code">Language Code</Label>
            <Input
              id="language-code"
              placeholder="e.g., es, fr, de, ja, fil-PH"
              value={languageCode}
              onChange={(e) => setLanguageCode(e.target.value)}
              disabled={isLoading}
              required
            />
            <p
              className="
                text-xs text-gray-500
              "
            >
              Use standard language codes like 'es' for Spanish, 'fil-PH' for
              Filipino Philippines, etc.
              {availableLanguages.length > 0 && (
                <>
                  <br />
                  <strong>Available in uploaded file:</strong>{" "}
                  {availableLanguages.join(", ")}
                </>
              )}
            </p>
          </div>

          <div
            className="
              space-y-2
            "
          >
            <Label htmlFor="project-color">Project Color</Label>
            <div
              className="
                flex
                space-x-2
                items-center
              "
            >
              <Input
                id="project-color"
                type="color"
                value={selectedColor}
                onChange={(e) => setSelectedColor(e.target.value)}
                disabled={isLoading}
                className="
                  w-16 h-9
                  p-1
                  rounded
                "
              />
              <Input
                value={selectedColor}
                onChange={(e) => setSelectedColor(e.target.value)}
                disabled={isLoading}
                placeholder="#3b82f6"
                className="
                  flex-1
                "
              />
            </div>
          </div>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleClose} disabled={isLoading}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleSubmit}
            disabled={isLoading || !projectName.trim() || !languageCode.trim()}
          >
            {isLoading ? "Creating..." : "Create Project"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
