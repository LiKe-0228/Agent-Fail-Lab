import { describe } from './copy.mjs';

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const bilingual = (en, zh) => `<span lang="en">${escape(en)}</span><span lang="zh-CN">${escape(zh)}</span>`;

function card(result) {
  const en = describe(result, false);
  const zh = describe(result, true);
  const pair = key => bilingual(en[key], zh[key]);
  return `<article id="case-${result.id}">
    <div class="number">0${result.id}</div>
    <div class="content">
      <h2>${pair('title')}</h2>
      ${result.reproduced ? `<p class="claim">${pair('claim')}</p>
      <div class="steps">
        <div><b>01　PASS</b>${pair('pass')}</div>
        <div><b>02　MISSED</b>${pair('reveal')}</div>
        <div><b>03　CHECK</b>${pair('check')}</div>
      </div>
      <p class="fix"><strong>${bilingual('Try this', '修复建议')}</strong>${pair('fix')}</p>
      <details><summary>${bilingual('Inspect measurements', '查看实验数据')}</summary>
      <pre>${escape(JSON.stringify(result.evidence, null, 2))}</pre></details>`
      : `<p class="error">ERROR　${escape(result.error)}</p>`}
    </div>
  </article>`;
}

export function html(report, zh = false) {
  return `<!doctype html>
<html lang="${zh ? 'zh-CN' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Agent Fail Lab · ${report.reproduced}/${report.total}</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#18232b;background:#f4f5f2;font:16px/1.55 system-ui,sans-serif}
html[lang=en] span[lang=zh-CN],html[lang=zh-CN] span[lang=en]{display:none}
main{max-width:1060px;margin:auto;padding:0 28px}header{background:#10212a;color:#fff}
header main{padding-top:26px;padding-bottom:38px}nav,footer{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
nav,.number,b,footer,summary{font:600 13px/1.5 ui-monospace,monospace;letter-spacing:.04em}
button{border:1px solid #668088;border-radius:7px;background:transparent;color:white;cursor:pointer;padding:8px 14px}
button:hover,button:focus{border-color:#9aebc1}h1{font-size:clamp(30px,5vw,54px);line-height:1.18;margin:40px 0 16px;letter-spacing:-.04em}
em{font-style:normal;color:#99edc2}header p{margin:0;max-width:75ch;color:#c0d2db}
article{display:grid;grid-template-columns:54px minmax(0,1fr);gap:20px;padding:40px 0;border-bottom:1px solid #cdd7d5}
.number{font-size:19px;color:#566869;border-top:3px solid #528478;padding:6px 0}
h2{font-size:clamp(23px,3vw,30px);letter-spacing:-.025em;line-height:1.24;margin:0}
.claim{margin:8px 0 18px;color:#516062}.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;border-radius:12px;overflow:hidden}
.steps div{padding:20px;background:white}.steps div:nth-child(2){background:#fff0df}.steps div:nth-child(3){background:#e2edf8}
b{display:block;margin-bottom:10px;color:#136144}.steps div:nth-child(2) b,.error{color:#a1400c}.steps div:nth-child(3) b{color:#235589}
.fix strong{margin-right:12px}.fix{margin:20px 0}summary{cursor:pointer;color:#315e59}pre{overflow:auto;background:#142832;color:#cbe9dd;padding:18px;border-radius:8px}
footer{padding:24px 0 40px;color:#53696c}a{color:#125345}.error{overflow-wrap:anywhere}
@media(max-width:720px){main{padding:0 18px}article{grid-template-columns:minmax(0,1fr);gap:6px;padding:25px 0}.number{font-size:14px;width:40px}.steps{grid-template-columns:1fr}.steps div{padding:14px}b{margin-bottom:4px}}
@media print{article{break-inside:avoid}button{display:none}header,header p,em{background:white;color:black}}
</style></head>
<body><header><main><nav>AGENT FAIL LAB　/　${escape(report.node)}
<button type="button" onclick="document.documentElement.lang=document.documentElement.lang==='en'?'zh-CN':'en'">${bilingual('简体中文','English')}</button></nav>
<h1><em>${report.reproduced}/${report.total}</em>　${bilingual('false greens reproduced','个误报案例已复现')}</h1>
<p>${bilingual('Each example uses a deliberately broken fixture. A successful run means the lab caught the misleading result.', '所有案例都使用刻意设置缺陷的样例。复现成功表示实验捕捉到了误导性的通过结果。')}</p>
</main></header>
<main>${report.results.map(card).join('')}
<footer>node lab.mjs --html<a href="https://github.com/LiKe-0228/Agent-Fail-Lab">GitHub ↗</a></footer></main></body></html>`;
}
