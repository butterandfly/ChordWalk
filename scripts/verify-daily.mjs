import assert from 'node:assert/strict';
import {createServer} from 'vite';
import * as a from '@coderline/alphatab';
const server=await createServer({configFile:false,server:{middlewareMode:true,ws:false,hmr:false,watch:null},appType:'custom'});
try {
  const {drills,scales,harmony,jams,dailyScore,status,recommend}=await server.ssrLoadModule('/src/content/daily.ts');
  const {formatHashRoute,parseHashRoute}=await server.ssrLoadModule('/src/utils/router.ts');
  assert.equal(formatHashRoute(parseHashRoute('#/daily')),'#/daily');
  for (const d of drills) for (const exam of [false,true]) {
    const settings=new a.Settings();
    settings.core.engine='svg';
    settings.core.enableLazyLoading=false;
    const importer=new a.importer.AlphaTexImporter();
    importer.initFromString(dailyScore(d,exam),settings);
    const score=importer.readScore();
    for(const list of [importer.lexerDiagnostics,importer.parserDiagnostics,importer.semanticDiagnostics])
      assert.equal(list?.length??0,0);
    assert.equal(score.tempo,d.bpm);
    assert.deepEqual(score.tracks.map(t=>t.playbackInfo.program),[0,0,32,26,0]);
    for(const t of score.tracks) {
      assert.equal(t.staves[0].bars.length,d.bars.length*(exam?2:1));
      for(const b of t.staves[0].bars) {
        const beats=b.voices[0].beats;
        assert.equal(beats.reduce((n,x)=>n+x.playbackDuration,0),3840);
        if(t.index>1) assert(beats.some(x=>!x.isRest));
      }
    }
    const renderer=new a.rendering.ScoreRenderer(settings);
    renderer.width=820;
    let svg='';
    renderer.partialRenderFinished.on(e=>svg+=e.renderResult);
    renderer.renderScore(score,d.id==='right'?[0]:d.id==='left'?[1]:[0,1]);
    assert(svg.includes('<svg')&&!svg.includes('NaN'));
  }
  for (const group of [scales,harmony,jams]) {
    const log={minutes:12,entries:[]};
    const [d,next]=group;
    for(const day of [1,1,2]) {
      log.entries.push({id:d.id,day,result:'pass',bpm:d.bpm});
      assert.equal(status(log,d).mastered,day===2);
    }
    assert.equal(recommend(log,group,3),next);
    assert.equal(recommend(log,group,5),d);
    assert.equal(status(log,d).due,5);
  }
  console.log('Daily: all 20 scores, tempo, band, notation, routes, progression and review passed.');
} finally {await server.close()}
