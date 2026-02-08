import { i } from '@instantdb/react';

const _schema = i.schema({
  entities: {
    users: i.entity({
      email: i.string().unique().indexed(),
      name: i.string().optional(),
      role: i.string(),
      createdAt: i.date(),
      updatedAt: i.date(),
    }),
    // Base XCStrings file information
    baseFiles: i.entity({
      fileName: i.string(),
      sourceLanguage: i.string(), // e.g., "en"
      uploadedAt: i.number(),
      updatedAt: i.number(),
      version: i.string().optional(), // XCStrings version
    }),
    // Global string keys and comments (shared across all projects)
    stringKeys: i.entity({
      key: i.string().unique().indexed(),
      comment: i.string().optional(),
      referenceUrl: i.string().optional(),
      shouldTranslate: i.boolean(),
      sourceLanguage: i.string(), // e.g., "en"
    }),
    // Language-specific projects
    projects: i.entity({
      name: i.string(),
      languageCode: i.string(), // e.g., "fil-PH", "es", "fr"
      createdAt: i.number(),
      updatedAt: i.number(),
      color: i.string().optional(),
    }),
    // Base translations from the original XCStrings file
    baseTranslations: i.entity({
      languageCode: i.string(), // e.g., "fil-PH", "en", etc.
      value: i.string(),
      state: i.string(), // "new", "translated", "reviewed"
    }),
    // Translations for specific string keys in specific projects
    translations: i.entity({
      value: i.string(),
      state: i.string(), // "new", "translated", "reviewed"
    }),
  },
  links: {
    baseFileCreator: {
      forward: { on: 'baseFiles', has: 'one', label: 'creator', required: true },
      reverse: { on: 'users', has: 'many', label: 'baseFiles' },
    },
    stringKeyBaseFile: {
      forward: { on: 'stringKeys', has: 'one', label: 'baseFile', required: true },
      reverse: { on: 'baseFiles', has: 'many', label: 'stringKeys' },
    },
    baseTranslationStringKey: {
      forward: { on: 'baseTranslations', has: 'one', label: 'stringKey', required: true },
      reverse: { on: 'stringKeys', has: 'many', label: 'baseTranslations' },
    },
    projectsCreator: {
      forward: { on: 'projects', has: 'one', label: 'creator', required: true },
      reverse: { on: 'users', has: 'many', label: 'createdProjects' },
    },
    projectBaseFile: {
      forward: { on: 'projects', has: 'one', label: 'baseFile', required: true },
      reverse: { on: 'baseFiles', has: 'many', label: 'projects' },
    },
    translationStringKey: {
      forward: { on: 'translations', has: 'one', label: 'stringKey', required: true },
      reverse: { on: 'stringKeys', has: 'many', label: 'translations' },
    },
    translationProject: {
      forward: { on: 'translations', has: 'one', label: 'project', required: true },
      reverse: { on: 'projects', has: 'many', label: 'translations' },
    },
  },
  rooms: {
    projects: {
      // Presence data for users viewing/editing a specific project
      presence: i.entity({
        userId: i.string().optional(),
        displayName: i.string().optional(),
        color: i.string().optional(),
      }),
    },
  },
});

// This helps Typescript display nicer intellisense
type _AppSchema = typeof _schema;
interface AppSchema extends _AppSchema {}
const schema: AppSchema = _schema;

export type { AppSchema };
export default schema;
