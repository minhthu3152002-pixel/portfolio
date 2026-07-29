import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  content,
  projects,
  getProject,
  enabledSections,
  sectionSlug,
  sectionBySlug,
  t,
} from '@/lib/content';
import { ProjectDetail } from '@/components/ProjectDetail';

type ProjectPageParams = { id: string; tab?: string[] };

export function generateStaticParams() {
  // Only enabled projects/sections get routes. The first enabled section is
  // the default tab, rendered at the bare `/project/[id]` route (tab: []);
  // every other section gets its own `/project/[id]/[tab-slug]` route.
  return projects.flatMap((p) =>
    enabledSections(p).map((s, i) => ({
      id: p.id,
      tab: i === 0 ? [] : [sectionSlug(s)],
    })),
  );
}

export function generateMetadata({
  params,
}: {
  params: ProjectPageParams;
}): Metadata {
  const project = getProject(params.id);
  if (!project) return {};
  const section = sectionBySlug(project, params.tab?.[0]);
  const projectTitle = `${t(project.title, 'en')} — ${t(content.site.title, 'en')}`;
  const isDefaultTab = section === enabledSections(project)[0];
  return {
    title: isDefaultTab || !section ? projectTitle : `${t(section.label, 'en')} — ${projectTitle}`,
    description: t(project.short, 'en'),
  };
}

export default function ProjectPage({ params }: { params: ProjectPageParams }) {
  const project = getProject(params.id);
  if (!project) notFound();
  const section = sectionBySlug(project, params.tab?.[0]);
  if (!section) notFound();
  return <ProjectDetail project={project} activeSectionId={section.id} />;
}
