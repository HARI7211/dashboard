"use strict";

/* ============================================================
 * Apps Script 자동 연결 (google.script.run 감지 시 작동)
 * ============================================================ */
var IS_APPS = false;
try { IS_APPS = !!(google && google.script && google.script.run); } catch(e){}
var __sampleShown = false;

function setAppsStatus(kind, text) {
  var el = document.getElementById('appsStatus');
  if (!el) return;
  var color = kind === 'ok' ? '#2ed573' : kind === 'err' ? '#ff4757' : '#ffc107';
  el.style.background = color;
  var msg = document.getElementById('appsStatusMsg');
  if (msg) msg.textContent = text;
}

function appsLoadData(){
  if (typeof ingest !== 'function') {
    setTimeout(appsLoadData, 200);
    return;
  }
  google.script.run
    .withSuccessHandler(function(csv){
      if (csv && csv.trim()) {
        var lines = csv.split('\n').filter(function(l){return l.trim();});
        if (lines.length >= 2) {
          ingest(csv);
          var n = (typeof ROWS !== 'undefined' && ROWS) ? ROWS.length : 0;
          setAppsStatus('ok', '실제 응답 표시 중 · ' + n + '건 · 20초마다 자동 갱신');
          return;
        }
      }
      if (typeof ROWS !== 'undefined') ROWS = [];
      if (typeof RAW !== 'undefined') RAW = [];
      if (typeof lastCount !== 'undefined') lastCount = 0;
      if (typeof render === 'function') render();
      setAppsStatus('loading', '응답 대기 중 · 폼 제출되면 자동 표시 · 20초마다 확인');
    })
    .withFailureHandler(function(err){
      setAppsStatus('err', '연결 오류');
    })
    .getSheetData();
}

function appsInit(){
  var ids = ['csvUrl','fetchBtn','autoTog','interval'];
  for (var i = 0; i < ids.length; i++) {
    var el = document.getElementById(ids[i]);
    if (el) el.style.display = 'none';
  }
  var url = document.getElementById('csvUrl');
  if (url && url.parentNode && !document.getElementById('appsStatusBox')) {
    var box = document.createElement('div');
    box.id = 'appsStatusBox';
    box.style.cssText = 'padding:10px 16px;background:#1a1f28;border:1px solid #2c3744;border-radius:8px;display:inline-flex;align-items:center;gap:10px;font-family:var(--sans);';
    var dot = document.createElement('span');
    dot.id = 'appsStatus';
    dot.style.cssText = 'display:inline-block;width:10px;height:10px;background:#ffc107;border-radius:50%;';
    var txt = document.createElement('span');
    txt.id = 'appsStatusMsg';
    txt.style.cssText = 'color:#cf9a3e;font-size:14px;font-weight:600;';
    txt.textContent = '초기화 중';
    box.appendChild(dot);
    box.appendChild(txt);
    url.parentNode.insertBefore(box, url);
  }
  appsLoadData();
  setInterval(appsLoadData, 20000);
}

if (IS_APPS) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', appsInit);
  } else {
    setTimeout(appsInit, 0);
  }
}

/* ============================================================
 * 매핑 사전
 * ============================================================ */
const MAP=[
 ["consent_pi",["개인정보 수집"]],
 ["track",["구분","국적","track","nationality"]],
 ["id",["식별","학번","성명","name"]],
 ["kakao",["카카오톡","연락받을","kakaotalk","phone number"]],
 ["school",["학교명","school"]],
 ["dept",["학과명","department name"]],
 ["major",["전공계열","field of major"]],
 ["gradyear",["졸업예정연도","graduation year","expected graduation"]],
 ["year",["학년","year / degree","degree program"]],
 ["jobRole",["희망 직무","target job"]],
 ["industry",["희망 산업","target industry"]],
 ["gpa",["학점","gpa"]],
 ["eng",["영어 공인","toeic","어학점수"]],
 ["ach",["보유한 주요 실적","major achievements"]],
 ["url",["github","포트폴리오","portfolio"]],
 ["intern_d",["가장 주요한 실무","most notable work"]],
 ["J1",["직무 핵심","core job competency"]],
 ["J2",["직무 관련 프로젝트","number of related projects"]],
 ["J3",["자격·인증","related certifications"]],
 ["O1",["팀 협업","team collaboration"]],
 ["O2",["갈등","disagreement","conflict"]],
 ["O3",["책임 완수","responsibility","deadline adherence"]],
 ["rT",["혼자 작업","working alone"]],
 ["D1",["ai 도구","ai tools for work"]],
 ["D2",["데이터 분석","data analysis"]],
 ["D3",["재구성","critically refining"]],
 ["rD",["ai 없이","without ai"]],
 ["E1",["인턴·현장실습","internship & field"]],
 ["E2",["실무 성과","quantifiable work"]],
 ["I1",["목표 산업 직무 준비","산업 준비","readiness for target"]],
 ["I2",["목표 산업 동향","산업 동향","understanding of industry"]],
 ["H1",["인적성","aptitude test","gsat"]],
 ["H2",["코딩테스트","coding test"]],
 ["H3",["자기소개서","자소서","cover letter"]],
 ["C1",["직무 커뮤니케이션","work communication"]],
 ["L1",["학습 민첩","speed of learning"]],
 ["R1",["조직 기여","근속","commitment to contribute"]],
 ["rE",["마감이 임박","deadline is near"]],
 ["rR",["이직할 의향","switch jobs"]],
 ["G1",["외국어(영어","foreign language at work"]],
 ["target_t",["취업 목표 시점","job search target","target timeline"]],
 ["school_sat",["학교 취업지원 서비스","school career services"]],
 ["source",["설문을 어떻게 알게","learn about this survey"]],
 ["consent_school",["학교 취업지원처와 공유","share with school career"]],
 ["consent_corp",["채용 정보가 있을 경우","share with hiring"]],
 ["K1",["topik","한국어 능력"]],
 ["K2",["한국어 비즈니스","business communication"]],
 ["V1",["체류자격","residency status"]],
 ["V2",["비자 전환","visa conversion"]],
 ["A1",["조직문화 적응","adapting to korean"]],
 ["ts",["타임","timestamp","time"]]
];

const GROWTH=["반도체","AI","2차전지","바이오","로봇","조선·방산","금융","유통·소비재","기타"];
const GW={"반도체":1,"AI":1,"2차전지":0.85,"바이오":0.85,"로봇":0.8,"조선·방산":0.7,"금융":0.55,"유통·소비재":0.45,"기타":0.4};
const WK={
 KR:{J:20,O:14,D:14,E:10,I:8,H:10,C:4,L:2,R:2,Obj:16},
 FR:{J:14,O:9,D:10,E:8,I:7,H:7,C:3,L:2,R:2,Obj:13,K:10,V:10,A:5}
};

let RAW=[],ROWS=[],COLMAP={},timer=null,lastCount=0,trkFilter="all",relFilter="all",sourceFilter="all",consentFilter="all";

function parseD(t){t=t.replace(/\r/g,"").trim();if(!t)return[];const d=t.split("\n")[0].includes("\t")?"\t":",";
 const rows=[];let r=[],c="",q=false;for(let i=0;i<t.length;i++){const ch=t[i];
 if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++;}else q=false;}else c+=ch;}
 else{if(ch==='"')q=true;else if(ch===d){r.push(c);c="";}else if(ch==='\n'){r.push(c);rows.push(r);r=[];c="";}else c+=ch;}}
 if(c!==""||r.length){r.push(c);rows.push(r);}return rows;}
function buildMap(h){const m={};h.forEach((x,i)=>{const H=(x||"").toLowerCase().replace(/\s+/g,"");
 for(const[f,ks]of MAP){if(m[f]!=null)continue;
   if(ks.some(k=>H.includes(k.toLowerCase().replace(/\s+/g,"")))){m[f]=i;break;}}});return m;}
function lk(v){if(v==null)return NaN;const s=(""+v).trim();if(!s)return NaN;
 const n=parseFloat(s);if(!isNaN(n)&&n>=1&&n<=5)return(n-1)/4*100;
 if(!isNaN(n)&&n>=0&&n<=100)return Math.max(0,Math.min(100,n));
 const L={"매우 그렇다":100,"그렇다":75,"보통":50,"보통이다":50,"아니다":25,"전혀 아니다":0};
 return L[s]!=null?L[s]:NaN;}
function bk(v,tb){const s=(""+(v==null?"":v)).trim();for(const[k,sc]of tb)if(s.includes(k))return sc;const n=parseFloat(s);return isNaN(n)?0:Math.min(100,n*25);}
const PROJ=[["3",100],["2",70],["1",40],["0",10]],CERT=[["2",100],["1",60],["0",15]];
const MON=[["12",100],["7-12",80],["7",80],["4-6",55],["4",55],["1-3",30],["1",30],["0",5]];

function gpaScore(v){const s=(""+(v||"")).trim();
 if(/해당\s*없음|Not applicable|N\/A/i.test(s))return 50;
 if(s.indexOf("4.0 이상")>=0||s.indexOf("4.0+")>=0)return 100;
 if(s.indexOf("3.5")>=0)return 80;
 if(s.indexOf("3.0")>=0)return 60;
 if(s.indexOf("2.5 -")>=0||s.indexOf("2.5-")>=0)return 40;
 if(s.indexOf("2.5 미만")>=0||/Below\s*2\.5/i.test(s))return 20;
 return 50;}
