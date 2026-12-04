(function(){
'use strict';

var MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
var DAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
var STORE='masarify.v2';
var ALERT_DAYS=3;

var ICONS={
  home:'<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.2v-6H9.2v6H5a1 1 0 0 1-1-1z"/>',
  bolt:'<path d="M13 3 6 13.5h5l-1 7.5 8-11h-5.5z"/>',
  wifi:'<path d="M3.5 8.6a13 13 0 0 1 17 0"/><path d="M7 12.2a8 8 0 0 1 10 0"/><circle cx="12" cy="17.4" r="1.7" fill="currentColor" stroke="none"/>',
  moto:'<circle cx="5.6" cy="16.8" r="2.9"/><circle cx="18.4" cy="16.8" r="2.9"/><path d="M8.5 16.8h7l-2.3-6h-3.4M13.2 8.6h3.2l2 8.2"/>',
  food:'<path d="M6.2 3v7.4a2.4 2.4 0 0 0 4.8 0V3"/><path d="M8.6 10.4V21"/><path d="M17.4 3c-1.6 2-2.2 4.1-2.2 6.2 0 1.9.6 3 2.2 3V21"/>',
  bus:'<rect x="4" y="4" width="16" height="12" rx="3.2"/><path d="M4 10.2h16"/><circle cx="8.2" cy="19" r="1.7" fill="currentColor" stroke="none"/><circle cx="15.8" cy="19" r="1.7" fill="currentColor" stroke="none"/>',
  health:'<rect x="3.5" y="3.5" width="17" height="17" rx="5.2"/><path d="M12 8.4v7.2M8.4 12h7.2"/>',
  edu:'<path d="M4 5.4h6a2.5 2.5 0 0 1 2 2.5v11.2a2 2 0 0 0-2-2H4z"/><path d="M20 5.4h-6a2.5 2.5 0 0 0-2 2.5v11.2a2 2 0 0 1 2-2h6z"/>',
  fun:'<circle cx="7" cy="17.4" r="2.6"/><circle cx="17.4" cy="15" r="2.6"/><path d="M9.6 17.4V7.2L20 5.2v9.8"/>',
  phone:'<rect x="6.4" y="3" width="11.2" height="18" rx="3.2"/><path d="M10.4 18.2h3.2"/>',
  other:'<circle cx="6.2" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="17.8" cy="12" r="1.6" fill="currentColor" stroke="none"/>'
};

var CATS=[
  {id:'home',name:'البيت',color:'#B5643A',icon:'home'},
  {id:'electric',name:'الكهرباء',color:'#C08F1E',icon:'bolt'},
  {id:'internet',name:'الإنترنت',color:'#3E7CB1',icon:'wifi'},
  {id:'moto',name:'الموتوسيكل',color:'#A34A3F',icon:'moto'},
  {id:'food',name:'أكل',color:'#4E8F63',icon:'food'},
  {id:'transport',name:'مواصلات',color:'#7A6BA8',icon:'bus'},
  {id:'health',name:'صحة',color:'#B4586E',icon:'health'},
  {id:'edu',name:'تعليم',color:'#4F8C8C',icon:'edu'},
  {id:'fun',name:'ترفيه',color:'#8C6D3F',icon:'fun'},
  {id:'phone',name:'التليفون',color:'#5F7A9B',icon:'phone'},
  {id:'other',name:'تاني',color:'#8A8072',icon:'other'}
];
var CATMAP={};CATS.forEach(function(c){CATMAP[c.id]=c;});
function cat(id){return CATMAP[id]||CATMAP.other;}

function svg(icon,size){
  return '<svg viewBox="0 0 24 24" width="'+(size||18)+'" height="'+(size||18)+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICONS[icon]||ICONS.other)+'</svg>';
}
function $(s){return document.querySelector(s);}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function isoOf(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function today(){return isoOf(new Date());}
function parseISO(s){var p=String(s).split('-');return new Date(+p[0],+p[1]-1,+p[2]);}
function diffDays(a,b){return Math.round((parseISO(a)-parseISO(b))/86400000);}
function fmt(n){return (Math.round((+n||0)*100)/100).toLocaleString('en-US',{maximumFractionDigits:2});}
function uid(){return 'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}

/* ---------------- state ---------------- */
var state={salaries:{},items:[],rules:[],skips:[]};
function load(){
  try{
    var raw=localStorage.getItem(STORE)||localStorage.getItem('masarify.v1');
    if(!raw)return;
    var p=JSON.parse(raw);
    if(!p||typeof p!=='object')return;
    if(p.salaries&&typeof p.salaries==='object')state.salaries=p.salaries;
    if(Array.isArray(p.items))state.items=p.items.filter(function(i){return i&&i.id&&i.date;});
    if(Array.isArray(p.rules))state.rules=p.rules;
    if(Array.isArray(p.skips))state.skips=p.skips;
  }catch(e){}
  state.items.forEach(function(i){if(!i.cat||!CATMAP[i.cat])i.cat=guessCat(i.name);});
}
function save(){try{localStorage.setItem(STORE,JSON.stringify({v:2,salaries:state.salaries,items:state.items,rules:state.rules,skips:state.skips}));}catch(e){}}
function guessCat(name){
  var n=String(name||'');
  if(/بيت|إيجار|ايجار|سكن/.test(n))return 'home';
  if(/كهرب/.test(n))return 'electric';
  if(/نت|إنترنت|انترنت|واي/.test(n))return 'internet';
  if(/موتوسيكل|موتوسيكل|بنزين|عربية|سيارة/.test(n))return 'moto';
  if(/أكل|اكل|سوبر|بقالة|مطعم/.test(n))return 'food';
  return 'other';
}

var now=new Date();
var view={y:now.getFullYear(),m:now.getMonth()};
var activeView='month';
function mkeyOf(y,m){return y+'-'+('0'+(m+1)).slice(-2);}
function mkey(){return mkeyOf(view.y,view.m);}
function curKey(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2);}

function num(v){
  var s=String(v==null?'':v).replace(/[٠-٩]/g,function(d){return String(d.charCodeAt(0)-1632);})
                             .replace(/[۰-۹]/g,function(d){return String(d.charCodeAt(0)-1776);})
                             .replace(/\s/g,'');
  if(/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s))s=s.replace(/,/g,'');
  else s=s.replace(/,/g,'.');
  s=s.replace(/[^\d.]/g,'');
  var p=s.split('.');
  if(p.length>1)s=p[0]+'.'+p.slice(1).join('').slice(0,2);
  return s===''?NaN:parseFloat(s);
}

/* ---------------- recurring ---------------- */
function materialize(){
  var changed=false, cur=curKey();
  (state.rules||[]).forEach(function(r){
    if(!r.active)return;
    var start=r.startMonth||cur;
    var y=+start.slice(0,4), m=+start.slice(5,7);
    var cy=+cur.slice(0,4), cm=+cur.slice(5,7);
    var guard=0;
    while((y<cy||(y===cy&&m<=cm))&&guard++<240){
      var mk=y+'-'+('0'+m).slice(-2);
      var dim=new Date(y,m,0).getDate();
      var day=Math.min(r.day||1,dim);
      var date=mk+'-'+('0'+day).slice(-2);
      var exists=state.items.some(function(i){return i.ruleId===r.id&&String(i.date).slice(0,7)===mk;});
      var skipped=(state.skips||[]).indexOf(r.id+'|'+mk)>=0;
      if(!exists&&!skipped){
        state.items.push({id:uid(),name:r.name,amount:r.amount,date:date,kind:'fixed',cat:r.cat,ruleId:r.id,auto:true,created:Date.now()});
        changed=true;
      }
      m++;if(m>12){m=1;y++;}
    }
  });
  if(changed)save();
}

/* ---------------- helpers ---------------- */
function itemsOf(key){return state.items.filter(function(i){return String(i.date).slice(0,7)===key;});}
function spentOf(key){return itemsOf(key).reduce(function(s,i){return s+(+i.amount||0);},0);}
function dayLabel(iso){
  var d=diffDays(iso,today());
  if(d===0)return 'النهاردة';
  if(d===-1)return 'امبارح';
  if(d===-2)return 'أول امبارح';
  var dt=parseISO(iso);
  return dt.getDate()+' '+MONTHS[dt.getMonth()];
}
function weekdayOf(iso){return DAYS[parseISO(iso).getDay()];}
function daysWord(n){
  if(n===0)return 'النهاردة';
  if(n===1)return 'بكرة';
  if(n===2)return 'بعد يومين';
  return 'بعد '+n+' أيام';
}
function dateLong(iso){
  if(!iso)return '';
  var d=parseISO(iso);
  if(isNaN(d.getTime()))return '';
  return DAYS[d.getDay()]+' '+d.getDate()+' '+MONTHS[d.getMonth()]+' '+d.getFullYear();
}
function syncDateRead(){
  var el=$('#fDateRead');
  if(!el)return;
  el.textContent=dateLong($('#fDate').value)||'اختار التاريخ';
}

/* ---------------- month view ---------------- */
var dueIds=[];
function renderMonth(){
  var key=mkey(), t=today();
  var salary=state.salaries[key];
  var hasSalary=typeof salary==='number'&&salary>0;
  var mine=itemsOf(key);
  var spent=mine.reduce(function(s,i){return s+(+i.amount||0);},0);
  var upcoming=mine.filter(function(i){return i.date>t;}).sort(function(a,b){return a.date<b.date?-1:1;});
  var done=mine.filter(function(i){return i.date<=t;}).sort(function(a,b){return a.date<b.date?1:-1;});
  var upFixed=upcoming.filter(function(i){return i.kind==='fixed';});
  var upSum=upFixed.reduce(function(s,i){return s+(+i.amount||0);},0);

  $('#salaryValue').textContent=hasSalary?fmt(salary):'0';
  $('#salaryValue').classList.toggle('ph',!hasSalary);
  $('#salaryHint').hidden=hasSalary;
  $('#spent').textContent=fmt(spent);

  var leftCell=$('#leftCell');
  leftCell.classList.remove('pos','neg');
  if(hasSalary){
    var left=salary-spent;
    if(left<0){leftCell.classList.add('neg');$('#left').textContent=fmt(Math.abs(left));leftCell.querySelector('.k').textContent='زيادة عن القبض';}
    else{leftCell.classList.add('pos');$('#left').textContent=fmt(left);leftCell.querySelector('.k').textContent='الفاضل';}
  }else{$('#left').textContent='—';leftCell.querySelector('.k').textContent='الفاضل';}

  var fill=$('#fill');
  if(hasSalary){
    var realPct=Math.round(spent/salary*100);
    fill.style.width=Math.min(100,realPct)+'%';
    fill.classList.toggle('over',spent>salary);
    $('#pct').textContent=realPct+'% من القبض';
  }else{
    fill.style.width='0%';fill.classList.remove('over');
    $('#pct').textContent=mine.length?'اكتب القبض عشان تعرف الفاضل':'لسه مفيش مصاريف';
  }
  var upEl=$('#upcoming');
  if(upSum>0){upEl.hidden=false;upEl.textContent='ثابت لسه جاي الشهر ده: '+fmt(upSum)+' ج.م';}else{upEl.hidden=true;}

  var due=mine.filter(function(i){
    if(i.kind!=='fixed')return false;
    var d=diffDays(i.date,t);
    return d>=0&&d<=ALERT_DAYS;
  }).sort(function(a,b){return a.date<b.date?-1:1;});
  var alertEl=$('#alert');
  dueIds=due.map(function(i){return i.id;});
  if(due.length){
    alertEl.hidden=false;
    var txt;
    if(due.length===1){
      var d0=diffDays(due[0].date,t);
      txt='«'+due[0].name+'» مستحق '+daysWord(d0)+' · '+fmt(due[0].amount)+' ج.م';
    }else{
      var d1=diffDays(due[0].date,t);
      txt=due.length+' مصاريف ثابتة مستحقة · أقربها «'+due[0].name+'» '+daysWord(d1);
    }
    $('#alertTxt').textContent=txt;
  }else{alertEl.hidden=true;}

  var upSect=$('#upSect');
  if(upcoming.length){
    upSect.hidden=false;
    $('#upCount').textContent=upcoming.length+(upcoming.length===1?' بند':' بنود');
    $('#upList').innerHTML=upcoming.map(function(i){return rowHTML(i,true);}).join('');
  }else{upSect.hidden=true;$('#upList').innerHTML='';}

  var groups=[],map={};
  done.forEach(function(i){
    if(!map[i.date]){map[i.date]={date:i.date,items:[]};groups.push(map[i.date]);}
    map[i.date].items.push(i);
  });
  $('#days').innerHTML=groups.map(function(g){
    var sum=g.items.reduce(function(s,i){return s+(+i.amount||0);},0);
    return '<div class="day">'+
      '<div class="day-head"><span>'+dayLabel(g.date)+' · '+weekdayOf(g.date)+'</span><span class="day-sum">'+fmt(sum)+' ج.م</span></div>'+
      '<div class="card">'+g.items.map(function(i){return rowHTML(i,false);}).join('')+'</div>'+
    '</div>';
  }).join('');

  $('#empty').hidden=mine.length>0;
  $('#count').textContent=mine.length?mine.length+(mine.length===1?' بند':' بنود'):'';
}

function rowHTML(i,withWhen){
  var c=cat(i.cat);
  var tag=i.kind==='fixed'?'<i class="tag fixed">ثابت</i>':'<i class="tag">متغير</i>';
  var when='';
  if(withWhen){
    var d=diffDays(i.date,today());
    when='<span class="dot-sep">·</span><span class="when">'+(d===0?'مستحق النهاردة':daysWord(d))+'</span>';
  }else if(i.ruleId){
    when='<span class="dot-sep">·</span><span>كل شهر</span>';
  }
  return '<button class="row" type="button" data-id="'+esc(i.id)+'">'+
    '<span class="row-ico" style="background:'+c.color+'1F;color:'+c.color+'">'+svg(c.icon,19)+'</span>'+
    '<span class="row-main"><span class="row-name">'+esc(i.name)+'</span>'+
    '<span class="row-meta">'+tag+when+'</span></span>'+
    '<span class="amt"><b>'+fmt(i.amount)+'</b><span class="u">ج.م</span></span>'+
  '</button>';
}

/* ---------------- chart view ---------------- */
function renderChart(){
  var key=mkey(), mine=itemsOf(key);
  var spent=mine.reduce(function(s,i){return s+(+i.amount||0);},0);
  $('#chartSub').textContent=MONTHS[view.m]+' '+view.y+(mine.length?' · '+mine.length+' بند':'');
  $('#donutTotal').textContent=fmt(spent);

  var byCat={};
  mine.forEach(function(i){
    var id=cat(i.cat).id;
    byCat[id]=(byCat[id]||0)+(+i.amount||0);
  });
  var rows=Object.keys(byCat).map(function(id){return {c:cat(id),amount:byCat[id]};})
    .sort(function(a,b){return b.amount-a.amount;});

  if(!rows.length){
    $('#chartCard').hidden=true;
    $('#chartEmpty').hidden=false;
    $('#donut').innerHTML='';
    $('#legend').innerHTML='';
    return;
  }
  $('#chartCard').hidden=false;
  $('#chartEmpty').hidden=true;

  var C=2*Math.PI*54, off=0, out='';
  out+='<circle cx="70" cy="70" r="54" fill="none" stroke="#F1EDE4" stroke-width="16"/>';
  rows.forEach(function(r){
    var len=r.amount/spent*C;
    out+='<circle cx="70" cy="70" r="54" fill="none" stroke="'+r.c.color+'" stroke-width="16" '+
      'stroke-dasharray="'+Math.max(len-2.5,0.6)+' '+C+'" stroke-dashoffset="'+(-off)+'" transform="rotate(-90 70 70)"/>';
    off+=len;
  });
  $('#donut').innerHTML=out;

  $('#legend').innerHTML=rows.map(function(r){
    var pct=Math.round(r.amount/spent*100);
    return '<div class="leg">'+
      '<span class="leg-ico" style="background:'+r.c.color+'1F;color:'+r.c.color+'">'+svg(r.c.icon,16)+'</span>'+
      '<span class="leg-main"><span class="leg-top"><span class="leg-name">'+r.c.name+'</span>'+
      '<span class="leg-amt">'+fmt(r.amount)+'<i>ج.م</i></span></span>'+
      '<span class="leg-bar"><i style="width:'+pct+'%;background:'+r.c.color+'"></i></span></span>'+
      '<span class="leg-pct">'+pct+'%</span>'+
    '</div>';
  }).join('');
}

/* ---------------- compare view ---------------- */
function renderCompare(){
  var months=[];
  for(var k=5;k>=0;k--){
    var y=view.y, m=view.m-k;
    while(m<0){m+=12;y--;}
    var key=mkeyOf(y,m);
    months.push({y:y,m:m,key:key,spent:spentOf(key),salary:state.salaries[key]||0});
  }
  var max=0;
  months.forEach(function(x){max=Math.max(max,x.spent,x.salary);});
  var thisOne=months[months.length-1], prev=months[months.length-2];

  $('#cmpSub').textContent=MONTHS[view.m]+' '+view.y+' مقارنة بآخر ٦ شهور';

  var anySpent=months.some(function(x){return x.spent>0;});
  $('#barsCard').hidden=!anySpent;
  $('#cmpEmpty').hidden=anySpent;
  if(!anySpent){$('#bars').innerHTML='';$('#cmpList').innerHTML='';return;}

  $('#bars').innerHTML=months.map(function(x){
    var h=max?Math.round(x.spent/max*100):0;
    var isNow=x.key===mkey();
    return '<div class="bcol">'+
      '<span class="bval">'+(x.spent?fmt(x.spent):'—')+'</span>'+
      '<div class="bbar'+(isNow?' now':'')+'" style="height:'+Math.max(h,2)+'%"></div>'+
      '<span class="bname">'+MONTHS[x.m]+'</span>'+
    '</div>';
  }).join('');

  var list=[];
  for(var i=months.length-1;i>=0;i--){
    var x=months[i];
    var prevM=i>0?months[i-1]:null;
    var sub;
    if(!x.spent)sub='مفيش مصاريف مسجلة';
    else if(x.salary>0){var l=x.salary-x.spent;sub=l>=0?'فاضل '+fmt(l)+' من '+fmt(x.salary):'زيادة '+fmt(-l)+' عن القبض';}
    else sub='من غير قبض مسجل';
    var chip='';
    if(prevM&&prevM.spent>0&&x.spent>0){
      var dl=x.spent-prevM.spent;
      if(dl!==0)chip='<span class="delta '+(dl>0?'up':'down')+'">'+(dl>0?'▲ ':'▼ ')+fmt(Math.abs(dl))+'</span>';
    }
    list.push('<div class="cmp">'+
      '<span class="cmp-m"><span class="cmp-name">'+MONTHS[x.m]+(x.key===mkey()?' · الشهر ده':'')+'</span>'+
      '<span class="cmp-sub">'+sub+'</span></span>'+chip+
      '<span class="cmp-amt">'+fmt(x.spent)+'<i>ج.م</i></span>'+
    '</div>');
  }
  $('#cmpList').innerHTML='<div class="cmp-wrap">'+list.join('')+'</div>';
}

/* ---------------- render router ---------------- */
function render(){
  $('#monthLabel').textContent=MONTHS[view.m]+' '+view.y;
  if(activeView==='month')renderMonth();
  else if(activeView==='chart')renderChart();
  else renderCompare();
}
function setView(v){
  activeView=v;
  Array.prototype.forEach.call($('#tabs').children,function(b){b.classList.toggle('on',b.getAttribute('data-view')===v);});
  ['month','chart','compare'].forEach(function(name){$('#v-'+name).hidden=name!==v;});
  window.scrollTo(0,0);
  render();
}
$('#tabs').addEventListener('click',function(e){
  var b=e.target.closest?e.target.closest('button[data-view]'):null;
  if(b)setView(b.getAttribute('data-view'));
});

/* ---------------- sheets ---------------- */
var scrim=$('#scrim'), openEl=null;
function openSheet(el){
  if(openEl)closeSheets();
  openEl=el; el.hidden=false; scrim.hidden=false;
  document.body.classList.add('locked');
  requestAnimationFrame(function(){el.classList.add('open');scrim.classList.add('open');});
}
function closeSheets(){
  if(!openEl)return;
  var el=openEl; openEl=null;
  el.classList.remove('open'); scrim.classList.remove('open');
  document.body.classList.remove('locked');
  setTimeout(function(){el.hidden=true;scrim.hidden=true;},320);
}
scrim.addEventListener('click',closeSheets);
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeSheets();});

