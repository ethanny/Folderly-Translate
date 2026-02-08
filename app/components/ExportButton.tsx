"use client";

import { useMemo, useState } from "react";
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

interface ExportButtonProps {
  projectId: string;
  projectData: any; // Simplified to accept the query result directly
}

export function ExportButton({ projectId, projectData }: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);

  // Fetch all projects with their translations and string keys
  const { data: allProjectsData, isLoading: allProjectsLoading } = db.useQuery({
    projects: {
      baseFile: {},
      translations: { stringKey: {} },
    },
  });

  // Available languages from existing projects
  const currentBaseFileId: string | null = useMemo(() => {
    const t = projectData?.translations?.[0];
    return t?.project?.baseFile?.id || null;
  }, [projectData]);

  // Base file string keys (including shouldTranslate flag) and base translations
  const { data: baseKeysData } = db.useQuery(
    currentBaseFileId
      ? {
          stringKeys: {
            $: { where: { "baseFile.id": currentBaseFileId } },
            baseTranslations: {},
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
    const strings: Record<string, any> = {};

    // Prefer base file's source language if available
    const sourceLanguage =
      projectData.translations?.[0]?.stringKey?.baseFile?.sourceLanguage ||
      projectData.translations?.[0]?.stringKey?.sourceLanguage ||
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

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const xcstringsData = generateXCStringsFile();
      const jsonString = JSON.stringify(xcstringsData, null, 2);
      const blob = new Blob([jsonString], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Localizable.xcstrings`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Error exporting file:", error);
      alert("Error exporting file. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button
          disabled={allProjectsLoading || !projectData?.translations?.length}
          variant="default"
          className="
            flex
            items-center gap-2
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
              Export XCStrings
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
          <DialogTitle>Select languages to include</DialogTitle>
        </DialogHeader>
        <div
          className="
            space-y-3
          "
        >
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
        </div>
        <DialogFooter>
          <Button
            onClick={handleExport}
            disabled={
              isExporting ||
              allProjectsLoading ||
              selectedLanguages.length === 0
            }
          >
            {isExporting ? "Exporting..." : "Export Localizable.xcstrings"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
