import {BASE,PRESETS,calculate,setActual,simulate} from './engine.mjs';
const $=id=>document.getElementById(id);
const fmt=(v,d=2)=>Number.isFinite(v)?v.toLocaleString('pl-PL',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
const time=v=>Number.isFinite(v)?v.toLocaleString('pl-PL',{maximumFractionDigits:2}):'—';
const pct=v=>v===null?'—':`${fmt(v*100)}%`;
const names={A:'Dostępność',P:'Wydajność',Q:'Jakość',OEE:'OEE'};
let state={...BASE}, reference={...BASE}, history=[], lastEvent=null, toastTimer, liveTimer;
const fields=['planned','run','total','good','ideal'];

function announce(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,4500);}
function markCustom(){ $('preset').value='custom'; }
function render(){
  const m=calculate(state), b=calculate(reference);
  for(const key of fields){
    const input=$(key), range=$(`${key}-range`);
    if(document.activeElement!==input) input.value=Number.isFinite(state[key])?state[key]:'';
    input.setAttribute('aria-invalid',String(m.errors.some(e=>e.field===key)));
    if(key==='planned') range.max=Math.max(720,state.planned||0);
    if(key==='run') range.max=Math.max(1,state.planned||480,state.run||0);
    if(key==='total') range.max=Math.max(20000,state.ideal*(state.run||480)||0,state.total||0);
    if(key==='good') range.max=Math.max(1,state.total||1,state.good||0);
    if(key==='ideal') range.max=Math.max(100,state.ideal||0);
    range.value=Number.isFinite(state[key])?state[key]:0;
  }
  const speedDisabled=m.errors.length>0 || state.run===0;
  $('actual').disabled=speedDisabled;$('actual-range').disabled=speedDisabled;
  if(document.activeElement!==$('actual')) $('actual').value=m.actual===null?'':Number(m.actual.toFixed(4));
  $('actual-range').max=Math.max(100,state.ideal||0,m.actual||0);$('actual-range').value=m.actual??0;
  const details={A:`${time(state.run)} / ${time(state.planned)} min`,P:`${fmt(m.actual)} / ${fmt(state.ideal)} szt./min`,Q:`${fmt(state.good,0)} / ${fmt(state.total,0)} szt.`,OEE:m.OEE===null?'Sprawdź dane wejściowe':m.Q===null?'Brak produkcji · wzór bezpośredni':'Efektywność całkowita'};
  for(const key of ['A','P','Q','OEE']){
    $('sticky-'+key).textContent=pct(m[key]);
    $("value-"+key).replaceChildren(document.createTextNode(m[key]===null?'—':fmt(m[key]*100)));
    if(m[key]!==null){const unit=document.createElement('span');unit.textContent='%';$('value-'+key).append(unit);}
    $('bar-'+key).style.width=`${Math.max(0,Math.min(100,(m[key]??0)*100))}%`;
    $('detail-'+key).textContent=details[key];
    const delta=m[key]===null||b[key]===null?null:(m[key]-b[key])*100;
    $('delta-'+key).classList.toggle('down',delta!==null&&delta<-.005);
    $('delta-'+key).textContent=delta===null?'Brak porównania':Math.abs(delta)<.005?'Bez zmian względem odniesienia':`${delta>0?'+':''}${fmt(delta)} p.p. względem odniesienia`;
  }
  const messages=[...m.errors.map(e=>e.text),...m.warnings];
  if(!m.errors.length && m.Q===null) messages.push('Brak wyprodukowanych sztuk: Q jest nieokreślone. Przy zerowym czasie pracy P też jest nieokreślone. OEE = 0% ze wzoru bezpośredniego.');
  $('validation').hidden=messages.length===0;
  $('validation').replaceChildren(...messages.map(msg=>{const p=document.createElement('p');p.textContent=msg;return p;}));
  $('planned-badge').textContent=`${time(state.planned)} min`;
  const segments=[['productive','Efektywna produkcja','#2c7053'],['availability','Strata dostępności (A)','#d5ab63'],['performance','Strata wydajności (P)','#6aa8b9'],['quality','Strata jakości (Q)','#ac94c0']];
  $('time-strip').replaceChildren();$('loss-legend').replaceChildren();
  if(m.losses){
    const desc=[];
    for(const [key,label,color] of segments){
      const value=m.losses[key], percent=value/state.planned*100;
      const block=document.createElement('span');block.style.width=`${percent}%`;block.style.background=color;block.title=`${label}: ${fmt(value,1)} min`;$('time-strip').append(block);
      const row=document.createElement('div');row.className='legend-item';
      const dot=document.createElement('i');dot.className='legend-dot';dot.style.background=color;
      const title=document.createElement('span');title.textContent=label;
      const number=document.createElement('strong');number.textContent=`${fmt(value,1)} min`;
      const share=document.createElement('em');share.textContent=`${fmt(percent,1)}%`;number.append(share);
      row.append(dot,title,number);$('loss-legend').append(row);desc.push(`${label}: ${fmt(value,1)} minut`);
    }
    $('time-strip').setAttribute('aria-label',desc.join('; '));
  }else{
    $('loss-legend').textContent='Podział czasu pojawi się po poprawieniu danych.';
    $('time-strip').setAttribute('aria-label','Podział niedostępny: sprawdź dane.');
  }
  const ranked=['A','P','Q'].filter(k=>m[k]!==null).sort((a,b)=>m[a]-m[b]);
  const lowest=ranked[0];
  const insight={A:['Najniższa jest dostępność.','Sprawdź przyczyny i długość zatrzymań. Sam wynik nie wyznacza jeszcze priorytetu.'],P:['Najniższa jest wydajność.','Sprawdź mikroprzestoje, warunki pracy i realność prędkości idealnej. Oceń także przepustowość całej linii.'],Q:['Najniższa jest jakość.','Sprawdź rodzaje wad, moment ich powstawania i warunki procesu. Poszukaj przyczyn, zanim zmienisz tempo.']};
  if(m.errors.length||m.warnings.length){$('insight-title').textContent='Zacznij od spójnych danych.';$('insight-text').textContent='Porównanie wskaźników ma sens po wyjaśnieniu błędów pomiaru i jednostek.';}
  else if(m.Q===null){$('insight-title').textContent='Najpierw zapytaj: dlaczego brak produkcji?';$('insight-text').textContent='Przy braku sztuk nie ocenimy jakości. Sprawdź plan, gotowość maszyny i dostępność materiału.';}
  else if(ranked.every(k=>Math.abs(m[k]-1)<1e-10)){$('insight-title').textContent='Pełny potencjał w tym modelu.';$('insight-text').textContent='A, P i Q wynoszą 100%. Dodaj stratę, aby zobaczyć, jak zmienia się wynik.';}
  else{
    const tied=ranked.filter(k=>Math.abs(m[k]-m[lowest])<.00005);
    $('insight-title').textContent=tied.length>1?`Najniższe wyniki: ${tied.join(' i ')}.`:insight[lowest][0];
    $('insight-text').textContent=tied.length>1?'Podobne wartości nie oznaczają tych samych przyczyn. Porównaj źródła strat i realny efekt możliwych działań.':insight[lowest][1];
  }
  $('exercise-context').textContent=m.errors.length||m.warnings.length?'Obecne dane wymagają sprawdzenia. To też ważny punkt wyjścia do analizy.':`Bieżący wynik: A = ${pct(m.A)}, P = ${pct(m.P)}, Q = ${pct(m.Q)}. ${m.Q===null?'Nie wszystkie wskaźniki są określone.':'Jaki powinien być pierwszy krok zespołu?'} Uzasadnijcie wybór.`;
  $('formula-A').textContent=`${fmt(state.run)} / ${fmt(state.planned)} × 100% = ${pct(m.A)}`;
  $('formula-P').textContent=`${fmt(state.total,0)} / (${fmt(state.run)} × ${fmt(state.ideal)}) × 100% = ${pct(m.P)}`;
  $('formula-Q').textContent=`${fmt(state.good,0)} / ${fmt(state.total,0)} × 100% = ${pct(m.Q)}`;
  $('formula-OEE').textContent=m.OEE===null?'Sprawdź dane.':m.P===null||m.Q===null?`${fmt(state.good,0)} / (${fmt(state.planned)} × ${fmt(state.ideal)}) × 100% = ${pct(m.OEE)}`:`${fmt(m.A,4)} × ${fmt(m.P,4)} × ${fmt(m.Q,4)} × 100% ≈ ${pct(m.OEE)}`;
  $('undo').disabled=history.length===0;
  $('reference').disabled=m.errors.length>0||m.warnings.length>0;
  if(lastEvent) renderComparison(lastEvent);
  clearTimeout(liveTimer);liveTimer=setTimeout(()=>$('live-summary').textContent=m.errors.length?messages.join(' '):`Wyniki: dostępność ${pct(m.A)}, wydajność ${pct(m.P)}, jakość ${pct(m.Q)}, OEE ${pct(m.OEE)}.`,650);
}

