export const BASE = Object.freeze({ planned:480, run:420, total:15600, good:14820, ideal:40 });
export const PRESETS = {
  example: { ...BASE },
  perfect: { planned:480, run:480, total:19200, good:19200, ideal:40 },
  quality: { ...BASE, good:15600 },
  stopped: { planned:480, run:0, total:0, good:0, ideal:40 }
};

export function calculate(s) {
  const errors = [];
  const labels = {planned:'Czas planowany',run:'Czas pracy',total:'Liczba wyprodukowanych sztuk',good:'Liczba dobrych sztuk',ideal:'Prędkość idealna'};
  for (const key of Object.keys(labels)) {
    if (!Number.isFinite(s[key])) errors.push({field:key,text:`${labels[key]}: wpisz liczbę.`});
  }
  if (Number.isFinite(s.planned) && s.planned <= 0) errors.push({field:'planned',text:'Czas planowany musi być większy od zera.'});
  if (s.run < 0) errors.push({field:'run',text:'Czas pracy nie może być ujemny.'});
  if (s.run > s.planned) errors.push({field:'run',text:'Czas pracy nie może przekraczać czasu planowanego.'});
  if (Number.isFinite(s.ideal) && s.ideal <= 0) errors.push({field:'ideal',text:'Prędkość idealna musi być większa od zera.'});
  for (const key of ['total','good']) {
    if (Number.isFinite(s[key]) && (!Number.isSafeInteger(s[key]) || s[key]<0)) errors.push({field:key,text:`${labels[key]} musi być nieujemną, bezpieczną liczbą całkowitą.`});
  }
  if (s.good > s.total) errors.push({field:'good',text:'Dobrych sztuk nie może być więcej niż wszystkich wyprodukowanych.'});
  if (s.run === 0 && s.total > 0) errors.push({field:'total',text:'Produkcja przy zerowym czasie pracy jest niespójna. Popraw czas lub liczbę sztuk.'});
  if (errors.length) return {errors,warnings:[],A:null,P:null,Q:null,OEE:null,actual:null,losses:null};
  const actual = s.run > 0 ? s.total/s.run : null;
  const A = s.run/s.planned;
  const P = actual === null ? null : actual/s.ideal;
  const Q = s.total > 0 ? s.good/s.total : null;
  const OEE = s.good/(s.ideal*s.planned);
  const warnings = P !== null && P > 1+1e-10 ? ['P przekracza 100%. Sprawdź prędkość idealną, jednostki, liczniki i czas. Wynik pozostawiono bez obcinania.'] : [];
  return {errors,warnings,A,P,Q,OEE,actual,losses: warnings.length ? null : {
    availability:s.planned-s.run,
    performance:Math.max(0,s.run-s.total/s.ideal),
    quality:(s.total-s.good)/s.ideal,
    productive:s.good/s.ideal
  }};
}

export function setActual(s, speed) {
  const q = s.total > 0 ? s.good/s.total : 1;
  const total = Math.round(s.run*speed);
  return {...s,total,good:Math.round(total*q)};
}

export function simulate(s, type, amount) {
  const m = calculate(s);
  if (m.errors.length || m.warnings.length) throw new Error('Najpierw popraw dane wejściowe.');
  if (!Number.isFinite(amount) || amount <= 0) throw new Error('Wpisz dodatnią wielkość straty.');
  if (type === 'material' || type === 'stop') {
    if (s.run === 0) throw new Error('Maszyna już stoi. Wczytaj przykład lub zwiększ czas pracy.');
    const minutes = Math.min(amount,s.run);
    const run = Math.max(0,s.run-minutes);
    const total = Math.round(m.actual*run);
    const good = Math.round(total*(m.Q ?? 1));
    return {state:{...s,run,total,good},used:minutes};
  }
  if (type === 'speed') {
    if (amount > 100) throw new Error('Spadek prędkości nie może przekroczyć 100%.');
    if (!m.actual) throw new Error('Brak produkcji do spowolnienia. Wczytaj przykład.');
    return {state:setActual(s,m.actual*(1-amount/100)),used:amount};
  }
  if (type === 'quality') {
    if (amount > 100) throw new Error('Spadek jakości nie może przekroczyć 100 p.p.');
    if (s.total === 0 || s.good === 0) throw new Error('Brak dobrych sztuk do zmiany. Wczytaj przykład.');
    const q = Math.max(0,m.Q-amount/100);
    return {state:{...s,good:Math.round(s.total*q)},used:(m.Q-q)*100};
  }
  throw new Error('Nieznany rodzaj straty.');
}
