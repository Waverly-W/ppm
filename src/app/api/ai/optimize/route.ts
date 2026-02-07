import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import OpenAI from "openai";

// POST /api/ai/optimize - AI 优化 Prompt (JSON 模式)
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { content, instruction } = body;

        if (!content) {
            return NextResponse.json(
                { error: "Content is required" },
                { status: 400 }
            );
        }

        // 获取 AI 配置
        const settings = await prisma.settings.findUnique({
            where: { id: "default" },
        });

        if (!settings?.apiKey) {
            return NextResponse.json(
                { error: "AI service not configured. Please set API key in settings." },
                { status: 400 }
            );
        }

        // 初始化 OpenAI 客户端
        const client = new OpenAI({
            apiKey: settings.apiKey,
            baseURL: settings.apiBaseUrl,
        });

        // 默认 System Prompt，如果设置中未配置则使用默认值
        const defaultSystemPrompt = `You are a helpful assistant. Respond strictly in JSON format. The JSON should contain a single field 'optimizedContent' with the optimized prompt text.`;
        const systemPrompt = settings.optimizePrompt || defaultSystemPrompt;

        // 构建用户消息
        const userMessage = instruction
            ? `Please optimize this prompt based on the following instruction:\n\nInstruction: ${instruction}\n\nOriginal Prompt:\n${content}`
            : `Please optimize the following prompt. \n\nOriginal Prompt:\n${content}`;

        // 调用 AI API (JSON 模式)
        const completion = await client.chat.completions.create({
            model: settings.modelName,
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userMessage },
            ],
            response_format: { type: "json_object" },
            temperature: 0.7,
        });

        const resultJson = completion.choices[0].message.content;

        if (!resultJson) {
            throw new Error("Empty response from AI");
        }

        try {
            const result = JSON.parse(resultJson);

            // 兼容可能返回的不同字段名，优先 optimizedContent
            const optimizedContent = result.optimizedContent || result.content || result.result || resultJson;

            return NextResponse.json({ optimizedContent });
        } catch (e) {
            console.error("Failed to parse JSON response:", resultJson);
            // 如果 JSON 解析失败，尝试直接返回内容（作为兜底）
            return NextResponse.json({ optimizedContent: resultJson });
        }

    } catch (error) {
        console.error("Failed to optimize prompt:", error);
        return NextResponse.json(
            { error: "Failed to optimize prompt", details: String(error) },
            { status: 500 }
        );
    }
}
