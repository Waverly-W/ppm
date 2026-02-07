import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/tags - 获取所有标签
export async function GET() {
    try {
        const tags = await prisma.tag.findMany({
            orderBy: {
                name: "asc",
            },
            include: {
                _count: {
                    select: {
                        prompts: true,
                    },
                },
            },
        });

        // 添加每个标签关联的 Prompt 数量
        const result = tags.map((tag) => ({
            ...tag,
            promptCount: tag._count.prompts,
            _count: undefined,
        }));

        return NextResponse.json(result);
    } catch (error) {
        console.error("Failed to fetch tags:", error);
        return NextResponse.json(
            { error: "Failed to fetch tags" },
            { status: 500 }
        );
    }
}

// POST /api/tags - 创建新标签
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, color } = body;

        if (!name) {
            return NextResponse.json(
                { error: "Tag name is required" },
                { status: 400 }
            );
        }

        // 检查标签是否已存在
        const existingTag = await prisma.tag.findUnique({
            where: { name },
        });

        if (existingTag) {
            return NextResponse.json(
                { error: "Tag already exists" },
                { status: 409 }
            );
        }

        const tag = await prisma.tag.create({
            data: {
                name,
                color: color || null,
            },
        });

        return NextResponse.json(tag);
    } catch (error) {
        console.error("Failed to create tag:", error);
        return NextResponse.json(
            { error: "Failed to create tag" },
            { status: 500 }
        );
    }
}

// DELETE /api/tags - 删除标签（通过查询参数）
export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json(
                { error: "Tag ID is required" },
                { status: 400 }
            );
        }

        await prisma.tag.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Failed to delete tag:", error);
        return NextResponse.json(
            { error: "Failed to delete tag" },
            { status: 500 }
        );
    }
}
