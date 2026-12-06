import { normalizeRole, stringContent, timestamp } from "./shared.mjs";
export const claudeExportAdapter = {
    id: "claude-export",
    canHandle: (record)=>Array.isArray(record.chat_messages),
    parse: (record, index)=>{
        const rawMessages = record.chat_messages;
        if (!Array.isArray(rawMessages)) return null;
        const messages = rawMessages.map((raw, messageIndex)=>{
            if (!raw || typeof raw !== "object") return null;
            const message = raw;
            const body = stringContent(message.text ?? message.content ?? message.parts).trim();
            if (!body) return null;
            return {
                id: String(message.uuid ?? message.id ?? `${index}-${messageIndex}`),
                role: normalizeRole(message.sender ?? message.role ?? message.author),
                content: body,
                createdAt: message.created_at || message.timestamp ? timestamp(message.created_at ?? message.timestamp) : undefined
            };
        }).filter((message)=>message !== null);
        if (!messages.length) return null;
        const createdAt = timestamp(record.created_at ?? record.create_time);
        const updatedAt = timestamp(record.updated_at ?? record.update_time, createdAt);
        const sourceConversationId = String(record.uuid ?? record.id ?? `${createdAt}-${index}`);
        return {
            id: `claude-${sourceConversationId}`,
            title: String(record.name ?? record.title ?? messages[0].content.slice(0, 72)),
            source: "Claude",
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
