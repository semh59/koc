/* Localization: Turkish source fallback, placeholders and reordering, plural forms, catalog parity, and no untranslated text on the converted screens (More, Settings, About). */
const {ok,finish}=require("./ok");
const {boot,listJs,read}=require("./html");
(async()=>{
  const w=await boot();
  const ev=s=>w.eval(s);
  ok("the default language is Turkish and an unknown source text is returned unchanged",ev("T.lang()")==="tr"&&ev("T('Bugün')")==="Bugün"&&ev("document.documentElement.lang")==="tr");
  ev("T.use('en')");
  ok("English is applied to the static shell (nav label) and the html lang",ev("T('Bugün')")==="Today"&&w.document.querySelector('nav [data-tab="today"] [data-i18n]').textContent==="Today"&&ev("document.documentElement.lang")==="en");
  const cat=ev("T.catalog('en')"),ph=s=>[...String(s).matchAll(/\{(\d+)\}/g)].map(m=>m[1]).sort().join(",");
  const bad=Object.entries(cat).filter(([k,v])=>!v.trim()||v.split("|").some(f=>!f.trim()||ph(k)!==ph(f))).map(([k])=>k);
  ok("every English entry is non-empty, keeps the same placeholders in every form and has two plural forms when it uses one",Object.keys(cat).length>0&&bad.length===0,bad);
  const src=[...listJs(),"index.html"].map(f=>read(f).replace(/\s+/g," ")).join(" ");
  const dead=Object.keys(cat).filter(k=>{
    if(k.includes("<b class"))return false; // markup built from an icon call and a number
    const re=new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g,m=>"\\"+m).replace(/\\\{\d+\\\}/g,"[\\s\\S]*?"));
    return !re.test(src);
  });
  ok("every English entry is used by a source file (no stale keys)",dead.length===0,dead);
  ev("T.add('en',{'X {0}, Y {1}':'Y {1}, X {0}','{0} dk':'{0} min|{0} mins'})");
  ok("a translation can reorder the values of a tagged template",ev("T`X ${'a'}, Y ${'b'}`")==="Y b, X a");
  ok("a plural translation picks the form by the numeric value",ev("T`${1} dk`")==="1 min"&&ev("T`${0} dk`")==="0 mins"&&ev("T`${5} dk`")==="5 mins");
  ev("T('çevrilmemiş metin')");
  ok("an untranslated text stays Turkish and is reported by missing()",ev("T.missing()").includes("çevrilmemiş metin")&&ev("T('çevrilmemiş metin')")==="çevrilmemiş metin");
  ev("T.use('en')");
  for(const t of ["more","settings","settings-about"])ev(`tab=${JSON.stringify(t)};render()`);
  ok("More, Settings and About show no untranslated text in English",ev("T.missing()").length===0,ev("T.missing()"));
  ok("the language setting is kept only with a known value",ev("cleanSettings({lang:'en'}).lang")==="en"&&ev("cleanSettings({lang:'xx'}).lang")==="tr"&&ev("DEF.settings.lang")==="tr");
  finish();
})();
