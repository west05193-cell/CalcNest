(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const currency = $('loan-currency');
  const symbols = {USD:'$',BDT:'৳',EUR:'€',GBP:'£',INR:'₹',CAD:'CA$',AUD:'A$'};
  const money = (value, code) => new Intl.NumberFormat(undefined, {style:'currency',currency:code,maximumFractionDigits:2}).format(value);

  function calculateLoan() {
    const principal = Number($('loan-amount').value);
    const annualRate = Number($('loan-rate').value);
    const years = Number($('loan-years').value);
    if (!(principal > 0) || !(annualRate >= 0) || !(years > 0) || !Number.isFinite(principal + annualRate + years)) return;
    const months = Math.round(years * 12);
    const rate = annualRate / 1200;
    const monthly = rate === 0 ? principal / months : principal * rate / (1 - Math.pow(1 + rate, -months));
    const total = monthly * months;
    const interest = total - principal;
    const code = currency.value;
    $('monthly-payment').textContent = money(monthly, code);
    $('total-principal').textContent = money(principal, code);
    $('total-interest').textContent = money(interest, code);
    $('total-payment').textContent = money(total, code);
    const principalPct = total > 0 ? principal / total * 100 : 100;
    $('principal-bar').style.width = principalPct + '%';
    $('interest-bar').style.width = (100 - principalPct) + '%';
    $('loan-summary').textContent = months.toLocaleString() + ' monthly payments over ' + (months / 12).toLocaleString(undefined,{maximumFractionDigits:1}) + ' years.';
  }
  $('loan-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const data = {amount:Number($('loan-amount').value), rate:Number($('loan-rate').value), years:Number($('loan-years').value), currency:currency.value};
    if (!(data.amount > 0) || !(data.rate >= 0) || !(data.years > 0) || !Number.isFinite(data.amount + data.rate + data.years)) return;
    sessionStorage.setItem('calcnest-result', JSON.stringify(data));
    window.location.href = 'results.html?type=loan';
  });
  ['loan-amount','loan-rate','loan-years'].forEach(id => $(id).addEventListener('input', calculateLoan));
  currency.addEventListener('change', () => { $('currency-symbol').textContent = symbols[currency.value] || currency.value; calculateLoan(); });

  let unit = 'metric';
  document.querySelectorAll('.unit-button').forEach(button => button.addEventListener('click', () => {
    unit = button.dataset.unit;
    document.querySelectorAll('.unit-button').forEach(item => {const active = item === button; item.classList.toggle('active',active); item.setAttribute('aria-pressed',String(active));});
    $('metric-fields').hidden = unit !== 'metric';
    $('imperial-fields').hidden = unit !== 'imperial';
    calculateBmi();
  }));
  function calculateBmi() {
    let heightM, weightKg;
    if (unit === 'metric') {
      heightM = Number($('height-cm').value) / 100;
      weightKg = Number($('weight-kg').value);
    } else {
      heightM = (Number($('height-ft').value) * 12 + Number($('height-in').value)) * 0.0254;
      weightKg = Number($('weight-lb').value) * 0.45359237;
    }
    if (!(heightM > 0) || !(weightKg > 0) || !Number.isFinite(heightM + weightKg)) return;
    const bmi = weightKg / (heightM * heightM);
    let category, color;
    if (bmi < 18.5) {category = 'Underweight'; color = '#356fc1';}
    else if (bmi < 25) {category = 'Normal weight'; color = '#147b59';}
    else if (bmi < 30) {category = 'Overweight'; color = '#a66b16';}
    else {category = 'Obesity'; color = '#b84c4c';}
    $('bmi-number').textContent = bmi.toFixed(1);
    $('bmi-category').textContent = category;
    $('bmi-category').style.color = color;
    $('bmi-category').style.background = bmi < 18.5 ? '#e5efff' : bmi < 25 ? '#dff5ec' : bmi < 30 ? '#fff1d8' : '#ffe5e4';
    const minKg = 18.5 * heightM * heightM;
    const maxKg = 24.9 * heightM * heightM;
    $('healthy-range').textContent = unit === 'metric'
      ? minKg.toFixed(1) + '–' + maxKg.toFixed(1) + ' kg'
      : (minKg / 0.45359237).toFixed(1) + '–' + (maxKg / 0.45359237).toFixed(1) + ' lb';
    const marker = Math.max(0, Math.min(100, (bmi / 40) * 100));
    $('bmi-marker').style.left = marker + '%';
    $('bmi-note').textContent = 'For adults aged 20 and over, a BMI of 18.5–24.9 is generally considered the healthy range.';
  }
  $('bmi-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const data = unit === 'metric'
      ? {unit, height:Number($('height-cm').value), weight:Number($('weight-kg').value)}
      : {unit, feet:Number($('height-ft').value), inches:Number($('height-in').value), weight:Number($('weight-lb').value)};
    const heightOk = unit === 'metric' ? data.height > 0 : (data.feet * 12 + data.inches) > 0;
    if (!heightOk || !(data.weight > 0) || !Number.isFinite(data.weight)) return;
    sessionStorage.setItem('calcnest-result', JSON.stringify(data));
    window.location.href = 'results.html?type=bmi';
  });
  ['height-cm','weight-kg','height-ft','height-in','weight-lb'].forEach(id => $(id).addEventListener('input', calculateBmi));
  const TRACKER_KEY='calcnest-history-v1';
  function readHistory(){try{const x=JSON.parse(localStorage.getItem(TRACKER_KEY)||'{}');return {loan:Array.isArray(x.loan)?x.loan:[],bmi:Array.isArray(x.bmi)?x.bmi:[]};}catch(_){return {loan:[],bmi:[]};}}
  function renderTracker(){const d=readHistory();$('loan-history-count').textContent=d.loan.length;$('bmi-history-count').textContent=d.bmi.length;const render=(id,items,label)=>{const node=$(id);node.innerHTML=items.length?items.slice(0,8).map(x=>'<div class="tracker-entry"><span>'+x.summary+'</span><time>'+new Date(x.at).toLocaleString()+'</time></div>').join(''):'<p>No '+label+' history yet.</p>';};render('loan-history-list',d.loan,'loan');render('bmi-history-list',d.bmi,'BMI');}
  $('clear-tracker').addEventListener('click',()=>{localStorage.removeItem(TRACKER_KEY);renderTracker();});
  $('year').textContent = new Date().getFullYear();
  renderTracker();
  window.addEventListener('load',()=>setTimeout(()=>$('app-loader').classList.add('loader-hidden'),300));
  calculateLoan();
  calculateBmi();
})();