import type { LucideIcon } from 'lucide-react';

export type NavId =
  | 'panorama'
  | 'knowledge'
  | 'projects'
  | 'delivery'
  | 'business'
  | 'roadmap';

export type ArchLayerId = 'user' | 'frontend' | 'app' | 'data' | 'ai' | 'infra';
export type ArchOrGuardId = ArchLayerId | 'guard';

export interface NavItem {
  id: NavId;
  label: string;
}

export interface SopStep {
  key: string;
  label: string;
  desc: string;
}

export interface LifecycleStep {
  id: number;
  num: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  color: string;
  bgLight: string;
  bgDark: string;
  summary: string;
  deliverables: string[];
  aiTools: string[];
  relatedDomains: number[];
  sopSteps: SopStep[];
}

export interface KnowledgeDomain {
  id: number;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  badgeClass: string;
  darkBadgeClass: string;
  layers: ArchOrGuardId[];
  description: string;
  modules: string[];
}

export interface ArchitectureLayer {
  id: ArchLayerId;
  name: string;
  stack: string;
  icon: LucideIcon;
  lightBg: string;
  darkBg: string;
  pillLight: string;
  pillDark: string;
  detail: string;
  techPoints: string[];
}

export interface EngineeringGuard {
  name: string;
  desc: string;
}

export interface CaseStudyStep {
  id: number;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  color: string;
  darkColor: string;
  layers: ArchOrGuardId[];
  tech: string;
  detail: string;
}

export interface DeliveryStage {
  id: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  lightColor: string;
  darkColor: string;
  cmd: string;
  detail: string;
}

export interface BusinessPillar {
  id: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  lightStyle: string;
  darkStyle: string;
  metric: string;
}

export interface RolePath {
  id: string;
  label: string;
  desc: string;
  focusDomains: number[];
}

export interface OrderPreset {
  id: string;
  label: string;
  text: string;
}

export interface ParsedSku {
  name: string;
  qty: number;
  unit: string;
  price: number;
}

export interface ParsedOrder {
  id: string;
  user: string;
  phone: string;
  skus: ParsedSku[];
  amount: number;
  status: '已校验' | '缺手机号';
}

export interface SkuSummaryItem {
  name: string;
  qty: number;
  unit: string;
  subtotal: number;
}

export interface RevenueProjectionPoint {
  month: string;
  rev: number;
  cost: number;
  profit: number;
}

export interface RevenueMetrics {
  paidUsers: number;
  mrr: number;
  monthlyCost: number;
  monthlyNetProfit: number;
  grossMargin: number;
  projection: RevenueProjectionPoint[];
  maxRev: number;
  yearTotalRev: number;
  yearTotalProfit: number;
}

export type SelectedNode =
  | { kind: 'lifecycle'; payload: LifecycleStep; sopKey?: string }
  | { kind: 'domain'; payload: KnowledgeDomain }
  | { kind: 'arch'; payload: ArchitectureLayer }
  | { kind: 'guard'; payload: { title: string; items: EngineeringGuard[] } }
  | { kind: 'caseStep'; payload: CaseStudyStep }
  | { kind: 'delivery'; payload: DeliveryStage }
  | { kind: 'business'; payload: BusinessPillar }
  | { kind: 'knowledgeItem'; payload: { id: string } };

export interface KnowledgeNavTarget {
  domainId?: number;
  tab?: 'handbook' | 'stages' | 'explore';
  exploreSubTab?: 'relations' | 'errors' | 'examples' | 'items' | 'templates';
  exampleId?: string;
  templateQuery?: string;
  errorQuery?: string;
  nonce: number;
}

export interface DeliveryNavTarget {
  tab?: 'pipeline' | 'quality' | 'terminal' | 'tools';
  terminalQuery?: string;
  terminalOs?: 'compare' | 'macos' | 'linux' | 'powershell' | 'cmd';
  nonce: number;
}

export interface ProjectsNavTarget {
  subTab?: 'sim' | 'tutorial' | 'labs' | 'flows' | 'blueprint' | 'workbench';
  project?: 'order' | 'zhida';
  tutorialId?: string;
  stepNo?: number;
  nonce: number;
}

export interface SearchResultItem {
  id: string;
  type: string;
  title: string;
  data: SelectedNode;
  navAction?: {
    nav: NavId;
    knowledgeTarget?: Omit<KnowledgeNavTarget, 'nonce'>;
    deliveryTarget?: Omit<DeliveryNavTarget, 'nonce'>;
    projectsTarget?: Omit<ProjectsNavTarget, 'nonce'>;
  };
}
