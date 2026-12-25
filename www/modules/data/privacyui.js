"use strict";
/* Count and delete per category. The user's own foods, favourites and templates are content they prepared and go only with "Tüm verileri sil". */
const PV_CATS=Data.privacy; // the data modules add the rows
function pvDelete(i){
  const [name,n,del]=PV_CATS[i];
  if(!n())return;
  const label=T(name);
  confirmSheet({title:T`${label} silinsin mi?`,body:T`${label}: ${n()} kayıt silinecek. Bu geri alınamaz. ${bkLast()}. Önce yedek almanı öneririz. Silinsin mi?`,ok:"Sil",danger:true}).then(ok=>{if(ok)pvDeleteDo(name,del)});
}
function pvDeleteDo(name,del){
  chain(del(),r=>{if(r===false)return;Store.del("nw_state_previous");Store.del("nw_state_corrupt");if(typeof cacheClean==="function")cacheClean().catch(e=>console.warn("cacheClean",e));otherBytes=lsOther();save();render();scheduleReminders().then(setNotif);sheetPrivacy();toast(T`${T(name)} silindi`)});
}
const NET_KIND={off:"barkod numarası",ram:"ezan vakitleri (yalnız en yakın il merkezinin numarası)"};
/* What NeoWell itself sent in the last 30 days; Google services (barcode scanner, text recognition) run outside the WebView and are not in this list. */
function netLogHtml(){
  const rows=NetLog.recent().reverse();
  const when=r=>{const d=new Date(r.t);return `${fd(dayKey(d))} ${pad(d.getHours())}:${pad(d.getMinutes())}`};
  const head=rows.length?T`Son 30 günde NeoWell kendi başına ${rows.length} istek gönderdi.`:T("Son 30 günde NeoWell kendi başına internete hiçbir şey göndermedi.");
  const list=rows.map(r=>`<div class="row"><span class="grow">${when(r)} · ${esc(r.host)}<small class="db mut sm">${T(NET_KIND[r.kind]||r.kind)}${r.out?T`, ${fint(r.out)} bayt`:""}${r.ok?"":T(", başarısız")}</small></span></div>`).join("");
  return `<p class="m0"><b>${head}</b></p>${rows.length?`<details class="acc"><summary>${T("Ayrıntı")}</summary>${list}<button class="chip" data-pv="netclear">${T("Defteri temizle")}</button></details>`:""}<p class="mut sm">${T("Google barkod okuyucu ve metin tanıma (Play hizmetleri) bu listede görünmez.")}</p>`;
}
/* Privacy and data: where the data lives and which services reach the internet. It is a sheet, so onboarding can open it too. */
function sheetPrivacy(){
  const st=S.settings;
  const pt=(ic,t,s)=>`<div class="row"><div class="aic">${Icons.svg(ic)}</div><span class="grow"><b>${T(t)}</b><small class="db mut sm">${T(s)}</small></span></div>`;
  openSheet(`<h3>${T("Gizlilik ve veri")}</h3>
  ${pt("lock","Veriler telefonunda","NeoWell'in sunucusu ve hesabı yok. Yedeği sen alır, yerini sen seçersin.")}${pt("trash","Silme","Aşağıdan kategori kategori silebilirsin; geri alınamaz.")}
  <div class="my-2 banner"><p class="m0">${T(MED_NOTE)}</p></div>
  <details class="acc"><summary>${T("Verin nerede")}</summary>
  <p class="mut sm">${T("Tüm kayıtların yalnızca bu telefonda durur; NeoWell'in sunucusu ve hesabı yoktur. Yedek dosyasını sen oluşturur, nereye kaydedeceğini sen seçersin. İlerleme fotoğrafları yalnız bu telefonda durur ve yedeğe girmez. PDF ve tablo paylaşımları da senin seçtiğin yere gider. Google otomatik yedeğine ve telefondan telefona aktarıma bilerek dahil edilmez.")}</p>
  <p class="mut sm">${T(`Konum yalnız elle başlattığın yürüyüşte ve Ramazan modunda "Konumumu kullan"a dokununca, uygulama açıkken kısa bir ölçüm için kullanılır (yürüyüş sürerken bildirim görünür). Yürüyüşte yalnız öğrenilen adım uzunluğu saklanır, nokta ve rota saklanmaz; Ramazan modunda yaklaşık 1 km'ye yuvarlanmış yerin telefonda kalır ve hiçbir yere gönderilmez. Arka planda konum istenmez.`)}</p></details>
  <details class="acc"><summary>${T("İnternete çıkanlar")}</summary>
  <ul class="mut sm m0 mb-3 pl-4">
    <li>${T`<b>Open Food Facts</b> (barkod araması): yalnızca barkod numarası gider. Hizmet, her internet isteğinde olduğu gibi IP adresini görür.`}</li>
    <li>${T`<b>Ezan vakitleri</b> (yalnız Ramazan modunu açarsan): saatler telefonda hesaplanır; doğrulamak için en yakın il merkezinin ilçe numarası gönderilir ve Diyanet vakit tablosunun internetteki bir kopyasından (ezanvakti.emushaf.net) o tablo alınır. Konumun gönderilmez. Hizmet IP adresini görür; ilçe numarası yaklaşık bölgeni gösterir.`}</li>
    <li>${T`<b>Google barkod tarayıcı</b> (Play hizmetleri): görüntü telefonda işlenir, NeoWell görüntüyü almaz. Google, kendi koşullarına göre kullanım ve tanılama bilgisi toplayabilir.`}</li>
    <li>${T`<b>Google Play Faturalandırma</b> (yalnız isteğe bağlı NeoWell Plus satın alma/geri yükleme): ödeme ve abonelik doğrulaması doğrudan Google Play tarafından yapılır; NeoWell kart bilgisi ya da hesap bilgisi almaz.`}</li>
    <li>${T`<b>Google Drive</b>: yalnızca sen yedeği paylaşım ekranından Drive'a gönderirsen. Yedek parolayla şifrelenir.`}</li>
  </ul>
  ${netLogHtml()}</details>
  <div class="banner info"><p class="m0">${T(st.foodVoiceConsent?"Yemek arama diktesi: açık":"Yemek arama diktesi: kapalı")}</p><button class="btn ghost" data-pv="foodvoice-revoke">${T("Yemek diktesi rızasını geri al")}</button></div>
  <h4 class="grp">${T("Verilerini sil")}</h4>
  <p class="mut sm">${T("Kategori başına silinir, geri alınamaz.")} <button class="lnk ib wa" data-act="backup">${T("Önce yedek al")}</button></p>
  ${PV_CATS.map(([name,n,,,note],i)=>`<div class="row"><span class="grow"><b>${T(name)}</b><small class="db mut sm">${T`${n()} kayıt`}${note?`; ${T(note)}`:""}</small></span><button class="chip" data-pv="del:${i}" ${n()?"":"disabled"} aria-label="${T`${T(name)} sil`}">${T("Sil")}</button></div>`).join("")}
  <p class="hint">${T("Kendi besinlerin, favorilerin, öğün şablonların ve antrenman şablonların bu listede yoktur; yalnız Ayarlar > Veri ve yedek > Tüm verileri sil ile gider.")}</p>
  <button class="mt-2 btn ghost" data-pv="close">${T("Kapat")}</button>`);
}
/* Each table is shared on its own: a chained share sheet may not open for the second file. */
let pvSplit=false,pvIntl=false;
const pvCsv=(split=pvSplit)=>CsvLib.files(S,{exName:id=>gEx(id).n,vctx:r=>r.k==="t"?VitalsLib.sessionName(r.session):VitalsLib.ctxName(r.ctx)},{split,intl:pvIntl});
const pvArchive=tables=>ArchiveLib.build(S,dayKey(),tables);
const pvBundle=()=>pvArchive(Object.fromEntries(pvCsv(false).filter(f=>f.n).map(f=>[f.key,f.build()])));
const pvFhir=()=>FhirLib.build(Vitals.all(),weights(),(d,t)=>-new Date(`${d}T${t}`).getTimezoneOffset(),v=>"Ölçüm zamanı: "+VitalsLib.ctxName(v.ctx));
const pvRow=(t,sub,act,aria,on)=>`<div class="row"><span class="grow"><b>${t}</b><small class="db mut sm">${sub}</small></span><button class="chip" data-pv="${act}" ${on?"":"disabled"} aria-label="${aria}">${T("Paylaş")}</button></div>`;
/* One place for every PDF report and every table or file that leaves the phone. */
function sheetExport(){
  const ar=pvArchive(),fh=pvFhir(),files=pvCsv(),tabs=pvCsv(false).filter(f=>f.n).length;
  openSheet(`<h3>${T("Raporlar ve dışa aktarma")}</h3>
  ${swRow('data-pv="seal"',S.settings.sealOut,T("Parolayla şifrele"),T("PDF raporları, tablolar ve listeler paylaşılmadan önce parola sorulur; dosyayı yalnız parolayı bilen açar. Excel ve Sheets şifreli dosyayı doğrudan açmaz"))}
  <h4 class="grp">${T("PDF raporları")}</h4>${reportRows()}
  <h4 class="grp">${T("Tablolar (CSV)")}</h4><p class="mut sm">${T("Excel ve Google Sheets'te açılır. Şifrelemezsen dosya şifresizdir ve paylaştığın yere gider; yedek yerine geçmez.")}</p>
  ${swRow('data-pv="split"',pvSplit,T("Tür başına ayrı dosya"),T("Yemek, su, kilo gibi her tür kendi tablosunda olur; her tabloda tek birim bulunur"))}
  ${swRow('data-pv="intl"',pvIntl,T("Nokta ondalık, virgül ayraç"),T("Türkçe Excel için kapalı bırak; İngilizce Excel ve Google Sheets (ABD) için aç"))}
  ${files.map((f,i)=>pvRow(T(f.label),T`${f.n} satır`,"csvsh:"+i,T`${T(f.label)} paylaş`,f.n)).join("")}
  <h4 class="grp">${T("Tüm kayıtlar")}</h4>
  ${pvRow(T("Hepsini tek paket (tek JSON dosyası)"),T`${ar.total} kayıt ve ${tabs} tablo. Uygulamaya geri yüklenmez, yedek yerine geçmez. Dışarıda: ${T(ArchiveLib.LEFT_OUT)}`,"bundle",T("Hepsini tek paket olarak paylaş"),ar.total)}
  ${pvRow(T("Kayıtlarım (tek JSON dosyası, bazı veriler dışarıda)"),T`${ar.total} kayıt, tüm modüller. Uygulamaya geri yüklenmez, yedek yerine geçmez. Dışarıda: ${T(ArchiveLib.LEFT_OUT)}`,"archive",T("Kayıtlarımı paylaş"),ar.total)}
  ${pvRow(T("Tansiyon, kilo ve şeker (FHIR R4)"),T`${fh.bp} tansiyon, ${fh.weight} kilo, ${fh.glucose} şeker kaydı; başka sağlık uygulamalarının okuyabildiği biçim, yorum içermez`,"fhir",T("FHIR dosyasını paylaş"),fh.total)}
  <button class="mt-3 btn ghost" data-pv="close">${T("Kapat")}</button>`);
}
document.addEventListener("click",ev=>{
  const el=ev.target.closest("[data-pv]");if(!el)return;
  const [a,arg]=el.dataset.pv.split(":");
  if(a==="open")sheetPrivacy();
  else if(a==="close")closeSheet();
  else if(a==="del")pvDelete(+arg);

  else if(a==="netclear"){NetLog.clear();sheetPrivacy()}
  else if(a==="export"){pvSplit=pvIntl=false;sheetExport()}
  else if(a==="seal"){S.settings.sealOut=el.checked;save();sheetExport()}
  else if(a==="split"){pvSplit=el.checked;sheetExport()}
  else if(a==="intl"){pvIntl=el.checked;sheetExport()}
  else if(a==="archive")shareOut(false,`neowell-kayit-${dayKey()}.json`,"Kayıtlarım","application/json",pvArchive().json,true);
  else if(a==="bundle")shareOut(false,`neowell-paket-${dayKey()}.json`,"Hepsini tek paket","application/json",pvBundle().json,true);
  else if(a==="fhir")shareOut(false,`neowell-aktarim-${dayKey()}.json`,"Tansiyon, kilo ve şeker (FHIR)","application/json",pvFhir().json,true);
  else if(a==="csvsh"){const f=pvCsv()[+arg];shareOut(false,`neowell-tablo-${+arg+1}-${dayKey()}.csv`,f.label,"text/csv",f.build(),true)}
  else if(a==="foodvoice-revoke"){Object.assign(S.settings,{foodVoiceConsent:false,foodVoiceConsentVersion:0,foodVoiceConsentAt:""});save();sheetPrivacy()}
  });