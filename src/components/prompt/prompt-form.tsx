"use client";

import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { X } from "lucide-react";
import type { Prompt, Tag } from "@/types";

interface PromptFormProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    prompt?: Prompt | null;
    tags: Tag[];
    onSave: (data: { title: string; content: string; tagIds: string[] }) => Promise<void>;
}

export function PromptForm({
    open,
    onOpenChange,
    prompt,
    tags,
    onSave,
}: PromptFormProps) {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    // 编辑模式时填充数据
    useEffect(() => {
        if (prompt) {
            setTitle(prompt.title);
            setContent(prompt.content);
            setSelectedTagIds(prompt.tags?.map((t) => t.id) || []);
        } else {
            setTitle("");
            setContent("");
            setSelectedTagIds([]);
        }
    }, [prompt, open]);

    const handleSubmit = async () => {
        if (!title.trim() || !content.trim()) return;

        setIsSaving(true);
        try {
            await onSave({ title: title.trim(), content: content.trim(), tagIds: selectedTagIds });
            onOpenChange(false);
        } finally {
            setIsSaving(false);
        }
    };

    const toggleTag = (tagId: string) => {
        setSelectedTagIds((prev) =>
            prev.includes(tagId)
                ? prev.filter((id) => id !== tagId)
                : [...prev, tagId]
        );
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{prompt ? "编辑 Prompt" : "新建 Prompt"}</DialogTitle>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {/* 标题 */}
                    <div className="space-y-2">
                        <Label htmlFor="title">标题</Label>
                        <Input
                            id="title"
                            placeholder="输入 Prompt 标题"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    {/* 内容 */}
                    <div className="space-y-2">
                        <Label htmlFor="content">
                            内容
                            <span className="text-muted-foreground text-xs ml-2">
                                使用 {"{{变量名}}"} 定义变量
                            </span>
                        </Label>
                        <Textarea
                            id="content"
                            placeholder="输入 Prompt 内容，支持 {{变量}} 格式"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="min-h-[200px] font-mono text-sm"
                        />
                    </div>

                    {/* 标签选择 */}
                    <div className="space-y-2">
                        <Label>标签</Label>
                        <div className="flex flex-wrap gap-2">
                            {tags.map((tag) => (
                                <Badge
                                    key={tag.id}
                                    variant={selectedTagIds.includes(tag.id) ? "default" : "outline"}
                                    className="cursor-pointer"
                                    onClick={() => toggleTag(tag.id)}
                                >
                                    {tag.name}
                                    {selectedTagIds.includes(tag.id) && (
                                        <X className="h-3 w-3 ml-1" />
                                    )}
                                </Badge>
                            ))}
                            {tags.length === 0 && (
                                <span className="text-sm text-muted-foreground">
                                    暂无标签，请先在左侧创建标签
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        取消
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={!title.trim() || !content.trim() || isSaving}
                    >
                        {isSaving ? "保存中..." : "保存"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