function renderComparison(e){
  $('history-panel').hidden=false;$('history-count').textContent=`Ostatnie zdarzenie · ${e.title}`;
  const a=calculate(e.before),b=calculate(e.after);$('comparison-body').replaceChildren();
  for(const key of ['A','P','Q','OEE']){
    const tr=document.createElement('tr'),d=a[key]===null||b[key]===null?null:(b[key]-a[key])*100;
    for(const [i,t] of [names[key],pct(a[key]),pct(b[key]),d===null?'nieokreślona':`${d>0?'+':''}${fmt(d)} p.p.`].entries()){
      const td=document.createElement('td');td.textContent=t;if(i===3&&d<-.005)td.className='negative';tr.append(td);
    }$('comparison-body').append(tr);
  }
}
function clearComparison(){lastEvent=null;$('history-panel').hidden=true;$('scenario-result').querySelector('strong').textContent='Dane gotowe do kolejnego eksperymentu.';$('scenario-result').querySelector('p').textContent='Dodaj zdarzenie, aby porównać bieżące dane przed i po stracie.';}
for(const key of fields){
  for(const id of [key,key+'-range']) $(id).addEventListener('input',e=>{
    state[key]=e.target.value===''?NaN:Number(e.target.value);history=[];clearComparison();markCustom();
    $('input-note').textContent=key==='run'?'Ręczna zmiana czasu pracy zachowuje liczniki sztuk: zmienia się też obliczona prędkość i P. Scenariusz postoju automatycznie przelicza produkcję.':key==='total'?'Zmiana łącznej produkcji zachowuje liczbę dobrych sztuk. Sprawdź ich zgodność. Prędkość rzeczywista jest obliczana na nowo.':'Zmiana prędkości rzeczywistej przelicza liczbę sztuk, zachowując udział dobrych. Sztuki zaokrąglamy do liczb całkowitych.';
    render();
  });
}
for(const id of ['actual','actual-range']) $(id).addEventListener('input',e=>{
  const speed=e.target.value===''?NaN:Number(e.target.value);
  if(!Number.isFinite(speed)||speed<0){$(id).setAttribute('aria-invalid','true');$('validation').hidden=false;$('validation').textContent='Prędkość rzeczywista musi być nieujemną liczbą. Ostatnie poprawne dane nie zostały zmienione.';return;}
  $('actual').setAttribute('aria-invalid','false');state=setActual(state,speed);history=[];clearComparison();markCustom();render();
});
$('actual').addEventListener('change',()=>{$('actual').setAttribute('aria-invalid','false');render();});
function loadPreset(key){state={...PRESETS[key]};reference={...state};history=[];clearComparison();$('preset').value=key;$('reference-caption').textContent='Zmiany porównujemy z wczytanym przykładem.';$('scenario-result').querySelector('strong').textContent='Każda strata ma swoją historię.';$('scenario-result').querySelector('p').textContent='Wybierz zdarzenie powyżej. Zobaczysz porównanie przed i po oraz wyjaśnienie zmiany.';render();}
$('preset').addEventListener('change',e=>loadPreset(e.target.value));
$('reset').addEventListener('click',()=>{loadPreset('example');announce('Przywrócono przykład: OEE 77,19%.');});
$('reference').addEventListener('click',()=>{reference={...state};$('reference-caption').textContent='Punkt odniesienia: bieżące dane w chwili zapisania.';render();announce('Ustawiono nowy punkt odniesienia.');});
const scenarioNames={material:'Brak materiału',stop:'Postój maszyny',speed:'Wolniejsza praca',quality:'Więcej braków'};
document.querySelectorAll('[data-scenario]').forEach(button=>button.addEventListener('click',()=>{
  const type=button.dataset.scenario,amount=Number($(type+'-amount').value),before={...state};
  try{
    const result=simulate(state,type,amount);state=result.state;
    const e={before,after:{...state},title:scenarioNames[type]};history.push(e);lastEvent=e;markCustom();render();
    const m1=calculate(before),m2=calculate(state),oeeChange=(m2.OEE-m1.OEE)*100;
    let explanation;
    if(type==='material'||type==='stop') explanation=`Odjęto ${fmt(result.used,1)} min od czasu pracy; plan pozostał bez zmian. Spada A. Liczby sztuk zmniejszają się proporcjonalnie, więc P i Q pozostają zbliżone (możliwe różnice zaokrągleń). ${state.run===0?'Przy pełnym postoju P i Q są nieokreślone.':''}`;
    if(type==='speed') explanation=`Prędkość rzeczywista spadła o ${fmt(result.used,1)}% względem bieżącej. Spada P, a A pozostaje bez zmian. Liczba dobrych sztuk zachowuje zbliżony udział w produkcji. Procent spadku prędkości nie jest spadkiem P o tyle samo punktów procentowych.`;
    if(type==='quality') explanation=`Udział dobrych sztuk spadł o ${fmt(result.used,2)} p.p. Spada Q. Czas pracy, prędkość i łączna liczba sztuk nie zmieniają się, więc A i P pozostają bez zmian.`;
    $('scenario-result').querySelector('strong').textContent=`${scenarioNames[type]} · OEE ${pct(m1.OEE)} → ${pct(m2.OEE)} (${oeeChange>0?'+':''}${fmt(oeeChange)} p.p.)`;
    $('scenario-result').querySelector('p').textContent=explanation;
    announce(`${scenarioNames[type]}: OEE ${pct(m2.OEE)}. Porównanie i wyjaśnienie poniżej scenariuszy.`);
  }catch(error){announce(error.message);}
}));
$('undo').addEventListener('click',()=>{
  if(!history.length)return;const e=history.pop();state={...e.before};lastEvent=history.at(-1)??null;markCustom();render();
  if(!lastEvent)$('history-panel').hidden=true;
  $('scenario-result').querySelector('strong').textContent=`Cofnięto: ${e.title}`;
  $('scenario-result').querySelector('p').textContent=`Przywrócono dane sprzed zdarzenia. OEE wynosi ${pct(calculate(state).OEE)}. Możesz wypróbować inną stratę.`;announce('Cofnięto ostatnią stratę.');
});
$('reveal').addEventListener('click',()=>{const show=$('exercise-answer').hidden;$('exercise-answer').hidden=!show;$('reveal').setAttribute('aria-expanded',String(show));$('reveal').firstChild.textContent=show?'Ukryj tropy do dyskusji':'Pokaż tropy do dyskusji';});
$('formulas-toggle').addEventListener('click',()=>{const show=document.body.classList.toggle('show-formulas');$('formulas-toggle').setAttribute('aria-pressed',String(show));$('formulas-toggle').textContent=show?'Ukryj podstawienie danych':'Pokaż podstawienie danych';});
$('projector').addEventListener('click',()=>{const on=document.body.classList.toggle('projector');$('projector').setAttribute('aria-pressed',String(on));$('projector').lastChild.textContent=on?' Zakończ tryb projektora':'Tryb projektora';announce(on?'Tryb projektora: większe liczby i opisy.':'Przywrócono standardowy widok.');});
const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){document.querySelectorAll('.nav-link').forEach(a=>{const active=a.getAttribute('href')==='#'+e.target.id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}},{rootMargin:'-5% 0px -65% 0px',threshold:0});
document.querySelectorAll('main>.section').forEach(el=>observer.observe(el));
const metricsObserver=new IntersectionObserver(entries=>{for(const entry of entries)$('sticky-results').hidden=entry.isIntersecting||entry.boundingClientRect.bottom>0;},{threshold:0});
metricsObserver.observe(document.querySelector('.metrics'));
render();