function engScore(v){const s=(""+(v||"")).trim();
 if(s.indexOf("900")>=0)return 100;
 if(s.indexOf("800")>=0)return 80;
 if(s.indexOf("700")>=0)return 60;
 if(s.indexOf("600")>=0&&s.indexOf("미만")<0&&!/Below/i.test(s))return 40;
 if(s.indexOf("미만")>=0||/Below/i.test(s))return 20;
 if(s.indexOf("없음")>=0||/None/i.test(s))return 10;
 return 30;}
function achScore(v){const s=(""+(v||"")).trim();
 if(!s||/해당\s*없음|None/i.test(s))return 0;
 let p=0;
 if(/전문기사|산업기사|National engineer/i.test(s))p+=25;
 if(/공모전|대회.*수상|Competition prize/i.test(s))p+=15;
 if(/논문|학회|Academic paper/i.test(s))p+=20;
 if(/특허|실용신안|Patent/i.test(s))p+=25;
 if(/github|기술 블로그|활성|technical blog/i.test(s))p+=15;
 if(/봉사|동아리 임원|학생회|Volunteer|club leadership/i.test(s))p+=5;
 return Math.min(100,p);}

function topik(v){const s=(""+(v==null?"":v)).trim();
 if(/6급|Level 6/i.test(s))return 100;
 if(/5급|Level 5/i.test(s))return 88;
 if(/4급|Level 4/i.test(s))return 72;
 if(/3급|Level 3/i.test(s))return 55;
 if(/1.?2급|Level 1-?2/i.test(s))return 30;
 if(/없음|None/i.test(s))return 10;
 if(/6/.test(s))return 100;if(/5/.test(s))return 88;if(/4/.test(s))return 72;if(/3/.test(s))return 55;if(/1|2/.test(s))return 30;
 return 10;}
function visa(v){const s=(""+(v==null?"":v)).toUpperCase();if(/F-?5|F-?2|영주|거주/.test(s))return 100;if(/E-?7|취업/.test(s))return 90;if(/D-?10|구직/.test(s))return 65;if(/D-?2|유학/.test(s))return 45;return 20;}
function ind(v){const s=""+(v||"기타");
 if(/반도체|Semiconductor/i.test(s))return"반도체";
 if(/AI|인공지능|소프트|SW|Software/i.test(s))return"AI";
 if(/배터리|2차|전지|Batter/i.test(s))return"2차전지";
 if(/바이오|헬스|제약|Bio|Health/i.test(s))return"바이오";
 if(/로봇|모빌|자율|UAM|Robot|Mobilit/i.test(s))return"로봇";
 if(/조선|방산|항공|Shipbuild|Defense/i.test(s))return"조선·방산";
 if(/금융|은행|증권|보험|Finance/i.test(s))return"금융";
 if(/유통|소비|리테일|커머스|Retail|Consumer/i.test(s))return"유통·소비재";
 return"기타";}

function safe(v,d){return isNaN(v)?d:v;}

function score(r){
 const g=f=>COLMAP[f]!=null?r[COLMAP[f]]:null;
 const tr=(""+(g("track")||"")).trim();
 const track=/외국|foreign|국외|해외/i.test(tr)?"FR":/한국|korea|내국/i.test(tr)?"KR":(document.getElementById("defTrk").value||"KR");

 const J=safe(lk(g("J1")),50)*0.5+bk(g("J2"),PROJ)*0.3+bk(g("J3"),CERT)*0.2;
 const O=(safe(lk(g("O1")),50)+safe(lk(g("O2")),50)+safe(lk(g("O3")),50))/3;
 const D=(safe(lk(g("D1")),50)+safe(lk(g("D2")),50)+safe(lk(g("D3")),50))/3;
 const e1Pts=bk(g("E1"),MON);
 const E=e1Pts*0.55+safe(lk(g("E2")),50)*0.45;
 const I=(safe(lk(g("I1")),50)+safe(lk(g("I2")),50))/2;
 const H=(safe(lk(g("H1")),50)+safe(lk(g("H2")),50)+safe(lk(g("H3")),50))/3;
 const C=safe(lk(g("C1")),50),L=safe(lk(g("L1")),50),R=safe(lk(g("R1")),50),Gl=safe(lk(g("G1")),50);

 const gpaS=gpaScore(g("gpa")),engS=engScore(g("eng")),achS=achScore(g("ach"));
 const url=(""+(g("url")||"")).trim(), urlOk=/^https?:\/\//i.test(url);
 const internD=(""+(g("intern_d")||"")).trim(), internOk=internD.length>=15;
 const Obj=Math.min(100, gpaS*0.35+engS*0.30+achS*0.35 + (urlOk?5:0) + (internOk?5:0));

 const ax={J,O,D,E,I,H,C,L,R,Obj};
 let K=0,V=0,A=0;
 if(track==="FR"){
   K=topik(g("K1"))*0.6+safe(lk(g("K2")),50)*0.4;
   V=visa(g("V1"))*0.7+safe(lk(g("V2")),50)*0.3;
   A=safe(lk(g("A1")),50);
   ax.K=K;ax.V=V;ax.A=A;
 }

 const pairs=[
   [lk(g("O1")),lk(g("rT"))],
   [lk(g("D1")),lk(g("rD"))],
   [lk(g("O3")),lk(g("rE"))],
   [lk(g("R1")),lk(g("rR"))]
 ].filter(p=>!isNaN(p[0])&&!isNaN(p[1]));
 let consistency=100;
 if(pairs.length>0){
   const deltas=pairs.map(([x,y])=>Math.abs(x+y-100));
   const pairCons=deltas.map(d=>Math.max(0,100-d));
   consistency=pairCons.reduce((a,b)=>a+b,0)/pairCons.length;
 }
 const scaleK=["J1","O1","O2","O3","rT","D1","D2","D3","rD","E2","I1","I2","H1","H2","H3","C1","L1","R1","rE","rR"];
 const sv=scaleK.map(k=>lk(g(k))).filter(v=>!isNaN(v));
 let diversity=50;
 if(sv.length>=10){
   const m=sv.reduce((a,b)=>a+b,0)/sv.length;
   const vr=sv.reduce((a,b)=>a+(b-m)*(b-m),0)/sv.length;
   const sd=Math.sqrt(vr);
   diversity=Math.min(100,sd/25*100);
 }
 const reliability=consistency*0.6+diversity*0.4;
 const relBand=reliability>=75?0:reliability>=50?1:2;

 const W=WK[track];let tot=0,sw=0;
 for(const k in W){tot+=(ax[k]||0)*W[k];sw+=W[k];}
 tot=tot/sw;
 tot=Math.min(100,tot+(Gl>50?Math.min(4,(Gl-50)/50*4):0));

 const trustedTot=tot*(0.7+0.3*reliability/100);

 let flags=[];
 if(track==="FR"){if(V<40)flags.push("비자 요건 미충족");if(K<45)flags.push("한국어 기준 미달");}
 if(reliability<50)flags.push("응답 신뢰도 낮음");
 let cap=100;if(flags.includes("비자 요건 미충족")||flags.includes("한국어 기준 미달"))cap=69;
 const eff=Math.min(trustedTot,cap);
 const band=eff>=82?0:eff>=70?1:eff>=55?2:3;

 return {
   id:(g("id")||"익명").toString().trim()||"익명",
   kakao:(g("kakao")||"").toString().trim(),
   school:(g("school")||"-").toString().trim(),
   dept:(g("dept")||"").toString().trim(),
   major:(g("major")||"미지정").toString().trim(),
   year:(g("year")||"미지정").toString().trim(),
   gradyear:(g("gradyear")||"").toString().trim(),
   role:(g("jobRole")||"-").toString().trim(),
   industry:ind(g("industry")),track,ax,
   target_t:(g("target_t")||"").toString().trim(),
   school_sat:(()=>{const s=lk(g("school_sat"));return isNaN(s)?null:Math.round(s);})(),
   source:(g("source")||"").toString().trim(),
   consent_school:/동의함|i agree/i.test((g("consent_school")||"").toString()),
   consent_corp:/동의함|i agree/i.test((g("consent_corp")||"").toString()),
   J:Math.round(J),O:Math.round(O),D:Math.round(D),E:Math.round(E),I:Math.round(I),
   H:Math.round(H),C:Math.round(C),L:Math.round(L),R:Math.round(R),Obj:Math.round(Obj),
   K:Math.round(K),V:Math.round(V),A:Math.round(A),
   gpaS:Math.round(gpaS),engS:Math.round(engS),achS:Math.round(achS),e1:e1Pts,urlOk,internOk,
   rawTot:Math.round(tot*10)/10,trustedTot:Math.round(trustedTot*10)/10,eff:Math.round(eff*10)/10,
   reliability:Math.round(reliability),consistency:Math.round(consistency),diversity:Math.round(diversity),relBand,
   band,flags,gated:flags.length>0,relPenalty:tot-trustedTot
 };
}

