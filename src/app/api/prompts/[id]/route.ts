import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface RouteParams {
    params: Promise<{ id: string }>;
}

// GET /api/prompts/[id] - 获取单个 Prompt
export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;

        const prompt = await prisma.prompt.findUnique({
            where: { id },
            include: {
                tags: {
                    include: {
                        tag: true,
                    },
                },
                versions: {
                    orderBy: {
                        createdAt: "desc",
                    },
                },
            },
        });

        if (!prompt) {
            return NextResponse.json(
                { error: "Prompt not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            ...prompt,
            tags: prompt.tags.map((pt) => pt.tag),
        });
    } catch (error) {
        console.error("Failed to fetch prompt:", error);
        return NextResponse.json(
            { error: "Failed to fetch prompt" },
            { status: 500 }
        );
    }
}

// PUT /api/prompts/[id] - 更新 Prompt
export async function PUT(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { title, content, isFavorite, tagIds } = body;

        // 获取当前 Prompt
        const currentPrompt = await prisma.prompt.findUnique({
            where: { id },
        });

        if (!currentPrompt) {
            return NextResponse.json(
                { error: "Prompt not found" },
                { status: 404 }
            );
        }

        // 如果内容有变化，创建新版本
        const shouldCreateVersion = content && content !== currentPrompt.content;

        // 构建更新数据
        const updateData: Record<string, unknown> = {};
        if (title !== undefined) updateData.title = title;
        if (content !== undefined) updateData.content = content;
        if (isFavorite !== undefined) updateData.isFavorite = isFavorite;

        // 更新标签关系
        if (tagIds !== undefined) {
            // 删除旧的关系
            await prisma.promptTag.deleteMany({
                where: { promptId: id },
            });

            // 创建新的关系
            if (tagIds.length > 0) {
                await prisma.promptTag.createMany({
                    data: tagIds.map((tagId: string) => ({
                        promptId: id,
                        tagId,
                    })),
                });
            }
        }

        // 更新 Prompt
        const prompt = await prisma.prompt.update({
            where: { id },
            data: {
                ...updateData,
                // 如果内容有变化，创建新版本
                ...(shouldCreateVersion
                    ? {
                        versions: {
                            create: {
                                content,
                            },
                        },
                    }
                    : {}),
            },
            include: {
                tags: {
                    include: {
                        tag: true,
                    },
                },
                versions: {
                    orderBy: {
                        createdAt: "desc",
                    },
                },
            },
        });

        return NextResponse.json({
            ...prompt,
            tags: prompt.tags.map((pt) => pt.tag),
        });
    } catch (error) {
        console.error("Failed to update prompt:", error);
        return NextResponse.json(
            { error: "Failed to update prompt" },
            { status: 500 }
        );
    }
}

// DELETE /api/prompts/[id] - 删除 Prompt
export async function DELETE(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;

        await prisma.prompt.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Failed to delete prompt:", error);
        return NextResponse.json(
            { error: "Failed to delete prompt" },
            { status: 500 }
        );
    }
}
