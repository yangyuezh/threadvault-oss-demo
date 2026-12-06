export function stringContent(value) {
    if (typeof value === "string") return value;
    if (Array.isArray(value)) return value.map(stringContent).filter(Boolean).join("\n");
    if (value && typeof value === "object") {
        const record = value;
        if (record.text) return stringContent(record.text);
        if (record.content) return stringContent(record.content);
        if (record.parts) return stringContent(record.parts);
    }
    return "";
}
export function normalizeRole(role) {
    const value = String(role ?? "").toLowerCase();
    if (["system", "developer", "tool"].includes(value)) return value;
    return value === "user" || value === "human" ? "user" : "assistant";
}
export function sourceFromName(name) {
    const lower = name.toLowerCase();
    if (lower.includes("claude")) return "Claude";
    if (lower.includes("gemini") || lower.includes("bard")) return "Gemini";
    if (lower.includes("perplexity")) return "Perplexity";
    if (lower.includes("copilot")) return "Microsoft Copilot";
    if (lower.includes("grok")) return "Grok";
    if (lower.includes("poe")) return "Poe";
    if (lower.includes("deepseek")) return "DeepSeek";
    if (lower.includes("kimi") || lower.includes("moonshot")) return "Kimi";
    if (lower.includes("qwen") || lower.includes("tongyi")) return "Qwen";
    if (lower.includes("doubao")) return "Doubao";
    if (lower.includes("yuanbao")) return "Tencent Yuanbao";
    if (lower.includes("wenxin") || lower.includes("ernie")) return "Wenxin";
    if (lower.includes("zhipu") || lower.includes("chatglm")) return "Zhipu Qingyan";
    if (lower.includes("chatgpt") || lower.includes("conversation")) return "ChatGPT";
    return "Other";
}
export function timestamp(value, fallback = Date.now()) {
    if (typeof value === "number" && Number.isFinite(value)) {
        return value > 10_000_000_000 ? value : value * 1000;
    }
    const parsed = Date.parse(String(value ?? ""));
    return Number.isNaN(parsed) ? fallback : parsed;
}
export function stableHash(value) {
    let hash = 2166136261;
    for(let index = 0; index < value.length; index += 1){
        hash ^= value.charCodeAt(index);
        hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(36);
}