function view(){
 let v=trkFilter==="all"?ROWS:ROWS.filter(r=>r.track===trkFilter);
 if(relFilter==="high")v=v.filter(r=>r.relBand===0);
 if(sourceFilter!=="all"){
   v=v.filter(r=>{
     if(!r.source)return false;
     if(sourceFilter==="GTF")return /GTF/i.test(r.source);
     if(sourceFilter==="school")return /학교 공지|school announcement/i.test(r.source);
     if(sourceFilter==="SNS")return /SNS|social/i.test(r.source);
     if(sourceFilter==="kakao")return /카카오톡 채널|kakao/i.test(r.source);
     if(sourceFilter==="referral")return /지인|friend|교수|faculty/i.test(r.source);
     return true;
   });
 }
 if(consentFilter==="school")v=v.filter(r=>r.consent_school);
 if(consentFilter==="corp")v=v.filter(r=>r.consent_corp);
 if(consentFilter==="both")v=v.filter(r=>r.consent_school&&r.consent_corp);
 return v;
}
function cls(v){return v>=80?"hi":v>=55?"mid":"lo";}
function fc(v){return v>=75?"gold":v>=55?"slate":"bad";}
const BANDN=["즉시 추천","유망","보완 필요","집중 개입"];
const RELN=["높음","중간","낮음"];

function render(){
 const V=view(),n=V.length;
 document.getElementById("liveDot").className=ROWS.length?"dot on":"dot";
 document.getElementById("liveTxt").textContent=ROWS.length?(ROWS.length+"건 · "+new Date().toLocaleTimeString("ko-KR")):"데이터 없음";
 if(!n){["sT","sAvg","sFav","sRel","sTop","sLast","cB0","cB1","cB2","cB3"].forEach(i=>document.getElementById(i).textContent=i==="sT"?"0":"–");
  document.getElementById("rankWrap").innerHTML='<div class="empty"><b>데이터 없음</b>v3 폼으로 응답이 모이면 자동 집계됩니다.</div>';
  document.getElementById("interWrap").innerHTML='<div class="empty"><b>데이터 없음</b></div>';return;}
 const avg=V.reduce((s,r)=>s+r.eff,0)/n,fav=V.filter(r=>r.band<=1).length;
 const relLow=V.filter(r=>r.relBand===2).length;
 const top=[...V].sort((a,b)=>b.eff-a.eff)[0],bc=[0,0,0,0];V.forEach(r=>bc[r.band]++);
 document.getElementById("sT").textContent=n;
 document.getElementById("sAvg").innerHTML=avg.toFixed(1)+'<small>/100</small>';
 document.getElementById("sFav").innerHTML=fav+' <small id="sFavP" style="font-size:13px;color:var(--mute)">('+Math.round(fav/n*100)+'%)</small>';
 document.getElementById("sRel").innerHTML=relLow+' <small style="font-size:12px;color:var(--mute)">/ '+n+'</small>';
 document.getElementById("sTop").innerHTML=top.eff.toFixed(1)+'<small> '+top.id+'</small>';
 document.getElementById("sLast").textContent=new Date().toLocaleTimeString("ko-KR");
 ["cB0","cB1","cB2","cB3"].forEach((id,i)=>document.getElementById(id).textContent=bc[i]);

 const hasFR=V.some(r=>r.track==="FR");
 let dims=[
   ["직무 전문역량","J"],["팀핏·인성·조직적합","O"],["AI·데이터 리터러시","D"],
   ["검증된 경험","E"],["성장산업 적합","I"],["채용 전형 대응력","H"],
   ["직무 커뮤니케이션","C"],["학습 민첩성","L"],["직업가치·리텐션","R"],
   ["객관 실적 (신설)","Obj"]
 ];
 if(hasFR)dims=dims.concat([["한국어 능력 (외)","K"],["취업자격·비자 (외)","V"],["한국 조직·문화 (외)","A"]]);
 const da={};dims.forEach(([,k])=>{const arr=V.filter(r=>(k==='K'||k==='V'||k==='A')?r.track==='FR':true);da[k]=arr.length?Math.round(arr.reduce((s,r)=>s+r[k],0)/arr.length):0;});
 document.getElementById("dimBars").innerHTML=dims.map(([nm,k])=>{const v=da[k];
  return '<div class="bar-row"><span class="nm">'+nm+'</span><div class="track"><div class="fill '+fc(v)+'" style="width:'+v+'%"></div></div><span class="pc">'+v+'</span></div>';}).join("");

 const ic={};GROWTH.forEach(g=>ic[g]=0);V.forEach(r=>ic[r.industry]++);const mx=Math.max(...Object.values(ic),1);
 document.getElementById("indBars").innerHTML=GROWTH.filter(g=>ic[g]>0).sort((a,b)=>ic[b]-ic[a]).map(g=>{
  const c=ic[g],w=c/mx*100,hot=GW[g]>=0.85;
  return '<div class="bar-row"><span class="nm">'+g+'</span><div class="track"><div class="fill '+(hot?'gold':'slate')+'" style="width:'+w+'%"></div></div><span class="pc">'+c+'</span></div>';}).join("")||'<div style="color:var(--mute);font-size:13px">분류된 산업 없음</div>';

 const rk=[...V].sort((a,b)=>b.eff-a.eff);
 const lowNames={J:"직무",O:"팀핏",D:"AI",E:"경험",I:"산업",H:"전형",C:"소통",L:"학습",R:"리텐션",Obj:"객관실적",K:"한국어",V:"비자",A:"문화"};
 const srcShort=(s)=>{if(!s)return'-';if(/GTF/i.test(s))return'GTF';if(/학교 공지|school announcement/i.test(s))return'학교';if(/SNS|social/i.test(s))return'SNS';if(/카카오톡 채널|kakao/i.test(s))return'카톡';if(/지인|friend/i.test(s))return'지인';if(/교수|faculty/i.test(s))return'교수';return'기타';};
 const srcColor=(s)=>{const sh=srcShort(s);return{'GTF':'#b07a24','학교':'#34506b','SNS':'#9c3b30','카톡':'#1f6f63','지인':'#6c6354','교수':'#1d2733'}[sh]||'#8a8170';};
 document.getElementById("rankWrap").innerHTML=
  '<table><thead><tr><th>#</th><th>식별</th><th>연락처</th><th>트랙</th><th>학교·학과</th><th>직무</th><th>산업</th><th>적합도</th><th>등급</th><th>신뢰도</th><th>유입</th><th>동의</th><th>프로파일</th><th>약점·플래그</th></tr></thead><tbody>'+
  rk.map((r,i)=>{
   const keys=r.track==="FR"?["J","O","D","E","I","H","C","L","R","Obj","K","V","A"]:["J","O","D","E","I","H","C","L","R","Obj"];
   const bars=keys.map(k=>'<i class="'+cls(r[k])+'" style="height:'+Math.max(3,r[k]/100*24)+'px"></i>').join("");
   const lows=keys.filter(k=>r[k]<55).map(k=>lowNames[k]);
   const fl=r.flags.map(f=>'<span class="flag">'+f+'</span>').join(" ");
   const penalty=r.relPenalty>0.5?'<span class="score-adj">▼ '+r.relPenalty.toFixed(1)+' (신뢰도)</span>':'';
   const sch=r.school+(r.dept?' <small style="color:var(--mute);font-size:10px">· '+r.dept+'</small>':'');
   const kk=r.kakao?'<span style="font-family:ui-monospace,Menlo,monospace;font-size:11px;color:var(--ink-2)">'+r.kakao+'</span>':'<span style="color:var(--mute);font-size:11px">-</span>';
   const src=r.source?'<span style="font-size:10px;font-weight:700;color:#fff;background:'+srcColor(r.source)+';padding:2px 7px;white-space:nowrap">'+srcShort(r.source)+'</span>':'<span style="color:var(--mute);font-size:10px">-</span>';
   const cons=(r.consent_school?'<span title="학교 공유 동의" style="display:inline-block;font-size:9.5px;font-weight:800;color:#0e4a3d;background:#d6efe7;padding:1px 4px;margin:1px">학</span>':'')+(r.consent_corp?'<span title="기업 매칭 동의" style="display:inline-block;font-size:9.5px;font-weight:800;color:#6e4f17;background:#f3e9d2;padding:1px 4px;margin:1px">기</span>':'')||'<span style="color:var(--mute);font-size:10px">-</span>';
   return '<tr><td class="rank '+(i<3?'top':'')+'">'+(i+1)+'</td><td><b>'+r.id+'</b></td>'+
    '<td>'+kk+'</td>'+
    '<td><span class="trk '+(r.track==='KR'?'kr':'fr')+'">'+(r.track==='KR'?'한국인':'외국인')+'</span></td>'+
    '<td style="color:var(--mute)">'+sch+'</td><td>'+r.role+'</td><td><span class="tag">'+r.industry+'</span></td>'+
    '<td class="score-cell">'+r.eff.toFixed(1)+penalty+'</td>'+
    '<td><span class="band b'+r.band+'">'+BANDN[r.band]+'</span></td>'+
    '<td><span class="rel r'+r.relBand+'">'+RELN[r.relBand]+' '+r.reliability+'</span></td>'+
    '<td>'+src+'</td><td>'+cons+'</td>'+
    '<td><div class="mini">'+bars+'</div></td>'+
    '<td>'+(lows.length?'<span class="wk">'+lows.join(" · ")+'</span> ':'')+(fl||(lows.length?'':'<span style="color:var(--teal);font-size:11px">없음</span>'))+'</td></tr>';
  }).join("")+'</tbody></table>';

 renderKPI(da,V,n);
}

