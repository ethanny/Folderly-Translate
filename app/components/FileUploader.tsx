"use client";

import { useRef, useState } from "react";
import { XCStringsData } from "./XCStringsEditor";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Upload,
  FileText,
  Loader2,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";

interface FileUploaderProps {
  onFileUpload: (data: XCStringsData, fileName: string) => void;
  isLoading: boolean;
}

// Parse an Android strings.xml file into XCStringsData
function parseStringsXml(xmlText: string): XCStringsData {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, "application/xml");

  // Check for XML parse errors
  const parseError = doc.querySelector("parsererror");
  if (parseError) {
    throw new Error(
      `Invalid XML: ${parseError.textContent?.slice(0, 200) || "parse error"}`,
    );
  }

  const resources = doc.querySelector("resources");
  if (!resources) {
    throw new Error(
      'Invalid strings.xml: missing <resources> root element',
    );
  }

  const strings: XCStringsData["strings"] = {};

  // Process <string name="key">value</string> elements
  const stringElements = resources.querySelectorAll("string");
  stringElements.forEach((el) => {
    const name = el.getAttribute("name");
    if (!name) return;

    // Get the text content, unescaping XML entities automatically via DOM
    const value = el.textContent || "";

    const translatable = el.getAttribute("translatable");

    strings[name] = {
      shouldTranslate: translatable === "false" ? false : true,
      // The value becomes the "en" localization (source language)
      localizations: {
        en: {
          stringUnit: {
            state: "translated",
            value,
          },
        },
      },
    };
  });

  if (Object.keys(strings).length === 0) {
    throw new Error(
      "No <string> entries found in the XML. Please check the file format.",
    );
  }

  return {
    version: "1.0",
    sourceLanguage: "en",
    strings,
  };
}

const SUPPORTED_EXTENSIONS = [".xcstrings", ".xml"];

function isSupported(fileName: string): boolean {
  return SUPPORTED_EXTENSIONS.some((ext) =>
    fileName.toLowerCase().endsWith(ext),
  );
}

export function FileUploader({ onFileUpload, isLoading }: FileUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragState, setDragState] = useState<
    "idle" | "dragOver" | "validFile" | "invalidFile"
  >("idle");

  const handleFileSelect = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!isSupported(file.name)) {
      alert("Please select a valid .xcstrings or strings.xml file");
      return;
    }

    try {
      const text = await file.text();

      let data: XCStringsData;

      if (file.name.toLowerCase().endsWith(".xcstrings")) {
        // Parse as XCStrings JSON
        data = JSON.parse(text) as XCStringsData;

        if (!data.sourceLanguage || !data.strings) {
          throw new Error("Invalid XCStrings file format");
        }

        if (!data.version) {
          data.version = "1.0";
        }
      } else {
        // Parse as Android strings.xml
        data = parseStringsXml(text);
      }

      onFileUpload(data, file.name);
    } catch (error) {
      console.error("Error parsing file:", error);
      const message =
        error instanceof Error
          ? error.message
          : typeof error === "string"
            ? error
            : "Unknown error";
      alert(
        `Error parsing file.\n\nDetails: ${message}\n\nPlease check that the file is valid and follows the expected schema.`,
      );
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragState("idle");

    const file = event.dataTransfer.files[0];

    if (file && isSupported(file.name)) {
      // Simulate file input change
      const dt = new DataTransfer();
      dt.items.add(file);
      if (fileInputRef.current) {
        fileInputRef.current.files = dt.files;
        fileInputRef.current.dispatchEvent(
          new Event("change", { bubbles: true }),
        );
      }
    } else {
      alert("Please drop a valid .xcstrings or strings.xml file");
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    // Check if we have files being dragged
    const hasFiles = event.dataTransfer.types.includes("Files");
    if (hasFiles) {
      const file = event.dataTransfer.items[0];
      if (file && file.type === "" && file.kind === "file") {
        // We can't fully validate the extension during dragOver due to security,
        // but we can show a generic "file over" state
        setDragState("dragOver");
      }
    }
  };

  const handleDragEnter = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragState("dragOver");
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    // Only set to idle if we're leaving the drop zone entirely
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX;
    const y = event.clientY;

    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      setDragState("idle");
    }
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      className={`
        p-8
        text-center
        border-2 border-dashed rounded-md
        transition-all
        duration-200 ease-in-out
        ${
        dragState === "idle"
        ? "border-muted-foreground/25 hover:border-muted-foreground/50 hover:bg-muted/30"
        : dragState === "dragOver"
        ? "border-primary bg-primary/5 scale-[1.02] shadow-lg"
        : dragState === "validFile"
        ? "border-green-500 bg-green-500/5 scale-[1.02] shadow-lg"
        : "border-destructive bg-destructive/5 scale-[1.02] shadow-lg"
        }
      `}
    >
      <div
        className="
          space-y-4
        "
      >
        <div
          className={`
            transition-colors
            duration-200
            ${
            dragState === "idle"
            ? "text-muted-foreground"
            : dragState === "dragOver"
            ? "text-blue-500"
            : dragState === "validFile"
            ? "text-green-500"
            : "text-red-500"
            }
          `}
        >
          {dragState === "idle" && (
            <Upload
              className="
                h-12 w-12
                mx-auto
                transition-transform
                duration-200
              "
            />
          )}
          {dragState === "dragOver" && (
            <Upload
              className="
                h-12 w-12
                mx-auto
                transition-transform animate-bounce
                duration-200
              "
            />
          )}
          {dragState === "validFile" && (
            <CheckCircle
              className="
                h-12 w-12
                mx-auto
                transition-transform
                duration-200
              "
            />
          )}
          {dragState === "invalidFile" && (
            <AlertTriangle
              className="
                h-12 w-12
                mx-auto
                transition-transform
                duration-200
              "
            />
          )}
        </div>

        <div>
          <p
            className={`
              text-md
              transition-colors
              duration-200
              ${
              dragState === "dragOver"
              ? "text-blue-700 font-medium"
              : dragState === "validFile"
              ? "text-green-700 font-medium"
              : dragState === "invalidFile"
              ? "text-red-700 font-medium"
              : ""
              }
            `}
          >
            {dragState === "dragOver" &&
              "Release to upload your localization file"}
            {dragState === "validFile" &&
              "Perfect! Valid localization file detected"}
            {dragState === "invalidFile" &&
              "Invalid file type - .xcstrings or .xml files only"}
            {dragState === "idle" && (
              <>
                Drop your localization file here or
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isLoading}
                  className="
                    h-auto
                    ml-2
                  "
                >
                  browse
                </Button>
              </>
            )}
          </p>
          {dragState === "idle" && (
            <p
              className="
                mt-2
                text-sm text-muted-foreground
              "
            >
              Supports .xcstrings (iOS/Xcode) and strings.xml (Android)
            </p>
          )}
        </div>

        {isLoading && (
          <div
            className="
              flex
              items-center justify-center gap-2
            "
          >
            <Loader2
              className="
                h-4 w-4
                animate-spin
              "
            />
            <span
              className="
                text-sm
              "
            >
              Processing file...
            </span>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".xcstrings,.xml"
        onChange={handleFileSelect}
        disabled={isLoading}
        className="
          hidden
        "
      />
    </div>
  );
}
