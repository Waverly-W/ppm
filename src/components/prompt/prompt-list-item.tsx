import { ActionTooltip } from "@/components/ui/action-tooltip";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, Pencil, Trash2, Star, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Prompt } from "@/types";
import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";

interface PromptListItemProps {
    prompt: Prompt;
    isSelected?: boolean;
    onClick: () => void;
    onCopy: (content: string) => void;
    onDelete: (id: string) => void;
    onFavorite: (id: string) => void;
}

export function PromptListItem({
    prompt,
    isSelected,
    onClick,
    onCopy,
    onDelete,
    onFavorite,
}: PromptListItemProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = (e: React.MouseEvent) => {
        e.stopPropagation();
        onCopy(prompt.content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        onDelete(prompt.id);
    };

    const handleFavorite = (e: React.MouseEvent) => {
        e.stopPropagation();
        onFavorite(prompt.id);
    };

    const handleEdit = (e: React.MouseEvent) => {
        e.stopPropagation();
        // 编辑操作实际上也是选中，因为右侧就是编辑器
        onClick();
    };

    return (
        <div
            onClick={onClick}
            className={cn(
                "group flex flex-col gap-1.5 p-2.5 rounded-md border cursor-pointer transition-all hover:shadow-sm",
                isSelected
                    ? "bg-primary/10 border-primary shadow-sm"
                    : "bg-card hover:bg-muted/50 border-transparent hover:border-border"
            )}
        >
            <div className="flex items-center justify-between gap-2 min-h-[24px]">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="font-semibold text-sm truncate text-foreground">
                        {prompt.title}
                    </span>
                    {prompt.isFavorite && (
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 flex-shrink-0" />
                    )}
                </div>
                <span className="text-[10px] text-muted-foreground whitespace-nowrap flex-shrink-0">
                    {formatDistanceToNow(new Date(prompt.updatedAt), {
                        addSuffix: true,
                        locale: zhCN,
                    })}
                </span>
            </div>

            <div className="flex items-center justify-between mt-0.5">
                <div className="flex flex-wrap gap-1 max-w-[65%] h-5 overflow-hidden">
                    {prompt.tags?.slice(0, 2).map((tag) => (
                        <Badge
                            key={tag.id}
                            variant="secondary"
                            className="text-[10px] px-1 h-5 bg-secondary/50 text-secondary-foreground"
                        >
                            {tag.name}
                        </Badge>
                    ))}
                    {prompt.tags && prompt.tags.length > 2 && (
                        <span className="text-[10px] text-muted-foreground flex items-center">+{prompt.tags.length - 2}</span>
                    )}
                </div>

                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <ActionTooltip label={prompt.isFavorite ? "取消收藏" : "收藏"}>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={handleFavorite}
                        >
                            <Star
                                className={cn(
                                    "h-3 w-3",
                                    prompt.isFavorite ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"
                                )}
                            />
                        </Button>
                    </ActionTooltip>

                    <ActionTooltip label="复制内容">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={handleCopy}
                        >
                            {copied ? (
                                <Check className="h-3 w-3 text-green-500" />
                            ) : (
                                <Copy className="h-3 w-3 text-muted-foreground" />
                            )}
                        </Button>
                    </ActionTooltip>

                    <ActionTooltip label="删除">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-muted-foreground hover:text-destructive"
                            onClick={handleDelete}
                        >
                            <Trash2 className="h-3 w-3" />
                        </Button>
                    </ActionTooltip>
                </div>
            </div>
        </div>
    );
}
