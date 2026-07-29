export default async function handler(req, res) {
    const q = req.query.q;
    if (!q) {
        return res.status(400).json({ error: '缺少问题参数' });
    }

    const subscriptionKey = process.env.BING_API_KEY;
    if (!subscriptionKey) {
        // 无密钥时返回提示，但前端会 fallback 到智能回复
        return res.status(500).json({ answer: '搜索服务暂未配置，请稍后再试。' });
    }

    try {
        const response = await fetch(
            `https://api.bing.microsoft.com/v7.0/search?q=${encodeURIComponent(q)}&mkt=zh-CN&count=3`,
            { headers: { 'Ocp-Apim-Subscription-Key': subscriptionKey } }
        );
        const data = await response.json();
        if (!data.webPages || !data.webPages.value || data.webPages.value.length === 0) {
            return res.json({ answer: '未找到相关信息。' });
        }
        const snippets = data.webPages.value.map((page, idx) => `${idx + 1}. ${page.snippet}`).join('\n');
        const answer = `根据网络搜索，相关内容如下：\n${snippets}\n\n请注意，以上信息仅供参考。`;
        return res.json({ answer });
    } catch (err) {
        console.error('Bing 搜索失败:', err);
        return res.status(500).json({ answer: '搜索服务暂时不可用。' });
    }
}