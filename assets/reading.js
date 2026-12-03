(() => {
  'use strict';
  const script = document.currentScript;
  const dataURL = new URL('reading-lenses.json', script.src);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const outlet = document.querySelector('[data-reading-outlet]');
  const query = document.getElementById('episode-search');
  const select = document.getElementById('reading-story');
  const cards = [...document.querySelectorAll('.episode-card')];
  const params = new URLSearchParams(location.search);
  const episode = document.body.dataset.episode;
  let records = [], topic = params.get('topic') || '', chosen = params.get('story') || episode || 'ep01';
  function syncURL() {
    if (episode) return;
    const u = new URL(location.href);
    for (const [key,value] of [['q',query.value.trim()],['topic',topic],['story',chosen === 'ep01' ? '' : chosen]]) {
      if (value) u.searchParams.set(key,value); else u.searchParams.delete(key);
    }
    history.replaceState(null,'',u);
  }
  function lensHTML(r) {
    const labels = [['input','研究对象',r.input],['relation','作用关系',r.relation],['output','观察读数',r.output]];
    return `<div class="lens-heading"><div><h2>${esc(r.title)}</h2><p>${esc(r.question)}</p></div>${episode ? '' : `<a class="read-story" href="${r.id}/#mechanism">阅读第 ${Number(r.id.slice(2))} 篇</a>`}</div>
      <div class="lens-flow" role="group" aria-label="选择机制关系的一个环节">${labels.map(([key,label,value],i)=>`<button type="button" class="lens-node" data-lens-step="${key}" aria-pressed="${i===1}"><span>${label}</span><strong>${esc(value)}</strong></button>${i<2?'<span class="lens-arrow" aria-hidden="true">→</span>':''}`).join('')}</div>
      <p class="lens-caption">概念示意。箭头表示作用关系，不表示效应大小或实验步骤。</p>
      <p class="lens-explanation" aria-live="polite">${esc(r.meaning)}</p>
      <div class="lens-boundary"><h3>结论到哪里为止</h3><p>${esc(r.limit)}</p><p class="lens-look">阅读时核对：${esc(r.lookFor)}</p></div>
      <details class="lens-sources"><summary>相关文献（${r.sources.length} 篇）</summary><ul>${r.sources.map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a>${s.year?` <span>(${esc(s.year)})</span>`:''}</li>`).join('')}</ul></details>`;
  }
  function renderLens(id,write=true) {
    const r=records.find(d=>d.id===id)||records[0];if(!r)return;
    chosen=r.id;if(select)select.value=r.id;outlet.innerHTML=lensHTML(r);
    outlet.querySelectorAll('[data-lens-step]').forEach(button=>button.addEventListener('click',()=>{
      outlet.querySelectorAll('[data-lens-step]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      const text={input:`研究对象是“${r.input}”。${r.question}`,relation:r.meaning,output:`研究关注“${r.output}”。${r.lookFor}`};
      outlet.querySelector('.lens-explanation').textContent=text[button.dataset.lensStep];
    }));
    if(write&&!episode)syncURL();
  }
  function filter(write=true) {
    const q=query.value.trim().toLocaleLowerCase();let count=0;
    cards.forEach(card=>{
      const r=records.find(d=>d.id===card.dataset.episode);
      const search=r?`${r.title} ${r.originalTitle} ${r.people} ${r.topic} ${r.question}`:card.textContent;
      const show=(!topic||r?.topic===topic)&&(!q||search.toLocaleLowerCase().includes(q));card.hidden=!show;if(show)count++;
    });
    document.querySelectorAll('.season-section').forEach(section=>section.hidden=![...section.querySelectorAll('.episode-card')].some(c=>!c.hidden));
    document.getElementById('reading-count').textContent=`显示 ${count} / ${cards.length} 篇`;
    document.getElementById('reading-empty').hidden=!!count;
    document.querySelectorAll('[data-reading-topic]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.readingTopic===topic)));
    if(write)syncURL();
  }
  document.querySelectorAll('a[href="#cards"]').forEach(link=>link.addEventListener('click',()=>{const d=document.querySelector('.cards-archive');if(d)d.open=true;}));
  if(location.hash==='#cards'){const d=document.querySelector('.cards-archive');if(d)d.open=true;}
  fetch(dataURL).then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).then(data=>{
    records=data;
    if(select){
      select.innerHTML=records.map(r=>`<option value="${r.id}">第 ${Number(r.id.slice(2))} 篇：${esc(r.title)}</option>`).join('');
      select.addEventListener('change',()=>renderLens(select.value));
      query.value=params.get('q')||'';
      const topics=[...new Set(records.map(r=>r.topic))];if(!topics.includes(topic))topic='';
      document.getElementById('reading-topics').innerHTML=['',...topics].map(t=>`<button type="button" data-reading-topic="${esc(t)}" aria-pressed="${t===topic}">${esc(t||'全部路线')}</button>`).join('');
      document.querySelectorAll('[data-reading-topic]').forEach(b=>b.addEventListener('click',()=>{topic=b.dataset.readingTopic;filter();}));
      query.addEventListener('input',()=>filter());
      document.querySelectorAll('[data-reading-reset]').forEach(b=>b.addEventListener('click',()=>{query.value='';topic='';filter();query.focus();}));
      filter(false);
    }
    renderLens(chosen,false);
  }).catch(()=>{
    const note=document.querySelector('[data-reading-load-note]');if(note)note.textContent='导读暂时无法加载。下方文章和原始参考资料仍可直接阅读。';
  });
})();
