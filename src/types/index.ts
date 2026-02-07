// Prompt 相关类型定义

export interface Prompt {
    id: string;
    title: string;
    content: string;
    isFavorite: boolean;
    createdAt: Date;
    updatedAt: Date;
    tags: Tag[];
    versions?: PromptVersion[];
}

export interface Tag {
    id: string;
    name: string;
    color?: string | null;
    createdAt: Date;
}

export interface PromptVersion {
    id: string;
    promptId: string;
    content: string;
    createdAt: Date;
}

export interface Settings {
    id: string;
    apiBaseUrl: string;
    apiKey?: string | null;
    modelName: string;
    createdAt: Date;
    updatedAt: Date;
}

// API 请求/响应类型

export interface CreatePromptRequest {
    title: string;
    content: string;
    tagIds?: string[];
}

export interface UpdatePromptRequest {
    title?: string;
    content?: string;
    isFavorite?: boolean;
    tagIds?: string[];
}

export interface CreateTagRequest {
    name: string;
    color?: string;
}

export interface UpdateSettingsRequest {
    apiBaseUrl?: string;
    apiKey?: string;
    modelName?: string;
}

// 变量解析相关类型
export interface TemplateVariable {
    name: string;
    value: string;
}

// AI 辅助相关类型
export interface AIOptimizeRequest {
    content: string;
    instruction?: string;
}

export interface AIOptimizeResponse {
    optimizedContent: string;
}
