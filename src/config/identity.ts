/**
 * Central identity + attribution configuration.
 *
 * The portfolio belongs to `karun2707`. All six showcased repositories are owned
 * by `bhuwanb23`; nothing here claims ownership of them.
 *
 * ATTRIBUTION POLICY
 * - A contribution is "verified" only when the public GitHub record attributes
 *   commits / PRs / issues to `GITHUB_USER` (or an alias listed in CONFIRMED_ALIASES).
 * - Accounts listed in CANDIDATE_ALIASES have a similar name but are NOT linked to
 *   `karun2707` in any public data. Their work is shown as "candidate – pending
 *   confirmation" until the owner moves the login into CONFIRMED_ALIASES.
 */
export const GITHUB_USER = "karun2707";
export const GITHUB_URL = `https://github.com/${GITHUB_USER}`;
export const DISPLAY_NAME = "K Arun";

/** Logins the owner has confirmed are him. Add "Arun681343" here to promote the HerbChain work to "verified". */
export const CONFIRMED_ALIASES: string[] = [];

/** Same-name accounts found in public history – not verified as the owner. */
export const CANDIDATE_ALIASES: Record<string, string[]> = {
  HerbChain: ["Arun681343"],
};

export const SNAPSHOT_DATE = "20 Dec 2026";

export const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "contributions", label: "Contributions" },
  { id: "technologies", label: "Technologies" },
  { id: "github", label: "GitHub" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof NAV_ITEMS)[number]["id"] | "approach";