function ring(id,v,sf){const r=document.getElementById(id);r.style.setProperty("--p",v);document.getElementById(id+"V").textContent=Math.round(v)+(sf||"%");}
function predEmp(arr){if(!arr.length)return 0;return arr.reduce((s,r)=>{
 let p=r.J*0.22+r.Obj*0.22+r.E*0.18+r.H*0.16+r.I*0.12+r.D*0.10;
 if(r.track==="FR"){p=p*0.72+(r.V*0.16+r.K*0.12);if(r.gated)p=Math.min(p,42);}
 p=p*(0.7+0.3*r.reliability/100);
 return s+(p>=70?1:p>=58?0.55:p>=48?0.25:0.06);},0)/arr.length*100;}
function predRet(arr){if(!arr.length)return 0;return arr.reduce((s,r)=>{const t=r.O*0.6+r.R*0.4;return s+(t>=75?1:t>=60?0.6:0.25);},0)/arr.length*100;}
function predBig(arr){if(!arr.length)return 0;return arr.filter(r=>r.I>=75&&r.J>=75&&r.Obj>=60&&GW[r.industry]>=0.8&&!r.gated).length/arr.length*100;}

function renderKPI(da,V,n){
 if(!n)return;
 const e=predEmp(V),rt=predRet(V),bg=predBig(V);
 const conPct=V.filter(r=>r.band>=2).length/n*100;
 ring("ringEmp",e);ring("ringRet",rt);ring("ringBig",bg);ring("ringCon",conPct);
 const tE=+document.getElementById("tEmp").value,tR=+document.getElementById("tRet").value,tB=+document.getElementById("tBig").value;
 const tGrad=+document.getElementById("tGrad").value||n,tExc=+document.getElementById("tExc").value||0;
 const denom=Math.max(1,tGrad-tExc);
 document.getElementById("empMsg").innerHTML=e>=tE?'목표 '+tE+'% <b style="color:var(--teal)">달성</b> (+'+(e-tE).toFixed(0)+'p) · 분모 '+denom+'명':'목표 '+tE+'% 대비 <b style="color:var(--crimson)">'+(tE-e).toFixed(0)+'p 부족</b> · 분모 '+denom+'명';
 document.getElementById("retMsg").innerHTML='목표 '+tR+'% · 예측 '+rt.toFixed(0)+'% — '+(rt>=tR?'<b style="color:var(--teal)">충족</b>':'<b style="color:var(--crimson)">미달</b>');
 document.getElementById("bigMsg").innerHTML='목표 '+tB+'% · 예측 '+bg.toFixed(0)+'% — '+(bg>=tB?'<b style="color:var(--teal)">충족</b>':'<b style="color:var(--crimson)">미달</b>');
 const need0=V.filter(r=>r.band>=2).length;
 document.getElementById("conMsg").innerHTML='보완필요+집중개입 = <b style="color:var(--crimson)">'+need0+'명 ('+Math.round(conPct)+'%)</b> — 1:1 상담·보충 대상';

 const MAJORS=['공학·IT','자연과학','경상','인문사회','디자인·예술','의약·바이오','기타'];
 const majorData=MAJORS.map(m=>{
   const items=V.filter(r=>r.major.indexOf(m)>=0);
   return{name:m,n:items.length,
     avg:items.length?Math.round(items.reduce((s,r)=>s+r.eff,0)/items.length):0,
     bands:[0,1,2,3].map(b=>items.filter(r=>r.band===b).length)};
 }).filter(m=>m.n>0);
 if(!majorData.length){
   document.getElementById("majorAvg").innerHTML='<div style="color:var(--mute);font-size:13px">전공계열 분류 데이터 없음</div>';
   document.getElementById("majorStack").innerHTML='';
   document.getElementById("majorTopBottom").textContent='데이터 누적 시 자동 식별됩니다.';
 } else {
   document.getElementById("majorAvg").innerHTML=[...majorData].sort((a,b)=>b.avg-a.avg).map(m=>
     '<div class="bar-row"><span class="nm">'+m.name+'</span><div class="track"><div class="fill '+fc(m.avg)+'" style="width:'+m.avg+'%"></div></div><span class="pc">'+m.avg+'<small style="font-size:9px;color:var(--mute);font-weight:400"> · '+m.n+'명</small></span></div>').join("");
   document.getElementById("majorStack").innerHTML=majorData.map(m=>{
     const t=m.n||1;
     return '<div class="stack-row"><span class="nm">'+m.name+'</span><div class="stack">'+m.bands.map((c,i)=>c?'<span class="s'+i+'" style="width:'+(c/t*100)+'%" title="'+BANDN[i]+' '+c+'명">'+(c>=2?c:'')+'</span>':'').join('')+'</div><span class="cnt">'+m.n+'</span></div>';
   }).join("");
   const sorted=[...majorData].sort((a,b)=>b.avg-a.avg);
   const tp=sorted[0],bt=sorted[sorted.length-1];
   document.getElementById("majorTopBottom").innerHTML=tp!==bt
     ?'강세: <b style="color:var(--teal)">'+tp.name+' ('+tp.avg+'점)</b> · 약세: <b style="color:var(--crimson)">'+bt.name+' ('+bt.avg+'점)</b> — 격차 '+(tp.avg-bt.avg)+'점'
     :'단일 전공계열 데이터';
 }

 const acadLevel=(y)=>{const s=String(y||'');
   if(/포닥|postdoc/i.test(s))return'포닥';
   if(/박사/.test(s))return'박사';
   if(/석사|master/i.test(s))return'석사';
   return'학부';};
 const LEVELS=['학부','석사','박사','포닥'];
 const levelData=LEVELS.map(L=>{
   const items=V.filter(r=>acadLevel(r.year)===L);
   if(!items.length)return null;
   return{
     name:L, n:items.length,
     avg:Math.round(items.reduce((s,r)=>s+r.eff,0)/items.length),
     bands:[0,1,2,3].map(b=>items.filter(r=>r.band===b).length),
     ach:Math.round(items.reduce((s,r)=>s+r.achS,0)/items.length),
     obj:Math.round(items.reduce((s,r)=>s+r.Obj,0)/items.length),
     E:Math.round(items.reduce((s,r)=>s+r.E,0)/items.length),
     D:Math.round(items.reduce((s,r)=>s+r.D,0)/items.length),
     I:Math.round(items.reduce((s,r)=>s+r.I,0)/items.length),
     rel:Math.round(items.reduce((s,r)=>s+r.reliability,0)/items.length),
     urgent:items.filter(r=>r.band>=2).length
   };
 }).filter(x=>x);
 if(!levelData.length){
   document.getElementById("levelAvg").innerHTML='<div style="color:var(--mute);font-size:13px">학위 과정 데이터 없음</div>';
   document.getElementById("levelStack").innerHTML='';
   document.getElementById("levelMatrix").innerHTML='';
 } else {
   document.getElementById("levelAvg").innerHTML=levelData.map(L=>
     '<div class="bar-row"><span class="nm">'+L.name+' <small style="font-size:10px;color:var(--mute);font-weight:400">('+L.n+'명)</small></span><div class="track"><div class="fill '+fc(L.avg)+'" style="width:'+L.avg+'%"></div></div><span class="pc">'+L.avg+'</span></div>').join("");
   document.getElementById("levelStack").innerHTML=levelData.map(L=>{
     const t=L.n||1;
     return '<div class="stack-row"><span class="nm">'+L.name+'</span><div class="stack">'+L.bands.map((c,i)=>c?'<span class="s'+i+'" style="width:'+(c/t*100)+'%" title="'+BANDN[i]+' '+c+'명">'+(c>=2?c:'')+'</span>':'').join('')+'</div><span class="cnt">'+L.n+'</span></div>';
   }).join("");
   const matrixCells=(v,thresh)=>{const cls=v>=thresh[0]?'s0':v>=thresh[1]?'s1':v>=thresh[2]?'s2':'s3';return'<td class="cell '+cls+'">'+v+'</td>';};
   document.getElementById("levelMatrix").innerHTML=
     '<thead><tr><th class="rowh">학위 과정</th><th>인원</th><th>평균 적합도</th><th>객관 실적</th><th>실무 경험</th><th>AI·데이터</th><th>산업 적합</th><th>응답 신뢰도</th><th>위기 인원</th></tr></thead><tbody>'+
     levelData.map(L=>'<tr><th class="rowh">'+L.name+'</th>'+
       '<td class="cell total">'+L.n+'</td>'+
       matrixCells(L.avg,[82,70,55])+
       matrixCells(L.obj,[80,65,50])+
       matrixCells(L.E,[80,65,50])+
       matrixCells(L.D,[80,65,50])+
       matrixCells(L.I,[80,65,50])+
       matrixCells(L.rel,[75,60,45])+
       '<td class="cell '+(L.urgent===0?'s0':L.urgent<=2?'s2':'s3')+'">'+L.urgent+'<small>'+Math.round(L.urgent/L.n*100)+'%</small></td>'+
     '</tr>').join("")+'</tbody>';
   const sortedL=[...levelData].sort((a,b)=>b.avg-a.avg);
   const phd=levelData.find(L=>L.name==='박사'),pd=levelData.find(L=>L.name==='포닥'),ug=levelData.find(L=>L.name==='학부');
   let insights=[];
   if(sortedL[0])insights.push('최고: <b style="color:var(--teal)">'+sortedL[0].name+' '+sortedL[0].avg+'점</b>');
   if((phd||pd)&&ug){
     const grad=phd||pd;
     if(grad.obj>ug.obj+10)insights.push(grad.name+'는 객관 실적에서 학부 대비 +'+(grad.obj-ug.obj)+'점 우위');
     if(ug.D>grad.D+5)insights.push('학부는 AI·데이터 리터러시에서 '+grad.name+' 대비 +'+(ug.D-grad.D)+'점');
   }
   if(insights.length)document.getElementById("levelInsight").innerHTML=insights.join(' · ');
 }

 const urg1=V.filter(r=>/4학년|졸업|포닥/.test(r.year)&&r.band>=2);
 const urg2=V.filter(r=>r.relBand===2);
 const urg3=V.filter(r=>r.track==='FR'&&r.gated);
 document.getElementById("urg1").textContent=urg1.length;
 document.getElementById("urg2").textContent=urg2.length;
 document.getElementById("urg3").textContent=urg3.length;
 const urgSet=new Map();
 [...urg1,...urg2,...urg3].forEach(r=>urgSet.set(r.id,r));
 const urgAll=[...urgSet.values()].sort((a,b)=>a.eff-b.eff);
 if(!urgAll.length){
   document.getElementById("urgentTable").innerHTML='<div class="urg-mute">즉시 개입 대상 없음.</div>';
 } else {
   document.getElementById("urgentTable").innerHTML=
     '<table><thead><tr><th>#</th><th>식별</th><th>학교·전공·학년</th><th>적합도</th><th>등급</th><th>신뢰도</th><th>위기 사유</th><th>권장 행동</th></tr></thead><tbody>'+
     urgAll.slice(0,30).map((r,i)=>{
       const rs=[],ac=[];
       if(urg1.indexOf(r)>=0){rs.push('<span class="flag">졸업 임박</span>');ac.push('1:1 진로상담');}
       if(urg2.indexOf(r)>=0){rs.push('<span class="flag">신뢰도 낮음</span>');ac.push('재진단');}
       if(urg3.indexOf(r)>=0){rs.push('<span class="flag">외국인 게이팅</span>');ac.push('비자/TOPIK 컨설팅');}
       return '<tr><td class="rank '+(i<3?'top':'')+'">'+(i+1)+'</td>'+
         '<td><b>'+r.id+'</b> <span class="trk '+(r.track==='KR'?'kr':'fr')+'">'+(r.track==='KR'?'KR':'FR')+'</span></td>'+
         '<td style="color:var(--mute);font-size:11.5px">'+r.school+' · '+r.major+' · '+r.year+'</td>'+
         '<td class="score-cell">'+r.eff.toFixed(1)+'</td>'+
         '<td><span class="band b'+r.band+'">'+BANDN[r.band]+'</span></td>'+
         '<td><span class="rel r'+r.relBand+'">'+RELN[r.relBand]+' '+r.reliability+'</span></td>'+
         '<td>'+rs.join(' ')+'</td>'+
         '<td style="font-size:11.5px">'+ac.join(' · ')+'</td></tr>';
     }).join("")+'</tbody></table>'+(urgAll.length>30?'<div style="padding:10px 14px;font-size:11px;color:var(--mute);text-align:center">상위 30명 표시 (전체 '+urgAll.length+'명)</div>':'');
 }

 const pool=V.filter(r=>r.band<=1&&r.relBand<=1);
 const poolS=pool.filter(r=>r.band===0);
 const poolKR=pool.filter(r=>r.track==='KR');
 const poolFR=pool.filter(r=>r.track==='FR');
 document.getElementById("poolStats").innerHTML=
   '<div class="pool-item hot"><div class="pi-l">총 추천 가능</div><div class="pi-v">'+pool.length+'</div><div class="pi-d">'+Math.round(pool.length/n*100)+'% / '+n+'명 중</div></div>'+
   '<div class="pool-item"><div class="pi-l">S등급 (즉시)</div><div class="pi-v">'+poolS.length+'</div><div class="pi-d">최우선 추천</div></div>'+
   '<div class="pool-item"><div class="pi-l">한국인</div><div class="pi-v">'+poolKR.length+'</div><div class="pi-d">국내 채용 즉시</div></div>'+
   '<div class="pool-item"><div class="pi-l">외국인</div><div class="pi-v">'+poolFR.length+'</div><div class="pi-d">비자·언어 통과</div></div>';
 const indPool={};GROWTH.forEach(g=>indPool[g]=0);pool.forEach(r=>indPool[r.industry]++);
 const maxIP=Math.max(...Object.values(indPool),1);
 document.getElementById("poolByInd").innerHTML=GROWTH.filter(g=>indPool[g]>0).sort((a,b)=>indPool[b]-indPool[a]).map(g=>{
   const c=indPool[g],w=c/maxIP*100,hot=GW[g]>=0.85;
   return '<div class="bar-row"><span class="nm">'+g+(hot?' <span style="color:var(--gold);font-size:9px">★</span>':'')+'</span><div class="track"><div class="fill '+(hot?'gold':'slate')+'" style="width:'+w+'%"></div></div><span class="pc">'+c+'</span></div>';
 }).join("")||'<div style="color:var(--mute);font-size:13px">매칭 가능 인재 없음</div>';
 const ROLES=['개발·SW','데이터·AI','연구개발','영업·제휴','마케팅·기획','경영지원','생산·품질','디자인'];
 const rolePool={};ROLES.forEach(r=>rolePool[r]=0);
 pool.forEach(r=>{const f=ROLES.find(role=>r.role.indexOf(role)>=0);if(f)rolePool[f]++;});
 const maxRP=Math.max(...Object.values(rolePool),1);
 document.getElementById("poolByRole").innerHTML=ROLES.filter(r=>rolePool[r]>0).sort((a,b)=>rolePool[b]-rolePool[a]).map(r=>{
   const c=rolePool[r],w=c/maxRP*100;
   return '<div class="bar-row"><span class="nm">'+r+'</span><div class="track"><div class="fill slate" style="width:'+w+'%"></div></div><span class="pc">'+c+'</span></div>';
 }).join("")||'<div style="color:var(--mute);font-size:13px">매칭 가능 인재 없음</div>';

 const PROGN={J:'직무 부트캠프',O:'협업·인성 워크숍',D:'AI 리터러시 트랙',E:'현장 인턴십 매칭',I:'산업 트랙',H:'전형 대비반',C:'문서·발표 트레이닝',L:'학습 코칭',R:'커리어 상담',Obj:'학점·어학·실적 트랙',K:'TOPIK 집중반',V:'비자 전환 컨설팅',A:'문화 적응 프로그램'};
 const need=V.filter(r=>r.band>=2);
 const demand={};Object.keys(PROGN).forEach(k=>demand[k]=0);
 need.forEach(r=>{
   const keys=r.track==='FR'?['J','O','D','E','I','H','C','L','R','Obj','K','V','A']:['J','O','D','E','I','H','C','L','R','Obj'];
   const lowest=keys.map(k=>[k,r[k]]).sort((a,b)=>a[1]-b[1])[0];
   if(lowest&&lowest[1]<60)demand[lowest[0]]++;
 });
 const maxD=Math.max(...Object.values(demand),1);
 const demandEntries=Object.entries(demand).filter(([,c])=>c>0).sort((a,b)=>b[1]-a[1]);
 document.getElementById("programDemand").innerHTML=demandEntries.length
   ?demandEntries.map(([k,c])=>{const w=c/maxD*100;
     return '<div class="bar-row"><span class="nm">'+PROGN[k]+'</span><div class="track"><div class="fill bad" style="width:'+w+'%"></div></div><span class="pc">'+c+'</span></div>';}).join("")
   :'<div style="color:var(--mute);font-size:13px">수요 없음 — 코호트 양호</div>';

 const distBars=(d)=>{const mx=Math.max(...Object.values(d),1);
   return Object.entries(d).map(([k,c])=>{const w=c/mx*100;
     return '<div class="bar-row" style="grid-template-columns:90px 1fr 38px"><span class="nm" style="font-size:11.5px">'+k+'</span><div class="track"><div class="fill slate" style="width:'+w+'%"></div></div><span class="pc">'+c+'</span></div>';
   }).join("");};
 const gpa={'4.0+':0,'3.5~3.99':0,'3.0~3.49':0,'2.5~2.99':0,'<2.5':0};
 V.forEach(r=>{if(r.gpaS>=100)gpa['4.0+']++;else if(r.gpaS>=80)gpa['3.5~3.99']++;else if(r.gpaS>=60)gpa['3.0~3.49']++;else if(r.gpaS>=40)gpa['2.5~2.99']++;else if(r.gpaS>=20)gpa['<2.5']++;});
 document.getElementById("gpaDist").innerHTML=distBars(gpa);
 const eng={'900+':0,'800~899':0,'700~799':0,'600~699':0,'<600':0,'없음':0};
 V.forEach(r=>{if(r.engS>=100)eng['900+']++;else if(r.engS>=80)eng['800~899']++;else if(r.engS>=60)eng['700~799']++;else if(r.engS>=40)eng['600~699']++;else if(r.engS>=20)eng['<600']++;else eng['없음']++;});
 document.getElementById("engDist").innerHTML=distBars(eng);
 const ach={'2개+':0,'1개':0,'없음':0};
 V.forEach(r=>{if(r.achS>=40)ach['2개+']++;else if(r.achS>=5)ach['1개']++;else ach['없음']++;});
 document.getElementById("achDist").innerHTML=distBars(ach);
 const intern={'12개월+':0,'7~12개월':0,'4~6개월':0,'1~3개월':0,'없음':0};
 V.forEach(r=>{const e1=r.e1||0;if(e1>=100)intern['12개월+']++;else if(e1>=80)intern['7~12개월']++;else if(e1>=50)intern['4~6개월']++;else if(e1>=20)intern['1~3개월']++;else intern['없음']++;});
 document.getElementById("internDist").innerHTML=distBars(intern);

 const kr=ROWS.filter(r=>r.track==="KR"),fr=ROWS.filter(r=>r.track==="FR");
 const blk=(arr,t)=>{if(!arr.length)return '<div class="sg-h">'+t+'</div><div style="color:var(--mute);font-size:13px">데이터 없음</div>';
  const av=arr.reduce((s,r)=>s+r.eff,0)/arr.length,fv=arr.filter(r=>r.band<=1).length,ge=arr.filter(r=>r.gated).length,relLow=arr.filter(r=>r.relBand===2).length;
  return '<div class="sg-h">'+t+' · '+arr.length+'명</div>'+
   '<div style="display:flex;gap:18px;flex-wrap:wrap">'+
   '<div><div style="font-size:11px;color:var(--sub)">평균 적합도</div><div style="font-family:var(--serif);font-size:22px;font-weight:700">'+av.toFixed(1)+'</div></div>'+
   '<div><div style="font-size:11px;color:var(--sub)">취업 유리</div><div style="font-family:var(--serif);font-size:22px;font-weight:700">'+Math.round(fv/arr.length*100)+'%</div></div>'+
   '<div><div style="font-size:11px;color:var(--sub)">예측 취업률</div><div style="font-family:var(--serif);font-size:22px;font-weight:700">'+predEmp(arr).toFixed(0)+'%</div></div>'+
   '<div><div style="font-size:11px;color:var(--sub)">신뢰도 낮음</div><div style="font-family:var(--serif);font-size:22px;font-weight:700;color:var(--crimson)">'+relLow+'</div></div>'+
   (t==="외국인"?'<div><div style="font-size:11px;color:var(--sub)">비자·한국어 게이팅</div><div style="font-family:var(--serif);font-size:22px;font-weight:700;color:var(--crimson)">'+ge+'</div></div>':'')+
   '</div>';};
 document.getElementById("splitBox").innerHTML='<div>'+blk(kr,"한국인")+'</div><div>'+blk(fr,"외국인")+'</div>';

 const B=75,hasFR=V.some(r=>r.track==="FR");
 let gp=[["직무 전문역량","J"],["팀핏·인성","O"],["AI·데이터","D"],["검증된 경험","E"],["성장산업","I"],["전형 대응력","H"],["직무 소통","C"],["학습 민첩","L"],["리텐션","R"],["객관 실적","Obj"]];
 if(hasFR)gp=gp.concat([["한국어 (외)","K"],["비자 (외)","V"],["문화 적응 (외)","A"]]);
 document.getElementById("gapBars").innerHTML=gp.map(([nm,k])=>{const v=da[k],df=Math.max(0,B-v);
  return '<div class="bar-row"><span class="nm">'+nm+'</span><div class="track"><div class="fill '+(v>=B?'teal':'bad')+'" style="width:'+v+'%"></div></div><span class="pc">'+(df>0?'-'+df:'✓')+'</span></div>';}).join("");
 const kp=[["취업률",e,tE],["유지취업률",rt,tR],["대기업·성장산업",bg,tB]];
 document.getElementById("kpiBars").innerHTML=kp.map(([nm,v,t])=>{const a=Math.min(100,v/t*100);
  return '<div class="bar-row"><span class="nm">'+nm+'</span><div class="track"><div class="fill '+(a>=100?'teal':'gold')+'" style="width:'+a+'%"></div></div><span class="pc">'+Math.round(a)+'%</span></div>';}).join("");
 const miss=kp.filter(([,v,t])=>v<t).length;
 document.getElementById("kpiVerdict").innerHTML=miss===0?'전 KPI 충족 — 취업처 매칭 단계 이관 권장.':miss+'개 KPI 미달 — 하단 처방 적용 후 재집계.';

 const NM={J:"직무 전문역량",O:"팀핏·인성·조직적합",D:"AI·데이터 리터러시",E:"검증된 경험",I:"성장산업 적합성",H:"채용 전형 대응력",C:"직무 커뮤니케이션",L:"학습 민첩성",R:"직업가치·리텐션",Obj:"객관 실적",K:"한국어 능력",V:"취업자격·비자",A:"한국 조직·문화 적응"};
 const RX={J:"직무 부트캠프·포트폴리오 클리닉",O:"협업·인성 워크숍",D:"AI 리터러시·데이터 실습",E:"현장 프로젝트 인턴십 매칭",I:"산업 트랙·목표기업 JD 분석",H:"인적성·코테·면접 집중 대비반",C:"비즈니스 문서·발표 트레이닝",L:"자기주도 학습 코칭",R:"커리어 설계·조직몰입 상담",Obj:"학점·어학·실적 트랙",K:"TOPIK 집중반",V:"비자 전환 컨설팅",A:"한국 기업문화 적응 프로그램"};
 const keysOf=r=>r.track==="FR"?["J","O","D","E","I","H","C","L","R","Obj","K","V","A"]:["J","O","D","E","I","H","C","L","R","Obj"];
 const need2=V.filter(r=>r.band>=2).map(r=>{const ax=keysOf(r).map(k=>[k,r[k]]).sort((a,b)=>a[1]-b[1]);
  return Object.assign({},r,{low:ax[0][0],lv:ax[0][1],low2:ax[1][0]});}).sort((a,b)=>a.eff-b.eff);
 document.getElementById("interWrap").innerHTML=need2.length?
  '<table><thead><tr><th>우선</th><th>식별</th><th>트랙</th><th>학교</th><th>적합도</th><th>등급</th><th>신뢰도</th><th>최저 역량축</th><th>권장 처방</th></tr></thead><tbody>'+
  need2.map((r,i)=>'<tr><td class="rank '+(i<3?'top':'')+'">'+(i+1)+'</td><td><b>'+r.id+'</b></td>'+
   '<td><span class="trk '+(r.track==='KR'?'kr':'fr')+'">'+(r.track==='KR'?'한국인':'외국인')+'</span></td>'+
   '<td style="color:var(--mute)">'+r.school+'</td><td class="score-cell">'+r.eff.toFixed(1)+'</td>'+
   '<td><span class="band b'+r.band+'">'+BANDN[r.band]+'</span></td>'+
   '<td><span class="rel r'+r.relBand+'">'+RELN[r.relBand]+'</span></td>'+
   '<td><span class="wk">'+NM[r.low]+' ('+r.lv+')</span><br><span style="color:var(--sub);font-size:10.5px">차순위: '+NM[r.low2]+'</span>'+(r.flags.length?'<br><span class="flag">'+r.flags.join(" · ")+'</span>':'')+'</td>'+
   '<td>'+RX[r.low]+'</td></tr>').join("")
  +'</tbody></table>':'<div class="empty"><b>개입 대상 없음</b>전 인재 유망 이상.</div>';

 populateProfFilters(V);
}

