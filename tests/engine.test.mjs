import test from 'node:test';
import assert from 'node:assert/strict';
import {BASE,PRESETS,calculate,simulate,setActual} from '../engine.mjs';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
test('Przykład: A 87,50%; P 92,857%; Q 95%; OEE 77,1875%',()=>{
  const m=calculate(BASE);close(m.A,.875);close(m.P,13/14);close(m.Q,.95);close(m.OEE,.771875);close(m.A*m.P*m.Q,m.OEE);
});
test('Produkcja idealna i brak wad',()=>{
  const m=calculate(PRESETS.perfect);for(const key of ['A','P','Q','OEE'])close(m[key],1);
  close(calculate(PRESETS.quality).OEE,.8125);
});
test('Przykład niezależny: 420 min planu, 373 pracy, 60 szt./min, 19271 sztuk, 18848 dobrych',()=>{
  const m=calculate({planned:420,run:373,ideal:60,total:19271,good:18848});
  close(m.A,373/420);close(m.P,19271/(373*60));close(m.Q,18848/19271);close(m.OEE,18848/25200);
});
test('Zatrzymanie i brak produkcji: wynik 0, bez dzielenia przez zero',()=>{
  const m=calculate(PRESETS.stopped);close(m.A,0);assert.equal(m.P,null);assert.equal(m.Q,null);close(m.OEE,0);
  const working=calculate({...BASE,total:0,good:0});close(working.P,0);assert.equal(working.Q,null);close(working.OEE,0);
});
test('Brak materiału i postój zmniejszają A, zachowują P/Q z dokładnością do sztuki',()=>{
  for(const type of ['material','stop']){
    const s=simulate(BASE,type,30).state,m=calculate(s),b=calculate(BASE);
    close(s.run,390);close(m.A,.8125);assert.ok(Math.abs(m.P-b.P)<=1/(s.run*s.ideal));assert.ok(Math.abs(m.Q-b.Q)<=1/s.total);
    assert.ok(m.OEE<b.OEE);
  }
  const all=simulate(BASE,'stop',900);close(all.used,420);close(calculate(all.state).OEE,0);
});
test('Spadek prędkości 10% zmniejsza P o 10% względnie; A i Q pozostają stałe',()=>{
  const m=calculate(simulate(BASE,'speed',10).state),b=calculate(BASE);close(m.A,b.A);close(m.P,b.P*.9);close(m.Q,b.Q);close(m.OEE,b.OEE*.9);
});
test('Spadek jakości o 2 p.p. zmienia wyłącznie Q i OEE',()=>{
  const m=calculate(simulate(BASE,'quality',2).state),b=calculate(BASE);close(m.A,b.A);close(m.P,b.P);close(m.Q,.93);close(m.OEE,.875*(13/14)*.93);
});
test('Ręczna zmiana prędkości przelicza sztuki i zachowuje jakość',()=>{
  const s=setActual(BASE,35);assert.equal(s.total,14700);assert.equal(s.good,13965);close(calculate(s).Q,.95);close(calculate(s).actual,35);
});
test('Niespójne i puste dane są odrzucane; P > 100% jest jawnie sygnalizowane',()=>{
  for(const patch of [{planned:0},{run:500},{good:20000},{total:-2},{total:1.5},{ideal:0},{run:NaN},{run:0}])assert.ok(calculate({...BASE,...patch}).errors.length);
  const over=calculate({...BASE,ideal:30});assert.equal(over.errors.length,0);assert.equal(over.warnings.length,1);assert.ok(over.P>1);assert.equal(over.losses,null);
});
test('Dekompozycja czasu sumuje się do planu oraz OEE jest zgodne ze wzorem skróconym',()=>{
  for(let i=1;i<=50;i++){
    const s={planned:480,run:i*8,total:i*160,good:i*152,ideal:40},m=calculate(s);
    close(Object.values(m.losses).reduce((a,b)=>a+b,0),s.planned);close(m.A*m.P*m.Q,m.OEE);close(m.losses.productive/s.planned,m.OEE);
  }
});
test('Straty kumulują się; granice 100% i błędne parametry',()=>{
  const a=simulate(BASE,'material',15).state,b=simulate(a,'stop',30).state;assert.equal(b.run,375);
  const stoppedSpeed=calculate(simulate(BASE,'speed',100).state);close(stoppedSpeed.P,0);close(stoppedSpeed.OEE,0);assert.equal(stoppedSpeed.Q,null);
  close(calculate(simulate(BASE,'quality',100).state).Q,0);
  for(const value of [NaN,-1,0])assert.throws(()=>simulate(BASE,'stop',value));
  assert.throws(()=>simulate(BASE,'speed',101));
});
