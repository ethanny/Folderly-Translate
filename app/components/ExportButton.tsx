"use client";

import { useEffect, useMemo, useState } from "react";
import { XCStringsData } from "./XCStringsEditor";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";
import { db } from "@/lib/instant";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from "../contexts/AuthContext";
import JSZip from "jszip";

export function ExportButton() {
  const { user } = useAuth();

  const [isExporting, setIsExporting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [selectedBaseFileId, setSelectedBaseFileId] = useState<string | null>(
    null,
  );
  const [exportFormats, setExportFormats] = useState<
    Array<"xcstrings" | "android">
  >(["xcstrings"]);

  // Fetch all projects with their translations and string keys
  const { data: allProjectsData, isLoading: allProjectsLoading } = db.useQuery({
    projects: {
      baseFile: {},
      translations: { stringKey: {} },
    },
  });

  // Fetch all base files so the user can choose which to export
  const { data: baseFilesData, isLoading: baseFilesLoading } = db.useQuery({
    baseFiles: {
      creator: {},
    },
  });

  const userBaseFiles = useMemo(
    () =>
      (baseFilesData?.baseFiles || []).filter(
        (bf: any) => bf?.creator?.id === user?.id,
      ),
    [baseFilesData, user],
  );

  // When the dialog opens, default to the first base file for this user
  useEffect(() => {
    if (isDialogOpen && !selectedBaseFileId && userBaseFiles.length > 0) {
      setSelectedBaseFileId(userBaseFiles[0].id);
    }
  }, [isDialogOpen, selectedBaseFileId, userBaseFiles]);

  const currentBaseFileId: string | null = selectedBaseFileId;

  // Base file string keys (including shouldTranslate flag) and base translations
  const { data: baseKeysData } = db.useQuery(
    currentBaseFileId
      ? {
          stringKeys: {
            $: { where: { "baseFile.id": currentBaseFileId } },
            baseTranslations: {},
            baseFile: {},
          },
        }
      : null,
  );

  const availableLanguages = useMemo(() => {
    const langs = (allProjectsData?.projects || [])
      .filter(
        (p: any) => !currentBaseFileId || p?.baseFile?.id === currentBaseFileId,
      )
      .map((p: any) => p.languageCode);
    return Array.from(new Set(langs)).filter(Boolean).sort();
  }, [allProjectsData, currentBaseFileId]);

  // Initialize selected languages when dialog opens or languages change
  const onOpenChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (open) {
      setSelectedLanguages((prev) => (prev.length ? prev : availableLanguages));
    }
  };

  const toggleLanguage = (lang: string) => {
    setSelectedLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang],
    );
  };

  const selectAll = () => setSelectedLanguages(availableLanguages);
  const clearAll = () => setSelectedLanguages([]);

  const generateXCStringsFile = (): XCStringsData => {
    if (!currentBaseFileId) {
      throw new Error("No base file selected for export.");
    }

    const strings: Record<string, any> = {};

    // Prefer base file's source language if available
    const sourceLanguage =
      baseKeysData?.stringKeys?.[0]?.baseFile?.sourceLanguage ||
      baseKeysData?.stringKeys?.[0]?.sourceLanguage ||
      "en";

    // Map of languageCode -> project entity
    const projectsByLanguage: Record<string, any[]> = {};
    (allProjectsData?.projects || [])
      .filter(
        (p: any) => !currentBaseFileId || p?.baseFile?.id === currentBaseFileId,
      )
      .forEach((p: any) => {
        if (!projectsByLanguage[p.languageCode])
          projectsByLanguage[p.languageCode] = [];
        projectsByLanguage[p.languageCode].push(p);
      });

    // Iterate through selected languages and merge translations by string key
    selectedLanguages.forEach((lang) => {
      const projectsForLang = projectsByLanguage[lang] || [];
      projectsForLang.forEach((proj: any) => {
        (proj.translations || []).forEach((t: any) => {
          if (!t?.stringKey) return;
          const key = t.stringKey.key;
          if (!strings[key]) {
            const entry: any = {};
            if (t.stringKey.comment) entry.comment = t.stringKey.comment;
            if (t.stringKey.shouldTranslate === false)
              entry.shouldTranslate = false;
            strings[key] = entry;
          }

          if (t.value && String(t.value).trim()) {
            if (!strings[key].localizations) strings[key].localizations = {};
            strings[key].localizations[lang] = {
              stringUnit: { state: t.state, value: t.value },
            };
          }
        });
      });
    });

    // Ensure all base keys are present (including don't-translate ones)
    (baseKeysData?.stringKeys || []).forEach((sk: any) => {
      const key = sk.key;
      if (!strings[key]) {
        const entry: any = {};
        if (sk.comment) entry.comment = sk.comment;
        if (sk.shouldTranslate === false) entry.shouldTranslate = false;
        strings[key] = entry;
      } else {
        if (sk.comment && !strings[key].comment)
          strings[key].comment = sk.comment;
        if (sk.shouldTranslate === false) strings[key].shouldTranslate = false;
      }

      // Optionally include base translations for selected languages when available
      if (Array.isArray(sk.baseTranslations)) {
        sk.baseTranslations.forEach((bt: any) => {
          const lang = bt.languageCode;
          if (!selectedLanguages.includes(lang)) return;
          if (!bt?.value || !String(bt.value).trim()) return;
          if (!strings[key].localizations) strings[key].localizations = {};
          if (!strings[key].localizations[lang]) {
            strings[key].localizations[lang] = {
              stringUnit: { state: bt.state, value: bt.value },
            };
          }
        });
      }
    });

    return { version: "1.0", sourceLanguage, strings };
  };

  // Build an Android strings.xml for a single language
  const buildAndroidStringsXml = (
    xcstringsData: XCStringsData,
    lang: string,
  ): string => {
    const isSourceLang = lang === (xcstringsData.sourceLanguage || "en");
    const lines: string[] = [];
    lines.push('<?xml version="1.0" encoding="utf-8"?>');
    lines.push("<resources>");

    Object.entries(xcstringsData.strings).forEach(
      ([key, value]: [string, any]) => {
        if (value?.shouldTranslate === false) return;

        let text: string | undefined;

        if (isSourceLang) {
          // For the source language, try the localization first, then fall back
          // to the key itself (in .xcstrings the key IS the English string)
          text =
            value?.localizations?.[lang]?.stringUnit?.value ??
            value?.localizations?.[lang]?.value ??
            key;
        } else {
          text =
            value?.localizations?.[lang]?.stringUnit?.value ??
            value?.localizations?.[lang]?.value;
        }

        if (!text || !String(text).trim()) return;

        // Escape the key for use in XML attribute (name="...")
        const escapedKey = key
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");

        // Escape the value for use in XML element text
        const escapedValue = String(text)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&apos;");

        lines.push(`  <string name="${escapedKey}">${escapedValue}</string>`);
      },
    );

    lines.push("</resources>");
    return lines.join("\n");
  };

  const downloadBlob = (blob: Blob, fileName: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const xcstringsData = generateXCStringsFile();
      const sourceLanguage = xcstringsData.sourceLanguage || "en";
      const hasXcstrings = exportFormats.includes("xcstrings");
      const hasAndroid = exportFormats.includes("android");

      // iOS only: download the file directly (no zip needed)
      if (hasXcstrings && !hasAndroid) {
        const xcstringsContent = JSON.stringify(xcstringsData, null, 2);
        const blob = new Blob([xcstringsContent], { type: "application/json" });
        downloadBlob(blob, "Localizable.xcstrings");
      } else {
        // Android only or both: produce a ZIP
        const zip = new JSZip();

        if (hasXcstrings) {
          const xcstringsContent = JSON.stringify(xcstringsData, null, 2);
          zip.file("iOS/Localizable.xcstrings", xcstringsContent);
        }

        if (hasAndroid) {
          const prefix = hasXcstrings ? "Android/" : "";

          // Default source-language file
          const defaultXml = buildAndroidStringsXml(
            xcstringsData,
            sourceLanguage,
          );
          zip.file(`${prefix}strings.xml`, defaultXml);

          // One file per additional selected language
          selectedLanguages.forEach((lang) => {
            if (lang === sourceLanguage) return;
            const xml = buildAndroidStringsXml(xcstringsData, lang);
            zip.file(`${prefix}strings-${lang}.xml`, xml);
          });
        }

        const zipBlob = await zip.generateAsync({ type: "blob" });
        const zipName =
          hasXcstrings && hasAndroid
            ? "localizations.zip"
            : "android-strings.zip";
        downloadBlob(zipBlob, zipName);
      }

      setIsDialogOpen(false);
    } catch (error) {
      console.error("Error exporting file:", error);
      alert("Error exporting file. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const isExportDisabled = baseFilesLoading || !userBaseFiles.length;

  return (
    <Dialog open={isDialogOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button
          disabled={isExportDisabled}
          variant="accent"
          size="sm"
          className="
            flex
            w-full
            items-center gap-2
            sm:w-auto
          "
        >
          {isExporting ? (
            <>
              <Loader2
                className="
                  h-4 w-4
                  animate-spin
                "
              />
              Exporting...
            </>
          ) : (
            <>
              <Download
                className="
                  h-4 w-4
                "
              />
              Export Localization
            </>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent
        className="
          max-w-lg
        "
      >
        <DialogHeader>
          <DialogTitle>Select base file, format, and languages</DialogTitle>
        </DialogHeader>
            <div
              className="
                space-y-4
              "
            >
          {baseFilesLoading ? (
            <div
              className="
                flex
                text-sm text-muted-foreground
                items-center gap-2
              "
            >
              <Loader2
                className="
                  h-4 w-4
                  animate-spin
                "
              />{" "}
              Loading base files...
            </div>
          ) : !userBaseFiles.length ? (
            <div
              className="
                text-sm text-muted-foreground
              "
            >
              No base file found. Upload an XCStrings file first.
            </div>
          ) : (
            <>
              {/* Base file selection */}
              <div
                className="
                  space-y-1
                "
              >
                <div
                  className="
                    text-xs font-medium text-muted-foreground
                  "
                >
                  Base file
                </div>
                <select
                  value={currentBaseFileId ?? ""}
                  onChange={(e) =>
                    setSelectedBaseFileId(e.target.value || null)
                  }
                  className="
                    w-full
                    rounded-md border border-input
                    bg-background px-3 py-2
                    text-sm shadow-sm
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-ring
                  "
                >
                  {userBaseFiles.map((bf: any) => (
                    <option key={bf.id} value={bf.id}>
                      {bf.fileName || bf.id}
                    </option>
                  ))}
                </select>
              </div>

              {/* Format selection, using same style as language tiles */}
              <div
                className="
                  space-y-2
                "
              >
                <div
                  className="
                    text-xs font-medium text-muted-foreground
                  "
                >
                  Formats
                </div>
                <div
                  className="
                    grid grid-cols-1
                    gap-2
                  "
                >
                  {[
                    {
                      id: "xcstrings" as const,
                      label: "Localizable.xcstrings (iOS/macOS)",
                    },
                    {
                      id: "android" as const,
                      label: "strings.xml (Android)",
                    },
                  ].map((format) => (
                    <label
                      key={format.id}
                      className="
                        flex
                        px-3 py-2
                        text-sm
                        border
                        items-center gap-2 rounded
                      "
                    >
                      <input
                        type="checkbox"
                        checked={exportFormats.includes(format.id)}
                        onChange={(e) => {
                          setExportFormats((prev) => {
                            if (e.target.checked) {
                              return Array.from(
                                new Set([...prev, format.id]),
                              ) as Array<"xcstrings" | "android">;
                            }
                            const next = prev.filter((f) => f !== format.id);
                            // Ensure at least one format is always selected
                            return (next.length
                              ? next
                              : ["xcstrings"]) as Array<"xcstrings" | "android">;
                          });
                        }}
                      />
                      <span>{format.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {allProjectsLoading ? (
                <div
                  className="
                    flex
                    text-sm text-muted-foreground
                    items-center gap-2
                  "
                >
                  <Loader2
                    className="
                      h-4 w-4
                      animate-spin
                    "
                  />{" "}
                  Loading languages...
                </div>
              ) : availableLanguages.length === 0 ? (
                <div
                  className="
                    text-sm text-muted-foreground
                  "
                >
                  No projects found. Create language projects first.
                </div>
              ) : (
                <>
                  <div
                    className="
                      text-xs font-medium text-muted-foreground
                    "
                  >
                    Languages
                  </div>
                  <div
                    className="
                      flex
                      items-center gap-2
                    "
                  >
                    <Button size="sm" variant="outline" onClick={selectAll}>
                      Select all
                    </Button>
                    <Button size="sm" variant="outline" onClick={clearAll}>
                      Clear all
                    </Button>
                  </div>
                  <div
                    className="
                      grid grid-cols-2
                      gap-2
                    "
                  >
                    {availableLanguages.map((lang) => (
                      <label
                        key={lang}
                        className="
                          flex
                          px-3 py-2
                          text-sm
                          border
                          items-center gap-2 rounded
                        "
                      >
                        <input
                          type="checkbox"
                          checked={selectedLanguages.includes(lang)}
                          onChange={() => toggleLanguage(lang)}
                        />
                        <span>{lang}</span>
                      </label>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>
        <DialogFooter>
          <Button
            onClick={handleExport}
            disabled={
              isExporting ||
              allProjectsLoading ||
              baseFilesLoading ||
              !currentBaseFileId ||
              selectedLanguages.length === 0 ||
              exportFormats.length === 0
            }
          >
            {isExporting ? "Exporting..." : "Export"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
