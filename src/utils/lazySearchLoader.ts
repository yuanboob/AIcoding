import type { SearchResultItem } from '../types/panorama';
import type { buildSearchResults } from './metrics';

type SearchSources = Parameters<typeof buildSearchResults>[1];

let cachedSourcesPromise: Promise<SearchSources> | null = null;
let cachedSources: SearchSources | null = null;

/**
 * Dynamically imports heavy datasets only when the user actually interacts
 * with global search, keeping initial JS bundle significantly smaller.
 */
export function loadSearchSources(): Promise<SearchSources> {
  if (cachedSources) return Promise.resolve(cachedSources);
  if (!cachedSourcesPromise) {
    cachedSourcesPromise = Promise.all([
      import('../data/panoramaData'),
      import('../data/realKnowledgeIndex'),
      import('../data/knowledgeExamplesData'),
      import('../data/repoTemplatesData'),
      import('../data/errorClinicData'),
      import('../data/terminalCommandsData'),
      import('../data/projectTutorials'),
      import('./metrics'),
    ]).then(
      ([
        panorama,
        knowledge,
        examples,
        templates,
        errors,
        terminals,
        tutorials,
      ]) => {
        const sources: SearchSources = {
          lifecycleSteps: panorama.LIFECYCLE_STEPS,
          knowledgeDomains: panorama.KNOWLEDGE_DOMAINS,
          archLayers: panorama.ARCHITECTURE_LAYERS,
          caseStudySteps: panorama.CASE_STUDY_STEPS,
          deliveryStages: panorama.DELIVERY_STAGES,
          realKnowledgeItems: knowledge.REAL_KNOWLEDGE_ITEMS,
          workedExamples: examples.KNOWLEDGE_WORKED_EXAMPLES,
          bizTemplates: templates.BIZ_TEMPLATES_FULL,
          templateItems: templates.TEMPLATE_ITEMS_FULL,
          errorClinicEntries: errors.ERROR_CLINIC_ENTRIES,
          terminalCommands: terminals.TERMINAL_COMMAND_ENTRIES,
          projectTutorials: tutorials.PROJECT_TUTORIALS,
        };
        cachedSources = sources;
        return sources;
      }
    );
  }
  return cachedSourcesPromise;
}

export async function runLazySearch(query: string): Promise<SearchResultItem[]> {
  if (!query.trim()) return [];
  const [sources, { buildSearchResults }] = await Promise.all([
    loadSearchSources(),
    import('./metrics'),
  ]);
  return buildSearchResults(query, sources);
}
