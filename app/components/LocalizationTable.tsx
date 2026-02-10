"use client";

import { useState } from "react";
import { db, id } from "../../lib/instant";
import { useAuth } from "../contexts/AuthContext";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import TextareaAutosize from "react-textarea-autosize";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Image as ImageIcon, Pencil } from "lucide-react";
import { Input } from "@/components/ui/input";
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
import { RoleGuard } from "./Auth/RoleGuard";

interface LocalizationTableProps {
  translations: Array<{
    id: string;
    value: string;
    state: string;
    stringKey?: {
      id: string;
      key: string;
      comment?: string;
      referenceUrl?: string;
      shouldTranslate: boolean;
      sourceLanguage: string;
    };
    project?: {
      id: string;
      name: string;
      languageCode: string;
      createdAt: number;
      updatedAt: number;
      color?: string;
    };
  }>;
  projectId: string;
}

export function LocalizationTable({
  translations,
  projectId,
}: LocalizationTableProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [savingCell, setSavingCell] = useState<string | null>(null);
  const [showOnlyUntranslated, setShowOnlyUntranslated] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);
  const [referenceDialog, setReferenceDialog] = useState<{
    open: boolean;
    stringKeyId: string | null;
    url: string;
    keyText: string;
  }>({ open: false, stringKeyId: null, url: "", keyText: "" });

  // Get the language code for this project (should be consistent across all translations)
  const projectLanguage =
    translations.length > 0 && translations[0].project
      ? translations[0].project.languageCode
      : "";

  // Group translations by string key for easier display
  const stringKeys = Array.from(
    new Set(translations.map((t) => t.stringKey?.key).filter(Boolean)),
  ).sort();

  // Debug logging
  console.log("LocalizationTable Debug:");
  console.log("Project language:", projectLanguage);
  console.log("String keys:", stringKeys);
  console.log("Translations data:", translations);

  const handleTranslationSave = async (
    translationId: string,
    value: string,
  ) => {
    const cellKey = translationId;
    setSavingCell(cellKey);

    try {
      // Update the translation
      await db.transact([
        db.tx.translations[translationId].update({
          value: value,
          state: value.trim() ? "translated" : "new", // Auto-set state based on content
        }),
      ]);
    } catch (error) {
      console.error("Error saving:", error);
      alert("Error saving changes");
    }

    setSavingCell(null);
  };

  const handleCommentSave = async (stringKeyId: string, comment: string) => {
    const cellKey = `${stringKeyId}-comment`;
    setSavingCell(cellKey);

    try {
      await db.transact([
        db.tx.stringKeys[stringKeyId].update({
          comment: comment,
        }),
      ]);
    } catch (error) {
      console.error("Error saving comment:", error);
      alert("Error saving comment");
    }

    setSavingCell(null);
  };

  const handleReferenceSave = async (stringKeyId: string, url: string) => {
    const cellKey = `${stringKeyId}-reference`;
    setSavingCell(cellKey);

    try {
      await db.transact([
        db.tx.stringKeys[stringKeyId].update({
          referenceUrl: url.trim() || "",
        }),
      ]);
    } catch (error) {
      console.error("Error saving reference URL:", error);
      alert("Error saving reference URL");
    }

    setSavingCell(null);
  };

  const handleFilterToggle = async () => {
    setIsFiltering(true);
    // Add a small delay to show loading state for filter operations
    await new Promise((resolve) => setTimeout(resolve, 50));
    setShowOnlyUntranslated(!showOnlyUntranslated);
    setIsFiltering(false);
  };

  const getTranslationForKey = (key: string) => {
    return translations.find((t) => t.stringKey?.key === key);
  };

  // Check if a translation is incomplete
  const isIncompleteTranslation = (translation: any) => {
    return (
      !translation ||
      !translation.value ||
      translation.value.trim() === "" ||
      translation.state === "new"
    );
  };

  // Filter translations based on whether they should be translated and show filter
  const filteredTranslations = translations
    .filter((translation) => translation.stringKey?.shouldTranslate)
    .filter((translation) => {
      if (showOnlyUntranslated) {
        return isIncompleteTranslation(translation);
      }
      return true;
    })
    .sort((a, b) =>
      (a.stringKey?.key || "").localeCompare(b.stringKey?.key || ""),
    );

  const renderKeyWithPlaceholders = (keyText: string) => {
    const parts = keyText.split(/(%lld|%@)/g);
    return (
      <span
        className="
          inline-flex flex-wrap
          items-center gap-1
        "
      >
        {parts.map((part, index) => {
          const isToken = part === "%lld" || part === "%@";
          if (!isToken) {
            return (
              <span
                key={index}
                className="
                  whitespace-pre-wrap
                "
              >
                {part}
              </span>
            );
          }
          return (
            <span
              key={index}
              className="
                inline-block
                px-1 py-0.5
                text-blue-800 text-xs
                bg-blue-100
                rounded-sm border border-blue-200
              "
            >
              {part}
            </span>
          );
        })}
      </span>
    );
  };

  return (
    <div
      className="
        space-y-4
      "
    >
      {/* Filter Controls - Always visible */}
      <div
        className="
          flex
          items-center gap-2
        "
      >
        <Button
          variant={showOnlyUntranslated ? "default" : "outline"}
          size="sm"
          onClick={handleFilterToggle}
          disabled={isFiltering}
          className="
            flex
            items-center gap-2
          "
        >
          {isFiltering && (
            <Loader2
              className="
                h-4 w-4
                animate-spin
              "
            />
          )}
          {showOnlyUntranslated ? "Show All" : "Show Only Untranslated"}
        </Button>

        <span
          className="
            w-full
            text-sm text-muted-foreground
          "
        >
          {filteredTranslations.length} strings • Language:{" "}
          {projectLanguage || "Unknown"}
        </span>

        <RoleGuard allowedRoles={["translator"]}>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="secondary" size="sm">
                Guide
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Translation Guide</DialogTitle>
                <DialogDescription>
                  How to add translations and use placeholders like{" "}
                  <span
                    className="
                      inline-block
                      px-1 py-0.5
                      text-blue-800 text-xs
                      bg-blue-100
                      rounded-sm border border-blue-200
                    "
                  >
                    %@
                  </span>{" "}
                  and{" "}
                  <span
                    className="
                      inline-block
                      px-1 py-0.5
                      text-blue-800 text-xs
                      bg-blue-100
                      rounded-sm border border-blue-200
                    "
                  >
                    %lld
                  </span>
                  .
                </DialogDescription>
              </DialogHeader>
              <div
                className="
                  space-y-3
                  text-sm
                "
              >
                <ul
                  className="
                    pl-5 space-y-2
                    list-disc
                  "
                >
                  <li>
                    Put your translated text in the <strong>Translation</strong>{" "}
                    field. It will automatically save.
                  </li>
                  <li>
                    The <strong>Comment</strong> describes context/usage. Make
                    sure to read it before translating.
                  </li>
                  <li>
                    You can also check out the reference attached to know where
                    this translation will be displayed.
                  </li>
                  <li>
                    Keep placeholders exactly:{" "}
                    <span
                      className="
                        inline-block
                        px-1 py-0.5
                        text-blue-800 text-xs
                        bg-blue-100
                        rounded-sm border border-blue-200
                      "
                    >
                      %@
                    </span>{" "}
                    (words) and{" "}
                    <span
                      className="
                        inline-block
                        px-1 py-0.5
                        text-blue-800 text-xs
                        bg-blue-100
                        rounded-sm border border-blue-200
                      "
                    >
                      %lld
                    </span>{" "}
                    (numbers) where they fit naturally.
                  </li>
                  <li>
                    If there is no specific translation, copy the same English
                    text.
                  </li>
                  <li>
                    Some translations have a singular and plural form, if this
                    does not apply, just use the same translation for both.
                  </li>
                  <li>
                    If you have further questions, please contact us on Discord!
                    Thank you so much for helping us translate the app!
                  </li>
                </ul>
                <div
                  className="
                    mt-2 space-y-2
                  "
                >
                  <div>
                    <div
                      className="
                        font-medium
                      "
                    >
                      Example usage of{" "}
                      <span
                        className="
                          inline-block
                          px-1 py-0.5
                          text-blue-800 text-xs
                          bg-blue-100
                          rounded-sm border border-blue-200
                        "
                      >
                        %@
                      </span>{" "}
                      (Placeholder for words)
                    </div>
                    <div>
                      <code>
                        {"Welcome, "}
                        <span
                          className="
                            inline-block
                            px-1 py-0.5
                            text-blue-800 text-xs
                            bg-blue-100
                            rounded-sm border border-blue-200
                          "
                        >
                          %@
                        </span>
                        {"!"}
                      </code>
                    </div>
                    <div
                      className="
                        text-muted-foreground
                      "
                    >
                      {"Fr: Bienvenue, "}
                      <span
                        className="
                          inline-block
                          px-1 py-0.5
                          text-blue-800 text-xs
                          bg-blue-100
                          rounded-sm border border-blue-200
                        "
                      >
                        %@
                      </span>
                      {" !"}
                    </div>
                  </div>
                  <div>
                    <div
                      className="
                        font-medium
                      "
                    >
                      Example usage of{" "}
                      <span
                        className="
                          inline-block
                          px-1 py-0.5
                          text-blue-800 text-xs
                          bg-blue-100
                          rounded-sm border border-blue-200
                        "
                      >
                        %lld
                      </span>{" "}
                      (Placeholder for numbers)
                    </div>
                    <div>
                      <code>
                        {"Deleted "}
                        <span
                          className="
                            inline-block
                            px-1 py-0.5
                            text-blue-800 text-xs
                            bg-blue-100
                            rounded-sm border border-blue-200
                          "
                        >
                          %lld
                        </span>
                        {" items."}
                      </code>
                    </div>
                    <div
                      className="
                        text-muted-foreground
                      "
                    >
                      {"Es: Se eliminaron "}
                      <span
                        className="
                          inline-block
                          px-1 py-0.5
                          text-blue-800 text-xs
                          bg-blue-100
                          rounded-sm border border-blue-200
                        "
                      >
                        %lld
                      </span>
                      {" elementos."}
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Close</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </RoleGuard>
      </div>

      {/* Content Area */}
      {filteredTranslations.length === 0 ? (
        isFiltering ? (
          <div
            className="
              flex
              p-8
              text-center text-muted-foreground
              items-center justify-center gap-2
            "
          >
            <Loader2
              className="
                h-4 w-4
                animate-spin
              "
            />
            <span>Filtering</span>
          </div>
        ) : (
          <div
            className="
              p-8
              text-center text-muted-foreground
            "
          >
            {showOnlyUntranslated
              ? "No untranslated strings found. All strings are translated!"
              : "No translatable strings found in this project."}
          </div>
        )
      ) : (
        /* Table */
        <div
          className="
            rounded-md border
            relative
          "
        >
          {isFiltering && (
            <div
              className="
                z-10 flex
                bg-background/50
                rounded-md
                absolute inset-0 backdrop-blur-sm items-center justify-center
              "
            >
              <div
                className="
                  flex
                  px-4 py-2
                  bg-background
                  rounded-lg
                  items-center gap-2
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
                  Filtering...
                </span>
              </div>
            </div>
          )}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Key</TableHead>
                <TableHead>
                  Translation ({projectLanguage?.toUpperCase()})
                </TableHead>
                <TableHead>Comment</TableHead>
                <TableHead>State</TableHead>
                <TableHead
                  className="
                    w-[48px]
                    text-center
                  "
                >
                  Reference
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filteredTranslations.map((translation) => (
                <TableRow key={translation.id}>
                  <TableCell
                    className="
                      max-w-[250px]
                      align-top
                    "
                  >
                    {renderKeyWithPlaceholders(
                      translation.stringKey?.key || "Unknown key",
                    )}
                  </TableCell>
                  {/* Translation Column */}
                  <TableCell
                    className="
                      max-w-[250px]
                      align-top
                    "
                  >
                    <div
                      className="
                        relative
                      "
                    >
                      <TextareaAutosize
                        defaultValue={translation.value || ""}
                        placeholder="Enter translation..."
                        minRows={1}
                        style={{
                          opacity: savingCell === translation.id ? 0.5 : 1,
                        }}
                        disabled={savingCell === translation.id}
                        onBlur={(e) => {
                          const value = e.target.value;
                          if (value !== (translation.value || "")) {
                            handleTranslationSave(translation.id, value);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            const value = e.currentTarget.value;
                            if (value !== (translation.value || "")) {
                              handleTranslationSave(translation.id, value);
                            }
                            e.currentTarget.blur();
                          }
                        }}
                        className="
                          w-full
                          px-3 py-2
                          text-sm
                          bg-transparent
                          border border-input rounded-md
                          resize-none transition-all
                          duration-200 hover:border-input hover:bg-accent/10 focus:border-primary focus:bg-accent/20 focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50
                        "
                      />
                      {savingCell === translation.id && (
                        <div
                          className="
                            flex
                            bg-background/50
                            rounded-md
                            absolute inset-0 items-center justify-center
                          "
                        >
                          <Loader2
                            className="
                              h-4 w-4
                              animate-spin
                            "
                          />
                        </div>
                      )}
                    </div>
                  </TableCell>

                  <TableCell
                    className="
                      max-w-[250px]
                      align-top
                    "
                  >
                    {isAdmin ? (
                      <div
                        className="
                          relative
                        "
                      >
                        <TextareaAutosize
                          defaultValue={translation.stringKey?.comment || ""}
                          placeholder="Add comment..."
                          minRows={1}
                          style={{
                            opacity:
                              savingCell ===
                              `${translation.stringKey?.id}-comment`
                                ? 0.5
                                : 1,
                          }}
                          disabled={
                            savingCell ===
                              `${translation.stringKey?.id}-comment` ||
                            !translation.stringKey
                          }
                          onBlur={(e) => {
                            const value = e.target.value;
                            if (
                              value !==
                                (translation.stringKey?.comment || "") &&
                              translation.stringKey
                            ) {
                              handleCommentSave(
                                translation.stringKey.id,
                                value,
                              );
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault();
                              const value = e.currentTarget.value;
                              if (
                                value !==
                                  (translation.stringKey?.comment || "") &&
                                translation.stringKey
                              ) {
                                handleCommentSave(
                                  translation.stringKey.id,
                                  value,
                                );
                              }
                              e.currentTarget.blur();
                            }
                          }}
                          className="
                            w-full
                            px-3 py-2
                            text-sm
                            bg-transparent
                            border border-input rounded-md
                            resize-none transition-all
                            duration-200 hover:border-input hover:bg-accent/10 focus:border-primary focus:bg-accent/20 focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50
                          "
                        />
                        {savingCell ===
                          `${translation.stringKey?.id}-comment` && (
                          <div
                            className="
                              flex
                              bg-background/50
                              rounded-md
                              absolute inset-0 items-center justify-center
                            "
                          >
                            <Loader2
                              className="
                                h-4 w-4
                                animate-spin
                              "
                            />
                          </div>
                        )}
                      </div>
                    ) : (
                      <div
                        className="
                          text-sm text-muted-foreground whitespace-pre-wrap
                        "
                      >
                        {translation.stringKey?.comment || ""}
                      </div>
                    )}
                  </TableCell>

                  <TableCell
                    className="
                      align-top
                    "
                  >
                    {translation.value && translation.value.trim() && (
                      <Badge variant="success">Translated</Badge>
                    )}
                  </TableCell>
                  {/* Reference Column (moved to end) */}
                  <TableCell
                    className="
                      align-top text-center
                    "
                  >
                    {translation.stringKey && (
                      <div
                        className="
                          inline-flex
                          w-6 h-6
                          mx-auto
                          relative items-center justify-center
                        "
                      >
                        {translation.stringKey.referenceUrl ? (
                          <a
                            href={translation.stringKey.referenceUrl}
                            target="_blank"
                            rel="noreferrer"
                            title="Open reference"
                            className="
                              text-blue-600
                              hover:text-blue-700
                            "
                          >
                            <ImageIcon
                              className="
                                h-5 w-5
                              "
                            />
                          </a>
                        ) : (
                          <button
                            type="button"
                            title="No reference"
                            disabled
                            className="
                              text-muted-foreground
                              opacity-50 cursor-not-allowed
                            "
                          >
                            <ImageIcon
                              className="
                                h-5 w-5
                              "
                            />
                          </button>
                        )}
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => {
                              if (!translation.stringKey) return;
                              setReferenceDialog({
                                open: true,
                                stringKeyId: translation.stringKey.id,
                                url: translation.stringKey.referenceUrl || "",
                                keyText: translation.stringKey.key,
                              });
                            }}
                            title="Edit reference URL"
                            style={{ lineHeight: 0 }}
                            className="
                              p-0.5
                              bg-background
                              border
                              absolute -right-1 -bottom-1 rounded hover:bg-accent
                            "
                          >
                            <Pencil
                              className="
                                h-3 w-3
                              "
                            />
                          </button>
                        )}
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {/* Reference Editor Dialog */}
      <Dialog
        open={referenceDialog.open}
        onOpenChange={(open) =>
          setReferenceDialog((prev) => ({ ...prev, open }))
        }
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Reference</DialogTitle>
            <DialogDescription>
              Set a global reference link for this key. It will show for all
              language projects.
            </DialogDescription>
          </DialogHeader>
          <div
            className="
              space-y-3
            "
          >
            <div
              className="
                text-sm text-muted-foreground
              "
            >
              Key: {referenceDialog.keyText}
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
                Reference URL
              </label>
              <Input
                placeholder="https://..."
                value={referenceDialog.url}
                onChange={(e) =>
                  setReferenceDialog((prev) => ({
                    ...prev,
                    url: e.target.value,
                  }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              onClick={async () => {
                if (!referenceDialog.stringKeyId) return;
                await handleReferenceSave(
                  referenceDialog.stringKeyId,
                  referenceDialog.url,
                );
                setReferenceDialog({
                  open: false,
                  stringKeyId: null,
                  url: "",
                  keyText: "",
                });
              }}
              disabled={
                !!(
                  referenceDialog.stringKeyId &&
                  savingCell === `${referenceDialog.stringKeyId}-reference`
                )
              }
            >
              {referenceDialog.stringKeyId &&
              savingCell === `${referenceDialog.stringKeyId}-reference` ? (
                <>
                  <Loader2
                    className="
                      h-4 w-4
                      mr-2
                      animate-spin
                    "
                  />{" "}
                  Saving
                </>
              ) : (
                "Save"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
