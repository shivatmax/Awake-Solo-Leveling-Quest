
import { GoogleEvent } from "../types";

export interface ExternalQuestData {
    id: string;
    title: string;
    description: string;
    source: 'CALENDAR' | 'TASK';
    date?: string;
}

export interface SystemSignal {
    source: 'GMAIL';
    count: number;
    snippet: string;
}

export interface RawEmail {
    id: string;
    snippet: string;
    internalDate: string;
    headers: { name: string; value: string }[];
}

// In-Memory Cache
let eventsCache: { data: GoogleEvent[], timestamp: number } | null = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Helper to fetch with Bearer token
const fetchGoogle = async (url: string, token: string, options: RequestInit = {}) => {
    const res = await fetch(url, {
        ...options,
        headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            ...options.headers 
        }
    });
    
    if (res.status === 204) return null; // No content
    if (!res.ok) throw new Error(`Google API Error: ${res.status} ${res.statusText}`);
    return res.json();
};

// --- CALENDAR OPERATIONS ---

export const fetchCalendarEvents = async (token: string, forceRefresh = false): Promise<GoogleEvent[]> => {
    // Check Cache
    if (!forceRefresh && eventsCache && (Date.now() - eventsCache.timestamp < CACHE_DURATION)) {
        return eventsCache.data;
    }

    try {
        const now = new Date();
        // Fetch -1 month to +3 months for better grid coverage
        const start = new Date(now.getFullYear(), now.getMonth() - 1, 1); 
        const end = new Date(now.getFullYear(), now.getMonth() + 3, 0);

        const data = await fetchGoogle(
            `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${start.toISOString()}&timeMax=${end.toISOString()}&singleEvents=true&orderBy=startTime`,
            token
        );

        const events = (data.items || []).map((item: any) => ({
            id: item.id,
            summary: item.summary || 'Untitled Event',
            description: item.description || '',
            location: item.location || '',
            start: item.start,
            end: item.end,
            htmlLink: item.htmlLink,
            reminders: item.reminders // Pass raw reminders to keep state if needed
        }));

        // Update Cache
        eventsCache = { data: events, timestamp: Date.now() };
        return events;

    } catch (e) {
        console.error("Calendar fetch failed", e);
        return eventsCache ? eventsCache.data : []; // Fallback to cache if available
    }
};

interface CalendarEventPayload {
    summary: string;
    description?: string;
    location?: string;
    start: { dateTime: string };
    end: { dateTime: string };
    reminders?: {
        useDefault: boolean;
        overrides?: { method: 'email' | 'popup', minutes: number }[];
    };
}

export const createCalendarEvent = async (token: string, event: CalendarEventPayload): Promise<GoogleEvent | null> => {
    try {
        const data = await fetchGoogle(
            'https://www.googleapis.com/calendar/v3/calendars/primary/events',
            token,
            {
                method: 'POST',
                body: JSON.stringify(event)
            }
        );
        eventsCache = null; // Invalidate cache
        return data;
    } catch (e) {
        console.error("Create Event Failed", e);
        return null;
    }
};

export const updateCalendarEvent = async (token: string, eventId: string, event: CalendarEventPayload): Promise<GoogleEvent | null> => {
    try {
        const data = await fetchGoogle(
            `https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`,
            token,
            {
                method: 'PATCH',
                body: JSON.stringify(event)
            }
        );
        eventsCache = null; // Invalidate cache
        return data;
    } catch (e) {
        console.error("Update Event Failed", e);
        return null;
    }
};

export const deleteCalendarEvent = async (token: string, eventId: string): Promise<boolean> => {
    try {
        await fetchGoogle(
            `https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`,
            token,
            { method: 'DELETE' }
        );
        eventsCache = null; // Invalidate cache
        return true;
    } catch (e) {
        console.error("Delete Event Failed", e);
        return false;
    }
};

// --- TASK OPERATIONS ---

let cachedTaskListId: string | null = null;

const getDefaultTaskList = async (token: string): Promise<string | null> => {
    if (cachedTaskListId) return cachedTaskListId;
    try {
        const listData = await fetchGoogle('https://www.googleapis.com/tasks/v1/users/@me/lists', token);
        const id = listData.items?.[0]?.id || null;
        if(id) cachedTaskListId = id;
        return id;
    } catch(e) { return null; }
};

export const fetchGoogleTasks = async (token: string): Promise<ExternalQuestData[]> => {
    try {
        const listId = await getDefaultTaskList(token);
        if (!listId) return [];

        const taskData = await fetchGoogle(
            `https://www.googleapis.com/tasks/v1/lists/${listId}/tasks?showCompleted=false`,
            token
        );

        return (taskData.items || []).map((item: any) => ({
            id: item.id,
            title: item.title || 'Untitled Task',
            description: item.notes || '',
            source: 'TASK',
            date: item.due
        }));
    } catch (e) {
        console.error("Tasks fetch failed", e);
        return [];
    }
};