function populateProfFilters(V){
 const uniq=(arr,k)=>[...new Set(arr.map(r=>r[k]).filter(v=>v&&v!=='-'&&v!=='미지정'))].sort();
 const fill=(id,items)=>{
   const sel=document.getElementById(id);if(!sel)return;
   const cur=sel.value;
   sel.innerHTML='<option value="all">전체</option>'+items.map(i=>'<option value="'+i+'"'+(i===cur?' selected':'')+'>'+i+'</option>').join('');
 };
 fill('fSchool',uniq(V,'school'));
 fill('fMajor',uniq(V,'major'));
 fill('fYear',uniq(V,'year'));
 fill('fRole',uniq(V,'role'));
}

function applyProfFilter(){
 if(!ROWS.length){document.getElementById('profStudents').innerHTML='<div class="urg-mute">먼저 데이터를 로드하세요.</div>';return;}
 const V=view();
 const sch=document.getElementById('fSchool').value,maj=document.getElementById('fMajor').value;
 const yr=document.getElementById('fYear').value,ro=document.getElementById('fRole').value;
 const q=document.getElementById('fSearch').value.trim().toLowerCase();
 let f=V;
 if(sch!=='all')f=f.filter(r=>r.school===sch);
 if(maj!=='all')f=f.filter(r=>r.major===maj);
 if(yr!=='all')f=f.filter(r=>r.year===yr);
 if(ro!=='all')f=f.filter(r=>r.role===ro);
 if(q)f=f.filter(r=>r.id.toLowerCase().indexOf(q)>=0);
 f.sort((a,b)=>b.eff-a.eff);
 document.getElementById('profCountInfo').innerHTML='<b>'+f.length+'명 표시</b> (현재 트랙·신뢰도 필터 적용된 '+V.length+'명 중)';
 if(!f.length){document.getElementById('profStudents').innerHTML='<div class="urg-mute">필터에 해당하는 학생 없음.</div>';return;}
 const cap=f.slice(0,50);
 const SNM={J:"직무",O:"팀핏",D:"AI",E:"경험",I:"산업",H:"전형",C:"소통",L:"학습",R:"리텐션",Obj:"객관실적",K:"한국어",V:"비자",A:"문화"};
 const SRX={J:"직무 부트캠프",O:"협업·인성 워크숍",D:"AI 리터러시",E:"현장 프로젝트 인턴십",I:"산업 트랙·JD 분석",H:"인적성·코테·면접 대비",C:"비즈니스 문서·발표",L:"자기주도 학습 코칭",R:"커리어 설계 상담",Obj:"학점·어학·실적",K:"TOPIK 집중반",V:"비자 전환 컨설팅",A:"한국 문화 적응"};
 document.getElementById('profStudents').innerHTML='<div class="stu-grid">'+cap.map(r=>{
   const keys=r.track==='FR'?['J','O','D','E','I','H','C','L','R','Obj','K','V','A']:['J','O','D','E','I','H','C','L','R','Obj'];
   const sorted=keys.map(k=>[k,r[k]]).sort((a,b)=>b[1]-a[1]);
   const top2=sorted.slice(0,2);
   const bot2=sorted.slice(-2).reverse();
   const prim=sorted[sorted.length-1][0];
   const fl=r.flags.length?'<div style="margin-top:8px">'+r.flags.map(x=>'<span class="flag">'+x+'</span>').join(' ')+'</div>':'';
   return '<div class="stu-card bd'+r.band+'">'+
     '<div class="stu-h">'+
       '<div><div class="nm">'+r.id+'</div><div class="sub">'+r.school+' · '+r.major+'<br>'+r.year+' · '+r.role+'</div></div>'+
       '<span class="band b'+r.band+'">'+BANDN[r.band]+'</span>'+
     '</div>'+
     '<div class="stu-sc">'+
       '<div><div style="font-size:10px;color:var(--sub);font-weight:700;letter-spacing:.5px">적합도</div><div class="v">'+r.eff.toFixed(1)+'</div></div>'+
       '<div><div style="font-size:10px;color:var(--sub);font-weight:700;letter-spacing:.5px">신뢰도</div><div class="v" style="font-size:18px">'+r.reliability+'</div></div>'+
       '<span class="trk '+(r.track==='KR'?'kr':'fr')+'" style="margin-left:auto">'+(r.track==='KR'?'한국인':'외국인')+'</span>'+
     '</div>'+
     '<div class="pros"><b>강점</b><div>'+top2.map(([k,v])=>SNM[k]+' '+v).join(' · ')+'</div></div>'+
     '<div class="cons"><b>약점</b><div>'+bot2.map(([k,v])=>SNM[k]+' '+v).join(' · ')+'</div></div>'+
     '<div class="rec"><b>권장 처방</b>'+(SRX[prim]||'-')+'</div>'+
     '<div><span class="path">'+r.industry+'</span></div>'+
     fl+
   '</div>';
 }).join("")+'</div>'+(f.length>50?'<div style="text-align:center;color:var(--mute);font-size:12px;margin-top:14px">상위 '+cap.length+'명 표시 (전체 '+f.length+'명)</div>':'');
}

