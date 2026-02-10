"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { db, id } from "../../lib/instant";
import { useAuth } from "../contexts/AuthContext";
import { RoleGuard } from "./Auth/RoleGuard";
import { User } from "lucide-react";
import { LocalizationTable } from "./LocalizationTable";
import { NewProjectDialog } from "./NewProjectDialog";
import { CreateLanguageProjectDialog } from "./CreateLanguageProjectDialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import {
  Plus,
  Loader2,
  Trash2,
  MoreVertical,
  FileText,
  Folder,
  Globe,
  Edit,
  MoreHorizontal,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { ExportButton } from "./ExportButton";

export interface XCStringsData {
  version?: string;
  sourceLanguage: string;
  baseFileId?: string; // Added to track the associated base file
  strings: Record<
    string,
    {
      comment?: string;
      shouldTranslate?: boolean;
      localizations?: Record<
        string,
        {
          stringUnit: {
            state: string;
            value: string;
          };
        }
      >;
    }
  >;
}

// New interface for the Create Language Project Dialog
export interface CreateLanguageProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateProject: (name: string, languageCode: string, color: string) => void;
  isLoading: boolean;
}

// Helper function to calculate completion percentage for a language project
const calculateCompletionPercentage = (project: any): number => {
  if (!project.translations || project.translations.length === 0) {
    return 0;
  }

  // Get all string keys that should be translated
  const translatableKeys = project.translations.filter(
    (translation: any) => translation.stringKey?.shouldTranslate,
  );

  if (translatableKeys.length === 0) {
    return 100; // If no strings need translation, consider it 100% complete
  }

  const translatedStrings = translatableKeys.filter((translation: any) => {
    // A string is considered translated if it has a value and is not in "new" state
    return translation.value && translation.state !== "new";
  });

  const totalStrings = translatableKeys.length;

  return (
    Math.round((translatedStrings.length / totalStrings) * 100 * 100) / 100
  );
};

