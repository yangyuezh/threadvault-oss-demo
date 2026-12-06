import { normalizeRole, sourceFromName, stringContent, timestamp } from "./shared.mjs";
export const genericJsonAdapter = {
    id: "manual-import",
    canHandle: (record)=>Array.isArray(record.messages) || Array.isArray(record.content),
    parse: (record, index, fileName)=>{
        const rawMessages = record.messages ?? record.content;
        if (!Array.isArray(rawMessages)) return null;
        const messages = rawMessages.map((raw, messageIndex)=>{
            if (!raw || typeof raw !== "object") return null;
            const message = raw;
            const body = stringContent(message.text ?? message.content ?? message.parts ?? message.message).trim();
            if (!body) return null;
            return {
                id: String(message.uuid ?? message.id ?? `${index}-${messageIndex}`),
                role: normalizeRole(message.sender ?? message.role ?? message.author),
                content: body,
                createdAt: message.created_at || message.timestamp ? timestamp(message.created_at ?? message.timestamp) : undefined
            };
        }).filter((message)=>message !== null);
        if (!messages.length) return null;
        const source = sourceFromName(fileName);
        const createdAt = timestamp(record.create_time ?? record.created_at);
        const updatedAt = timestamp(record.update_time ?? record.updated_at, createdAt);
        const sourceConversationId = String(record.id ?? record.uuid ?? `${createdAt}-${index}`);
        return {
            id: `${source.toLowerCase()}-${sourceConversationId}`,
            title: String(record.title ?? record.name ?? messages[0].content.slice(0, 72)),
            source,
            sourceConversationId,
            importedAt: Date.now(),
            importMethod: "manual",
            createdAt,
            updatedAt,
            messages,
            tags: []
        };
    }
};
