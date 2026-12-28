import assert from 'node:assert/strict';
import {createServer} from 'vite';
import * as alpha from '@coderline/alphatab';

const server = await createServer({configFile:false,server:{middlewareMode:true,ws:false,hmr:false,watch:null},appType:'custom'});
try {
  const c = await server.ssrLoadModule('/src/content/curriculum.ts');
  const unit = c.getUnitById('unit-04-jingle-bells');
  assert.equal(c.getUnitTodos(unit).length,6);
  assert.equal(c.getUnitProgress(unit,{}).optionalTotal,1);
  assert.equal(c.getLibrarySongs().find(s=>s.unitId===unit.id).versions.length,3);
  const sources = new Set();
  for (const page of unit.nodes.flatMap(n=>n.pages)) {
    sources.add(page.tex);
    for (const clip of page.studio.clips??[]) {
      sources.add(clip.tex);
      if (clip.band) sources.add(clip.band);
    }
  }
  for (const source of [...sources]) sources.add(source.replace(/txt "[1-5/]+"/g,'').replace(/\{\s*\}/g,''));
  for (const source of sources) {
    const settings = new alpha.Settings();
    settings.core.engine='svg';
    settings.core.enableLazyLoading=false;
    const importer=new alpha.importer.AlphaTexImporter();
    importer.initFromString(source,settings);
    const score=importer.readScore();
    for(const list of [importer.lexerDiagnostics,importer.parserDiagnostics,importer.semanticDiagnostics])
      assert.equal(list?.length??0,0);
    for (const t of score.tracks) {
      for (const b of t.staves[0].bars) assert.equal(b.voices[0].beats.reduce((n,x)=>n+x.playbackDuration,0),3840);
    }
    if(score.tracks.length===7) assert.deepEqual(score.tracks.map(t=>t.playbackInfo.program),[0,0,32,26,66,0,112]);
    const renderer=new alpha.rendering.ScoreRenderer(settings);
    renderer.width=810;
    let svg='';
    renderer.partialRenderFinished.on(e=>svg+=e.renderResult);
    renderer.renderScore(score,score.tracks.length>1?[0,1]:[0]);
    assert(svg.includes('<svg')&&!svg.includes('NaN'));
  }
  console.log('Passed:',sources.size,'scores and variations, 6 core tasks, 1 elective, 3 library versions');
} finally {await server.close()}
