import type { Metadata } from "next";
import SiteChrome from "@/components/SiteChrome";
import { ProjectGroups } from "@/components/ProjectRow";
import { getProjects, getSettings } from "@/lib/content";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Work",
  description: "Every published project: Shopify builds for clients, front-end work and my own projects.",
};

export default async function WorkIndex() {
  const [settings, projects] = await Promise.all([getSettings(), getProjects()]);
  return (
    <SiteChrome settings={settings}>
      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <span className="label">Work</span>
            <h1 className="page-title">All projects</h1>
            <p>Client work comes through my role at Bevy Commerce. Rows with an arrow have a full write-up.</p>
          </div>
          {projects.length ? <ProjectGroups projects={projects} /> : <p className="empty">No published projects yet.</p>}
        </div>
      </section>
    </SiteChrome>
  );
}