// Updated: supports due date
export const createGoogleTask = async (token: string, title: string, notes: string, dueDate?: string): Promise<string | null> => {
    try {
        const listId = await getDefaultTaskList(token);
        if (!listId) return null;

        const body: any = { title, notes };
        if (dueDate) {
            // Google Tasks requires RFC 3339 timestamp string for 'due'
            // NOTE: The time portion is ignored by Google Tasks (it only stores date), 
            // but needs to be sent in full format.
            body.due = dueDate; 
        }

        const data = await fetchGoogle(
            `https://www.googleapis.com/tasks/v1/lists/${listId}/tasks`,
            token,
            {
                method: 'POST',
                body: JSON.stringify(body)
            }
        );
        return data.id;
    } catch (e) {
        console.error("Create Task Failed", e);
        return null;
    }
};

// Parallel Execution for Batch Creation
export const batchCreateGoogleTasks = async (
    token: string, 
    tasks: { title: string; notes: string; dueDate: string }[]
): Promise<(string | null)[]> => {
    // We use Promise.all to simulate a batch request since creating multipart/mixed requests 
    // manually in client-side JS is complex and error-prone without a library.
    // Modern browsers handle these concurrent requests efficiently.
    const promises = tasks.map(task => createGoogleTask(token, task.title, task.notes, task.dueDate));
    return await Promise.all(promises);
};

export const updateGoogleTask = async (token: string, taskId: string, updates: { title?: string, notes?: string, status?: string }) => {
    try {
        const listId = await getDefaultTaskList(token);
        if (!listId) return;

        await fetchGoogle(
            `https://www.googleapis.com/tasks/v1/lists/${listId}/tasks/${taskId}`,
            token,
            {
                method: 'PATCH',
                body: JSON.stringify(updates)
            }
        );
    } catch (e) {
        console.error("Update Task Failed", e);
    }
};

export const completeGoogleTask = async (token: string, taskId: string) => {
    return updateGoogleTask(token, taskId, { status: 'completed' });
};

export const deleteGoogleTask = async (token: string, taskId: string) => {
    try {
        const listId = await getDefaultTaskList(token);
        if (!listId) return;

        await fetchGoogle(
            `https://www.googleapis.com/tasks/v1/lists/${listId}/tasks/${taskId}`,
            token,
            { method: 'DELETE' }
        );
    } catch (e) {
        console.error("Delete Task Failed", e);
    }
};

// --- GMAIL OPERATIONS ---

export const fetchGmailSignals = async (token: string): Promise<SystemSignal | null> => {
    try {
        const data = await fetchGoogle(
            'https://www.googleapis.com/gmail/v1/users/me/labels/INBOX',
            token
        );
        
        return {
            source: 'GMAIL',
            count: data.messagesUnread || 0,
            snippet: `${data.messagesUnread} unread messages requiring attention.`
        };
    } catch (e) {
        console.error("Gmail fetch failed", e);
        return null;
    }
};

export const fetchRecentEmails = async (token: string): Promise<RawEmail[]> => {
    try {
        // Calculate date 3 days ago for 'after:YYYY/MM/DD' query
        const d = new Date();
        d.setDate(d.getDate() - 3);
        const queryDate = `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
        
        // 1. Get List of Message IDs
        const listUrl = `https://www.googleapis.com/gmail/v1/users/me/messages?q=after:${queryDate}&maxResults=20`;
        const listData = await fetchGoogle(listUrl, token);
        
        if (!listData.messages || listData.messages.length === 0) return [];

        // 2. Fetch Details
        const promises = listData.messages.map((msg: any) => 
            fetchGoogle(`https://www.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From`, token)
        );

        const messages = await Promise.all(promises);
        
        return messages.map((m: any) => ({
            id: m.id,
            snippet: m.snippet,
            internalDate: m.internalDate,
            headers: m.payload.headers
        }));

    } catch (e) {
        console.error("Fetch Recent Emails Failed", e);
        return [];
    }
};

// Decode Base64Url
const decodeBase64Url = (str: string) => {
    const base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    return decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
};

export const fetchEmailBody = async (token: string, messageId: string): Promise<string> => {
    try {
        const data = await fetchGoogle(
            `https://www.googleapis.com/gmail/v1/users/me/messages/${messageId}?format=full`, 
            token
        );

        let body = '';
        
        // Check main body
        if (data.payload.body && data.payload.body.data) {
            body = decodeBase64Url(data.payload.body.data);
        } 
        // Check parts (Recursive logic simplified for common structures)
        else if (data.payload.parts) {
            const findBody = (parts: any[]): string | null => {
                // Prefer HTML, then Text
                const htmlPart = parts.find((p: any) => p.mimeType === 'text/html');
                if (htmlPart && htmlPart.body.data) return decodeBase64Url(htmlPart.body.data);

                const textPart = parts.find((p: any) => p.mimeType === 'text/plain');
                if (textPart && textPart.body.data) return decodeBase64Url(textPart.body.data);
                
                // If nested parts (multipart/alternative)
                for (const part of parts) {
                    if (part.parts) {
                        const nested = findBody(part.parts);
                        if (nested) return nested;
                    }
                }
                return null;
            };
            body = findBody(data.payload.parts) || 'No content found.';
        }

        return body;
    } catch (e) {
        console.error("Fetch Email Body Failed", e);
        return "Failed to load email content.";
    }
};

export const createGoogleMeeting = () => {
    window.open('https://meet.google.com/new', '_blank');
};
