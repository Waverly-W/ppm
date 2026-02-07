"use client";

import { useState, useEffect, useMemo } from "react";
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

import { Copy, Check, Save, History, X, Wand2, Loader2, MoreHorizontal } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";
import { extractVariables, renderTemplate } from "@/lib/template";
import { toast } from "sonner";
import type { Prompt, Tag } from "@/types";

interface PromptDetailPanelProps {
    prompt: Prompt | null;
    tags: Tag[];
    onSave: (data: { title?: string; content?: string; tagIds?: string[] }) => Promise<void>;
    onCopy: (text: string, label: string) => void;
    className?: string;
}

export function PromptDetailPanel({
    prompt,
    tags,
    onSave,
    onCopy,
    className,
}: PromptDetailPanelProps) {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
    const [variables, setVariables] = useState<Record<string, string>>({});
    const [isSaving, setIsSaving] = useState(false);
    const [copiedRaw, setCopiedRaw] = useState(false);
    const [copiedRendered, setCopiedRendered] = useState(false);
    const [selectedVersionId, setSelectedVersionId] = useState<string>("");
    const [isOptimizing, setIsOptimizing] = useState(false);

    // 初始化数据
    useEffect(() => {
        if (prompt) {
            setTitle(prompt.title);
            setContent(prompt.content);
            setSelectedTagIds(prompt.tags?.map((t) => t.id) || []);
            setVariables({});
            setSelectedVersionId("");
        } else {
            // 如果没有 prompt，清空状态
            setTitle("");
            setContent("");
            setSelectedTagIds([]);
            setVariables({});
        }
    }, [prompt]);

    // 提取变量
    const extractedVars = useMemo(() => extractVariables(content), [content]);

    // 渲染结果
    const renderedContent = useMemo(
        () => renderTemplate(content, variables),
        [content, variables]
    );

    // 检测是否有未保存的修改
    const hasChanges = useMemo(() => {
        if (!prompt) return false;
        return (
            title !== prompt.title ||
            content !== prompt.content ||
            JSON.stringify(selectedTagIds.sort()) !==
            JSON.stringify((prompt.tags?.map((t) => t.id) || []).sort())
        );
    }, [prompt, title, content, selectedTagIds]);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await onSave({ title, content, tagIds: selectedTagIds });
        } finally {
            setIsSaving(false);
        }
    };

    const handleCopyRaw = () => {
        onCopy(content, "原文");
        setCopiedRaw(true);
        setTimeout(() => setCopiedRaw(false), 2000);
    };

    const handleCopyRendered = () => {
        onCopy(renderedContent, "渲染结果");
        setCopiedRendered(true);
        setTimeout(() => setCopiedRendered(false), 2000);
    };

    const toggleTag = (tagId: string) => {
        setSelectedTagIds((prev) =>
            prev.includes(tagId)
                ? prev.filter((id) => id !== tagId)
                : [...prev, tagId]
        );
    };

    const handleVersionChange = async (versionId: string) => {
        if (!prompt?.versions) return;
        const version = prompt.versions.find((v) => v.id === versionId);
        if (version) {
            setContent(version.content);
            setSelectedVersionId(versionId);
        }
    };

    const handleOptimize = async () => {
        if (!content.trim()) {
            toast.error("内容不能为空");
            return;
        }

        setIsOptimizing(true);
        try {
            const response = await fetch("/api/ai/optimize", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ content }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "优化失败");
            }

            if (data.optimizedContent) {
                setContent(data.optimizedContent);
                toast.success("AI 优化成功");
            }
        } catch (error) {
            console.error("AI optimize failed:", error);
            toast.error(error instanceof Error ? error.message : "优化请求失败");
        } finally {
            setIsOptimizing(false);
        }
    };

    if (!prompt) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground bg-muted/30">
                <div className="text-center space-y-2">
                    <p className="text-lg font-medium">未选择 Prompt</p>
                    <p className="text-sm">请从左侧列表选择一个 Prompt 查看详情</p>
                </div>
            </div>
        );
    }

    return (
        <div className={`flex flex-col h-full bg-background ${className}`}>
            {/* 顶部标题栏 (Fixed) */}
            <div className="flex-none p-4 border-b flex items-center justify-between bg-card z-10 shadow-sm">
                <div className="flex-1 mr-4">
                    <Input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="text-xl font-semibold border-none px-0 h-auto focus-visible:ring-0 bg-transparent"
                        placeholder="Prompt 标题"
                    />
                </div>
                <div className="flex items-center gap-2">
                    {hasChanges && (
                        <Badge variant="outline" className="text-orange-500 border-orange-500 bg-orange-50 dark:bg-orange-950/20">
                            未保存
                        </Badge>
                    )}
                    <Button onClick={handleSave} disabled={isSaving || !hasChanges} size="sm">
                        <Save className="h-4 w-4 mr-1" />
                        {isSaving ? "保存中..." : "保存修改"}
                    </Button>
                </div>
            </div>

            {/* 中间滚动内容区 (Native Scroll) */}
            <div className="flex-1 overflow-y-auto min-h-0">
                <div className="p-6 space-y-8 max-w-4xl mx-auto pb-4">
                    {/* 编辑区 */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <Label className="text-base font-semibold">Prompt 内容</Label>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 text-xs text-purple-600 hover:text-purple-700 hover:bg-purple-50 border-purple-200 dark:border-purple-800 dark:text-purple-400"
                                    onClick={handleOptimize}
                                    disabled={isOptimizing}
                                >
                                    {isOptimizing ? (
                                        <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                                    ) : (
                                        <Wand2 className="h-3.5 w-3.5 mr-1.5" />
                                    )}
                                    {isOptimizing ? "AI 优化中..." : "AI 智能优化"}
                                </Button>
                            </div>
                        </div>
                        <Textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="min-h-[300px] font-mono text-sm leading-relaxed p-4 resize-none shadow-sm focus-visible:ring-1"
                            placeholder="输入 Prompt 内容... 支持使用 {{变量名}} 定义模板变量"
                        />
                        <div className="text-xs text-muted-foreground text-right">
                            共 {content.length} 字符
                        </div>
                    </div>

                    <Separator />

                    {/* 变量区 */}
                    {extractedVars.length > 0 && (
                        <div className="space-y-4">
                            <Label className="text-base font-semibold flex items-center gap-2">
                                🎯 变量调试
                                <span className="text-xs font-normal text-muted-foreground">
                                    实时预览模板填充效果
                                </span>
                            </Label>
                            <div className="grid sm:grid-cols-2 gap-4 p-4 rounded-lg bg-muted/40 border border-dashed">
                                {extractedVars.map((varName) => (
                                    <div key={varName} className="space-y-1.5">
                                        <Label className="text-sm font-medium text-muted-foreground">
                                            {varName}
                                        </Label>
                                        <Input
                                            value={variables[varName] || ""}
                                            onChange={(e) =>
                                                setVariables((prev) => ({
                                                    ...prev,
                                                    [varName]: e.target.value,
                                                }))
                                            }
                                            placeholder={`输入值...`}
                                            className="bg-background"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* 预览区 */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <Label className="text-base font-semibold">渲染预览</Label>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleCopyRendered} // Add redundant copy here for quick access? Or keep sticky bottom? User asked for sticky bottom.
                                className="h-8 text-xs"
                            >
                                {copiedRendered ? (
                                    <Check className="h-3.5 w-3.5 mr-1.5 text-green-500" />
                                ) : (
                                    <Copy className="h-3.5 w-3.5 mr-1.5" />
                                )}
                                复制结果
                            </Button>
                        </div>
                        <div className="min-h-[100px] p-4 rounded-lg bg-muted/30 border text-sm whitespace-pre-wrap font-mono relative group">
                            {featuredRendered(renderedContent)}
                        </div>
                    </div>

                    <Separator />

                    {/* 元数据区 (标签 & 版本) */}
                    <div className="grid sm:grid-cols-2 gap-8">
                        {/* 标签 */}
                        <div className="space-y-3">
                            <Label className="text-sm font-medium">标签管理</Label>
                            <div className="flex flex-wrap gap-2">
                                {tags.map((tag) => (
                                    <Badge
                                        key={tag.id}
                                        variant={selectedTagIds.includes(tag.id) ? "default" : "outline"}
                                        className="cursor-pointer hover:bg-primary/90 transition-colors"
                                        onClick={() => toggleTag(tag.id)}
                                    >
                                        {tag.name}
                                        {selectedTagIds.includes(tag.id) && (
                                            <X className="h-3 w-3 ml-1 opacity-70" />
                                        )}
                                    </Badge>
                                ))}
                            </div>
                        </div>

                        {/* 版本历史 */}
                        <div className="space-y-3">
                            <Label className="text-sm font-medium flex items-center gap-2">
                                <History className="h-4 w-4" />
                                历史版本
                            </Label>
                            {prompt.versions && prompt.versions.length > 0 ? (
                                <Select value={selectedVersionId} onValueChange={handleVersionChange}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="回溯历史版本..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {prompt.versions.map((version, index) => (
                                            <SelectItem key={version.id} value={version.id}>
                                                v{prompt.versions!.length - index} -{" "}
                                                {formatDistanceToNow(new Date(version.createdAt), {
                                                    addSuffix: true,
                                                    locale: zhCN,
                                                })}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            ) : (
                                <div className="text-sm text-muted-foreground p-2 border border-dashed rounded-md text-center">
                                    暂无历史记录
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* 底部操作栏 (Sticky Bottom) */}
            <div className="flex-none p-4 border-t bg-background z-10 flex gap-2 shadow-[0_-1px_3px_rgba(0,0,0,0.05)]">
                <Button
                    variant="outline"
                    className="flex-1 h-10"
                    onClick={handleCopyRaw}
                >
                    {copiedRaw ? (
                        <Check className="h-4 w-4 mr-2 text-green-500" />
                    ) : (
                        <Copy className="h-4 w-4 mr-2" />
                    )}
                    复制原文
                </Button>
                <Button
                    className="flex-1 h-10"
                    onClick={handleCopyRendered}
                >
                    {copiedRendered ? (
                        <Check className="h-4 w-4 mr-2" />
                    ) : (
                        <Copy className="h-4 w-4 mr-2" />
                    )}
                    复制渲染结果
                </Button>
            </div>
        </div>
    );
}

// 辅助函数，渲染空状态
function featuredRendered(content: string) {
    if (!content) return <span className="text-muted-foreground italic">等待输入变量...</span>;
    return content;
}