/* ---------------- item form ---------------- */
var editing=null, currentKind='variable', currentCat='other', repeatOn=true;

function buildCats(){
  $('#catRow').innerHTML=CATS.map(function(c){
    return '<button type="button" data-cat="'+c.id+'">'+svg(c.icon,17)+c.name+'</button>';
  }).join('');
}
function setCat(id){
  currentCat=id;
  Array.prototype.forEach.call($('#catRow').children,function(b){
    var on=b.getAttribute('data-cat')===id;
    b.classList.toggle('on',on);
    b.style.background=on?cat(id).color:'';
    b.style.borderColor=on?cat(id).color:'';
  });
}
$('#catRow').addEventListener('click',function(e){
  var b=e.target.closest?e.target.closest('button[data-cat]'):null;
  if(b)setCat(b.getAttribute('data-cat'));
});

function defaultDate(){return mkey()===curKey()?today():mkey()+'-01';}
function setKind(k){
  currentKind=k;
  Array.prototype.forEach.call($('#seg').children,function(b){b.classList.toggle('on',b.getAttribute('data-kind')===k);});
  $('#repeatRow').hidden=k!=='fixed';
  if(k!=='fixed')repeatOn=true;
  syncRepeat();
}
function syncRepeat(){
  var sw=$('#repeatSwitch');
  sw.setAttribute('aria-checked',repeatOn?'true':'false');
  $('#repeatNote').textContent=repeatOn?'هيتسجل لوحده في نفس اليوم من كل شهر.':'هيتسجل الشهر ده بس.';
}
$('#repeatSwitch').addEventListener('click',function(){repeatOn=!repeatOn;syncRepeat();});

