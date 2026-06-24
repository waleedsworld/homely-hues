import { RoomAnalysis } from "../services/interiorDesignApi";

/**
 * Design report export utilities.
 *
 * Turns a completed {@link RoomAnalysis} into a nicely formatted, human
 * readable Markdown report and triggers a client-side download. This keeps the
 * "Save Recommendations" action fully offline — no backend round trip is
 * required — so premium users always walk away with a tangible artefact of
 * their analysis.
 */

/** Renders a single flashcard's (possibly nested) content as Markdown. */
const renderCardContent = (content: unknown, indent = ""): string => {
  if (content == null) return "";

  if (typeof content === "string") {
    return `${indent}${content}`;
  }

  if (Array.isArray(content)) {
    return content.map((item) => `${indent}- ${String(item)}`).join("\n");
  }

  if (typeof content === "object") {
    return Object.entries(content as Record<string, unknown>)
      .map(([key, value]) => {
        const label = key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
        if (Array.isArray(value)) {
          return `${indent}**${label}:**\n${renderCardContent(value, indent)}`;
        }
        return `${indent}**${label}:** ${String(value)}`;
      })
      .join("\n\n");
  }

  return `${indent}${String(content)}`;
};

/**
 * Builds a Markdown document from a room analysis. Exposed separately from the
 * download helper so it can be unit tested or reused for a clipboard "copy"
 * action without touching the DOM.
 */
export const buildDesignReport = (analysis: RoomAnalysis): string => {
  const { room_details, flashcards } = analysis;
  const generatedAt = new Date().toLocaleString();

  const lines: string[] = [];
  lines.push(`# Homely Hues — Design Report`);
  lines.push("");
  lines.push(`_Generated ${generatedAt}_`);
  lines.push("");
  lines.push(`## Room Overview`);
  lines.push("");
  lines.push(`- **Room type:** ${room_details.room_type}`);
  lines.push(`- **Current style:** ${room_details.current_style}`);
  lines.push(`- **Lighting:** ${room_details.lighting}`);
  lines.push("");
  lines.push(`### Furniture`);
  room_details.furniture.forEach((item) => lines.push(`- ${item}`));
  lines.push("");
  lines.push(`### Color Scheme`);
  lines.push(room_details.color_scheme.map((c) => `\`${c}\``).join(" · "));
  lines.push("");
  lines.push(`## Recommendations`);
  lines.push("");

  flashcards.forEach((card) => {
    lines.push(`### ${card.card}. ${card.title}`);
    lines.push("");
    lines.push(renderCardContent(card.content));
    lines.push("");
  });

  lines.push("---");
  lines.push("");
  lines.push(`Report produced by Homely Hues.`);

  return lines.join("\n");
};

/** Slugifies a room type into a safe file name fragment. */
const slugify = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "room";

/**
 * Serialises the analysis to Markdown and triggers a browser download.
 * Returns the file name used so callers can surface it in a toast.
 */
export const downloadDesignReport = (analysis: RoomAnalysis): string => {
  const report = buildDesignReport(analysis);
  const fileName = `homely-hues-${slugify(analysis.room_details.room_type)}-report.md`;

  const blob = new Blob([report], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  // Release the object URL on the next tick so the download has a chance to start.
  setTimeout(() => URL.revokeObjectURL(url), 0);

  return fileName;
};
