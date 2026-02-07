"use client";

import { useState, useEffect } from "react";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Save,
    Loader2,
    Eye,
    EyeOff,
    Bot,
    Link,
    Key,
    Cpu,
    CheckCircle2,
    AlertCircle,
    Sparkles,
    Settings2,
} from "lucide-react";

interface Settings {
    apiBaseUrl: string;
    apiKey?: string | null;
    modelName: string;
    optimizePrompt?: string;
    hasApiKey?: boolean;
}

interface SettingsSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function SettingsSheet({ open, onOpenChange }: SettingsSheetProps) {
    const [settings, setSettings] = useState<Settings>({
        apiBaseUrl: "https://api.openai.com/v1",
        apiKey: "",
        modelName: "gpt-4o",
        optimizePrompt: "",
    });
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [showApiKey, setShowApiKey] = useState(false);
    const [message, setMessage] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);

    // 加载设置
    useEffect(() => {
        if (open) {
            fetchSettings();
            setMessage(null);
        }
    }, [open]);

    const fetchSettings = async () => {
        setIsLoading(true);
        try {
            const response = await fetch("/api/settings");
            if (response.ok) {
                const data = await response.json();
                setSettings({
                    apiBaseUrl: data.apiBaseUrl,
                    apiKey: "",
                    modelName: data.modelName,
                    optimizePrompt: data.optimizePrompt || "你是一个专业的 Prompt 优化助手。请优化用户的 Prompt，使其更加清晰、专业。请严格以 JSON 格式返回，包含字段 \"optimizedContent\"。",
                    hasApiKey: data.hasApiKey,
                });
            }
        } catch (error) {
            console.error("Failed to fetch settings:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        setMessage(null);
        try {
            const updateData: Record<string, string> = {
                apiBaseUrl: settings.apiBaseUrl,
                modelName: settings.modelName,
                optimizePrompt: settings.optimizePrompt || "",
            };
            if (settings.apiKey) {
                updateData.apiKey = settings.apiKey;
            }

            const response = await fetch("/api/settings", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updateData),
            });

            if (response.ok) {
                setMessage({ type: "success", text: "设置已保存成功！" });
                setSettings((prev) => ({ ...prev, apiKey: "", hasApiKey: true }));
            } else {
                setMessage({ type: "error", text: "保存失败，请重试" });
            }
        } catch (error) {
            setMessage({ type: "error", text: "网络错误，请检查连接" });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full sm:max-w-lg flex flex-col h-full bg-background px-6">
                <SheetHeader className="mb-4">
                    <SheetTitle className="flex items-center gap-2 text-xl">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <Settings2 className="h-5 w-5 text-primary" />
                        </div>
                        系统设置
                    </SheetTitle>
                    <SheetDescription>
                        配置 AI 服务连接及相关功能参数
                    </SheetDescription>
                </SheetHeader>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center flex-1 gap-3">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-sm text-muted-foreground">加载配置中...</p>
                    </div>
                ) : (
                    <div className="flex flex-col flex-1 overflow-hidden">
                        <Tabs defaultValue="api" className="flex flex-col flex-1 h-full">
                            <TabsList className="grid w-full grid-cols-2 mb-4">
                                <TabsTrigger value="api" className="flex items-center gap-2">
                                    <Bot className="h-4 w-4" />
                                    API 配置
                                </TabsTrigger>
                                <TabsTrigger value="optimize" className="flex items-center gap-2">
                                    <Sparkles className="h-4 w-4" />
                                    Prompt 优化
                                </TabsTrigger>
                            </TabsList>

                            <div className="flex-1 overflow-y-auto pr-2 pb-4">
                                <TabsContent value="api" className="space-y-6 mt-0">
                                    {/* API Base URL */}
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="apiBaseUrl"
                                            className="flex items-center gap-2 text-sm font-medium"
                                        >
                                            <Link className="h-4 w-4 text-muted-foreground" />
                                            API Base URL
                                        </Label>
                                        <Input
                                            id="apiBaseUrl"
                                            value={settings.apiBaseUrl}
                                            onChange={(e) =>
                                                setSettings((prev) => ({
                                                    ...prev,
                                                    apiBaseUrl: e.target.value,
                                                }))
                                            }
                                            placeholder="https://api.openai.com/v1"
                                            className="font-mono text-sm"
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            OpenAI 兼容的 API 端点地址
                                        </p>
                                    </div>

                                    {/* API Key */}
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="apiKey"
                                            className="flex items-center gap-2 text-sm font-medium"
                                        >
                                            <Key className="h-4 w-4 text-muted-foreground" />
                                            API Key
                                            {settings.hasApiKey ? (
                                                <Badge
                                                    variant="secondary"
                                                    className="ml-auto text-xs bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                                                >
                                                    已配置
                                                </Badge>
                                            ) : (
                                                <Badge
                                                    variant="secondary"
                                                    className="ml-auto text-xs bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300"
                                                >
                                                    未配置
                                                </Badge>
                                            )}
                                        </Label>
                                        <div className="relative">
                                            <Input
                                                id="apiKey"
                                                type={showApiKey ? "text" : "password"}
                                                value={settings.apiKey || ""}
                                                onChange={(e) =>
                                                    setSettings((prev) => ({
                                                        ...prev,
                                                        apiKey: e.target.value,
                                                    }))
                                                }
                                                placeholder={
                                                    settings.hasApiKey ? "如需更新，请在此输入新 Key" : "sk-..."
                                                }
                                                className="pr-12 font-mono text-sm"
                                            />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 hover:bg-muted"
                                                onClick={() => setShowApiKey(!showApiKey)}
                                            >
                                                {showApiKey ? (
                                                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                                                ) : (
                                                    <Eye className="h-4 w-4 text-muted-foreground" />
                                                )}
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Model Name */}
                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="modelName"
                                            className="flex items-center gap-2 text-sm font-medium"
                                        >
                                            <Cpu className="h-4 w-4 text-muted-foreground" />
                                            Model Name
                                        </Label>
                                        <Input
                                            id="modelName"
                                            value={settings.modelName}
                                            onChange={(e) =>
                                                setSettings((prev) => ({
                                                    ...prev,
                                                    modelName: e.target.value,
                                                }))
                                            }
                                            placeholder="gpt-4o"
                                            className="font-mono text-sm"
                                        />
                                        <div className="flex flex-wrap gap-1.5 mt-2">
                                            {["gpt-4o", "gpt-4-turbo", "gpt-3.5-turbo", "deepseek-chat"].map(
                                                (model) => (
                                                    <Badge
                                                        key={model}
                                                        variant="outline"
                                                        className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors text-xs"
                                                        onClick={() =>
                                                            setSettings((prev) => ({ ...prev, modelName: model }))
                                                        }
                                                    >
                                                        {model}
                                                    </Badge>
                                                )
                                            )}
                                        </div>
                                    </div>
                                </TabsContent>

                                <TabsContent value="optimize" className="space-y-6 mt-0">
                                    <div className="p-4 bg-muted/50 rounded-lg border text-sm text-muted-foreground">
                                        在此配置 AI 自动优化的行为。你可以定义系统提示词，掌控 AI 优化的风格和规则。
                                    </div>

                                    <div className="space-y-2">
                                        <Label
                                            htmlFor="optimizePrompt"
                                            className="flex items-center gap-2 text-sm font-medium"
                                        >
                                            <Sparkles className="h-4 w-4 text-muted-foreground" />
                                            System Prompt
                                        </Label>
                                        <Textarea
                                            id="optimizePrompt"
                                            value={settings.optimizePrompt}
                                            onChange={(e) =>
                                                setSettings((prev) => ({
                                                    ...prev,
                                                    optimizePrompt: e.target.value,
                                                }))
                                            }
                                            placeholder="输入系统提示词..."
                                            className="min-h-[200px] font-mono text-sm leading-relaxed resize-none"
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            重要：这决定了 AI 如何优化你的 Prompt。
                                        </p>
                                    </div>
                                </TabsContent>
                            </div>

                            <div className="mt-4 pt-4 border-t">
                                {/* 消息提示 */}
                                {message && (
                                    <div
                                        className={`flex items-center gap-2 p-3 mb-4 rounded-lg text-sm ${message.type === "success"
                                            ? "bg-green-50 text-green-700 dark:bg-green-950/50 dark:text-green-300"
                                            : "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300"
                                            }`}
                                    >
                                        {message.type === "success" ? (
                                            <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                                        ) : (
                                            <AlertCircle className="h-4 w-4 flex-shrink-0" />
                                        )}
                                        {message.text}
                                    </div>
                                )}

                                <Button
                                    onClick={handleSave}
                                    disabled={isSaving}
                                    className="w-full h-11 text-base font-medium"
                                    size="lg"
                                >
                                    {isSaving ? (
                                        <>
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            保存中...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="h-4 w-4 mr-2" />
                                            保存全部配置
                                        </>
                                    )}
                                </Button>
                            </div>
                        </Tabs>
                    </div>
                )}
            </SheetContent>
        </Sheet>
    );
}
