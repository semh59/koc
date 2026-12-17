/* Native widget: the user's big-metric choice swaps the hero number, default stays calories. */
const {ok,finish}=require("./ok");
const fs=require("fs"),path=require("path");
const src=fs.readFileSync(path.join(__dirname,"../assets/android/NeoWidget.java"),"utf8");
const js=fs.readFileSync(path.join(__dirname,"../www/main/03-screens.js"),"utf8");
(async()=>{
  ok("widget payload carries the big-metric choice",/focus:st\.todayBig==="steps"\?"steps":"kcal"/.test(js));
  ok("Java reads the focus key and swaps the hero number",/boolean stepsBig = "steps"\.equals\(o\.optString\("focus"\)\)/.test(src)&&/unit = c\.getString\(R\.string\.nw_w_steps\);/.test(src));
  ok("calories move to the small line and stay labelled",/secondary = kcal \+ " " \+ unit;/.test(src)&&/else if \(kcalLine\) v\.setTextViewText\(R\.id\.nw_steps, secondary\);/.test(src));
  ok("hidden figures and the existing hero text are localized and unchanged in structure",/hide \? c\.getString\(R\.string\.nw_w_hidden\) : kcal/.test(src)&&/hide \? 20 : 32/.test(src)&&/R\.string\.nw_w_left/.test(src)&&/R\.string\.nw_w_eaten/.test(src));
  ok("steps stay small unless the user chose them",/boolean steps = !hide && o\.has\("steps"\) && !o\.isNull\("steps"\) && !stepsBig;/.test(src));
  finish();
})().catch(e=>{console.error(e);process.exit(1)});
