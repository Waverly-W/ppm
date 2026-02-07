"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tag, Settings2, Star } from "lucide-react";

interface TagItem {
    id: string;
    name: string;
    color?: string | null;
    promptCount?: number;
}

interface SidebarProps {
    tags: TagItem[];
    selectedTagIds: string[];
    showFavorites: boolean;
    onTagToggle: (tagId: string) => void;
    onFavoriteToggle: () => void;
    onManageTags: () => void;
}

export function Sidebar({
    tags,
    selectedTagIds,
    showFavorites,
    onTagToggle,
    onFavoriteToggle,
    onManageTags,
}: SidebarProps) {
    return (
        <aside className="w-64 border-r bg-muted/30 flex flex-col">
            <div className="p-4">
                <h2 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                    <Tag className="h-4 w-4" />
                    标签筛选
                </h2>

                {/* 收藏筛选 */}
                <Button
                    variant={showFavorites ? "secondary" : "ghost"}
                    size="sm"
                    className="w-full justify-start mb-2"
                    onClick={onFavoriteToggle}
                >
                    <Star
                        className={`h-4 w-4 mr-2 ${showFavorites ? "fill-yellow-400 text-yellow-400" : ""}`}
                    />
                    收藏
                </Button>

                <Separator className="my-3" />

                {/* 标签列表 */}
                <ScrollArea className="flex-1">
                    <div className="space-y-1">
                        {tags.length === 0 ? (
                            <p className="text-sm text-muted-foreground py-2">暂无标签</p>
                        ) : (
                            tags.map((tag) => (
                                <Button
                                    key={tag.id}
                                    variant={selectedTagIds.includes(tag.id) ? "secondary" : "ghost"}
                                    size="sm"
                                    className="w-full justify-between"
                                    onClick={() => onTagToggle(tag.id)}
                                >
                                    <span className="flex items-center gap-2">
                                        <span
                                            className="w-2 h-2 rounded-full"
                                            style={{ backgroundColor: tag.color || "#6b7280" }}
                                        />
                                        <span className="truncate">{tag.name}</span>
                                    </span>
                                    {tag.promptCount !== undefined && (
                                        <Badge variant="outline" className="ml-2 text-xs">
                                            {tag.promptCount}
                                        </Badge>
                                    )}
                                </Button>
                            ))
                        )}
                    </div>
                </ScrollArea>
            </div>

            {/* 管理标签按钮 */}
            <div className="p-4 border-t mt-auto">
                <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={onManageTags}
                >
                    <Settings2 className="h-4 w-4 mr-2" />
                    管理标签
                </Button>
            </div>
        </aside>
    );
}