function validate(){
  var ok=$('#fName').value.trim().length>0&&num($('#fAmount').value)>0&&!!$('#fDate').value;
  $('#saveBtn').disabled=!ok;
}
function openItem(id){
  editing=id?(state.items.filter(function(i){return i.id===id;})[0]||null):null;
  $('#itemTitle').textContent=editing?'تعديل المصروف':'مصروف جديد';
  $('#fName').value=editing?editing.name:'';
  $('#fAmount').value=editing?String(editing.amount):'';
  $('#fDate').value=editing?editing.date:defaultDate();
  syncDateRead();
  setCat(editing?editing.cat:'other');
  setKind(editing?editing.kind:'variable');
  repeatOn=editing?(!!editing.ruleId):true;
  syncRepeat();
  $('#delBtn').hidden=!editing;
  validate();
  openSheet($('#itemSheet'));
  if(!editing)setTimeout(function(){$('#fName').focus();},330);
}
$('#fab').addEventListener('click',function(){openItem(null);});
['#days','#upList'].forEach(function(sel){
  $(sel).addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('.row'):null;
    if(b)openItem(b.getAttribute('data-id'));
  });
});
$('#seg').addEventListener('click',function(e){
  var b=e.target.closest?e.target.closest('button[data-kind]'):null;
  if(b)setKind(b.getAttribute('data-kind'));
});
['#fName','#fAmount','#fDate'].forEach(function(s){
  $(s).addEventListener('input',validate);
  $(s).addEventListener('change',validate);
});
['input','change'].forEach(function(ev){
  $('#fDate').addEventListener(ev,syncDateRead);
});
$('#fAmount').addEventListener('input',function(){
  var v=num(this.value);
  if(!isNaN(v)&&this.value.trim()!=='')this.value=String(v);
});

