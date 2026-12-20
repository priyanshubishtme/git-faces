"use client";
import { useState } from "react";
import { Table2, Rows3, PanelsTopLeft } from "lucide-react";
import type { ProfileData } from "@/lib/types";
import { layouts, type Layout } from "@/lib/projects";
export function ProjectOptions({
  profile,
  layout,
  choose,
  selected,
  select,
}: {
  profile: ProfileData;
  layout: Layout;
  choose: (l: Layout) => void;
  selected: string[];
  select: (names: string[]) => void;
}) {
  const [query, search] = useState("");
  const matches = profile.repos.filter((r) =>
    r.name.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <div className="projectsControl">
      <div className="layoutOptions">
        {layouts.map((value, i) => {
          const Icon = [Table2, Rows3, PanelsTopLeft][i];
          return (
            <button
              key={value}
              type="button"
              aria-pressed={value === layout}
              onClick={() => choose(value)}
            >
              <Icon size={16} />
              {value}
            </button>
          );
        })}
      </div>
      <p>
        {
          {
            table: "Compare languages and stars in columns.",
            list: "One link and description per project.",
            cards: "Two project summaries per row, including forks.",
          }[layout]
        }
      </p>
      <details>
        <summary>
          {selected.length
            ? "Selected projects · " + selected.length
            : "Automatic · top " +
              Math.min(6, profile.repos.length) +
              " by stars"}
        </summary>
        <p>
          Choose up to six in the order you want. The daily workflow refreshes
          their public data.
        </p>
        <button
          type="button"
          className="autoProjects"
          disabled={!selected.length}
          onClick={() => select([])}
        >
          Reset to automatic
        </button>
        <input
          type="search"
          placeholder="Search your repositories"
          aria-label="Search your repositories"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <div className="projectList">
          {matches.map((r) => (
            <label key={r.name}>
              <input
                type="checkbox"
                checked={selected.includes(r.name)}
                disabled={selected.length === 6 && !selected.includes(r.name)}
                onChange={(e) =>
                  select(
                    e.target.checked
                      ? [...selected, r.name]
                      : selected.filter((n) => n !== r.name),
                  )
                }
              />
              <span>
                {selected.includes(r.name)
                  ? selected.indexOf(r.name) + 1 + ". "
                  : ""}
                {r.name}
              </span>
              <small>★ {r.stars}</small>
            </label>
          ))}
          {!matches.length && <p>No matching public projects.</p>}
        </div>
      </details>
    </div>
  );
}
