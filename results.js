(() => {
'use strict';
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const type=params.get('type');
const raw=sessionStorage.getItem('calcnest-result');
const money=(n,c)=>new Intl.NumberFormat(undefined,{style:'currency',currency:c,maximumFractionDigits:2}).format(n);
function saveHistory(kind,summary){try{const key='calcnest-history-v1';const data=JSON.parse(localStorage.getItem(key)||'{}');data[kind]=Array.isArray(data[kind])?data[kind]:[];data[kind].unshift({at:new Date().toISOString(),summary});data[kind]=data[kind].slice(0,50);localStorage.setItem(key,JSON.stringify(data));}catch(_){}}
function tile(label,value){return '<div class="result-tile"><span>'+label+'</span><strong>'+value+'</strong></div>';}
function show(html){$('loading').hidden=true;$('output').hidden=false;$('output').innerHTML=html;$('app-loader').classList.add('loader-hidden');}
function error(){show('<div class="results-card results-hero"><h1>No result found</h1><p>Please return to the calculator and enter your details again.</p><a class="button button-primary" href="index.html">Back to CalcNest</a></div>');}
$('year').textContent=new Date().getFullYear();
setTimeout(()=>{
 if(!raw || !['loan','bmi'].includes(type)){error();return;}
 let d;try{d=JSON.parse(raw);}catch{error();return;}
 if(type==='loan'){
  const p=Number(d.amount),r=Number(d.rate)/1200,n=Math.round(Number(d.years)*12);
  if(!(p>0)||!(r>=0)||!(n>0)){error();return;}
  const monthly=r===0?p/n:p*r/(1-Math.pow(1+r,-n)),total=monthly*n,interest=total-p;
  saveHistory('loan',money(p,d.currency)+' loan · '+money(monthly,d.currency)+'/month');
  show('<div class="results-hero"><span class="eyebrow">LOAN CALCULATION COMPLETE</span><h1>Your loan results</h1><p>Estimated monthly payment</p><div class="result-big">'+money(monthly,d.currency)+'</div></div><div class="results-card"><div class="result-grid">'+tile('Loan amount',money(p,d.currency))+tile('Total interest',money(interest,d.currency))+tile('Total payment',money(total,d.currency))+tile('Number of payments',n.toLocaleString()+' months')+'</div><div class="result-bar"><span style="width:'+Math.max(0,Math.min(100,p/total*100))+'%"></span></div><p class="result-footnote">Estimate excludes taxes, fees and insurance.</p></div><div class="result-actions"><a class="button button-primary" href="index.html#loan">Calculate again</a><a class="button button-light" href="index.html">Home</a></div>');
 }else{
  let hm,w;
  if(d.unit==='metric'){hm=Number(d.height)/100;w=Number(d.weight);}
  else{hm=(Number(d.feet)*12+Number(d.inches))*0.0254;w=Number(d.weight)*0.45359237;}
  if(!(hm>0)||!(w>0)||!Number.isFinite(hm+w)){error();return;}
  const bmi=w/(hm*hm),category=bmi<18.5?'Underweight':bmi<25?'Normal weight':bmi<30?'Overweight':'Obesity',min=18.5*hm*hm,max=24.9*hm*hm;
  saveHistory('bmi','BMI '+bmi.toFixed(1)+' · '+category);
  const color=bmi<18.5?'#e5efff':bmi<25?'#dff5ec':bmi<30?'#fff1d8':'#ffe5e4';
  const range=d.unit==='metric'?min.toFixed(1)+'–'+max.toFixed(1)+' kg':(min/.45359237).toFixed(1)+'–'+(max/.45359237).toFixed(1)+' lb';
  show('<div class="results-hero"><span class="eyebrow">BMI CALCULATION COMPLETE</span><h1>Your BMI result</h1><div class="result-big">'+bmi.toFixed(1)+'</div><span class="bmi-tag" style="background:'+color+'">'+category+'</span></div><div class="results-card"><div class="result-grid">'+tile('Healthy weight range',range)+tile('Height',d.unit==='metric'?d.height+' cm':d.feet+' ft '+d.inches+' in')+tile('Weight',d.unit==='metric'?d.weight+' kg':d.weight+' lb')+tile('BMI category',category)+'</div><p class="result-footnote">For adults aged 20 and over. BMI is a screening measure, not a medical diagnosis.</p></div><div class="result-actions"><a class="button button-primary" href="index.html#bmi">Calculate again</a><a class="button button-light" href="index.html">Home</a></div>');
 }
},650);
})();