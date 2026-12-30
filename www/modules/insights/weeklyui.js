"use strict";
/* Last-7-days report PDF (sliding window): collects the records of the last 7 days and hands the PDF to the share sheet. */
async function weeklyPdf(){
  const today=dayKey(),data=WeeklyLib.build({settings:S.settings,entries:Log.all(),vitals:Vitals.all(),meds:Meds.meds(),medLog:Meds.log()},today,7,medNowHM());
  if(!data.rows.some(r=>r.weight!=null||r.water||r.kcal||r.exercise||r.steps))return toast(T("Bu hafta rapor için kayıt yok"));
  let pdf;
  try{pdf=canvasPdf(1,ctx=>WeeklyLib.drawPage(ctx,data,{today,title:`NeoWell · ${T`Son ${data.rows.length} gün raporu`}`,tr:s=>T(s),loc:T.locale()}))}catch(e){return toast(T("PDF hazırlanamadı"))}
  await sharePdf(pdf,`neowell-rapor-${today}.pdf`,T("Son 7 gün raporu"));
}
document.addEventListener("click",ev=>{if(ev.target.closest('[data-wk="pdf"]'))weeklyPdf()});
/* This week next to last week (Trend). Only days that have records enter an average; a side without any shows a dash. */
function weekCompareCard(mask){
  const c=WeeklyLib.compare({settings:S.settings,entries:Log.all()},dayKey());
  if(!Object.values(c.prev).some(x=>x.n)||!Object.values(c.cur).some(x=>x.n))return "";
  const cell=(x,f)=>x.n?`${mask?"•••":f(x.v)} <small class="mut sm">${T`${x.n} gün`}</small>`:"—";
  const rows=[[T("Kalori (kcal)"),"kcal",x=>Math.round(x)],[T("Su (L)"),"water",x=>fmt(x/1000,1)],[T("Adım"),"steps",x=>Math.round(x).toLocaleString(T.locale())],[T("Spor (hafta toplamı, dk)"),"sport",x=>Math.round(x)]].filter(([,k])=>c.cur[k].n||c.prev[k].n);
  return `<h2>${T("Bu hafta ve geçen hafta")}</h2><div class="card"><table><thead><tr><th>${T("Günlük ortalama")}</th><th>${T("Bu hafta")}</th><th>${T("Geçen hafta")}</th></tr></thead><tbody>${rows.map(([l,k,f])=>`<tr><td>${l}</td><td class="num">${cell(c.cur[k],f)}</td><td class="num">${cell(c.prev[k],f)}</td></tr>`).join("")}</tbody></table><p class="hint">${T("Kalori yalnız öğünleri tam kayıtlı günlerden hesaplanır; diğer değerler kaydı olan günler üzerindendir.")}</p></div>`;
}