$('#itemForm').addEventListener('submit',function(e){
  e.preventDefault();
  var name=$('#fName').value.trim(), amount=num($('#fAmount').value), date=$('#fDate').value;
  if(!name||!(amount>0)||!date)return;

  if(editing){
    editing.name=name;editing.amount=amount;editing.date=date;editing.kind=currentKind;editing.cat=currentCat;
    save();closeSheets();
    if(date.slice(0,7)!==mkey()){view={y:+date.slice(0,4),m:+date.slice(5,7)-1};}
    render();toast('اتعدل: '+name);
    return;
  }

  var item={id:uid(),name:name,amount:amount,date:date,kind:currentKind,cat:currentCat,created:Date.now()};
  if(currentKind==='fixed'&&repeatOn){
    var rule={id:'r'+uid(),name:name,amount:amount,cat:currentCat,day:+date.slice(8,10),startMonth:date.slice(0,7),active:true};
    state.rules.push(rule);
    item.ruleId=rule.id;
    item.auto=true;
  }
  state.items.push(item);save();
  if(date.slice(0,7)!==mkey()){view={y:+date.slice(0,4),m:+date.slice(5,7)-1};}
  closeSheets();render();
  toast('اتسجل: '+name+' · '+fmt(amount)+' ج.م');
});

