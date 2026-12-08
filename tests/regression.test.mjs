import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('index.html');
for(const path of ['index.html','control.html']) test(path+' script syntax',()=>{
 for(const m of read(path).matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)){
 if(m[0].startsWith('<script type="module"')) continue;
 new vm.Script(m[1]);
 }
});
test('service worker syntax',()=>new vm.Script(read('sw.js')));
test('manifest',()=>assert.equal(JSON.parse(read('manifest.json')).display,'fullscreen'));
test('release version',()=>assert.match(JSON.parse(read('version.json')).version,/^\d+\.\d+\.\d+$/));
const weather=html.match(/condition=\$\('condition'\)\.value==='auto'\?\((.*?)\):\$\('condition'\)\.value/)[1];
const classify=new Function('code','return '+weather);
for(const [code,want] of [[0,'clear'],[3,'cloudy'],[45,'fog'],[51,'rain'],[65,'rain'],[71,'snow'],[85,'snow'],[95,'storm'],[undefined,'cloudy']])test('weather '+code,()=>assert.equal(classify(code),want));
const expr=html.match(/phase=\$\('phase'\)\.value==='auto'\?\((.*?)\):\$\('phase'\)\.value/)[1];
const phase=new Function('n','rise','set','return '+expr);
for(const [n,r,s,w] of [[930,480,950,'sunset'],[780,480,950,'afternoon'],[120,360,1200,'night'],[720,0,1440,'afternoon']])test('daylight '+[n,r,s],()=>assert.equal(phase(n,r,s),w));
