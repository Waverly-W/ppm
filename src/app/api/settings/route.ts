import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/settings - 获取系统设置
export async function GET() {
    try {
        let settings = await prisma.settings.findUnique({
            where: { id: "default" },
        });

        // 如果不存在，创建默认设置
        if (!settings) {
            settings = await prisma.settings.create({
                data: {
                    id: "default",
                    apiBaseUrl: "https://api.openai.com/v1",
                    modelName: "gpt-4o",
                },
            });
        }

        // 隐藏 API Key 的实际值（只返回是否已设置）
        return NextResponse.json({
            ...settings,
            apiKey: settings.apiKey ? "********" : null,
            hasApiKey: !!settings.apiKey,
        });
    } catch (error) {
        console.error("Failed to fetch settings:", error);
        return NextResponse.json(
            { error: "Failed to fetch settings" },
            { status: 500 }
        );
    }
}

// PUT /api/settings - 更新系统设置
export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { apiBaseUrl, apiKey, modelName } = body;

        const updateData: Record<string, string> = {};
        if (apiBaseUrl !== undefined) updateData.apiBaseUrl = apiBaseUrl;
        if (apiKey !== undefined) updateData.apiKey = apiKey;
        if (modelName !== undefined) updateData.modelName = modelName;

        const settings = await prisma.settings.upsert({
            where: { id: "default" },
            update: updateData,
            create: {
                id: "default",
                apiBaseUrl: apiBaseUrl || "https://api.openai.com/v1",
                apiKey: apiKey || null,
                modelName: modelName || "gpt-4o",
            },
        });

        return NextResponse.json({
            ...settings,
            apiKey: settings.apiKey ? "********" : null,
            hasApiKey: !!settings.apiKey,
        });
    } catch (error) {
        console.error("Failed to update settings:", error);
        return NextResponse.json(
            { error: "Failed to update settings" },
            { status: 500 }
        );
    }
}
