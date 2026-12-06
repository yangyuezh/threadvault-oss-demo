import { normalizeRole, stringContent, timestamp } from "./shared.mjs";
export const chatGptExportAdapter = {
    id: "chatgpt-export",
    canHandle: (record)=>Boolean(record.mapping && typeof record.mapping === "object"),
    parse: (record, index)=>{
        if (!record.mapping || typeof record.mapping !== "object") return null;
        const messages = Object.values(record.mapping).map((node, nodeIndex)=>{
            const message = node?.message;
            if (!message) return null;
            const author = message.author;
            const content = message.content;
            const body = stringContent(content?.parts ?? content?.text ?? content).trim();
            if (!body) return null;
            return {
                id: String(message.id ?? `${index}-${nodeIndex}`),
                role: normalizeRole(author?.role),
                content: body,
                createdAt: message.create_time ? timestamp(message.create_time) : undefined
            };
        }).filter((message)=>message !== null).sort((left, right)=>(left.createdAt ?? 0) - (right.createdAt ?? 0));
        if (!messages.length) return null;
        const createdAt = timestamp(record.create_time ?? record.created_at);
        const updatedAt = timestamp(record.update_time ?? record.updated_at, createdAt);
        const sourceConversationId = String(record.id ?? record.conversation_id ?? `${createdAt}-${index}`);
        return {
            id: `chatgpt-${sourceConversationId}`,
            title: String(record.title ?? messages[0].content.slice(0, 72) ?? "Untitled conversation"),
            source: "ChatGPT",
            sourceConversationId,
            importedAt: Date.now(),
            importMethod: "official-export",
            createdAt,
            updatedAt,
            messages,
            tags: []
        };
    }
};