$('#delBtn').addEventListener('click',function(){
  if(!editing)return;
  var idx=state.items.indexOf(editing), gone=state.items.splice(idx,1)[0];
  if(gone.ruleId)state.skips.push(gone.ruleId+'|'+String(gone.date).slice(0,7));
  save();closeSheets();render();
  showUndo(gone,idx);
});

/* ---------------- salary ---------------- */
function lastSalary(){
  var keys=Object.keys(state.salaries).filter(function(k){return typeof state.salaries[k]==='number';}).sort();
  return keys.length?state.salaries[keys[keys.length-1]]:0;
}
function openSalary(){
  var s=state.salaries[mkey()], isNum=typeof s==='number';
  $('#fSalary').value=isNum?String(s):(lastSalary()?String(lastSalary()):'');
  $('#clearSalary').hidden=!isNum;
  $('#salarySub').textContent=isNum?'القبض المسجل للشهر ده. عدله لو اتغير.':'اكتب رقم القبض، والمصاريف هتتحسب عليه.';
  openSheet($('#salarySheet'));
  setTimeout(function(){$('#fSalary').focus();},330);
}
$('#salaryRow').addEventListener('click',openSalary);
$('#editSalary').addEventListener('click',function(e){e.stopPropagation();openSalary();});
$('#fSalary').addEventListener('input',function(){
  var v=num(this.value);
  if(!isNaN(v)&&this.value.trim()!=='')this.value=String(v);
});
$('#salaryForm').addEventListener('submit',function(e){
  e.preventDefault();
  var v=num($('#fSalary').value);
  if(!(v>0))return;
  state.salaries[mkey()]=v;save();closeSheets();render();toast('القبض: '+fmt(v)+' ج.م');
});
$('#clearSalary').addEventListener('click',function(){
  delete state.salaries[mkey()];save();closeSheets();render();toast('اتمسح القبض');
});

/* ---------------- month nav ---------------- */
$('#prevM').addEventListener('click',function(){view.m--;if(view.m<0){view.m=11;view.y--;}render();});
$('#nextM').addEventListener('click',function(){view.m++;if(view.m>11){view.m=0;view.y++;}render();});

$('#alert').addEventListener('click',function(){
  var el=$('#upSect');
  if(!el.hidden){window.scrollTo({top:el.getBoundingClientRect().top+window.pageYOffset-14,behavior:'smooth'});return;}
  if(dueIds.length)openItem(dueIds[0]);
});

/* ---------------- export image ---------------- */
var exportBlob=null, exportUrl=null;

function roundRect(x,px,py,w,h,r){
  x.beginPath();
  x.moveTo(px+r,py);
  x.arcTo(px+w,py,px+w,py+h,r);
  x.arcTo(px+w,py+h,px,py+h,r);
  x.arcTo(px,py+h,px,py,r);
  x.arcTo(px,py,px+w,py,r);
  x.closePath();
}

