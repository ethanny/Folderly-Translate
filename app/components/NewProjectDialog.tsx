"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../../components/ui/dialog";
import { FileUploader } from "./FileUploader";
import { XCStringsData } from "./XCStringsEditor";
import { FileText } from "lucide-react";

interface NewProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onFileUpload: (data: XCStringsData, fileName: string) => void;
  isLoading: boolean;
  hasExistingBaseFile?: boolean;
  existingBaseFileName?: string;
}

export function NewProjectDialog({
  open,
  onOpenChange,
  onFileUpload,
  isLoading,
  hasExistingBaseFile = false,
  existingBaseFileName,
}: NewProjectDialogProps) {
  const handleFileUpload = (data: XCStringsData, fileName: string) => {
    onFileUpload(data, fileName);
    // Close dialog after successful upload
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="
          max-w-2xl
        "
      >
        <DialogHeader>
          <DialogTitle
            className="
              flex flex-row
              items-center gap-2
            "
          >
            <FileText
              className="
                h-5 w-5
              "
            />
            {hasExistingBaseFile
              ? "Update Localization File"
              : "Upload Localization File"}
          </DialogTitle>
          <DialogDescription>
            {hasExistingBaseFile && existingBaseFileName ? (
              <>
                You already have a base file named "{existingBaseFileName}".
                Uploading a new file will replace your existing base file and
                update all translations.
              </>
            ) : (
              "Drop your .xcstrings file here or browse to select one"
            )}
          </DialogDescription>
        </DialogHeader>
        <FileUploader onFileUpload={handleFileUpload} isLoading={isLoading} />
      </DialogContent>
    </Dialog>
  );
}
