"use client";

import { useState, useEffect, useMemo } from "react";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { PromptDetailPanel } from "./prompt-detail-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { Copy, Check, Save, Sparkles, History, X, Wand2, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";
import { extractVariables, renderTemplate } from "@/lib/template";
import { toast } from "sonner";
import type { Prompt, Tag } from "@/types";

interface PromptDetailProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    prompt: Prompt | null;
    tags: Tag[];
    onSave: (data: { title?: string; content?: string; tagIds?: string[] }) => Promise<void>;
    onCopy: (text: string, label: string) => void;
}

export function PromptDetail({
    open,
    onOpenChange,
    prompt,
    tags,
    onSave,
    onCopy,
}: PromptDetailProps) {
    if (!prompt) return null;

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full sm:max-w-2xl flex flex-col p-0">
                <PromptDetailPanel
                    prompt={prompt}
                    tags={tags}
                    onSave={onSave}
                    onCopy={onCopy}
                />
            </SheetContent>
        </Sheet>
    );
}