function buildExport(cb){
  var key=mkey(), mine=itemsOf(key);
  var salary=state.salaries[key]||0;
  var spent=mine.reduce(function(s,i){return s+(+i.amount||0);},0);
  var left=salary-spent;
  var byCat={};
  mine.forEach(function(i){var id=cat(i.cat).id;byCat[id]=(byCat[id]||0)+(+i.amount||0);});
  var rows=Object.keys(byCat).map(function(id){return {c:cat(id),amount:byCat[id]};})
    .sort(function(a,b){return b.amount-a.amount;}).slice(0,4);

  var W=1080,H=1350;
  var cv=document.createElement('canvas');cv.width=W;cv.height=H;
  var x=cv.getContext('2d');
  var F='"SF Arabic","Geeza Pro",-apple-system,system-ui,sans-serif';
  x.direction='rtl';x.textBaseline='alphabetic';

  x.fillStyle='#F7F4ED';x.fillRect(0,0,W,H);

  x.textAlign='right';x.fillStyle='#17140F';x.font='700 46px '+F;
  x.fillText('مصاريفي',W-72,132);
  x.fillStyle='#867D6E';x.font='500 32px '+F;
  x.fillText(MONTHS[view.m]+' '+view.y,W-72,184);

  // dark card
  x.fillStyle='#17140F';
  roundRect(x,72,232,W-144,410,48);x.fill();

  x.fillStyle='rgba(247,244,237,.6)';x.font='500 30px '+F;
  x.fillText('القبض',W-120,318);
  x.fillStyle='#F7F4ED';x.font='700 92px '+F;
  x.fillText(salary?fmt(salary):'—',W-120,420);

  x.strokeStyle='rgba(247,244,237,.14)';x.lineWidth=2;
  x.beginPath();x.moveTo(W-120,470);x.lineTo(120,470);x.stroke();

  x.fillStyle='rgba(247,244,237,.6)';x.font='500 27px '+F;
  x.fillText('المصروف',W-120,530);
  x.fillText('الفاضل',600,530);
  x.fillStyle='#F7F4ED';x.font='700 46px '+F;
  x.fillText(fmt(spent),W-120,592);
  x.fillStyle=left>=0?'#5FD3A6':'#FF8A73';
  x.fillText(fmt(Math.abs(left)),600,592);

  if(!mine.length){
    x.textAlign='center';x.fillStyle='#867D6E';x.font='600 34px '+F;
    x.fillText('مفيش مصاريف مسجلة الشهر ده',W/2,760);
    x.fillStyle='#A79C8A';x.font='500 26px '+F;
    x.fillText(MONTHS[view.m]+' '+view.y,W/2,810);
  }

  x.textAlign='right';x.fillStyle='#17140F';x.font='700 34px '+F;
  if(mine.length)x.fillText('أكبر بنود',W-72,726);

  var y=800;
  rows.forEach(function(r){
    var pct=spent?r.amount/spent:0;
    x.textAlign='right';x.fillStyle='#17140F';x.font='600 31px '+F;
    x.fillText(r.c.name,W-72,y);
    x.textAlign='left';x.fillStyle='#6F6656';x.font='700 29px '+F;
    x.fillText(fmt(r.amount)+' ج.م',72,y);
    x.fillStyle='#E4DED1';
    roundRect(x,72,y+22,W-144,12,6);x.fill();
    x.fillStyle=r.c.color;
    var bw=Math.max((W-144)*pct,6);
    roundRect(x,W-72-bw,y+22,bw,12,6);x.fill();
    y+=104;
  });

  x.textAlign='center';x.fillStyle='#A79C8A';x.font='500 26px '+F;
  x.fillText(mine.length+' بند في '+MONTHS[view.m],W/2,H-70);

  cv.toBlob(function(b){
    exportBlob=b;
    if(exportUrl)URL.revokeObjectURL(exportUrl);
    exportUrl=URL.createObjectURL(b);
    cb(exportUrl);
  },'image/png');
}

function openExport(){
  var key=mkey(), mine=itemsOf(key);
  $('#exportSub').textContent='ملخص '+MONTHS[view.m]+' '+view.y+(mine.length?' · '+mine.length+' بند':' · مفيش مصاريف');
  $('#exportHint').textContent='لو زر المشاركة مش شغال، اضغط مطولاً على الصورة واختار «حفظ في الصور».';
  openSheet($('#exportSheet'));
  buildExport(function(url){$('#exportImg').src=url;});
}
$('#exportBtn').addEventListener('click',openExport);
$('#shareTop').addEventListener('click',openExport);

