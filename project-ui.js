/* UI illustrations explain the projects; recorded results remain in their evidence files. */
(() => {
  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function cleanup() {
    timers.forEach(clearTimeout); timers = [];
    document.querySelectorAll('#drawer video').forEach(video => video.pause());
  }
  function summary(project) {
    if (!project.demo) return '';
    const metrics = `<dl class="project-metrics">${project.metrics.map(([value,label]) => `<div><dt>${escape(value)}</dt><dd>${escape(label)}</dd></div>`).join('')}</dl>`;
    if (project.demo === 'atomic') return metrics + `<section class="project-sim" aria-label="Stack and queue illustration"><h3>TRY THE IDEA</h3><p class="sim-note">Illustration of stack and queue operations. This does not execute the C benchmark.</p><div class="sim-channels"><div><span class="sim-label">STACK / LIFO</span><div class="sim-blocks stack" id="sim-stack" aria-label="Stack contents"></div><div class="sim-buttons"><button type="button" data-op="push">Push</button><button type="button" data-op="pop">Pop</button></div></div><div><span class="sim-label">QUEUE / FIFO</span><div class="sim-blocks queue" id="sim-queue" aria-label="Queue contents"></div><div class="sim-buttons"><button type="button" data-op="enqueue">Enqueue</button><button type="button" data-op="dequeue">Dequeue</button></div></div></div><p class="sim-status" role="status" aria-live="polite">Last in, first out. First in, first out. Try both.</p><div class="sim-buttons"><button type="button" data-op="reset">Reset illustration</button></div></section>`;
    return metrics + `<section class="project-sim" aria-label="Wearable LED illustration"><h3>EIGHT PIXELS / ONE COUNTDOWN</h3><p class="sim-note">A small illustration of the wearable’s feedback, separate from the recorded demo below.</p><div class="led-demo" aria-hidden="true">${Array.from({length:8},()=>'<span></span>').join('')}</div><div class="sim-buttons"><button type="button" id="led-countdown">Run countdown</button></div><p class="sim-status" role="status" aria-live="polite">Eight feedback pixels, mounted on the enclosure.</p></section>`;
  }
  function evidence(project) {
    if (!project.media) return '';
    return `<div class="project-evidence"><h3>FROM THE ACTUAL PROJECT</h3>${project.video ? `<figure><video controls playsinline preload="none" poster="${project.video.poster}" aria-label="Deep Sleep final team demonstration"><source src="${project.video.src}" type="video/mp4">Your browser cannot play this video. <a href="${project.video.src}">Download the demonstration</a>.</video><figcaption>${escape(project.video.caption)}</figcaption></figure>` : ''}${project.media.map(item=>`<figure><a href="${item.src}" target="_blank" rel="noopener noreferrer" aria-label="Open full-size image: ${escape(item.alt)}"><img src="${item.src}" alt="${escape(item.alt)}" loading="lazy"></a><figcaption>${escape(item.caption)}</figcaption></figure>`).join('')}<div class="project-downloads">${project.links.map(([url,label])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${escape(label)}</a>`).join('')}</div></div>`;
  }
  function mount(project) {
    if (project.demo === 'atomic') {
      let stack=[1,2,3],queue=[1,2,3],nextStack=4,nextQueue=4;
      const status=document.querySelector('.sim-status');
      function paint() {
        for (const [id,values] of [['sim-stack',stack],['sim-queue',queue]]) {
          const el=document.getElementById(id);
          el.innerHTML=values.map(value=>`<span class="sim-block">${value}</span>`).join('');
          el.setAttribute('aria-label',`${id==='sim-stack'?'Stack bottom to top':'Queue front to back'}: ${values.join(', ')||'empty'}`);
        }
        document.querySelector('[data-op="push"]').disabled=stack.length>=4;
        document.querySelector('[data-op="pop"]').disabled=!stack.length;
        document.querySelector('[data-op="enqueue"]').disabled=queue.length>=4;
        document.querySelector('[data-op="dequeue"]').disabled=!queue.length;
      }
      document.querySelectorAll('[data-op]').forEach(button=>button.addEventListener('click',()=>{
        const op=button.dataset.op;let value;
        if(op==='push' && stack.length<4){value=nextStack++;stack.push(value);status.textContent=`Pushed ${value}. It is now at the top of the stack.`;}
        if(op==='pop' && stack.length){value=stack.pop();status.textContent=`Popped ${value}, the most recently pushed value.`;}
        if(op==='enqueue' && queue.length<4){value=nextQueue++;queue.push(value);status.textContent=`Enqueued ${value} at the back of the queue.`;}
        if(op==='dequeue' && queue.length){value=queue.shift();status.textContent=`Dequeued ${value}, the oldest value at the front.`;}
        if(op==='reset'){stack=[1,2,3];queue=[1,2,3];nextStack=4;nextQueue=4;status.textContent='Reset. Stack top is 3; queue front is 1.';}
        paint();window.benchScene?.play('atomic',op);
      }));paint();
    }
    if(project.demo==='deepsleep') {
      const button=document.getElementById('led-countdown'),status=document.querySelector('.sim-status');
      const leds=[...document.querySelectorAll('.led-demo span')];
      button.addEventListener('click',()=>{
        cleanup();window.benchScene?.play('deepsleep');
        leds.forEach(el=>el.className='lit');
        if(reduced()){leds.forEach(el=>el.className='complete');status.textContent='Countdown complete. Ready to play.';return;}
        button.disabled=true;status.textContent='Countdown started: 8.';
        for(let i=0;i<8;i++)later(()=>{leds[i].className='';status.textContent=`Countdown: ${7-i}.`;},(i+1)*450);
        later(()=>{leds.forEach(el=>el.className='complete');status.textContent='Ready to play. The recorded demonstration is below.';button.disabled=false;},3900);
      });
    }
  }
  window.workbenchProjects={summary,evidence,mount,cleanup};
})();
