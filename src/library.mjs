import { chatGptExportAdapter } from "./adapters/chatgpt-export.mjs";
import { claudeExportAdapter } from "./adapters/claude-export.mjs";
import { genericJsonAdapter } from "./adapters/generic-json.mjs";

const adapters = [chatGptExportAdapter, claudeExportAdapter, genericJsonAdapter];

function rowsFromJson(value) {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.conversations)) return value.conversations;
  if (Array.isArray(value?.data)) return value.data;
  return [value];
}

// Preserve the imported record alongside the normalized, searchable messages.
export async function parseArchive(text, fileName) {
  const rows = rowsFromJson(JSON.parse(text));
  const result = [];
  for (const [index, record] of rows.entries()) {
    if (!record || typeof record !== "object" || Array.isArray(record)) continue;
    const adapter = adapters.find(candidate => candidate.canHandle(record));
    if (!adapter) continue;
    const item = adapter.parse(record, index, fileName);
    if (!item) continue;
    if (adapter === genericJsonAdapter) {
      const hasSource = typeof record.source === "string" && record.source.trim();
      if (hasSource) item.source = record.source.trim();
      if (Array.isArray(record.tags)) item.tags = record.tags.filter(tag => typeof tag === "string");
    }
    const declaredId = record.id ?? record.uuid ?? record.conversation_id;
    let key = declaredId == null ? null : String(declaredId);
    if (!key) {
      const bytes = new TextEncoder().encode(JSON.stringify(record));
      const digest = await crypto.subtle.digest("SHA-256", bytes);
      key = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
    }
    item.id = JSON.stringify([adapter.id, item.source, key]);
    result.push({ ...item, originalRecord: record, importFile: fileName });
  }
  if (!result.length) throw new Error("No conversations with text messages were found in this JSON file.");
  return result;
}

export function searchVault(items, query) {
  const needle = query.trim().toLowerCase();
  return items.filter(conversation => {
    if (!needle) return true;
    const haystack = [
      conversation.title, conversation.source, ...conversation.tags,
      ...conversation.messages.map(message => message.content),
    ].join(" ").toLowerCase();
    return haystack.includes(needle);
  }).sort((a, b) => b.updatedAt - a.updatedAt);
}
