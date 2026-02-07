"use client";

import { PromptListItem } from "./prompt-list-item";
import { Loader2, Plus, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Prompt } from "@/types";

interface PromptListProps {
    prompts: Prompt[];
    isLoading: boolean;
    selectedId?: string;
    onSelect: (id: string) => void;
    onFavorite: (id: string) => void;
    onDelete: (id: string) => void;
    onQuickCopy: (content: string) => void;
}

export function PromptList({
    prompts,
    isLoading,
    selectedId,
    onSelect,
    onFavorite,
    onDelete,
    onQuickCopy,
}: PromptListProps) {
    if (isLoading) {
        return (
            <div className="flex-1 flex items-center justify-center p-8 text-muted-foreground">
                <Loader2 className="h-8 w-8 animate-spin mb-2" />
            </div>
        );
    }

    if (prompts.length === 0) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-muted-foreground bg-muted/20 m-4 rounded-lg border border-dashed">
                <div className="p-4 bg-background rounded-full mb-4 shadow-sm">
                    <Inbox className="h-8 w-8 text-muted-foreground/50" />
                </div>
                <h3 className="text-lg font-medium mb-1">暂无 Prompt</h3>
                <p className="text-sm mb-4 text-center max-w-[200px]">
                    创建一个新的 Prompt 开始你的创作之旅
                </p>
            </div>
        );
    }

    return (
        <ScrollArea className="flex-1 h-full bg-muted/10">
            <div className="flex flex-col gap-2 p-4 pb-20">
                {prompts.map((prompt) => (
                    <PromptListItem
                        key={prompt.id}
                        prompt={prompt}
                        isSelected={selectedId === prompt.id}
                        onClick={() => onSelect(prompt.id)}
                        onFavorite={onFavorite}
                        onDelete={onDelete}
                        onCopy={onQuickCopy}
                    />
                ))}
            </div>
        </ScrollArea>
    );
}
