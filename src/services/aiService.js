// src/services/aiService.js

import { GoogleGenerativeAI } from '@google/generative-ai';

class BaseProvider {
    /**
     * Simple heuristic to detect if a message is a task creation request.
     * Returns { hasTask: boolean, text: string, deadline: string|null }
     */
    parseTask(text) {
        const lower = text.toLowerCase();
        const triggers = ['remind me to', 'add task', 'create task', 'todo', 'new task'];

        for (const trigger of triggers) {
            if (lower.startsWith(trigger)) {
                let taskText = text.slice(trigger.length).trim();
                // Remove leading colons or whitespace
                taskText = taskText.replace(/^[:\s]+/, '');
                return { hasTask: true, text: taskText, deadline: null };
            }
        }
        return { hasTask: false };
    }

    async *chatStream(message, history = []) {
        yield "Provider not implemented.";
    }
}

/**
 * Multi‑provider LLM service.
 *
 * Supported providers (selected via VITE_LLM_PROVIDER env var):
 *   - gemini   : Google Gemini (default)
 *   - openai   : OpenAI Chat Completions (requires VITE_OPENAI_API_KEY)
 *   - ollama   : Local Ollama server (requires VITE_OLLAMA_URL)
 */

class GeminiProvider extends BaseProvider {
    constructor(apiKey) {
        super();
        this.apiKey = apiKey;
        // Use default v1beta API (don't specify apiVersion)
        this.genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;
        // Use gemini-1.5-flash which is available in v1beta
        this.model = this.genAI?.getGenerativeModel({ model: 'gemini-2.5-flash' });
        this.systemPrompt = `You are Aura, a personal AI assistant that is proactive, intelligent, and human‑like.`;
    }

    async *chatStream(message, history = []) {
        if (!this.apiKey || !this.model) {
            yield "⚠️ Gemini API key is not configured. Please add VITE_GEMINI_API_KEY to your .env file. See the setup guide for instructions.";
            return;
        }

        // Transform app history (sender/text) to Gemini history (role/parts)
        let geminiHistory = history.map(msg => ({
            role: msg.sender === 'user' ? 'user' : 'model',
            parts: [{ text: msg.text }]
        }));

        // Gemini requires history to start with a user message.
        // Remove any leading model messages (e.g. the welcome message).
        while (geminiHistory.length > 0 && geminiHistory[0].role === 'model') {
            geminiHistory.shift();
        }

        const chat = this.model.startChat({
            history: geminiHistory,
            systemInstruction: {
                role: 'system',
                parts: [{ text: this.systemPrompt }]
            },
        });

        try {
            const result = await chat.sendMessageStream(message);
            for await (const chunk of result.stream) {
                if (chunk.text) yield chunk.text();
            }
        } catch (error) {
            yield `Error: ${error.message}`;
        }
    }
}

class OpenAIProvider extends BaseProvider {
    constructor(apiKey) {
        super();
        this.apiKey = apiKey;
        this.endpoint = 'https://api.openai.com/v1/chat/completions';
        this.model = 'gpt-4o-mini'; // default – can be overridden via env if needed
    }

    async *chatStream(message, history = []) {
        if (!this.apiKey) {
            yield "⚠️ OpenAI API key is not configured. Please add VITE_OPENAI_API_KEY to your .env file, or switch to Gemini by setting VITE_LLM_PROVIDER=gemini.";
            return;
        }

        // Transform app history (sender/text) to OpenAI messages (role/content)
        const messages = history.map(msg => ({
            role: msg.sender === 'user' ? 'user' : 'assistant',
            content: msg.text
        }));

        const payload = {
            model: this.model,
            messages: [
                ...messages,
                { role: 'user', content: message },
            ],
            stream: true,
        };

        try {
            const response = await fetch(this.endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${this.apiKey}`,
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const err = await response.text();
                yield `OpenAI error: ${response.status} – ${err}`;
                return;
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder('utf-8');
            let buffer = '';
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop(); // keep incomplete line
                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const data = line.replace('data: ', '').trim();
                        if (data === '[DONE]') return;
                        try {
                            const json = JSON.parse(data);
                            const delta = json.choices?.[0]?.delta?.content;
                            if (delta) yield delta;
                        } catch (_) { }
                    }
                }
            }
        } catch (error) {
            yield `Network error: ${error.message}. Please check your internet connection.`;
        }
    }
}

class OllamaProvider extends BaseProvider {
    constructor(baseUrl) {
        super();
        this.baseUrl = baseUrl.replace(/\/*$/, ''); // strip trailing slash
        this.model = 'llama3'; // default local model – can be changed via env if desired
    }

    async *chatStream(message, history = []) {
        // Transform app history (sender/text) to Ollama messages (role/content)
        const messages = history.map(msg => ({
            role: msg.sender === 'user' ? 'user' : 'assistant',
            content: msg.text
        }));

        const payload = {
            model: this.model,
            messages: [
                ...messages,
                { role: 'user', content: message },
            ],
            stream: true,
        };
        const response = await fetch(`${this.baseUrl}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!response.ok) {
            const err = await response.text();
            yield `Ollama error: ${response.status} – ${err}`;
            return;
        }
        const reader = response.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let buffer = '';
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop();
            for (const line of lines) {
                if (!line) continue;
                try {
                    const json = JSON.parse(line);
                    if (json.message?.content) yield json.message.content;
                } catch (_) { }
            }
        }
    }
}

/**
 * Factory that returns the appropriate provider based on env configuration.
 */
function createProvider() {
    const provider = import.meta.env.VITE_LLM_PROVIDER?.toLowerCase() || 'gemini';
    switch (provider) {
        case 'openai':
            return new OpenAIProvider(import.meta.env.VITE_OPENAI_API_KEY);
        case 'ollama':
            return new OllamaProvider(import.meta.env.VITE_OLLAMA_URL);
        case 'gemini':
        default:
            return new GeminiProvider(import.meta.env.VITE_GEMINI_API_KEY);
    }
}

// Export a singleton that the UI can use.
export const aiService = createProvider();
