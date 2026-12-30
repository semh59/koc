"use strict";
/* Localization. Turkish is the source language: UI text is written in Turkish and T() returns the active language's translation, falling back to English for other global languages and finally to the Turkish source.
   T`...${v}...` keeps the values as {0}, {1}: a translation may reorder them. A translation "one|many" picks the form by the first numeric value (1 -> one, 0 and 2 -> many).
   Coverage is measurable, not guessed: missing() lists the source texts shown untranslated in the active language since the last use(). */
const T=(()=>{
  const LANGS=[["tr","Türkçe"],["en","English"],["es","Español"],["de","Deutsch"],["fr","Français"],["pt","Português"],["ar","العربية"]];
  const CODES=new Set(LANGS.map(([c])=>c));
  const LOCALES={tr:"tr-TR",en:"en-US",es:"es-ES",de:"de-DE",fr:"fr-FR",pt:"pt-BR",ar:"ar-SA"};
  const cat={tr:{}},missing=new Set();let lang="tr";
  const norm=s=>String(s).replace(/\s+/g," ").trim();
  const fmt=(s,v)=>s.replace(/\{(\d+)\}/g,(m,i)=>v[i]!=null?v[i]:m);
  const pick=(s,v)=>{const i=s.indexOf("|");if(i<0)return s;const n=v.find(x=>typeof x==="number");return n==null?s:(Math.abs(n)===1?s.slice(0,i):s.slice(i+1))};
  function t(s,...v){
    let key,vals=v;
    if(Array.isArray(s)&&s.raw){key="";s.forEach((p,i)=>{key+=p;if(i<s.length-1)key+="{"+i+"}"})}
    else{key=String(s);vals=[]}
    key=norm(key);
    const out=cat[lang]&&cat[lang][key];
    if(out==null){
      if(lang!=="tr")missing.add(key);
      if(lang!=="tr"&&lang!=="en"&&cat.en&&cat.en[key]!=null)return fmt(pick(cat.en[key],vals),vals);
      return fmt(key,vals);
    }
    return fmt(pick(out,vals),vals);
  }
  t.LANGS=LANGS;
  t.supported=l=>CODES.has(l);
  t.detectLocale=raw=>{
    const s=String(raw||"").toLowerCase().trim();
    if(!s)return "tr";
    const base=s.split(/[-_]/)[0];
    return CODES.has(base)?base:"en";
  };
  t.lang=()=>lang;
  t.isRtl=()=>lang==="ar";
  t.use=l=>{
    lang=CODES.has(l)?l:"tr";missing.clear();
    if(typeof document!=="undefined"){
      document.documentElement.lang=lang;
      document.documentElement.dir=lang==="ar"?"rtl":"ltr";
      t.apply();
    }
  };
  const lazyLoading={};
  const loadLazy=key=>{
    if(lazyLoading[key])return lazyLoading[key];
    if(typeof document==="undefined")return Promise.resolve();
    const el=document.querySelector(`script[type="text/x-lazy"][data-lazy="${key}"]`);
    const src=el&&el.dataset&&el.dataset.src;
    if(!src)return Promise.resolve();
    return (lazyLoading[key]=new Promise(res=>{
      const s=document.createElement("script");s.src=src;
      s.onload=()=>res();
      s.onerror=()=>{delete lazyLoading[key];console.warn("nw:i18n-lazy",key);res()};
      document.head.appendChild(s);
    }));
  };
  /* Returns null synchronously when the catalog for `l` is already in memory (zero delay for TR/EN or preloaded tests), or a Promise while lazy-loading. */
  t.ensure=l=>{
    if(!l||l==="tr"||l==="en"||!CODES.has(l))return null;
    return !Object.keys(cat[l]||{}).length?loadLazy("global"):null;
  };
  t.add=(l,d)=>Object.assign(cat[l]??={},Object.fromEntries(Object.entries(d).map(([k,v])=>[norm(k),v])));
  t.missing=()=>[...missing];
  t.catalog=l=>cat[l]||{};
  t.locale=()=>LOCALES[lang]||"en-US";
  /* Display dates: short month name, the year only when asked (2 Eki / Oct 2). */
  const MON={
    tr:["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"],
    en:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
    es:["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"],
    de:["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"],
    fr:["Janv","Févr","Mars","Avr","Mai","Juin","Juil","Août","Sept","Oct","Nov","Déc"],
    pt:["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"],
    ar:["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"]
  };
  const MONF={
    tr:["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"],
    en:["January","February","March","April","May","June","July","August","September","October","November","December"],
    es:["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"],
    de:["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"],
    fr:["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"],
    pt:["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"],
    ar:["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"]
  };
  const DAY={
    tr:["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"],
    en:["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],
    es:["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"],
    de:["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"],
    fr:["Dimanche","Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"],
    pt:["Domingo","Segunda-feira","Terça-feira","Quarta-feira","Quinta-feira","Sexta-feira","Sábado"],
    ar:["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"]
  };
  const DAYS={
    tr:["Paz","Pzt","Sal","Çar","Per","Cum","Cmt"],
    en:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],
    es:["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"],
    de:["So","Mo","Di","Mi","Do","Fr","Sa"],
    fr:["Dim","Lun","Mar","Mer","Jeu","Ven","Sam"],
    pt:["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"],
    ar:["أحد","إثنين","ثلاثاء","أربعاء","خميس","جمعة","سبت"]
  };
  t.fdate=(k,yr)=>{const d=+k.slice(8,10),m=+k.slice(5,7)-1,y=k.slice(0,4);return lang==="en"?`${MON.en[m]} ${d}${yr?", "+y:""}`:`${d} ${(MON[lang]||MON.en)[m]}${yr?" "+y:""}`};
  t.monthName=i=>(MONF[lang]||MONF.en)[i];
  t.weekday=i=>(DAY[lang]||DAY.en)[i];
  t.weekdayShort=i=>(DAYS[lang]||DAYS.en)[i];
  /* Static page text: data-i18n replaces the text, data-i18n-aria the aria-label (an icon child stays). */
  t.apply=root=>{
    const r=root||document;
    r.querySelectorAll("[data-i18n]").forEach(e=>{e.textContent=t(e.dataset.i18n)});
    r.querySelectorAll("[data-i18n-aria]").forEach(e=>{e.setAttribute("aria-label",t(e.dataset.i18nAria))});
  };
  return t;
})();
if(typeof module!=="undefined")module.exports=T;