$('#shareBtn').addEventListener('click',function(){
  if(!exportBlob)return;
  var name='masarify-'+mkey()+'.png';
  try{
    var file=new File([exportBlob],name,{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      navigator.share({files:[file],title:'مصاريفي'}).catch(function(){});
      return;
    }
  }catch(e){}
  $('#exportHint').textContent='المشاركة مش متاحة هنا. اضغط مطولاً على الصورة واختار «حفظ في الصور».';
});

/* ---------------- toast / undo ---------------- */
var toastEl=$('#toast'), toastTimer=null, undoItem=null, undoIdx=0;
function toast(msg){toastEl.hidden=false;$('#toastTxt').textContent=msg;$('#undoBtn').hidden=true;clearTimeout(toastTimer);toastTimer=setTimeout(function(){toastEl.hidden=true;},2400);}
function showUndo(item,idx){
  undoItem=item;undoIdx=idx;
  toastEl.hidden=false;$('#toastTxt').textContent='اتحذف: '+item.name;$('#undoBtn').hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(function(){toastEl.hidden=true;undoItem=null;},5000);
}
$('#undoBtn').addEventListener('click',function(){
  if(!undoItem)return;
  state.items.splice(undoIdx,0,undoItem);
  if(undoItem.ruleId){
    var k=undoItem.ruleId+'|'+String(undoItem.date).slice(0,7);
    state.skips=state.skips.filter(function(s){return s!==k;});
  }
  save();render();toastEl.hidden=true;undoItem=null;
});


/* ---------------- quick add: sentence parser ---------------- */
var AR_D='٠١٢٣٤٥٦٧٨٩', FA_D='۰۱۲۳۴۵۶۷۸۹';
function normAr(s){
  return String(s||'')
    .replace(/[\u064B-\u0652\u0670\u0640]/g,'')
    .replace(/[أإآٱ]/g,'ا')
    .replace(/ى/g,'ي')
    .replace(/ة/g,'ه')
    .replace(/[٠-٩]/g,function(d){return String(AR_D.indexOf(d));})
    .replace(/[۰-۹]/g,function(d){return String(FA_D.indexOf(d));})
    .replace(/[،,؛;:!؟?]/g,' ')
    .replace(/\s+/g,' ')
    .trim().toLowerCase();
}
var NUM_WORDS={واحد:1,واحده:1,اتنين:2,اثنين:2,تلاته:3,ثلاثه:3,اربعه:4,خمسه:5,سته:6,سبعه:7,تمانيه:8,تسعه:9,عشره:10,
عشرين:20,تلاتين:30,ثلاثين:30,اربعين:40,خمسين:50,ستين:60,سبعين:70,تمانين:80,تمنين:80,تسعين:90,
ميه:100,متين:200,تلتميه:300,ربعميه:400,خمسميه:500,ستميه:600,سبعميه:700,تمنميه:800,تمانميه:800,تسعميه:900};
var MULT_WORDS={الف:1000,الاف:1000,مليون:1000000};

var CAT_WORDS=[
  ['electric',['كهربا','كهرباء','نور','لمبه','عداد']],
  ['internet',['نت','انترنت','واي فاي','راوتر','دش']],
  ['home',['ايجار','بيت','شقه','سكن','اوده','ايجار الشقه']],
  ['moto',['موتوسيكل','متوسيكل','بنزين','عربيه','سياره','توك توك','صيانه']],
  ['transport',['مواصلات','تاكسي','اوبر','ميكروباص','اتوبيس','مترو','تذكره','قطر']],
  ['food',['اكل','سوبر ماركت','سوبرماركت','بقاله','مطعم','خضار','لحمه','فراخ','عشا','غدا','فطار','ساندوتش','قهوه']],
  ['home',['مياه','المياه','فاتوره المياه','غاز','انبوبه']],
  ['phone',['موبايل','شحن','خط','رصيد','تليفون']],
  ['health',['دكتور','دوا','صيدليه','مستشفي','تحاليل','علاج','اسنان']],
  ['edu',['مدرسه','كورس','كتب','جامعه','دروس','كتب مدرسيه']],
  ['fun',['خروجه','سينما','فسح','لعبه','رحله','نزهه']],
  ['other',['هدوم','لبس','جزمه','جزم','ملابس','قميص','تيشرت']]
];
function stripAl(t){return t.replace(/^(وال|بال|كال|فال|لل|ال)/,'');}
function catMatch(tokens,joined){
  var best='',bestLen=0;
  CAT_WORDS.forEach(function(row){
    row[1].forEach(function(w){
      var hit=false;
      if(w.indexOf(' ')>-1){hit=joined.indexOf(w)>-1;}
      else{
        for(var i=0;i<tokens.length;i++){
          var t=stripAl(tokens[i]);
          if(t===w||t.indexOf(w)===0){hit=true;break;}
        }
      }
      if(hit&&w.length>bestLen){bestLen=w.length;best=row[0];}
    });
  });
  return best;
}
function isoAddDays(n){var d=new Date();d.setDate(d.getDate()+n);return isoOf(d);}

function parseExpense(raw){
  var text=String(raw||'').trim();
  if(!text)return null;
  var n=normAr(text);
  var tokens=n?n.split(' '):[];
  var used=tokens.map(function(){return false;});
  var date=null, dayNum=null, i, m;

  for(i=0;i<tokens.length;i++){
    if(tokens[i]==='اول'&&tokens[i+1]==='امبارح'){date=isoAddDays(-2);used[i]=used[i+1]=true;i++;}
    else if(tokens[i]==='بعد'&&tokens[i+1]==='بكره'){date=isoAddDays(2);used[i]=used[i+1]=true;i++;}
    else if(tokens[i]==='امبارح'){date=isoAddDays(-1);used[i]=true;}
    else if(tokens[i]==='النهارده'||tokens[i]==='اليوم'||tokens[i]==='دلوقتي'){date=today();used[i]=true;}
    else if(tokens[i]==='بكره'){date=isoAddDays(1);used[i]=true;}
  }
  for(i=0;i<tokens.length;i++){
    m=tokens[i].match(/^(\d{1,2})[\/\-](\d{1,2})$/);
    if(m){
      var dd=+m[1], mm=+m[2];
      if(dd>=1&&dd<=31&&mm>=1&&mm<=12){date=isoOf(new Date(new Date().getFullYear(),mm-1,dd));used[i]=true;}
      continue;
    }
    if((tokens[i]==='يوم'||tokens[i]==='يوم')&&/^\d{1,2}$/.test(tokens[i+1]||'')){
      dayNum=+tokens[i+1];used[i]=used[i+1]=true;i++;
    }
  }

  var amount=null;
  for(i=0;i<tokens.length;i++){
    if(used[i])continue;
    var t=tokens[i].replace(/^و/,'');
    if(/^\d+([.,]\d+)?$/.test(t)){amount=+t.replace(',','.');used[i]=true;break;}
  }
  if(amount===null){
    var sum=0,any=false;
    for(i=0;i<tokens.length;i++){
      if(used[i])continue;
      var tk=tokens[i].replace(/^و/,'');
      if(NUM_WORDS[tk]!==undefined){sum+=NUM_WORDS[tk];used[i]=true;any=true;continue;}
      if(MULT_WORDS[tk]&&any){sum=sum*MULT_WORDS[tk];used[i]=true;continue;}
    }
    if(any&&sum>0)amount=sum;
  }
  if(dayNum&&!date){
    var now=new Date();
    date=isoOf(new Date(now.getFullYear(),now.getMonth(),Math.min(dayNum,28)));
  }

  var rest=tokens.filter(function(_,k){return !used[k];});
  var joined=rest.join(' ');
  var catId=catMatch(rest,joined)||catMatch(tokens,tokens.join(' '))||'other';
  var name=rest.join(' ').replace(/\s+/g,' ').trim();
  if(!name||NUM_WORDS[name]||/^\d+$/.test(name))name=cat(catId).name;

  return {raw:text,amount:amount||0,hasAmount:!!(amount>0),date:date||today(),cat:catId,name:name};
}

/* ---------------- quick add UI ---------------- */
var parsedItem=null;
var SR=window.SpeechRecognition||window.webkitSpeechRecognition||null;

function micHintText(){
  return SR
    ? 'اتكلم براحتك: اضغط المايك واتكلم، أو اكتب الجملة بإيدك.'
    : 'تقدر تتكلم من غير ما تكتب: اضغط أيقونة الميكروفون في كيبورد الآيفون، واتكلم عادي.';
}
function refreshMicHint(){
  var el=$('#quickHint');
  if(el)el.textContent=micHintText();
}
function startDictation(btn,onText,fallbackSelector){
  var target=fallbackSelector?document.querySelector(fallbackSelector):null;
  if(!SR){
    if(target)target.focus();
    toast('التسجيل بالصوت جوه المتصفح ده مش متاح. اضغط أيقونة الميكروفون في كيبورد الآيفون واتكلم.');
    return;
  }
  if(btn.dataset.rec==='1')return;
  var r=new SR();
  r.lang='ar-EG';r.interimResults=false;r.continuous=false;r.maxAlternatives=1;
  btn.dataset.rec='1';btn.classList.add('rec');
  r.onresult=function(e){
    var t=e.results&&e.results[0]&&e.results[0][0]?e.results[0][0].transcript:'';
    if(t)onText(t);
  };
  r.onerror=function(e){
    btn.dataset.rec='';btn.classList.remove('rec');
    var err=e&&e.error;
    if(err==='not-allowed'||err==='service-not-allowed'){
      toast('محتاج تسمح للميكروفون من إعدادات المتصفح، أو استخدم مايك الكيبورد.');
    }else if(err==='no-speech'){
      toast('مسمعتش حاجة. جرّب تاني.');
    }else{
      toast('التسجيل بالصوت مش متاح دلوقتي. استخدم مايك الكيبورد.');
    }
  };
  r.onend=function(){btn.dataset.rec='';btn.classList.remove('rec');};
  try{r.start();}catch(err){
    btn.dataset.rec='';btn.classList.remove('rec');
    if(target)target.focus();
    toast('التسجيل بالصوت مش متاح دلوقتي. اضغط مايك الكيبورد واتكلم.');
  }
}

function quickParseAndPreview(){
  var raw=$('#quickInput').value;
  var p=parseExpense(raw);
  if(!p){
    $('#quickInput').focus();
    return;
  }
  parsedItem=p;
  var c=cat(p.cat);
  $('#parsedCard').innerHTML=
    '<div class="parsed-top">'+
      '<span class="parsed-ico" style="background:'+c.color+'1F;color:'+c.color+'">'+svg(c.icon,21)+'</span>'+
      '<span class="parsed-name">'+esc(p.name)+'</span>'+
      (p.hasAmount
        ? '<span class="parsed-amt">'+fmt(p.amount)+' <i>ج.م</i></span>'
        : '<span class="parsed-amt miss">مفيش مبلغ</span>')+
    '</div>'+
    '<div class="parsed-meta">'+
      '<span class="chip">'+esc(c.name)+'</span>'+
      '<span class="chip">'+dateLong(p.date)+'</span>'+
      (p.hasAmount?'':'<span class="chip warn">اكتب المبلغ</span>')+
    '</div>';
  $('#quickSave').textContent=p.hasAmount?'سجّل المصروف':'كمّل المبلغ بنفسك';
  openSheet($('#quickSheet'));
}

function saveParsed(){
  if(!parsedItem)return;
  if(!parsedItem.hasAmount){
    var p=parsedItem;
    closeSheets();
    setTimeout(function(){
      openItem(null);
      $('#fName').value=p.name;
      $('#fDate').value=p.date;
      syncDateRead();
      setCat(p.cat);
      validate();
      $('#fAmount').focus();
    },330);
    return;
  }
  var item={id:uid(),name:parsedItem.name,amount:parsedItem.amount,date:parsedItem.date,kind:'variable',cat:parsedItem.cat,created:Date.now()};
  state.items.push(item);
  save();
  if(item.date.slice(0,7)!==mkey()){view={y:+item.date.slice(0,4),m:+item.date.slice(5,7)-1};}
  closeSheets();
  $('#quickInput').value='';
  render();
  toast('اتسجل: '+item.name+' · '+fmt(item.amount)+' ج.م');
}

$('#quickForm').addEventListener('submit',function(e){e.preventDefault();quickParseAndPreview();});
$('#quickMic').addEventListener('click',function(){
  startDictation(this,function(text){
    $('#quickInput').value=text;
    quickParseAndPreview();
  },'#quickInput');
});
$('#nameMic').addEventListener('click',function(){
  startDictation(this,function(text){
    var v=$('#fName').value.trim();
    $('#fName').value=(v?v+' ':'')+text;
    validate();
  },'#fName');
});
$('#quickSave').addEventListener('click',saveParsed);
$('#quickEdit').addEventListener('click',function(){
  if(!parsedItem)return;
  var p=parsedItem;
  closeSheets();
  setTimeout(function(){
    openItem(null);
    $('#fName').value=p.name;
    if(p.hasAmount)$('#fAmount').value=String(p.amount);
    $('#fDate').value=p.date;
    syncDateRead();
    setCat(p.cat);
    validate();
    if(!p.hasAmount)$('#fAmount').focus();
  },330);
});
refreshMicHint();

/* ---------------- boot ---------------- */
buildCats();
load();
materialize();
render();
if('serviceWorker' in navigator){
  window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});
}
})();
