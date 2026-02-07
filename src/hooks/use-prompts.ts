"use client";

import { useState, useEffect, useCallback } from "react";
import type { Prompt, Tag } from "@/types";

interface UsePromptsOptions {
    search?: string;
    tagIds?: string[];
    favoriteOnly?: boolean;
}

interface UsePromptsReturn {
    prompts: Prompt[];
    isLoading: boolean;
    error: string | null;
    refetch: () => Promise<void>;
    createPrompt: (data: { title: string; content: string; tagIds?: string[] }) => Promise<Prompt | null>;
    updatePrompt: (id: string, data: Partial<Prompt> & { tagIds?: string[] }) => Promise<Prompt | null>;
    deletePrompt: (id: string) => Promise<boolean>;
    toggleFavorite: (id: string) => Promise<boolean>;
}

export function usePrompts(options: UsePromptsOptions = {}): UsePromptsReturn {
    const [prompts, setPrompts] = useState<Prompt[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchPrompts = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);

            const params = new URLSearchParams();
            if (options.search) params.set("search", options.search);
            if (options.tagIds) {
                options.tagIds.forEach((id) => params.append("tagId", id));
            }
            if (options.favoriteOnly) params.set("favorite", "true");

            const response = await fetch(`/api/prompts?${params.toString()}`);
            if (!response.ok) throw new Error("Failed to fetch prompts");

            const data = await response.json();
            setPrompts(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unknown error");
        } finally {
            setIsLoading(false);
        }
    }, [options.search, options.tagIds, options.favoriteOnly]);

    useEffect(() => {
        fetchPrompts();
    }, [fetchPrompts]);

    const createPrompt = async (data: {
        title: string;
        content: string;
        tagIds?: string[];
    }): Promise<Prompt | null> => {
        try {
            const response = await fetch("/api/prompts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!response.ok) throw new Error("Failed to create prompt");

            const newPrompt = await response.json();
            await fetchPrompts();
            return newPrompt;
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unknown error");
            return null;
        }
    };

    const updatePrompt = async (
        id: string,
        data: Partial<Prompt> & { tagIds?: string[] }
    ): Promise<Prompt | null> => {
        try {
            const response = await fetch(`/api/prompts/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!response.ok) throw new Error("Failed to update prompt");

            const updatedPrompt = await response.json();
            await fetchPrompts();
            return updatedPrompt;
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unknown error");
            return null;
        }
    };

    const deletePrompt = async (id: string): Promise<boolean> => {
        try {
            const response = await fetch(`/api/prompts/${id}`, {
                method: "DELETE",
            });
            if (!response.ok) throw new Error("Failed to delete prompt");

            await fetchPrompts();
            return true;
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unknown error");
            return false;
        }
    };

    const toggleFavorite = async (id: string): Promise<boolean> => {
        const prompt = prompts.find((p) => p.id === id);
        if (!prompt) return false;

        const result = await updatePrompt(id, { isFavorite: !prompt.isFavorite });
        return result !== null;
    };

    return {
        prompts,
        isLoading,
        error,
        refetch: fetchPrompts,
        createPrompt,
        updatePrompt,
        deletePrompt,
        toggleFavorite,
    };
}
