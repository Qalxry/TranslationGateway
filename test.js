const fs = require("fs");
const path = require("path");

// ========== 配置 ==========
const DELAY_MS = 500; // 请求间隔（毫秒）
const OUTPUT_DIR = path.join(__dirname, "outputs");
const CACHE_DIR = path.join(__dirname, "cache");

// ========== 主逻辑 ==========
const data = JSON.parse(fs.readFileSync(path.join(__dirname, "data.json"), "utf-8"));
const PROBLEM_SET_ID = data.problem_set_id;
const PROBLEM_IDS = data.problem_ids;

const cookieStr = Object.entries(data.cookies)
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");

// 确保输出目录存在
if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}
if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 将文件名中不安全的字符替换为下划线
function safeName(str) {
    return str
        .replace(/[<>:"/\\|?*\x00-\x1f]/g, "_")
        .replace(/\s+/g, " ")
        .trim();
}

async function fetchProblem(problemId) {
    const url = `https://pintia.cn/api/problem-sets/${PROBLEM_SET_ID}/exam-problems/${problemId}`;
    const res = await fetch(url, {
        method: "GET",
        headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:147.0) Gecko/20100101 Firefox/147.0",
            "Accept": "application/json;charset=UTF-8",
            "Accept-Language": "zh-CN",
            "Content-Type": "application/json;charset=UTF-8",
            "X-Lollipop": "9172728c8d759345d0e1abefe14aa024",
            "X-Marshmallow": "",
            "Cookie": cookieStr,
            "Referer": `https://pintia.cn/problem-sets/${PROBLEM_SET_ID}/exam/problems/type/7?problemSetProblemId=${problemId}`,
            "Sec-Fetch-Dest": "empty",
            "Sec-Fetch-Mode": "cors",
            "Sec-Fetch-Site": "same-origin",
            "Pragma": "no-cache",
            "Cache-Control": "no-cache",
        },
    });
    if (!res.ok) {
        throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }
    return res.json();
}

async function main() {
    console.log(`共 ${PROBLEM_IDS.length} 道题目，输出到 ${OUTPUT_DIR}`);

    let success = 0;
    let fail = 0;

    for (let i = 0; i < PROBLEM_IDS.length; i++) {
        const problemId = PROBLEM_IDS[i];
        const index = String(i + 1).padStart(4, "0");
        let getFromCache = false;
        try {
            process.stdout.write(`[${index}] 正在获取 ${problemId} ...`);

            // 缓存逻辑
            const cachePath = path.join(CACHE_DIR, `${problemId}.json`);

            let result;
            if (fs.existsSync(cachePath)) {
                result = JSON.parse(fs.readFileSync(cachePath, "utf-8"));
                getFromCache = true;
            } else {
                result = await fetchProblem(problemId);
                fs.writeFileSync(cachePath, JSON.stringify(result, null, 2), "utf-8");
            }

            const problem = result.problemSetProblem;

            const title = problem.title || "Untitled";
            const label = problem.label || index;
            const content = problem.content || problem.description || "";

            const filename = `A${label} ${safeName(title)}.md`;
            const filepath = path.join(OUTPUT_DIR, filename);

            // 跳过已下载的
            if (fs.existsSync(filepath)) {
                console.log(` 已存在，跳过: ${filename}`);
                success++;
                continue;
            }

            // 提取限制信息
            const config = problem.problemConfig?.programmingProblemConfig || {};
            const timeLimit = config.timeLimit; // ms
            const memoryLimit = config.memoryLimit; // KB
            const codeSizeLimit = config.codeSizeLimit; // KB
            const stackSizeLimit = config.stackSizeLimit; // KB

            let limitsBlock = "";
            const limitsLines = [];
            if (codeSizeLimit != null) limitsLines.push(`代码长度限制 ${codeSizeLimit} KB`);
            if (timeLimit != null) limitsLines.push(`时间限制 ${timeLimit} ms`);
            if (memoryLimit != null) limitsLines.push(`内存限制 ${memoryLimit / 1024} MB`);
            if (stackSizeLimit != null) limitsLines.push(`栈限制 ${stackSizeLimit} KB`);
            if (limitsLines.length > 0) {
                limitsBlock = "\n> " + limitsLines.join("\n> ") + "\n";
            }

            // 组装 Markdown
            const md = `## A${label} ${title}\n\n${content}\n${limitsBlock}`;

            fs.writeFileSync(filepath, md, "utf-8");
            console.log(` ✔ ${getFromCache ? "(cache)" : ""} ${filename} - ${label} ${title} `);
            success++;
        } catch (err) {
            console.log(` ✘ 错误: ${err.message}`);
            fail++;
        }

        // 请求间隔
        if (i < PROBLEM_IDS.length - 1) {
            if (!getFromCache) await delay(DELAY_MS);
        }
    }

    console.log(`\n完成! 成功: ${success}, 失败: ${fail}`);
}

main();
