"use client";

import { useState, useEffect } from "react";
import { Toaster, toast } from "sonner";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle
} from "@/components/ui/resizable";
import { Sidebar } from "@/components/layout/sidebar";
import { PromptList } from "@/components/prompt/prompt-list";
import { PromptForm } from "@/components/prompt/prompt-form";
import { PromptDetailPanel } from "@/components/prompt/prompt-detail-panel";
import { DeleteDialog } from "@/components/prompt/delete-dialog";
import { TagManager } from "@/components/tag/tag-manager";
import { SettingsSheet } from "@/components/settings/settings-sheet";
import { usePrompts } from "@/hooks/use-prompts";
import { useTags } from "@/hooks/use-tags";
import { useDebounce } from "@/hooks/use-debounce";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Settings2, Search } from "lucide-react";
import type { Prompt } from "@/types";

export default function Home() {
  // 搜索和筛选状态
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const debouncedSearch = useDebounce(searchQuery, 300);

  // 对话框状态
  const [formOpen, setFormOpen] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null);
  const [selectedPromptId, setSelectedPromptId] = useState<string | null>(null);
  const [selectedPrompt, setSelectedPrompt] = useState<Prompt | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [promptToDelete, setPromptToDelete] = useState<Prompt | null>(null);
  const [tagManagerOpen, setTagManagerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // 数据 Hooks
  const {
    prompts,
    isLoading,
    createPrompt,
    updatePrompt,
    deletePrompt,
    toggleFavorite,
    refetch,
  } = usePrompts({
    search: debouncedSearch,
    tagIds: selectedTagIds.length > 0 ? selectedTagIds : undefined,
    favoriteOnly: showFavorites,
  });

  const { tags, createTag, deleteTag, refetch: refetchTags } = useTags();

  // 监听选中 ID 变化，加载详情
  useEffect(() => {
    const fetchDetail = async () => {
      if (!selectedPromptId) {
        setSelectedPrompt(null);
        return;
      }

      // 如果当前选中的就是已有数据且不需要额外详情（当前API返回的是列表还是详情？假设列表只有部分数据，需要详情则fetch）
      // 但为了简单，我们假设列表返回了大部分数据，或者我们总是 fetch 最新
      // 为了支持版本历史，必须 fetch 详情
      try {
        const response = await fetch(`/api/prompts/${selectedPromptId}`);
        if (response.ok) {
          const data = await response.json();
          setSelectedPrompt(data);
        } else {
          toast.error("加载详情失败");
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchDetail();
  }, [selectedPromptId]);

  // 处理删除
  const handleDeleteClick = (id: string) => {
    const prompt = prompts.find((p) => p.id === id);
    if (prompt) {
      setPromptToDelete(prompt);
      setDeleteDialogOpen(true);
    }
  };

  const handleConfirmDelete = async () => {
    if (!promptToDelete) return;
    setIsDeleting(true);
    try {
      await deletePrompt(promptToDelete.id);
      toast.success("删除成功");

      // 如果删除的是当前选中的，清空选中
      if (selectedPromptId === promptToDelete.id) {
        setSelectedPromptId(null);
        setSelectedPrompt(null);
      }

      setDeleteDialogOpen(false);
      setPromptToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  // 处理复制
  const handleCopy = async (text: string, label: string = "内容") => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} 已复制`);
    } catch {
      toast.error("复制失败");
    }
  };

  // 处理保存 (新建)
  const handleSaveNew = async (data: { title: string; content: string; tagIds: string[] }) => {
    const result = await createPrompt(data);
    if (result) {
      toast.success("创建成功");
      // 选中新建的 Prompt
      setSelectedPromptId(result.id);
    } else {
      toast.error("创建失败");
    }
  };

  // 处理保存 (编辑 - 在右侧面板中)
  const handleSaveEdit = async (data: { title?: string; content?: string; tagIds?: string[] }) => {
    if (!selectedPromptId) return;
    const result = await updatePrompt(selectedPromptId, data);
    if (result) {
      setSelectedPrompt(result); // 更新详情数据
      refetch(); // 更新列表数据
      toast.success("已保存");
    } else {
      toast.error("保存失败");
    }
  };

  // 处理标签筛选
  const handleTagToggle = (tagId: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId]
    );
  };

  return (
    <div className="h-screen bg-background overflow-hidden">
      <Toaster position="top-center" richColors />

      <ResizablePanelGroup orientation="horizontal">
        {/* Column 1: Tags Sidebar */}
        <ResizablePanel defaultSize="15" minSize="12" maxSize="20">
          <div className="h-full border-r">
            <Sidebar
              tags={tags}
              selectedTagIds={selectedTagIds}
              showFavorites={showFavorites}
              onTagToggle={handleTagToggle}
              onFavoriteToggle={() => setShowFavorites(!showFavorites)}
              onManageTags={() => setTagManagerOpen(true)}
            />
          </div>
        </ResizablePanel>

        <ResizableHandle withHandle />

        {/* Column 2: Prompt List Sidebar */}
        <ResizablePanel defaultSize="22" minSize="18" maxSize="30">
          <div className="h-full flex flex-col bg-muted/5 min-w-0">
            <div className="p-4 border-b space-y-4 bg-background/50 backdrop-blur-sm shadow-sm flex-none">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-lg tracking-tight">Prompt 库</h2>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-foreground"
                    onClick={() => {
                      setEditingPrompt(null);
                      setFormOpen(true);
                    }}
                  >
                    <Plus className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-foreground"
                    onClick={() => setSettingsOpen(true)}
                  >
                    <Settings2 className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜索 Prompts..."
                  className="pl-9 bg-background/50 h-9 text-sm"
                />
              </div>
            </div>

            <PromptList
              prompts={prompts}
              isLoading={isLoading}
              selectedId={selectedPromptId || undefined}
              onSelect={setSelectedPromptId}
              onFavorite={toggleFavorite}
              onDelete={handleDeleteClick}
              onQuickCopy={(content) => handleCopy(content, "Prompt")}
            />
          </div>
        </ResizablePanel>

        <ResizableHandle withHandle />

        {/* Column 3: Detail Panel */}
        <ResizablePanel defaultSize="63">
          <div className="h-full flex flex-col min-w-0 bg-background overflow-hidden relative">
            <PromptDetailPanel
              className="h-full"
              prompt={selectedPrompt}
              tags={tags}
              onSave={handleSaveEdit}
              onCopy={handleCopy}
            />
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>

      {/* 新建对话框 (悬浮在最上层) */}
      <PromptForm
        open={formOpen}
        onOpenChange={setFormOpen}
        prompt={editingPrompt}
        tags={tags}
        onSave={handleSaveNew}
      />

      {/* 删除确认 */}
      <DeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title={promptToDelete?.title || ""}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />

      {/* 标签管理 */}
      <TagManager
        open={tagManagerOpen}
        onOpenChange={setTagManagerOpen}
        tags={tags}
        onCreateTag={createTag}
        onDeleteTag={deleteTag}
      />

      {/* 设置 */}
      <SettingsSheet open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  );
}
