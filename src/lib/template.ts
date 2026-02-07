/**
 * 模板引擎工具函数
 * 用于解析和渲染 {{variable}} 格式的变量
 */

// 匹配 {{variable}} 格式的正则表达式
const VARIABLE_REGEX = /\{\{([^}]+)\}\}/g;

/**
 * 从模板文本中提取所有变量名
 * @param template 模板文本
 * @returns 变量名数组（去重）
 */
export function extractVariables(template: string): string[] {
    const matches = template.matchAll(VARIABLE_REGEX);
    const variables = new Set<string>();

    for (const match of matches) {
        variables.add(match[1].trim());
    }

    return Array.from(variables);
}

/**
 * 使用变量值渲染模板
 * @param template 模板文本
 * @param variables 变量名到值的映射
 * @returns 渲染后的文本
 */
export function renderTemplate(
    template: string,
    variables: Record<string, string>
): string {
    return template.replace(VARIABLE_REGEX, (match, varName) => {
        const trimmedName = varName.trim();
        return variables[trimmedName] ?? match;
    });
}

/**
 * 检查模板是否包含变量
 * @param template 模板文本
 * @returns 是否包含变量
 */
export function hasVariables(template: string): boolean {
    return VARIABLE_REGEX.test(template);
}

/**
 * 验证所有变量是否都已填充
 * @param template 模板文本
 * @param variables 变量名到值的映射
 * @returns 未填充的变量名数组
 */
export function getUnfilledVariables(
    template: string,
    variables: Record<string, string>
): string[] {
    const allVariables = extractVariables(template);
    return allVariables.filter(
        (varName) => !variables[varName] || variables[varName].trim() === ""
    );
}
