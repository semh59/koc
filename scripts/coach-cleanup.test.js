/* Regression guard: the removed AI Coach/Rehber module must leave no live references behind. */
const {ok,finish}=require("./ok");
const fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const has=p=>fs.existsSync(path.join(root,p));
const read=p=>{try{return fs.readFileSync(path.join(root,p),"utf8")}catch{return ""}};
const jsFiles=(dir)=>{
  const out=[];
  const walk=d=>{for(const e of fs.readdirSync(path.join(root,d),{withFileTypes:true})){
    const rel=path.posix.join(d,e.name);
    if(e.isDirectory()){if(!/vendor|ex/.test(e.name))walk(rel)}
    else if(e.name.endsWith(".js"))out.push(rel);
  }};
  walk(dir);return out;
};
(async()=>{
  ok("coach source files are gone",!has("www/modules/coach")&&!has("www/kernel/piilib.js")&&!has("www/modules/nutrition/menulocal.js"));
  ok("coach-only docs are gone",!has("docs/coach-2.0-master-plan.md")&&!has("docs/coach-2.0-evidence.md")&&!has("docs/coach-provider-analysis.md")&&!has("docs/rd/rehber-analiz.md"));
  ok("coach store screenshot is gone",!has("store/screen-2-coach.png"));
  const banned=/\b(CONSENT_V|SHARE_KEYS|cAgeGuard|cClick|cCalc|getKeys|keysP|bkNoKeys|chatEd|ARC_MAX)\b|\bCoach\./;
  const hits=jsFiles("www").filter(f=>banned.test(read(f)));
  ok("no dangling coach global in app code",hits.length===0,hits);
  const html=read("www/index.html");
  ok("no coach tab or script in the shell",!/data-tab="coach"|modules\/coach|piilib|menulocal/.test(html));
  const core=read("www/main/01-core.js");
  ok("no coach consent fields in the state definition",!/consent(V|At|P|U)\s*:/.test(core));
  const ui=jsFiles("www").filter(f=>/Rehber'e|Rehber sohbeti|Yapay zek|API anahtar|data-c="ask:/.test(read(f)));
  ok("no coach-facing AI text in app code",ui.length===0,ui);
  finish();
})().catch(e=>{console.error(e);process.exit(1)});
