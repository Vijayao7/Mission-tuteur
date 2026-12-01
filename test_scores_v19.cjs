const assert=require('assert');const {ScoreHistory,profileKey}=require('../../output/tempo_adrien_v2/score_history.js');
const mem=new Map(),storage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};
const run=(id,score)=>({id,score,errors:1,accuracy:95,difficulty:'easy',inputMode:'mouse',completed:true});let h=new ScoreHistory(storage);
h.record('Tim',run('a',2635));let second=h.record('Tim',run('b',1934));assert.equal(second.current.number,2);assert.equal(second.best,2635);assert.equal(second.bestRun.number,1);assert.equal(h.record('Tim',run('c',2635)).bestRun.number,1);
for(let i=4;i<=56;i++)h.record('Tim',run('id'+i,1000));h=new ScoreHistory(storage);assert.equal(h.record('Tim',run('id56',1000)).bestRun.number,1);assert.equal(h.record('Tim',run('new',3000)).bestRun.number,57);
mem.set(profileKey('Legacy'),JSON.stringify({count:2,best:2635,history:[{...run('l1',2635),number:1},{...run('l2',1934),number:2}]}));let legacy=h.record('Legacy',run('l2',1934));assert.equal(legacy.count,2);assert.equal(legacy.bestRun.number,1);
mem.set(profileKey('Older'),JSON.stringify({count:60,best:9999,history:[{...run('old',1000),number:60}]}));assert.equal(h.record('Older',run('current',2000)).bestRun,null);
assert.equal(h.record('Zero',run('zero',0)).bestRun.number,1);console.log('V19: current game vs personal-record game, legacy migration, ties, long histories and unknown historical game verified.');
