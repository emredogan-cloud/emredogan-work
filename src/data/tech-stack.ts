import type { TechStackItem } from '@/types/content';

/**
 * The technology taxonomy. This is the authority: `TechId` is derived from it
 * (see ./index.ts), so a project referencing a technology that is not listed
 * here fails typecheck rather than rendering an empty chip in production.
 *
 * Every entry appears because it was found in a real manifest, lockfile or
 * infrastructure definition in one of the eight repositories.
 */
export const techStack = [
  // ── Languages ─────────────────────────────────────────────────────────────
  { id: 'typescript', label: 'TypeScript', category: 'language', hue: '#3178C6' },
  { id: 'python', label: 'Python', category: 'language', hue: '#3776AB' },
  { id: 'dart', label: 'Dart', category: 'language', hue: '#0175C2' },
  { id: 'kotlin', label: 'Kotlin', category: 'language', hue: '#7F52FF' },
  { id: 'html', label: 'HTML', category: 'language', hue: '#E34F26' },
  { id: 'css', label: 'CSS', category: 'language', hue: '#1572B6' },

  // ── Frameworks ────────────────────────────────────────────────────────────
  { id: 'nextjs', label: 'Next.js', category: 'framework', hue: '#FFFFFF' },
  { id: 'react', label: 'React', category: 'framework', hue: '#61DAFB' },
  { id: 'fastapi', label: 'FastAPI', category: 'framework', hue: '#009688' },
  { id: 'vite', label: 'Vite', category: 'framework', hue: '#646CFF' },
  { id: 'tailwind', label: 'Tailwind CSS', category: 'framework', hue: '#06B6D4' },
  { id: 'deno', label: 'Deno', category: 'framework', hue: '#70FFAF' },

  // ── Mobile ────────────────────────────────────────────────────────────────
  { id: 'flutter', label: 'Flutter', category: 'mobile', hue: '#02569B' },
  { id: 'riverpod', label: 'Riverpod', category: 'mobile', hue: '#1A73E8' },
  { id: 'react-native', label: 'React Native', category: 'mobile', hue: '#61DAFB' },
  { id: 'expo', label: 'Expo', category: 'mobile', hue: '#FFFFFF' },
  { id: 'android', label: 'Android', category: 'mobile', hue: '#3DDC84' },
  { id: 'mlkit', label: 'ML Kit', category: 'mobile', hue: '#4285F4' },
  { id: 'revenuecat', label: 'RevenueCat', category: 'mobile', hue: '#FF6B6B' },

  // ── Cloud ─────────────────────────────────────────────────────────────────
  { id: 'aws-lambda', label: 'AWS Lambda', category: 'cloud', hue: '#FF9900' },
  { id: 'cognito', label: 'AWS Cognito', category: 'cloud', hue: '#DD344C' },
  { id: 'bedrock', label: 'AWS Bedrock', category: 'cloud', hue: '#01A88D' },
  { id: 'athena', label: 'AWS Athena', category: 'cloud', hue: '#8C4FFF' },
  { id: 'cloudflare', label: 'Cloudflare R2', category: 'cloud', hue: '#F38020' },
  { id: 'vercel', label: 'Vercel', category: 'cloud', hue: '#FFFFFF' },
  { id: 'supabase', label: 'Supabase', category: 'cloud', hue: '#3ECF8E' },

  // ── Data ──────────────────────────────────────────────────────────────────
  { id: 'postgres', label: 'PostgreSQL', category: 'data', hue: '#4169E1' },
  { id: 'dynamodb', label: 'DynamoDB', category: 'data', hue: '#4053D6' },
  { id: 'drizzle', label: 'Drizzle ORM', category: 'data', hue: '#C5F74F' },
  { id: 'pglite', label: 'PGlite', category: 'data', hue: '#4169E1' },
  { id: 'zustand', label: 'Zustand', category: 'data', hue: '#FF9900' },

  // ── AI ────────────────────────────────────────────────────────────────────
  { id: 'claude', label: 'Claude', category: 'ai', hue: '#CF6A4C' },
  { id: 'gemini', label: 'Gemini', category: 'ai', hue: '#8E75FF' },
  { id: 'zod', label: 'Zod', category: 'ai', hue: '#3E67B1' },

  // ── DevOps & tooling ──────────────────────────────────────────────────────
  { id: 'terraform', label: 'Terraform', category: 'devops', hue: '#7B42BC' },
  { id: 'turborepo', label: 'Turborepo', category: 'devops', hue: '#EF4444' },
  { id: 'gradle', label: 'Gradle', category: 'devops', hue: '#02303A' },
  { id: 'coroutines', label: 'Coroutines', category: 'devops', hue: '#7F52FF' },
  { id: 'playwright', label: 'Playwright', category: 'tooling', hue: '#2EAD33' },
  { id: 'vitest', label: 'Vitest', category: 'tooling', hue: '#729B1B' },
  { id: 'sentry', label: 'Sentry', category: 'tooling', hue: '#362D59' },
  { id: 'posthog', label: 'PostHog', category: 'tooling', hue: '#F54E00' },
] as const satisfies readonly TechStackItem[];
