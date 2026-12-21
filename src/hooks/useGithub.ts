import { useEffect, useState } from "react";
import {
  type Calendar,
  type ContributionRecord,
  type Footprint,
  type GhProfile,
  type GhRepo,
  type Result,
  SNAPSHOT_FOOTPRINT,
  SNAPSHOT_PROFILE,
  SNAPSHOT_REPOS,
  getCalendar,
  getFootprint,
  getProfile,
  getRepos,
  verifyProject,
} from "@/lib/github";
import type { Project } from "@/data/contributions";

export type Load<T> = { loading: boolean; data: T; source: Result<T>["source"] };

function useLoader<T>(load: () => Promise<Result<T>>, initial: T, deps: unknown[] = []): Load<T> {
  const [state, setState] = useState<Load<T>>({ loading: true, data: initial, source: "snapshot" });
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true }));
    load().then((r) => alive && setState({ loading: false, data: r.data, source: r.source }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}

export const useProfile = () => useLoader<GhProfile>(getProfile, SNAPSHOT_PROFILE);
export const useRepos = () => useLoader<GhRepo[]>(getRepos, SNAPSHOT_REPOS);
export const useFootprint = () => useLoader<Footprint>(getFootprint, SNAPSHOT_FOOTPRINT);
export const useCalendar = (year: number | "last") =>
  useLoader<Calendar | null>(() => getCalendar(year), null, [year]);

export interface ProjectRecordState {
  loading: boolean;
  record: ContributionRecord;
}

/** Re-verifies every showcased project against the live public record (cached, de-duplicated). */
export function useProjectRecords(projects: Project[]): Record<string, ProjectRecordState> {
  const initial = () =>
    Object.fromEntries(
      projects.map((p) => [
        p.id,
        {
          loading: true,
          record: {
            status: p.contribution.staticActivity.length ? "candidate" : p.contribution.declared ? "declared" : "none",
            activity: p.contribution.staticActivity,
            source: "snapshot",
            logins: [],
          } as ContributionRecord,
        },
      ]),
    );
  const [state, setState] = useState<Record<string, ProjectRecordState>>(initial);
  useEffect(() => {
    let alive = true;
    projects.forEach((p) => {
      verifyProject(p)
        .then((record) => alive && setState((s) => ({ ...s, [p.id]: { loading: false, record } })))
        .catch(() => alive && setState((s) => ({ ...s, [p.id]: { ...s[p.id], loading: false } })));
    });
    return () => {
      alive = false;
    };
  }, [projects]);
  return state;
}
