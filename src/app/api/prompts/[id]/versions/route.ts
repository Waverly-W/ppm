import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface RouteParams {
    params: Promise<{ id: string }>;
}

// GET /api/prompts/[id]/versions - 获取 Prompt 的所有版本
export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;

        const versions = await prisma.promptVersion.findMany({
            where: { promptId: id },
            orderBy: {
                createdAt: "desc",
            },
        });

        return NextResponse.json(versions);
    } catch (error) {
        console.error("Failed to fetch versions:", error);
        return NextResponse.json(
            { error: "Failed to fetch versions" },
            { status: 500 }
        );
    }
}

// POST /api/prompts/[id]/versions - 恢复到指定版本
export async function POST(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { versionId } = body;

        if (!versionId) {
            return NextResponse.json(
                { error: "Version ID is required" },
                { status: 400 }
            );
        }

        // 获取要恢复的版本
        const version = await prisma.promptVersion.findUnique({
            where: { id: versionId },
        });

        if (!version || version.promptId !== id) {
            return NextResponse.json(
                { error: "Version not found" },
                { status: 404 }
            );
        }

        // 更新 Prompt 内容并创建新版本记录
        const prompt = await prisma.prompt.update({
            where: { id },
            data: {
                content: version.content,
                versions: {
                    create: {
                        content: version.content,
                    },
                },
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
        console.error("Failed to restore version:", error);
        return NextResponse.json(
            { error: "Failed to restore version" },
            { status: 500 }
        );
    }
}