function resetProfFilter(){
 ['fSchool','fMajor','fYear','fRole'].forEach(id=>{const s=document.getElementById(id);if(s)s.value='all';});
 const fs=document.getElementById('fSearch');if(fs)fs.value='';
 applyProfFilter();
}

function ingest(t){const G=parseD(t);if(G.length<2){err("헤더+최소 1개 응답이 필요합니다.");return;}
 COLMAP=buildMap(G[0]);
 if(["J1","O1","D1"].some(f=>COLMAP[f]==null)){err("필수 컬럼 매핑 실패. (감지: "+Object.keys(COLMAP).join(", ")+")");return;}
 RAW=G.slice(1).filter(r=>r.some(c=>(c||"").trim()!==""));ROWS=RAW.map(score);err("");
 const isNew=ROWS.length>lastCount;lastCount=ROWS.length;render();
 if(isNew){const d=document.getElementById("liveDot");d.style.background="var(--gold)";setTimeout(()=>d.className="dot on",120);}}
function err(m){document.getElementById("srcErr").textContent=m||"";}
function fetchCsv(){const u=document.getElementById("csvUrl").value.trim();if(!u){err("CSV 링크를 입력하세요.");return;}
 fetch(u,{cache:"no-store"}).then(r=>{if(!r.ok)throw new Error("HTTP "+r.status);return r.text();}).then(t=>ingest(t))
   .catch(e=>err("불러오기 실패("+e.message+")."));
}
function toggleAuto(){const t=document.getElementById("autoTog");t.classList.toggle("on");
 if(t.classList.contains("on")){const s=Math.max(5,+document.getElementById("interval").value||20);fetchCsv();timer=setInterval(fetchCsv,s*1000);}else if(timer){clearInterval(timer);timer=null;}}

