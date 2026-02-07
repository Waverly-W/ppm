import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/prompts - 获取所有 Prompts
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get("search") || "";
        const tagIds = searchParams.getAll("tagId");
        const favoriteOnly = searchParams.get("favorite") === "true";

        const prompts = await prisma.prompt.findMany({
            where: {
                AND: [
                    // 搜索条件：标题或内容包含关键词
                    search
                        ? {
                            OR: [
                                { title: { contains: search } },
                                { content: { contains: search } },
                            ],
                        }
                        : {},
                    // 标签筛选
                    tagIds.length > 0
                        ? {
                            tags: {
                                some: {
                                    tagId: { in: tagIds },
                                },
                            },
                        }
                        : {},
                    // 收藏筛选
                    favoriteOnly ? { isFavorite: true } : {},
                ],
            },
            include: {
                tags: {
                    include: {
                        tag: true,
                    },
                },
            },
            orderBy: {
                updatedAt: "desc",
            },
        });

        // 转换数据格式
        const result = prompts.map((prompt) => ({
            ...prompt,
            tags: prompt.tags.map((pt) => pt.tag),
        }));

        return NextResponse.json(result);
    } catch (error) {
        console.error("Failed to fetch prompts:", error);
        return NextResponse.json(
            { error: "Failed to fetch prompts", details: String(error) },
            { status: 500 }
        );
    }
}

// POST /api/prompts - 创建新 Prompt
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { title, content, tagIds = [] } = body;

        if (!title || !content) {
            return NextResponse.json(
                { error: "Title and content are required" },
                { status: 400 }
            );
        }

        const prompt = await prisma.prompt.create({
            data: {
                title,
                content,
                tags: {
                    create: tagIds.map((tagId: string) => ({
                        tag: { connect: { id: tagId } },
                    })),
                },
                // 创建初始版本
                versions: {
                    create: {
                        content,
                    },
                },
            },
            include: {
                tags: {
                    include: {
                        tag: true,
                    },
                },
                versions: true,
            },
        });

        return NextResponse.json({
            ...prompt,
            tags: prompt.tags.map((pt) => pt.tag),
        });
    } catch (error) {
        console.error("Failed to create prompt:", error);
        return NextResponse.json(
            { error: "Failed to create prompt" },
            { status: 500 }
        );
    }
}
