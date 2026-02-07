"use client";

import { useState, useEffect, useCallback } from "react";

interface Tag {
    id: string;
    name: string;
    color?: string | null;
    createdAt: Date;
    promptCount?: number;
}

interface UseTagsReturn {
    tags: Tag[];
    isLoading: boolean;
    error: string | null;
    refetch: () => Promise<void>;
    createTag: (data: { name: string; color?: string }) => Promise<Tag | null>;
    deleteTag: (id: string) => Promise<boolean>;
}

export function useTags(): UseTagsReturn {
    const [tags, setTags] = useState<Tag[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchTags = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);

            const response = await fetch("/api/tags");
            if (!response.ok) throw new Error("Failed to fetch tags");

            const data = await response.json();
            setTags(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unknown error");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTags();
    }, [fetchTags]);

    const createTag = async (data: {
        name: string;
        color?: string;
    }): Promise<Tag | null> => {
        try {
            const response = await fetch("/api/tags", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || "Failed to create tag");
            }

            const newTag = await response.json();
            await fetchTags();
            return newTag;
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unknown error");
            return null;
        }
    };

    const deleteTag = async (id: string): Promise<boolean> => {
        try {
            const response = await fetch(`/api/tags?id=${id}`, {
                method: "DELETE",
            });
            if (!response.ok) throw new Error("Failed to delete tag");

            await fetchTags();
            return true;
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unknown error");
            return false;
        }
    };

    return {
        tags,
        isLoading,
        error,
        refetch: fetchTags,
        createTag,
        deleteTag,
    };
}
