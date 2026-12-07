import test from 'node:test';
import assert from 'node:assert/strict';
import {GestureGate} from '../src/gesture-state.js';
test('a held fist emits once; an open palm allows exactly one placement',()=>{
  const gate=new GestureGate();assert.equal(gate.update('Closed_Fist',.9,0),null);assert.equal(gate.update('Closed_Fist',.9,300),'Closed_Fist');assert.equal(gate.update('Closed_Fist',.99,900),null);assert.equal(gate.update('Open_Palm',.9,1000),null);assert.equal(gate.update('Open_Palm',.9,1300),'Open_Palm');assert.equal(gate.update('Open_Palm',.9,2000),null);
});
test('brief gestures and low-confidence classifications never grab a brick',()=>{
  const gate=new GestureGate();gate.update('Closed_Fist',.9,0);assert.equal(gate.update('None',.1,100),null);gate.update('Closed_Fist',.3,500);assert.equal(gate.update('Closed_Fist',.3,1000),null);assert.equal(gate.update('Closed_Fist',.9,1100),null);assert.equal(gate.update('Closed_Fist',.9,1300),null);assert.equal(gate.update('Closed_Fist',.9,1400),'Closed_Fist');
});
test('reset clears gesture history when a camera session ends',()=>{
  const gate=new GestureGate();gate.update('Closed_Fist',.9,0);gate.update('Closed_Fist',.9,300);gate.reset();assert.equal(gate.update('Closed_Fist',.9,500),null);assert.equal(gate.update('Closed_Fist',.9,800),'Closed_Fist');
});