export function XCStringsEditor() {
  const { user } = useAuth();
  const [currentProject, setCurrentProject] = useState<string | null>(null);
  const [uploadedData, setUploadedData] = useState<XCStringsData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [deletingProject, setDeletingProject] = useState<string | null>(null);
  const [loadingProject, setLoadingProject] = useState<string | null>(null);
  const [loadingStartTime, setLoadingStartTime] = useState<number | null>(null);
  const [editingProject, setEditingProject] = useState<{
    id: string;
    name: string;
    color: string;
  } | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isNewProjectDialogOpen, setIsNewProjectDialogOpen] = useState(false);
  const [
    isCreateLanguageProjectDialogOpen,
    setIsCreateLanguageProjectDialogOpen,
  ] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState<string | null>(null);

  // Query all language projects
  const { data: projects, isLoading: projectsLoading } = db.useQuery({
    projects: {
      creator: {},
      translations: {
        stringKey: {},
      },
    },
  });

  // Query all string keys (shared across all projects)
  const { data: stringKeysData, isLoading: stringKeysLoading } = db.useQuery({
    stringKeys: {
      baseTranslations: {},
      baseFile: {},
    },
  });

  // Query existing base files for the current user
  const { data: baseFilesData, isLoading: baseFilesLoading } = db.useQuery({
    baseFiles: {
      creator: {},
    },
  });

  // Query current project data (translations for selected project)
  const { data: projectData, isLoading: dataLoading } = db.useQuery(
    currentProject
      ? {
          translations: {
            $: { where: { "project.id": currentProject } },
            stringKey: {
              baseFile: {},
            },
            project: {
              creator: {},
              baseFile: {},
            },
          },
        }
      : null,
  );

  // Clear loading state when data loading completes
  useEffect(() => {
    if (!dataLoading && loadingProject && currentProject === loadingProject) {
      const minimumLoadingTime = 500; // Show loading for at least 500ms
      const elapsedTime = loadingStartTime ? Date.now() - loadingStartTime : 0;
      const remainingTime = Math.max(0, minimumLoadingTime - elapsedTime);

      const timer = setTimeout(() => {
        setLoadingProject(null);
        setLoadingStartTime(null);
      }, remainingTime);
      return () => clearTimeout(timer);
    }
    // If currentProject changes but loadingProject doesn't match, clear it
    if (currentProject && loadingProject && currentProject !== loadingProject) {
      setLoadingProject(null);
      setLoadingStartTime(null);
    }
  }, [dataLoading, loadingProject, currentProject, loadingStartTime]);

  // Debug logging for the query data
  console.log("XCStringsEditor Debug:");
  console.log("Current project:", currentProject);
  console.log("Project data:", projectData);
  console.log("Data loading:", dataLoading);
  if (projectData?.translations) {
    console.log("Translations count:", projectData.translations.length);
    if (projectData.translations.length > 0) {
      console.log("First translation:", projectData.translations[0]);
      console.log(
        "First translation project:",
        projectData.translations[0]?.project,
      );
      console.log(
        "First translation stringKey:",
        projectData.translations[0]?.stringKey,
      );
    } else {
      console.log("No translations found for current project:", currentProject);
    }
  } else {
    console.log("Project data or translations is null/undefined");
  }

  // Debug base translations
  if (stringKeysData?.stringKeys) {
    const baseTranslations = stringKeysData.stringKeys.flatMap(
      (sk: any) => sk.baseTranslations || [],
    );
    const availableLanguages = [
      ...new Set(baseTranslations.map((bt: any) => bt.languageCode)),
    ];
    console.log(
      "Available languages from base translations:",
      availableLanguages,
    );
    console.log("Total base translations:", baseTranslations.length);
  }

  const handleFileUpload = async (data: XCStringsData, fileName: string) => {
    if (!user) return;

    setIsLoading(true);
    setLoadingMessage("Deleting existing data...");
    try {
      // Capture existing projects (name, languageCode, color) to restore later
      let projectTemplates: Array<{
        name: string;
        languageCode: string;
        color?: string;
      }> = [];

      // Capture existing reference URLs before deletion
      const existingReferenceUrls: Record<string, string> = {};
      console.log("Capturing existing reference URLs for preservation...");

      // FULL RESET: delete all user's existing base files, projects, string keys, and translations
      try {
        console.log(
          "Resetting all existing localization data for user before upload...",
        );
        const { data: existingAll } = await db.queryOnce({
          baseFiles: {
            $: { where: { "creator.id": user.id } },
            stringKeys: { baseTranslations: {}, translations: {} },
            projects: { translations: {} },
          },
        });

        const existingBaseFiles = existingAll?.baseFiles || [];
        const deleteOps: any[] = [];

        existingBaseFiles.forEach((bf: any) => {
          // Save project templates before deleting
          (bf.projects || []).forEach((p: any) => {
            if (p?.name && p?.languageCode) {
              projectTemplates.push({
                name: p.name,
                languageCode: p.languageCode,
                color: p.color,
              });
            }
          });

          // Capture reference URLs before deleting string keys
          (bf.stringKeys || []).forEach((sk: any) => {
            if (sk.referenceUrl && sk.key) {
              existingReferenceUrls[sk.key] = sk.referenceUrl;
              console.log(
                `Preserving reference URL for key "${sk.key}": ${sk.referenceUrl}`,
              );
            }
          });

          // Delete project translations, then projects
          (bf.projects || []).forEach((p: any) => {
            (p.translations || []).forEach((t: any) => {
              deleteOps.push(db.tx.translations[t.id].delete());
            });
            deleteOps.push(db.tx.projects[p.id].delete());
          });

          // Delete string key translations, base translations, then string keys
          (bf.stringKeys || []).forEach((sk: any) => {
            (sk.translations || []).forEach((t: any) => {
              deleteOps.push(db.tx.translations[t.id].delete());
            });
            (sk.baseTranslations || []).forEach((bt: any) => {
              deleteOps.push(db.tx.baseTranslations[bt.id].delete());
            });
            deleteOps.push(db.tx.stringKeys[sk.id].delete());
          });

          // Finally delete the base file
          deleteOps.push(db.tx.baseFiles[bf.id].delete());
        });

        // Helper: transact a chunk with retry on timeout
        const transactDeleteWithRetry = async (
          chunk: any[],
          retries = 3,
        ): Promise<void> => {
          for (let attempt = 1; attempt <= retries; attempt++) {
            try {
              await db.transact(chunk);
              return;
            } catch (err: any) {
              const isTimeout =
                err?.message?.includes("timed out") ||
                err?.message?.includes("timeout") ||
                err?.message?.includes("handle-receive");
              if (isTimeout && attempt < retries) {
                console.warn(
                  `Delete timeout, retrying (${attempt}/${retries})...`,
                );
                await new Promise((r) => setTimeout(r, 500 * attempt));
              } else {
                throw err;
              }
            }
          }
        };

        // Execute deletes in chunks with retry
        const chunkSize = 50;
        const totalDeleteChunks = Math.ceil(deleteOps.length / chunkSize);
        for (let i = 0; i < deleteOps.length; i += chunkSize) {
          const chunkIndex = Math.floor(i / chunkSize) + 1;
          setLoadingMessage(
            `Deleting existing data (${chunkIndex}/${totalDeleteChunks})...`,
          );
          const chunk = deleteOps.slice(i, i + chunkSize);
          await transactDeleteWithRetry(chunk);
          await new Promise((r) => setTimeout(r, 50));
        }
        console.log(`Reset complete. Deleted ${deleteOps.length} records.`);
      } catch (resetErr) {
        console.error("Reset error (continuing with upload):", resetErr);
      }

      // Check if user already has a base file (with defensive checks)
      let baseFileId: string = id();
      const baseFileTransaction = db.tx.baseFiles[baseFileId]
        .update({
          fileName,
          sourceLanguage: data.sourceLanguage,
          version: data.version || "1.0",
          uploadedAt: Date.now(),
          updatedAt: Date.now(),
        })
        .link({ creator: user.id });

      // Create brand new string keys and base translations, then link to new base file
      const stringKeyTransactions: any[] = [baseFileTransaction];
      const baseTranslationTransactions: any[] = [];

      Object.entries(data.strings).forEach(([key, stringData]) => {
        const stringKeyId = id();
        const preservedReferenceUrl = existingReferenceUrls[key] || "";
        if (preservedReferenceUrl) {
          console.log(
            `Restoring reference URL for key "${key}": ${preservedReferenceUrl}`,
          );
        }
        stringKeyTransactions.push(
          db.tx.stringKeys[stringKeyId]
            .update({
              key,
              comment: stringData.comment || "",
              referenceUrl: preservedReferenceUrl,
              shouldTranslate: stringData.shouldTranslate ?? true,
              sourceLanguage: data.sourceLanguage,
            })
            .link({ baseFile: baseFileId }),
        );

        if (stringData.localizations) {
          Object.entries(stringData.localizations).forEach(
            ([languageCode, localization]: [string, any]) => {
              // Only process entries that have a stringUnit (skip variations, plurals, etc.)
              if (!localization?.stringUnit) return;
              const baseTranslationId = id();
              baseTranslationTransactions.push(
                db.tx.baseTranslations[baseTranslationId]
                  .update({
                    languageCode,
                    value: localization.stringUnit.value || "",
                    state: localization.stringUnit.state || "translated",
                  })
                  .link({ stringKey: stringKeyId }),
              );
            },
          );
        }
      });

      // Helper: transact a chunk with retry on timeout
      const transactWithRetry = async (
        chunk: any[],
        retries = 3,
      ): Promise<void> => {
        for (let attempt = 1; attempt <= retries; attempt++) {
          try {
            await db.transact(chunk);
            return;
          } catch (err: any) {
            const isTimeout =
              err?.message?.includes("timed out") ||
              err?.message?.includes("timeout") ||
              err?.message?.includes("handle-receive");
            if (isTimeout && attempt < retries) {
              console.warn(
                `Transact timeout, retrying (${attempt}/${retries})...`,
              );
              await new Promise((r) => setTimeout(r, 500 * attempt));
            } else {
              throw err;
            }
          }
        }
      };

      // Execute create operations in chunks with retry
      const createChunkSize = 50;
      const totalKeyChunks = Math.ceil(
        stringKeyTransactions.length / createChunkSize,
      );
      for (let i = 0; i < stringKeyTransactions.length; i += createChunkSize) {
        const chunkIndex = Math.floor(i / createChunkSize) + 1;
        setLoadingMessage(
          `Creating string keys (${chunkIndex}/${totalKeyChunks})...`,
        );
        const chunk = stringKeyTransactions.slice(i, i + createChunkSize);
        await transactWithRetry(chunk);
        await new Promise((r) => setTimeout(r, 50));
      }
      const totalTransChunks = Math.ceil(
        baseTranslationTransactions.length / createChunkSize,
      );
      for (
        let i = 0;
        i < baseTranslationTransactions.length;
        i += createChunkSize
      ) {
        const chunkIndex = Math.floor(i / createChunkSize) + 1;
        setLoadingMessage(
          `Creating base translations (${chunkIndex}/${totalTransChunks})...`,
        );
        const chunk = baseTranslationTransactions.slice(i, i + createChunkSize);
        await transactWithRetry(chunk);
        await new Promise((r) => setTimeout(r, 50));
      }

      // Store the uploaded data with the baseFileId for later use
      setLoadingMessage("Finalizing...");
      setUploadedData({ ...data, baseFileId });

      // Restore previously existing projects
      if (projectTemplates.length > 0) {
        setLoadingMessage("Restoring projects...");
        const projectCreations: any[] = [];
        const createdProjects: Array<{ id: string; languageCode: string }> = [];
        projectTemplates.forEach((pt) => {
          const projectId = id();
          createdProjects.push({
            id: projectId,
            languageCode: pt.languageCode,
          });
          projectCreations.push(
            db.tx.projects[projectId]
              .update({
                name: pt.name,
                languageCode: pt.languageCode,
                color: pt.color,
                createdAt: Date.now(),
                updatedAt: Date.now(),
              })
              .link({ creator: user.id, baseFile: baseFileId }),
          );
        });

        const projChunk = 50;
        for (let i = 0; i < projectCreations.length; i += projChunk) {
          const chunk = projectCreations.slice(i, i + projChunk);
          await transactWithRetry(chunk);
          await new Promise((r) => setTimeout(r, 50));
        }

        // Prefill translations from base for each restored project
        setLoadingMessage("Creating project translations...");
        const { data: freshKeys } = await db.queryOnce({
          stringKeys: {
            $: { where: { "baseFile.id": baseFileId } },
            baseTranslations: {},
          },
        });
        const sks = freshKeys?.stringKeys || [];
        const normalizeLang = (code: string) =>
          (code || "").replace(/_/g, "-").toLowerCase();
        const ops: any[] = [];
        createdProjects.forEach((proj) => {
          const lang = normalizeLang(proj.languageCode);
          sks.forEach((sk: any) => {
            if (!sk?.shouldTranslate) return;
            const base = (sk.baseTranslations || []).find(
              (bt: any) => normalizeLang(bt.languageCode) === lang,
            );
            const tId = id();
            ops.push(
              db.tx.translations[tId]
                .update({
                  value: base ? base.value : "",
                  state: base ? base.state : "new",
                })
                .link({ stringKey: sk.id, project: proj.id }),
            );
          });
        });
        const tChunk = 50;
        const totalTChunks = Math.ceil(ops.length / tChunk);
        for (let i = 0; i < ops.length; i += tChunk) {
          const chunkIndex = Math.floor(i / tChunk) + 1;
          setLoadingMessage(
            `Creating project translations (${chunkIndex}/${totalTChunks})...`,
          );
          const chunk = ops.slice(i, i + tChunk);
          await transactWithRetry(chunk);
          await new Promise((r) => setTimeout(r, 50));
        }
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      const message =
        error instanceof Error
          ? error.message
          : typeof error === "string"
            ? error
            : "Unknown error";
      alert(
        `Error uploading file.\n\nDetails: ${message}\n\nPlease check the file and try again.`,
      );
    } finally {
      setIsLoading(false);
      setLoadingMessage(null);
    }
  };

  const handleCreateLanguageProject = async (
    name: string,
    languageCode: string,
    color: string,
  ) => {
    if (!user) return;

    // Get the base file - either from uploadedData or from existing base files
    let baseFileId: string;
    let baseFileData: any = null;

    if (uploadedData && uploadedData.baseFileId) {
      baseFileId = uploadedData.baseFileId;
      baseFileData = uploadedData;
    } else {
      // Get the first existing base file for this user
      const existingBaseFiles =
        baseFilesData?.baseFiles?.filter(
          (bf: any) => bf?.creator?.id === user.id,
        ) || [];

      if (existingBaseFiles.length === 0) {
        alert("No base file found. Please upload an XCStrings file first.");
        return;
      }

      baseFileId = existingBaseFiles[0].id;
      // We'll create empty translations since we don't have the original data
    }

    console.log("Debug - Creating project with user:", user);
    console.log("Debug - User role:", user.role);
    console.log("Debug - Base file ID:", baseFileId);

    setIsLoading(true);
    setLoadingMessage("Creating project...");
    try {
      // Helper: transact a chunk with retry on timeout
      const transactWithRetry = async (
        chunk: any[],
        retries = 3,
      ): Promise<void> => {
        for (let attempt = 1; attempt <= retries; attempt++) {
          try {
            await db.transact(chunk);
            return;
          } catch (err: any) {
            const isTimeout =
              err?.message?.includes("timed out") ||
              err?.message?.includes("timeout") ||
              err?.message?.includes("handle-receive");
            if (isTimeout && attempt < retries) {
              console.warn(
                `Transact timeout, retrying (${attempt}/${retries})...`,
              );
              await new Promise((r) => setTimeout(r, 500 * attempt));
            } else {
              throw err;
            }
          }
        }
      };

      // Create the language project and link to base file
      const projectId = id();
      const projectTransaction = db.tx.projects[projectId]
        .update({
          name,
          languageCode,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          color,
        })
        .link({
          creator: user.id,
          baseFile: baseFileId,
        });

      console.log(
        `Creating project ${projectId} with language ${languageCode}`,
      );
      await transactWithRetry([projectTransaction]);

      // Refetch string keys to get the latest base translations
      setLoadingMessage("Fetching string keys...");
      const { data: freshStringKeysData } = await db.queryOnce({
        stringKeys: {
          baseTranslations: {},
          baseFile: {},
        },
      });

      // Also query base translations directly to see if they exist
      const { data: baseTranslationsData } = await db.queryOnce({
        baseTranslations: {
          stringKey: {},
        },
      });

      // Normalize language codes so matching is robust (case/underscore tolerant)
      const normalizeLang = (code: string) =>
        (code || "").replace(/_/g, "-").toLowerCase();
      const requestedLang = normalizeLang(languageCode);

      // Create translations for this language
      const translationTransactions: any[] = [];
      const allStringKeys = freshStringKeysData?.stringKeys || [];

      // Filter string keys that belong to this base file
      const baseFileStringKeys = allStringKeys.filter(
        (sk: any) => sk.baseFile?.id === baseFileId,
      );

      console.log(`Creating translations for language: ${languageCode}`);
      console.log(`Base file string keys count: ${baseFileStringKeys.length}`);

      baseFileStringKeys.forEach((stringKey: any) => {
        // Look for existing base translation for this language
        const existingBaseTranslation = stringKey.baseTranslations?.find(
          (bt: any) => normalizeLang(bt.languageCode) === requestedLang,
        );

        // Alternative approach: Find base translation directly from the baseTranslationsData
        let directBaseTranslation = null;
        if (baseTranslationsData?.baseTranslations) {
          directBaseTranslation = baseTranslationsData.baseTranslations.find(
            (bt: any) =>
              bt.stringKey?.id === stringKey.id &&
              normalizeLang(bt.languageCode) === requestedLang,
          );
        }

        if (existingBaseTranslation || directBaseTranslation) {
          const translationToUse =
            existingBaseTranslation || directBaseTranslation;
          const translationId = id();
          translationTransactions.push(
            db.tx.translations[translationId]
              .update({
                value: translationToUse.value,
                state: translationToUse.state,
              })
              .link({ stringKey: stringKey.id, project: projectId }),
          );
        } else if (stringKey.shouldTranslate) {
          const translationId = id();
          translationTransactions.push(
            db.tx.translations[translationId]
              .update({
                value: "",
                state: "new",
              })
              .link({ stringKey: stringKey.id, project: projectId }),
          );
        }
      });

      if (translationTransactions.length > 0) {
        const chunkSize = 50;
        const totalChunks = Math.ceil(
          translationTransactions.length / chunkSize,
        );
        console.log(
          `Executing ${translationTransactions.length} translation transactions in ${totalChunks} chunks`,
        );
        for (let i = 0; i < translationTransactions.length; i += chunkSize) {
          const chunkIndex = Math.floor(i / chunkSize) + 1;
          setLoadingMessage(
            `Linking translations (${chunkIndex}/${totalChunks})...`,
          );
          const chunk = translationTransactions.slice(i, i + chunkSize);
          await transactWithRetry(chunk);
          await new Promise((r) => setTimeout(r, 50));
        }
        console.log("Translation transactions completed successfully");
      } else {
        console.log("No translation transactions to execute");
      }

      setCurrentProject(projectId);
      setIsCreateLanguageProjectDialogOpen(false);
    } catch (error) {
      console.error("Error creating language project:", error);
      const message =
        error instanceof Error
          ? error.message
          : typeof error === "string"
            ? error
            : "Unknown error";
      alert(
        `Error creating language project.\n\nDetails: ${message}\n\nPlease try again.`,
      );
    } finally {
      setIsLoading(false);
      setLoadingMessage(null);
    }
  };

  const handleProjectSelect = async (projectId: string) => {
    // Prevent rapid clicking during loading
    if (loadingProject === projectId) return;

    // If clicking on the already selected project, deselect it
    if (currentProject === projectId) {
      setCurrentProject(null);
      setUploadedData(null);
      return;
    }

    setLoadingProject(projectId);
    setLoadingStartTime(Date.now());
    // Set current project immediately to trigger data loading
    setCurrentProject(projectId);
    // Keep showing loading state until data is loaded
    // The loadingProject state will be cleared when data loading completes
  };

  const handleNewProject = () => {
    setIsNewProjectDialogOpen(true);
  };

  const handleDeleteProject = async (projectId: string) => {
    setDeletingProject(projectId);
    try {
      // First, get all translations for this project
      const { data: projectTranslations } = await db.queryOnce({
        translations: {
          $: { where: { "project.id": projectId } },
        },
      });

      const translations = projectTranslations?.translations || [];

      // Create transactions to delete all related data
      const transactions: any[] = [];

      // Delete all translations for this project
      translations.forEach((translation) => {
        transactions.push(db.tx.translations[translation.id].delete());
      });

      // Delete the project
      transactions.push(db.tx.projects[projectId].delete());

      // Execute all deletions
      await db.transact(transactions);

      if (currentProject === projectId) {
        setCurrentProject(null);
        setUploadedData(null);
      }
    } catch (error) {
      console.error("Error deleting project:", error);
      alert("Error deleting project. Please try again.");
    } finally {
      setDeletingProject(null);
    }
  };

  const handleEditProject = (project: any) => {
    setEditingProject({
      id: project.id,
      name: project.name,
      color: project.color || "#3b82f6", // Default to blue if no color set
    });
    setIsEditDialogOpen(true);
  };

  const handleSaveProjectEdit = async () => {
    if (!editingProject) return;

    try {
      await db.transact([
        db.tx.projects[editingProject.id].update({
          name: editingProject.name,
          color: editingProject.color,
          updatedAt: Date.now(),
        }),
      ]);

      setIsEditDialogOpen(false);
      setEditingProject(null);
    } catch (error) {
      console.error("Error updating project:", error);
      alert("Error updating project. Please try again.");
    }
  };

  if (projectsLoading) {
    return (
      <div
        className="
          flex flex-col
          py-12 space-y-4
          items-center justify-center
        "
      >
        <Loader2
          className="
            h-8 w-8
            text-primary
            animate-spin
          "
        />
        <p
          className="
            text-sm text-muted-foreground
            animate-pulse
          "
        >
          Loading projects...
        </p>
      </div>
    );
  }

  return (
    <div
      className="
        space-y-6
      "
    >
      {/* Project Selection */}
      <Card
        className="
          overflow-y-auto
          max-h-[350px]
        "
      >
        <CardHeader>
          <div
            className="
              space-y-1
            "
          >
            <CardTitle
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
              Localizations
            </CardTitle>
            <CardDescription>
              Select an existing localization file
            </CardDescription>
          </div>

          <RoleGuard allowedRoles={["admin"]}>
            <div
              className="
                flex flex-col
                gap-2
                sm:flex-row sm:flex-wrap sm:items-center sm:justify-between
              "
            >
              {(baseFilesData?.baseFiles?.some(
                (bf: any) => bf?.creator?.id === user?.id,
              ) ||
                uploadedData) && (
                <Button
                  onClick={() => setIsCreateLanguageProjectDialogOpen(true)}
                  variant="outline"
                  size="sm"
                  className="
                    flex
                    w-full
                    items-center gap-2
                    sm:w-auto
                  "
                >
                  <Plus
                    className="
                      h-4 w-4
                    "
                  />
                  New Localization
                </Button>
              )}

              <div
                className="
                  flex flex-col
                  gap-2
                  sm:flex-row sm:ml-auto sm:items-center
                "
              >
                <Button
                  onClick={handleNewProject}
                  size="sm"
                  className="
                    flex
                    w-full
                    items-center gap-2
                    sm:w-auto
                  "
                >
                  <Plus
                    className="
                      h-4 w-4
                    "
                  />
                  {baseFilesData?.baseFiles?.some(
                    (bf: any) => bf?.creator?.id === user?.id,
                  ) || uploadedData
                    ? "Update Localization File"
                    : "Upload Localization File"}
                </Button>

                <ExportButton />
              </div>
            </div>
          </RoleGuard>
        </CardHeader>
        <CardContent
          className="
            p-0
          "
        >
          {projects?.projects && projects.projects.length > 0 ? (
            <div
              className="
                grid grid-cols-1
                gap-4
                md:grid-cols-2
                lg:grid-cols-3
              "
            >
              {projects.projects
                .slice()
                .sort((a: any, b: any) =>
                  (a.name || "").localeCompare(b.name || "", undefined, {
                    sensitivity: "base",
                  }),
                )
                .map((project) => (
                  <Card
                    key={project.id}
                    style={{
                      borderColor:
                        currentProject && currentProject !== project.id
                          ? "gray" // Gray border when another card is selected
                          : project.color || "#3b82f6",
                      ...(currentProject === project.id && {
                        borderColor: project.color || "#3b82f6",
                        boxShadow: `0 0 20px ${project.color || "#3b82f6"}20`,
                      }),
                      ...(loadingProject === project.id && {
                        borderColor: project.color || "#3b82f6",
                        boxShadow: `0 0 20px ${project.color || "#3b82f6"}40`,
                      }),
                    }}
                    className={`
                      p-0
                      rounded-md border-2
                      transition-all
                      duration-200 hover:shadow-md hover:scale-[1.02]
                      ${currentProject === project.id ? "border-2 shadow-md" : ""}
                      ${
                      loadingProject === project.id
                      ? "shadow-lg ring-2 ring-primary/20 animate-pulse"
                      : ""
                      }
                      ${
                      currentProject && currentProject !== project.id
                      ? "opacity-60" // Slightly fade unselected cards
                      : ""
                      }
                    `}
                  >
                    <CardContent
                      className="
                        p-4
                      "
                    >
                      <div
                        className="
                          flex
                          items-start justify-between
                        "
                      >
                        <div
                          onClick={() => handleProjectSelect(project.id)}
                          className={`
                            flex-1
                            cursor-pointer transition-opacity
                            duration-200
                            ${loadingProject === project.id ? "pointer-events-none" : ""}
                          `}
                        >
                          <div
                            className="
                              flex
                              items-center justify-between
                            "
                          >
                            <div
                              className="
                                flex
                                items-center gap-2
                              "
                            >
                              <h3
                                className="
                                  font-medium
                                "
                              >
                                {project.name}
                              </h3>
                              {loadingProject === project.id && (
                                <Loader2
                                  className="
                                    h-4 w-4
                                    animate-spin
                                  "
                                />
                              )}
                            </div>
                            <RoleGuard allowedRoles={["admin"]}>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    onClick={(e) => e.stopPropagation()}
                                    className="
                                      h-8 w-8
                                      p-0
                                    "
                                  >
                                    <MoreHorizontal
                                      className="
                                        h-4 w-4
                                      "
                                    />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleEditProject(project);
                                    }}
                                    className="
                                      cursor-pointer
                                    "
                                  >
                                    <Edit
                                      className="
                                        h-4 w-4
                                      "
                                    />
                                    Edit Project
                                  </DropdownMenuItem>
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <DropdownMenuItem
                                        onClick={(e) => e.stopPropagation()}
                                        onSelect={(e) => e.preventDefault()}
                                        className="
                                          cursor-pointer
                                        "
                                      >
                                        <Trash2
                                          className="
                                            h-4 w-4
                                          "
                                        />
                                        Delete Project
                                      </DropdownMenuItem>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>
                                          Delete Project?
                                        </AlertDialogTitle>
                                        <AlertDialogDescription>
                                          Are you sure you want to delete "
                                          {project.name}"? This action cannot be
                                          undone and will permanently delete all
                                          strings and localizations associated
                                          with this project.
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel
                                          className="
                                            cursor-pointer
                                          "
                                        >
                                          Cancel
                                        </AlertDialogCancel>
                                        <AlertDialogAction
                                          onClick={() =>
                                            handleDeleteProject(project.id)
                                          }
                                          disabled={
                                            deletingProject === project.id
                                          }
                                          className="
                                            text-destructive-foreground
                                            bg-destructive
                                            cursor-pointer
                                            hover:bg-destructive/90
                                          "
                                        >
                                          {deletingProject === project.id ? (
                                            <>
                                              <Loader2
                                                className="
                                                  h-4 w-4
                                                  mr-2
                                                  animate-spin
                                                "
                                              />
                                              Deleting...
                                            </>
                                          ) : (
                                            "Delete Project"
                                          )}
                                        </AlertDialogAction>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </RoleGuard>
                          </div>
                          <div
                            className="
                              mt-2 mb-1
                            "
                          >
                            <div
                              className="
                                flex
                                mb-1
                                justify-between items-center
                              "
                            >
                              <span
                                className="
                                  text-sm text-muted-foreground
                                "
                              >
                                Completion
                              </span>
                              <span
                                className="
                                  text-sm font-medium
                                "
                              >
                                {calculateCompletionPercentage(project)}%
                              </span>
                            </div>
                            <div
                              className="
                                w-full h-2
                                bg-muted
                                rounded-full
                              "
                            >
                              <div
                                style={{
                                  width: `${calculateCompletionPercentage(project)}%`,
                                  backgroundColor:
                                    currentProject &&
                                    currentProject !== project.id
                                      ? "hsl(var(--muted-foreground))" // Gray progress bar when another card is selected
                                      : project.color || "#3b82f6",
                                }}
                                className="
                                  h-2
                                  rounded-full
                                  transition-all
                                  duration-300
                                "
                              ></div>
                            </div>
                          </div>
                          {/* <p
                            className="
                              text-sm text-muted-foreground
                            "
                          >
                            Updated:{" "}
                            {new Date(project.updatedAt).toLocaleDateString()}
                          </p> */}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          ) : (
            <p
              className="
                py-8
                text-center text-muted-foreground
              "
            >
              No localization projects found. Upload a localization file to get
              started.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Localization Table */}
      {currentProject && projectData && (
        <Card>
          <CardHeader>
            <div
              className="
                flex
                items-center justify-between
              "
            >
              <div>
                <CardTitle>
                  {currentProject && projects?.projects
                    ? projects.projects.find((p) => p.id === currentProject)
                        ?.name || "Localizations"
                    : "Localizations"}
                </CardTitle>
                <CardDescription>
                  Edit your localization strings and comments
                </CardDescription>
              </div>
              <div
                className="
                  flex
                  items-center gap-3
                "
              >
                {/* Presence avatars */}
                <TooltipProvider>
                  <ProjectPresence
                    projectId={currentProject}
                    projectColor={
                      projects?.projects?.find(
                        (p: any) => p.id === currentProject,
                      )?.color
                    }
                  />
                </TooltipProvider>
              </div>
            </div>
          </CardHeader>
          <CardContent
            className="
              p-0
            "
          >
            {dataLoading || loadingProject === currentProject ? (
              <div
                className="
                  flex flex-col
                  py-12 space-y-4
                  items-center justify-center
                "
              >
                <Loader2
                  className="
                    h-8 w-8
                    text-primary
                    animate-spin
                  "
                />
                <p
                  className="
                    text-sm text-muted-foreground
                    animate-pulse
                  "
                >
                  {loadingProject === currentProject && dataLoading
                    ? "Loading project data..."
                    : dataLoading
                      ? "Loading localization data..."
                      : "Preparing translations..."}
                </p>
              </div>
            ) : (
              <LocalizationTable
                translations={projectData.translations || []}
                projectId={currentProject}
              />
            )}
          </CardContent>
        </Card>
      )}

      {/* Edit Project Dialog */}
      <AlertDialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Edit Project</AlertDialogTitle>
            <AlertDialogDescription>
              Update the project name and choose a custom color for the card.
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
              <label
                className="
                  text-sm font-medium
                "
              >
                Project Name
              </label>
              <Input
                value={editingProject?.name || ""}
                onChange={(e) =>
                  setEditingProject(
                    editingProject
                      ? { ...editingProject, name: e.target.value }
                      : null,
                  )
                }
                placeholder="Enter project name"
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
                Card Color
              </label>
              <div
                className="
                  flex
                  space-x-2
                  items-center
                "
              >
                <Input
                  type="color"
                  value={editingProject?.color || "#3b82f6"}
                  onChange={(e) =>
                    setEditingProject(
                      editingProject
                        ? { ...editingProject, color: e.target.value }
                        : null,
                    )
                  }
                  className="
                    w-16 h-9
                    p-1
                    rounded
                  "
                />
                <Input
                  value={editingProject?.color || "#3b82f6"}
                  onChange={(e) =>
                    setEditingProject(
                      editingProject
                        ? { ...editingProject, color: e.target.value }
                        : null,
                    )
                  }
                  placeholder="#3b82f6"
                  className="
                    flex-1
                  "
                />
              </div>
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleSaveProjectEdit}>
              Save Changes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* New Project Dialog */}
      <NewProjectDialog
        open={isNewProjectDialogOpen}
        onOpenChange={setIsNewProjectDialogOpen}
        onFileUpload={handleFileUpload}
        isLoading={isLoading}
        hasExistingBaseFile={
          baseFilesData?.baseFiles?.some(
            (bf: any) => bf?.creator?.id === user?.id,
          ) || false
        }
        existingBaseFileName={
          baseFilesData?.baseFiles?.find(
            (bf: any) => bf?.creator?.id === user?.id,
          )?.fileName
        }
      />

      {/* Create Language Project Dialog */}
      <CreateLanguageProjectDialog
        open={isCreateLanguageProjectDialogOpen}
        onOpenChange={setIsCreateLanguageProjectDialogOpen}
        onCreateProject={handleCreateLanguageProject}
        isLoading={isLoading}
        availableLanguages={
          stringKeysData?.stringKeys
            ? [
                ...new Set(
                  stringKeysData.stringKeys.flatMap(
                    (sk: any) =>
                      sk.baseTranslations?.map((bt: any) => bt.languageCode) ||
                      [],
                  ),
                ),
              ]
            : []
        }
      />

      {isLoading && (
        <div
          className="
            z-50 flex
            bg-background/60
            fixed inset-0 backdrop-blur-sm items-center justify-center
          "
        >
          <div
            className="
              flex flex-col
              px-6 py-5
              bg-background
              border rounded-md
              shadow-md
              items-center gap-3
            "
          >
            <Loader2
              className="
                h-6 w-6
                text-primary
                animate-spin
              "
            />
            <div
              className="
                text-sm text-muted-foreground
              "
            >
              {loadingMessage || "Processing file..."}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProjectPresence({
  projectId,
  projectColor,
}: {
  projectId: string;
  projectColor?: string;
}) {
  const { user } = useAuth();
  const room = useMemo(() => db.room("projects", projectId), [projectId]);

  // Subscribe to peers in this room
  const { peers } = db.rooms.usePresence(room);
  // Prefer the DB-backed name from our AuthContext; fall back to email, then generic label
  const displayName = user?.name || user?.email || "User";

  // Broadcast my presence data and update when the name changes
  useEffect(() => {
    if (!user) return;
    try {
      // @ts-ignore - depending on SDK version this API may be available
      (db.rooms as any).setPresence?.(room, {
        userId: user.id,
        displayName,
        color: projectColor || "#3b82f6",
      });
    } catch (_err) {
      // noop
    }
  }, [room, user?.id, displayName, projectColor]);

  const peerEntries = Object.entries(peers || {});
  const othersCount = peerEntries.length;
  if (othersCount === 0) return null;

  const text =
    othersCount === 1
      ? "1 person is editing with you"
      : `${othersCount} people are editing with you`;

  return (
    <div
      aria-label="Active editors count"
      className="
        flex
        items-center
      "
    >
      <Badge
        variant="success"
        className="
          text-xs
        "
      >
        {text}
      </Badge>
    </div>
  );
}
