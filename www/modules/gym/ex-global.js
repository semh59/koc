"use strict";
/* Global English display names and search support for the 360-exercise library (exlib.js) without modifying the generated EXDB dataset. */
const EX_GLOBAL=(()=>{
  const EN={
    fullsquat:"Deep barbell squat",frontsquat:"Front squat",bwsquat:"Bodyweight squat",widesquat:"Wide-stance squat",narrowsquat:"Narrow-stance squat",
    boxsquat:"Box squat",ohsquat:"Overhead squat",chairsquat:"Smith machine chair squat",jumpsquat:"Jump squat",
    bblunge:"Barbell lunge",dblunge:"Dumbbell lunge",walklunge:"Walking lunge",rearlunge:"Reverse lunge",splitsquat:"Split squat",
    dbstepup:"Dumbbell step-up",bbstepup:"Barbell step-up",narrowpress:"Narrow-stance leg press",legext1:"Single-leg extension",
    stiffdl:"Stiff-leg deadlift",dbstiffdl:"Dumbbell stiff-leg deadlift",seatedcurl:"Seated leg curl",standcurl:"Standing leg curl",
    ballcurl:"Stability ball leg curl",revhyper:"Reverse hyperextension",kbdl1:"Single-leg kettlebell deadlift",kbswing:"Kettlebell swing",
    widestiff:"Wide-stance stiff-leg deadlift",bandgm:"Band good morning",cabledl:"Cable deadlift",
    glutebridge:"Barbell glute bridge",bridge:"Glute bridge",bridge1:"Single-leg glute bridge",ballbridge:"Ball glute bridge",bandbridge:"Band glute bridge",
    pullthrough:"Cable pull-through",kickbackglute:"Glute kickback",cablekick:"Cable glute kickback",stepupknee:"Step-up with knee raise",
    monsterwalk:"Monster walk",bandhipext:"Band hip extension",bbcalf:"Barbell calf raise",presscalf:"Leg press calf raise",
    bandcalf:"Band calf raise",seatedcalf:"Seated calf raise",calf1:"Single-leg calf raise",
    abductor:"Hip abductor machine",adductor:"Hip adductor machine",bandadd:"Band hip adduction",sideleg:"Side-lying leg raise",latbound:"Lateral bound",cableadd:"Cable hip adduction",
    incbench:"Incline bench press",decbench:"Decline bench press",decdb:"Decline dumbbell press",incdbin:"Incline neutral-grip dumbbell press",
    dbbenchn:"Neutral-grip dumbbell press",dbbench1:"Single-arm dumbbell press",smithinc:"Smith incline press",
    machbench:"Machine chest press",levchest:"Lever chest press",levincchest:"Lever incline chest press",cablepress:"Cable chest press",
    incfly:"Incline dumbbell fly",decfly:"Decline dumbbell fly",crossover:"Cable crossover",lowcross:"Low cable crossover",butterfly:"Pec deck fly",cablefly:"Cable fly",
    pushup:"Push-up",pushupwide:"Wide push-up",pushupclose:"Close-grip push-up",pushupinc:"Incline push-up",pushupfeet:"Decline push-up (feet elevated)",
    pushupdec:"Decline push-up",pushup1:"One-arm push-up",plyopushup:"Plyometric push-up",dipschest:"Chest dips",bandbench:"Banded bench press",
    floorpress:"Kettlebell floor press",chestsqueeze:"Isometric chest squeeze",
    ohp:"Dumbbell shoulder press",bbohp:"Barbell overhead press",dbohp1:"Single-arm shoulder press",cableohp:"Cable shoulder press",levohp:"Machine shoulder press",
    bandlat:"Band lateral raise",cablelat:"Cable lateral raise",altraise:"Alternating front raise",frontraise:"Front raise",frontraise2:"Two-arm front raise",
    cablefront:"Cable front raise",plateraise:"Plate front raise",reardelt:"Rear delt fly",cablerear:"Cable rear delt fly",pullapart:"Band pull-apart",
    bandupright:"Band upright row",dbupright:"Dumbbell upright row",dbupright1:"Single-arm upright row",handstand:"Handstand push-up",extrot:"External rotation",
    bbshrug:"Barbell shrug",shrug:"Dumbbell shrug",cableshrug:"Cable shrug",levshrug:"Machine shrug",smithupright:"Smith upright row",scappull:"Scapular pull-up",
    pullup:"Pull-up",vbarpull:"V-bar pull-up",widepull:"Wide-grip pull-up",bandpullup:"Band-assisted pull-up",
    closepulldown:"Close-grip lat pulldown",underpulldown:"Underhand lat pulldown",pulldown1:"Single-arm lat pulldown",straightarm:"Straight-arm pulldown",
    row:"Barbell row",dbrow:"Dumbbell bent-over row",dbrow1:"One-arm dumbbell row",longrow1:"Single-arm landmine row",tbar:"T-bar row",
    revrow:"Underhand barbell row",smithrow:"Smith machine row",kbrow:"Kettlebell row",seatedrow:"Seated cable row",levrow:"High row machine",
    seatedrow1:"Single-arm cable row",invrow:"Inverted row",susprow:"Suspension row",incrow:"Chest-supported dumbbell row",
    backext:"Back extension",backextfloor:"Floor back extension",ballhyper:"Ball back extension",stiffgm:"Stiff-leg good morning",seatedgm:"Seated good morning",
    bbcurl:"Barbell curl",hammer:"Hammer curl",althammer:"Alternating hammer curl",altcurl:"Alternating biceps curl",inccurl:"Incline dumbbell curl",
    seatedcurl2:"Seated dumbbell curl",concurl:"Concentration curl",machpreacher:"Machine preacher curl",preacher1:"Single-arm preacher curl",
    cablecurl:"Cable curl",cablehammer:"Cable hammer curl",machcurl:"Machine biceps curl",revcurl:"Reverse curl",crosshammer:"Cross-body hammer curl",
    widecurl:"Wide-grip barbell curl",closecurl:"Close-grip barbell curl",
    ropepushdown:"Rope triceps pushdown",revpushdown:"Reverse-grip pushdown",lowtri:"Low cable triceps extension",cabletri1:"Single-arm cable pushdown",
    ropeoverhead:"Rope overhead triceps extension",cableoverhead:"Cable overhead triceps extension",dboverhead:"Standing dumbbell overhead extension",
    dboverhead1:"Single-arm overhead triceps extension",bboverhead:"Barbell overhead triceps extension",seatedtri:"Seated triceps press",kboverhead:"Kettlebell overhead triceps extension",
    dbskull:"Dumbbell skull crusher",decskull:"Decline skull crusher",bandskull:"Band skull crusher",kickback1:"Bent-over single-arm kickback",
    closebench:"Close-grip bench press",closedbpress:"Close-grip dumbbell press",dipstri:"Triceps dips",paralleldip:"Parallel bar dips",dipmachine:"Dip machine",pushuptri:"Diamond / Triceps push-up",
    neckfb:"Neck isometric",neckharness:"Neck harness extension",wristcurl:"Wrist curl",wristrev:"Reverse wrist curl",wristcurlbar:"Barbell wrist curl",
    wristroller:"Wrist roller",farmer:"Farmer's walk",platepinch:"Plate pinch hold",
    cablecrunch:"Cable crunch",deccrunch:"Decline crunch",ballcrunch:"Ball crunch",crunchoverhead:"Arms-extended crunch",obliquecrunch:"Oblique crunch",
    crosscrunch:"Cross crunch",revcrunch:"Reverse crunch",sit34:"Three-quarter sit-up",jackknife:"Jackknife sit-up",janda:"Janda sit-up",
    benchlegraise:"Bench leg raise",kneehipraise:"Bent-knee hip raise",legpullin:"Seated leg pull-in",flutter:"Flutter kicks",scissor:"Scissor kicks",
    hangingraise:"Hanging leg raise",hangpike:"Hanging pike",dipraise:"Captain's chair knee raise",abroller:"Ab wheel rollout",rollout:"Barbell rollout",
    climber:"Mountain climber",sidebendbar:"Barbell side bend",sidebend:"Dumbbell side bend",cablesidebend:"Cable side bend",
    russiantwist:"Russian twist",ballwoodchop:"Medicine ball woodchop",latstretch:"Standing side stretch",airbike:"Bicycle crunch",heeltouch:"Heel touches",
    treadjog:"Treadmill jog",treadrun:"Treadmill run",trail:"Outdoor run / walk",treadwalk:"Treadmill walk",bike:"Cycling",statbike:"Stationary bike",
    recbike:"Recumbent bike",elliptical:"Elliptical",stairs:"Stair climber",jumprope:"Jump rope",jumpingjack:"Jumping jacks",scissorjump:"Scissor jumps",
    skipping:"High-knee skip",buttkick:"Butt kicks",buttkick1:"Single-leg butt kicks",splitjump:"Split squat jumps",longjump:"Standing long jump",
    rocketjump:"Rocket jumps",boxjump:"Box jump",benchjump:"Bench jump",rower:"Rowing machine",battleropes:"Battle ropes",cleanpress:"Clean and press",inchworm:"Inchworm",
    hamstretch:"Hamstring stretch",quadstretch:"Quad stretch",calfstretch:"Calf stretch",hipflexor:"Hip flexor stretch",childpose:"Child's pose",
    catstretch:"Cat-cow stretch",torsotwist:"Torso twist",armcircles:"Arm circles",shouldercircles:"Shoulder circles",windmills:"Windmills",
    onefoot:"Single-leg balance",chairstand:"Chair stand",heeltoe:"Heel-to-toe walk",sidestep:"Side step walk",tandem:"Tandem stance",armswalk:"Balanced walk",
    fastwalk:"Brisk walk",slowwalk:"Easy walk",
    abcrunchmach:"Ab crunch machine",altinccurl:"Alternate incline dumbbell curl",altcableohp:"Alternating cable shoulder press",
    altkbpress:"Alternating kettlebell press",altkbrow:"Alternating kettlebell row",bandbackfly:"Band rear delt fly",
    bbhacksquat:"Barbell hack squat",bbreardelt:"Barbell rear delt row",bbseatedcalf:"Barbell seated calf raise",
    bbshrugback:"Behind-the-back barbell shrug",bbsidesplit:"Barbell side split squat",bbsquatbench:"Barbell box squat to bench",
    bbwalklunge:"Barbell walking lunge",bbpullover:"Bent-arm barbell pullover",dbrowneutral:"Neutral-grip dumbbell row",
    cableincpush:"Cable incline pushdown",cableinctri:"Cable incline triceps extension",cableintrot:"Cable internal rotation",
    cableiron:"Cable iron cross",cablelyetri:"Cable lying triceps extension",cablepreacher:"Cable preacher curl",
    cablerevcrunch:"Cable reverse crunch",cableroperear:"Cable rope rear-delt row",cableseatcrunch:"Cable seated crunch",
    cablewrist:"Cable wrist curl",calfpress:"Calf press machine",calfdbstep:"Single-leg elevated calf raise",
    clean:"Barbell clean",cleanpull:"Clean pull",cleanshrug:"Clean shrug",cleanjerk:"Clean and jerk",
    decdbtri:"Decline dumbbell triceps extension",kbwindmill:"Kettlebell windmill",bbabrollknee:"Kneeling barbell ab rollout",
    bbinccurl:"Incline lying barbell curl",bbguillotine:"Barbell guillotine bench press",
    hamcalfstretch:"Hamstring and calf stretch",elevquad:"Elevated quad stretch",sidequad:"Side-lying quad stretch",
    standhipflexor:"Standing hip flexor stretch",kneeacross:"Knee across body stretch",kneechest:"Knee-to-chest stretch",
    seatedglute:"Seated glute stretch",wallcalf:"Wall calf stretch",seatedcalfstretch:"Seated calf stretch",
    chestshoulder:"Chest and front shoulder stretch",dynchest:"Dynamic chest stretch",behindchest:"Behind-head chest stretch",
    upstretch:"Overhead stretch",chinchest:"Chin-to-chest neck stretch",midback:"Mid-back stretch",upperback:"Upper-back stretch",
    overheadlat:"Overhead lat stretch",lowerbackcurl:"Lower-back curl stretch",wgstretch:"World's greatest stretch",groiners:"Groin stretch",
    squat:"Squat",goblet:"Goblet squat",dbsquat:"Dumbbell squat",smithsquat:"Smith squat",pliesquat:"Plie squat",hacksquat:"Hack squat",
    legpress:"Leg press",smithpress:"Smith leg press",legext:"Leg extension",rdl:"Romanian deadlift",goodmorning:"Good morning",
    legcurl:"Leg curl",ghr:"Glute-ham raise",sumodl:"Sumo deadlift",cleandl:"Clean deadlift",trapdl:"Trap bar deadlift",
    hipthrust:"Hip thrust",calf:"Calf raise",dbcalf:"Dumbbell calf raise",smithcalf:"Smith calf raise",
    bench:"Bench press",dbbench:"Dumbbell bench press",incdb:"Incline dumbbell press",smithbench:"Smith bench press",
    dbfly:"Dumbbell fly",pullover:"Pullover",arnold:"Arnold press",pushpress:"Push press",kbpress:"Kettlebell press",
    lat:"Lateral raise",scaption:"Scaption",facepull:"Face pull",kbhalo:"Kettlebell halo",
    chinup:"Chin-up",pulldown:"Lat pulldown",vbarpulldown:"V-bar pulldown",deadlift:"Deadlift",rackpull:"Rack pull",
    defdl:"Deficit deadlift",superman:"Superman",curl:"Biceps curl",ezcurl:"EZ bar curl",preacher:"Preacher curl",
    zottman:"Zottman curl",spider:"Spider curl",tri:"Triceps pushdown",vbarpushdown:"V-bar pushdown",skull:"Skull crusher",
    kickback:"Triceps kickback",benchdips:"Bench dips",crunch:"Crunch",deadbug:"Dead bug",plank:"Plank",
    pallof:"Pallof press",thruster:"Thruster",getup:"Turkish get-up",
    seatedhamstretch:"Seated hamstring stretch",toetouch:"Standing toe touch",shoulderstretch:"Shoulder stretch",
    tristretch:"Triceps stretch",bistretch:"Biceps stretch",sideneck:"Side neck stretch",neckiso:"Neck isometric (side)"
  };
  const SYN={kalf:"baldir calf",dambil:"dumbbell",halter:"barbell",mekik:"crunch situp",sinav:"pushup",barfiks:"pullup",bicep:"biceps biseps",biceps:"bicep biseps",biseps:"bicep biceps",tricep:"triceps triseps",triceps:"tricep triseps",triseps:"tricep triceps"};
  const norm=s=>String(s||"").replace(/İ/g,"i").replace(/I/g,"i").toLowerCase().replace(/ı/g,"i").replace(/ç/g,"c").replace(/ğ/g,"g").replace(/ö/g,"o").replace(/ş/g,"s").replace(/ü/g,"u").replace(/[-_/.,()]+/g," ").replace(/\s+/g," ").trim();
  const name=e=>!e?"":((typeof T!=="undefined"&&T.lang()!=="tr"&&EN[e.id])||e.n);
  const matches=(e,q)=>{
    if(!q)return true;
    const nq=norm(q);if(!nq)return true;
    const hay=norm([e.n,EN[e.id]||e.en||"",e.r||"",e.g||"",e.id].join(" "));
    if(hay.includes(nq))return true;
    const words=nq.split(" ");
    return words.every(w=>{
      if(hay.includes(w))return true;
      const al=SYN[w];
      if(al&&al.split(" ").some(a=>hay.includes(a)))return true;
      if(w.endsWith("s")&&w.length>3&&hay.includes(w.slice(0,-1)))return true;
      if(hay.includes(w+"s"))return true;
      return false;
    });
  };
  return {EN,name,matches};
})();
if(typeof module!=="undefined")module.exports=EX_GLOBAL;