function sample(){
 const H=["구분","식별코드","학교","전공계열","학년","희망직무","희망산업",
   "학점","영어 공인 어학점수","보유한 주요 실적","포트폴리오 / GitHub URL","가장 주요한 실무 경험",
   "직무 핵심역량 자기평가","직무 관련 프로젝트 보유 수","직무 관련 자격·인증 수",
   "팀 협업 빈도","갈등 조율","책임 완수 마감 준수","[검증] 혼자 작업할 때가 가장 효율적",
   "AI 도구 활용 빈도","데이터 분석","AI 재구성 경험","[검증] AI 없이 직접 푸는 것이 더 빠름",
   "인턴 경험 개월수","실무 성과 보유",
   "목표 산업 준비도","목표 산업 이해도",
   "인적성 준비","코딩테스트 실무과제","자소서 면접 준비",
   "직무 커뮤니케이션","학습 민첩성","조직 기여 근속 의지","[검증] 마감이 임박해야 일이 잘 풀림","[검증] 1년 내 이직할 의향",
   "외국어(영어 등) 업무 활용",
   "한국어 TOPIK","한국어 비즈니스 자신감","현재 체류자격","비자 전환 이해도","조직문화 적응"];
 const sc=["A대","B대","C대","D대"],ro=["개발·SW","데이터·AI","연구개발","영업·제휴","마케팅·기획","생산·품질"],
  indL=["반도체","AI·소프트웨어","2차전지·배터리","바이오·헬스케어","로봇·모빌리티","조선·방산","금융","유통·소비재"],
  mon=["0개월","1-3개월","4-6개월","7개월 이상 (1년 미만)","12개월 이상 (1년 이상)"],
  pj=["0개","1개","2개","3개 이상"],ce=["0개","1개","2개 이상"],
  gpa=["4.0 이상","3.5 - 3.99","3.0 - 3.49","2.5 - 2.99","2.5 미만"],
  eng=["900점 이상","800 - 899","700 - 799","600 - 699","600 미만","보유 없음"],
  achList=["국가공인 전문기사·산업기사 자격","공모전·대회 수상 (장려상 이상)","학술 논문·학회 발표","특허·실용신안 출원 또는 등록","GitHub·기술 블로그 등 활성 활동","봉사·동아리 임원 또는 학생회"],
  tp=["없음","1~2급","3급","4급","5급","6급"],
  vs=["D-2 (유학)","D-10 (구직)","E-7 등 (취업비자)","F-2 / F-5 (거주·영주)","기타 / 해당 없음"];
 const pickYear=()=>{const r=Math.random();
   if(r<0.18)return"3학년";if(r<0.36)return"4학년";if(r<0.50)return"졸업예정";if(r<0.60)return"졸업";
   if(r<0.72)return"석사과정";if(r<0.80)return"석사 졸업";
   if(r<0.88)return"박사과정";if(r<0.95)return"박사 졸업";
   return"포닥";};
 const rn=a=>a[Math.floor(Math.random()*a.length)];
 const lkr=b=>Math.max(1,Math.min(5,Math.round(b+(Math.random()*2-1))));
 const rev=b=>Math.max(1,Math.min(5,Math.round(6-b+(Math.random()*1.4-0.7))));
 const pickAch=(b)=>{const n=b>3.5?Math.floor(Math.random()*3)+2:Math.floor(Math.random()*2);
  const picks=[...achList].sort(()=>Math.random()-0.5).slice(0,n);
  return picks.length?picks.join(", "):"해당 없음";};
 let o=[H.join("\t")];
 for(let i=1;i<=60;i++){
   const isFR=Math.random()<0.4;
   const pattern=Math.random();
   const t=Math.random();const b=t>0.78?4.4:t>0.45?3.4:2.4;
   const url=Math.random()<0.5?"https://github.com/user"+i:"";
   const internD=Math.random()<0.4?"카카오엔터프라이즈 / 백엔드 인턴 / 3개월 / API 응답속도 40% 개선":"";
   let scaleVals;
   if(pattern>0.92){
     const v=Math.random()<0.5?4:3;
     scaleVals=Array(15).fill(v);
   } else {
     scaleVals=Array(15).fill(0).map(()=>lkr(b));
   }
   let rT,rD,rE,rR;
   const baseO1=scaleVals[3],baseD1=scaleVals[7],baseO3=scaleVals[5],baseR1=scaleVals[12];
   if(pattern>0.92){
     rT=rD=rE=rR=scaleVals[0];
   } else if(pattern>0.78){
     rT=baseO1;rD=baseD1;rE=baseO3;rR=baseR1;
   } else {
     rT=rev(baseO1);rD=rev(baseD1);rE=rev(baseO3);rR=rev(baseR1);
   }
   const base=["ST"+String(i).padStart(3,"0"),rn(sc),rn(["공학·IT","경상","자연과학","의약·바이오"]),pickYear(),rn(ro),rn(indL),
     rn(gpa),rn(eng),pickAch(b),url,internD,
     scaleVals[0],rn(pj),rn(ce),
     scaleVals[3],scaleVals[4],scaleVals[5],rT,
     scaleVals[7],scaleVals[8],scaleVals[9],rD,
     rn(mon),scaleVals[10],
     scaleVals[11],scaleVals[1],
     scaleVals[6],scaleVals[2],scaleVals[14],
     scaleVals[13],scaleVals[12],baseR1,rE,rR,
     lkr(b)];
   if(isFR){
     o.push(["외국인",...base,rn(tp),lkr(b-0.3),rn(vs),lkr(b),lkr(b-0.2)].join("\t"));
   } else {
     o.push(["한국인",...base,"","","","",""].join("\t"));
   }
 }
 const pa=document.getElementById("pasteArea");if(pa)pa.value=o.join("\n");
 ingest(o.join("\n"));
}

