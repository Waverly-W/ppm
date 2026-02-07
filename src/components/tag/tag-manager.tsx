"use client";

import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, Loader2 } from "lucide-react";

interface TagItem {
    id: string;
    name: string;
    color?: string | null;
    promptCount?: number;
}

// 预设颜色
const TAG_COLORS = [
    { name: "红色", value: "#ef4444" },
    { name: "橙色", value: "#f97316" },
    { name: "绿色", value: "#22c55e" },
    { name: "蓝色", value: "#3b82f6" },
    { name: "紫色", value: "#a855f7" },
    { name: "粉色", value: "#ec4899" },
    { name: "灰色", value: "#6b7280" },
];

interface TagManagerProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    tags: TagItem[];
    onCreateTag: (data: { name: string; color?: string }) => Promise<TagItem | null>;
    onDeleteTag: (id: string) => Promise<boolean>;
}

export function TagManager({
    open,
    onOpenChange,
    tags,
    onCreateTag,
    onDeleteTag,
}: TagManagerProps) {
    const [newTagName, setNewTagName] = useState("");
    const [selectedColor, setSelectedColor] = useState(TAG_COLORS[3].value);
    const [isCreating, setIsCreating] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const handleCreate = async () => {
        if (!newTagName.trim()) return;

        setIsCreating(true);
        try {
            await onCreateTag({ name: newTagName.trim(), color: selectedColor });
            setNewTagName("");
        } finally {
            setIsCreating(false);
        }
    };

    const handleDelete = async (id: string) => {
        setDeletingId(id);
        try {
            await onDeleteTag(id);
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>管理标签</DialogTitle>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {/* 创建新标签 */}
                    <div className="space-y-3">
                        <div className="flex gap-2">
                            <Input
                                placeholder="输入标签名称"
                                value={newTagName}
                                onChange={(e) => setNewTagName(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                            />
                            <Button onClick={handleCreate} disabled={!newTagName.trim() || isCreating}>
                                {isCreating ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Plus className="h-4 w-4" />
                                )}
                            </Button>
                        </div>

                        {/* 颜色选择 */}
                        <div className="flex items-center gap-2">
                            <Label className="text-sm text-muted-foreground">颜色:</Label>
                            <div className="flex gap-1">
                                {TAG_COLORS.map((color) => (
                                    <button
                                        key={color.value}
                                        className={`w-6 h-6 rounded-full border-2 transition-transform ${selectedColor === color.value
                                                ? "scale-110 border-foreground"
                                                : "border-transparent hover:scale-105"
                                            }`}
                                        style={{ backgroundColor: color.value }}
                                        onClick={() => setSelectedColor(color.value)}
                                        title={color.name}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* 标签列表 */}
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                        {tags.length === 0 ? (
                            <p className="text-sm text-muted-foreground text-center py-4">
                                暂无标签
                            </p>
                        ) : (
                            tags.map((tag) => (
                                <div
                                    key={tag.id}
                                    className="flex items-center justify-between p-2 rounded-md hover:bg-muted"
                                >
                                    <div className="flex items-center gap-2">
                                        <span
                                            className="w-3 h-3 rounded-full"
                                            style={{ backgroundColor: tag.color || "#6b7280" }}
                                        />
                                        <span className="font-medium">{tag.name}</span>
                                        {tag.promptCount !== undefined && tag.promptCount > 0 && (
                                            <Badge variant="outline" className="text-xs">
                                                {tag.promptCount} 个 Prompt
                                            </Badge>
                                        )}
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-destructive hover:text-destructive"
                                        onClick={() => handleDelete(tag.id)}
                                        disabled={deletingId === tag.id}
                                    >
                                        {deletingId === tag.id ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <Trash2 className="h-4 w-4" />
                                        )}
                                    </Button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