document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{
 document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));
 document.querySelectorAll("section").forEach(x=>x.classList.remove("show"));
 b.classList.add("active");document.getElementById(b.dataset.t).classList.add("show");});
document.querySelectorAll("#trkSeg button").forEach(b=>b.onclick=()=>{
 document.querySelectorAll("#trkSeg button").forEach(x=>x.classList.remove("on"));b.classList.add("on");trkFilter=b.dataset.trk;render();});
document.querySelectorAll("#relSeg button").forEach(b=>b.onclick=()=>{
 document.querySelectorAll("#relSeg button").forEach(x=>x.classList.remove("on"));b.classList.add("on");relFilter=b.dataset.rel;render();});
document.getElementById("fetchBtn").onclick=fetchCsv;
document.getElementById("autoTog").onclick=toggleAuto;
document.getElementById("sampleBtn").onclick=sample;
document.getElementById("clearBtn").onclick=()=>{ROWS=[];RAW=[];lastCount=0;if(timer){clearInterval(timer);timer=null;}document.getElementById("autoTog").classList.remove("on");render();};
document.getElementById("pasteToggle").onclick=()=>{const w=document.getElementById("pasteWrap");w.style.display=w.style.display==="none"?"block":"none";};
document.getElementById("pasteBtn").onclick=()=>ingest(document.getElementById("pasteArea").value);
document.getElementById("applyKpi").onclick=()=>render();
document.getElementById("defTrk").onchange=()=>{if(RAW.length){ROWS=RAW.map(score);render();}};
['fApply'].forEach(id=>{const el=document.getElementById(id);if(el)el.onclick=applyProfFilter;});
['fReset'].forEach(id=>{const el=document.getElementById(id);if(el)el.onclick=resetProfFilter;});
['fSearch'].forEach(id=>{const el=document.getElementById(id);if(el)el.onkeydown=(e)=>{if(e.key==='Enter')applyProfFilter();};});
['fSchool','fMajor','fYear','fRole'].forEach(id=>{const el=document.getElementById(id);if(el)el.onchange=applyProfFilter;});

const BANDDESC=['82점 이상 · 취업처 즉시 매칭 가능','70–81점 · 단기 보강으로 즉시 추천 가능','55–69점 · 단기 교육 후 경쟁력 확보','55점 미만 또는 게이팅'];
const MNM={J:"직무",O:"팀핏",D:"AI",E:"경험",I:"산업",H:"전형",C:"소통",L:"학습",R:"리텐션",Obj:"객관실적",K:"한국어",V:"비자",A:"문화"};
const MRX={J:"직무 부트캠프",O:"협업·인성 워크숍",D:"AI 리터러시",E:"현장 프로젝트 인턴십",I:"산업 트랙·JD 분석",H:"인적성·코테·면접 대비",C:"비즈니스 문서·발표",L:"자기주도 학습 코칭",R:"커리어 설계 상담",Obj:"학점·어학·실적",K:"TOPIK 집중반",V:"비자 전환 컨설팅",A:"한국 문화 적응"};
function showBand(band){
 const V=view();
 const items=V.filter(r=>r.band===band).sort((a,b)=>b.eff-a.eff);
 document.getElementById('mBadge').textContent=BANDN[band];
 document.getElementById('mBadge').className='badge b'+band;
 document.getElementById('mTitle').textContent=BANDN[band]+' 인재 명단';
 document.getElementById('mCount').textContent='· '+items.length+'명';
 document.getElementById('mDesc').textContent=BANDDESC[band];
 if(!items.length){
   document.getElementById('mBody').innerHTML='<div class="modal-empty">해당 등급 인재가 없습니다</div>';
 } else {
   document.getElementById('mBody').innerHTML=
     '<table><thead><tr><th>#</th><th>식별</th><th>트랙</th><th>학교</th><th>희망 직무</th><th>희망 산업</th><th>적합도</th><th>신뢰도</th><th>약점</th><th>권장 처방</th></tr></thead><tbody>'+
     items.map((r,i)=>{
       const keys=r.track==='FR'?['J','O','D','E','I','H','C','L','R','Obj','K','V','A']:['J','O','D','E','I','H','C','L','R','Obj'];
       const sorted=keys.map(k=>[k,r[k]]).sort((a,b)=>a[1]-b[1]);
       const lows=sorted.filter(([,v])=>v<55).slice(0,3).map(([k])=>MNM[k]).join(' · ');
       const prim=sorted[0][0];
       const fl=r.flags.map(f=>'<span class="flag">'+f+'</span>').join(' ');
       return '<tr><td class="rank '+(i<3?'top':'')+'">'+(i+1)+'</td>'+
         '<td><b>'+r.id+'</b></td>'+
         '<td><span class="trk '+(r.track==='KR'?'kr':'fr')+'">'+(r.track==='KR'?'한국인':'외국인')+'</span></td>'+
         '<td style="color:var(--mute)">'+r.school+'</td>'+
         '<td>'+r.role+'</td>'+
         '<td><span class="tag">'+r.industry+'</span></td>'+
         '<td class="score-cell">'+r.eff.toFixed(1)+'</td>'+
         '<td><span class="rel r'+r.relBand+'">'+RELN[r.relBand]+' '+r.reliability+'</span></td>'+
         '<td>'+(lows?'<span class="wk">'+lows+'</span> ':'')+fl+'</td>'+
         '<td>'+(MRX[prim]||'')+'</td></tr>';
     }).join('')+'</tbody></table>';
 }
 document.getElementById('bandModal').classList.add('show');
}
document.querySelectorAll('.bcard').forEach(c=>c.onclick=()=>showBand(+c.dataset.band));
document.getElementById('mClose').onclick=()=>document.getElementById('bandModal').classList.remove('show');
document.getElementById('bandModal').onclick=(e)=>{if(e.target.id==='bandModal')document.getElementById('bandModal').classList.remove('show');};
document.addEventListener('keydown',(e)=>{if(e.key==='Escape')document.getElementById('bandModal').classList.remove('show');});

/* 영업 필터 UI 동적 삽입 (유입 채널 + 동의 여부) */
(function injectSalesFilters(){
  var trkSeg=document.getElementById('trkSeg');
  if(!trkSeg||!trkSeg.parentNode)return;
  if(document.getElementById('srcSeg'))return;

  var srcSeg=document.createElement('div');
  srcSeg.className='seg';srcSeg.id='srcSeg';srcSeg.title='유입 채널 필터';
  srcSeg.innerHTML=
    '<button data-src="all" class="on">유입 전체</button>'+
    '<button data-src="GTF">GTF</button>'+
    '<button data-src="school">학교</button>'+
    '<button data-src="SNS">SNS</button>'+
    '<button data-src="kakao">카톡</button>'+
    '<button data-src="referral">지인·교수</button>';
  trkSeg.parentNode.insertBefore(srcSeg,trkSeg.nextSibling);

  var consSeg=document.createElement('div');
  consSeg.className='seg';consSeg.id='consSeg';consSeg.title='동의 여부 필터';
  consSeg.innerHTML=
    '<button data-cons="all" class="on">동의 전체</button>'+
    '<button data-cons="school">학교 공유</button>'+
    '<button data-cons="corp">기업 매칭</button>'+
    '<button data-cons="both">학교+기업</button>';
  srcSeg.parentNode.insertBefore(consSeg,srcSeg.nextSibling);

  srcSeg.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    srcSeg.querySelectorAll('button').forEach(x=>x.classList.remove('on'));
    b.classList.add('on');sourceFilter=b.dataset.src;render();
  });
  consSeg.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    consSeg.querySelectorAll('button').forEach(x=>x.classList.remove('on'));
    b.classList.add('on');consentFilter=b.dataset.cons;render();
  });
})();

render();
