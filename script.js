(()=>{
  'use strict';
  const $=(sel,root=document)=>root.querySelector(sel), $$=(sel,root=document)=>[...root.querySelectorAll(sel)];

  const html=document.documentElement;const menu=$('#menu'),search=$('#project-search'),status=$('#search-status'),clear=$('#clear-search'),empty=$('#empty-state');
  const projectEls=$$('[data-project]'),chapters=$$('.archive-section');
  const searchRecords=new Map(chapters.map(sec=>[sec,$$('[data-project]',sec).map(project=>({project,key:(project.textContent+' '+$('.archive-title',sec).textContent).toLowerCase()}))]));
  function filter(){let total=0;const query=search.value.trim().toLowerCase();for(const sec of chapters){let count=0;for(const {project,key} of searchRecords.get(sec)){const show=!query||key.includes(query);project.hidden=!show;if(show){count++;total++;}}sec.hidden=!!query&&!count;}empty.hidden=total!==0;status.textContent=query?`${total} matching record${total===1?'':'s'}.`:`Showing all ${projectEls.length} projects.`;}
  search.addEventListener('input',filter);clear.addEventListener('click',()=>{search.value='';filter();search.focus()});filter();
  $$('.navigation a').forEach(a=>a.addEventListener('click',e=>{
    const href=a.getAttribute('href');
    if(href&&href.startsWith('#')){
      const target=document.getElementById(decodeURIComponent(href.slice(1)));
      if(target){e.preventDefault();menu.open=false;history.replaceState(null,'',href);const top=target.id==='home'?0:target.getBoundingClientRect().top+window.scrollY-82;window.scrollTo({top:Math.max(0,top),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return;}
    }
    menu.open=false;
  }));document.addEventListener('pointerdown',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});
  const menuSummary=$('summary',menu);
  menu.addEventListener('keydown',e=>{
    if(!['ArrowDown','ArrowUp','Escape'].includes(e.key))return;
    if(e.key==='Escape'){e.preventDefault();menu.open=false;menuSummary.focus();return}
    const controls=[menuSummary,...$$('.menu-panel a, .menu-panel button',menu)];
    if(!menu.open){if(e.key==='ArrowDown'){e.preventDefault();menu.open=true;controls[1]?.focus()}return}
    e.preventDefault();const i=controls.indexOf(document.activeElement),dir=e.key==='ArrowDown'?1:-1;
    controls[(i+dir+controls.length)%controls.length].focus();
  });
  document.addEventListener('keydown',e=>{const focused=e.target;const typing=focused instanceof HTMLElement&&(focused.matches('input,textarea,select')||focused.isContentEditable);if(e.key==='/'&&!typing&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();search.focus()}if(e.key==='Escape'){menu.open=false;if(document.activeElement===search){if(search.value){search.value='';filter()}search.blur()}}});

  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const atlas=new Image();atlas.src='assets/void-frames.webp';const poster=new Image();poster.src='assets/void-poster.png';
  const portalCanvases=$$('.void-canvas');const ports=portalCanvases.map((el,index)=>({el,ctx:el.getContext('2d'),phase:index?7.4:0,visible:true}));
  const frameSize=336,cols=6,frameCount=24;let speed=.55,impulse=0,scrollY=window.scrollY,mouseX=0,mouseY=0,mouseTX=0,mouseTY=0,previous=0,drawElapsed=0;
  function sizeCanvas(p){const box=p.el.getBoundingClientRect(),dpr=Math.min(1.25,devicePixelRatio||1);p.w=box.width;p.h=box.height;p.el.width=Math.max(1,Math.round(box.width*dpr));p.el.height=Math.max(1,Math.round(box.height*dpr));p.ctx.setTransform(dpr,0,0,dpr,0,0);p.ctx.imageSmoothingEnabled=false}
  function size(){ports.forEach(sizeCanvas)}ports.forEach(sizeCanvas);window.addEventListener('resize',()=>size(),{passive:true});
  function drawVoid(p){const c=p.ctx,w=p.w,h=p.h;c.clearRect(0,0,w,h);if(!w||!h)return;const image=atlas.complete&&atlas.naturalWidth?atlas:null,still=poster.complete&&poster.naturalWidth?poster:null;if(!image&&!still)return;
    const frame=p.phase%frameCount,i=Math.floor(frame),j=(i+1)%frameCount,t=frame-i;
    const dim=Math.min(w,h)*.985;const cx=w*.52+mouseX*8,cy=h*.50+mouseY*6;
    const scale=1+impulse*.018;c.save();c.translate(cx,cy);c.scale(scale,scale);c.translate(-dim/2,-dim/2);
    if(image){const draw=(n,alpha)=>{c.globalAlpha=alpha;c.drawImage(image,(n%cols)*frameSize,Math.floor(n/cols)*frameSize,frameSize,frameSize,0,0,dim,dim)};draw(i,1);draw(j,t*t*(3-2*t)*.88)}else{c.drawImage(still,0,0,dim,dim)}c.restore();c.globalAlpha=1;}

    window.addEventListener('scroll',()=>{const now=window.scrollY,delta=now-scrollY;scrollY=now;if(delta>0){impulse=Math.min(1,impulse+Math.min(.12,delta/1800))}else{impulse*=.85}},{passive:true});
    window.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;mouseTX=e.clientX/innerWidth-.5;mouseTY=e.clientY/innerHeight-.5},{passive:true});
    if('IntersectionObserver' in window){const obs=new IntersectionObserver(entries=>entries.forEach(e=>{const p=ports.find(p=>p.el===e.target);if(p)p.visible=e.isIntersecting;wakeScenes()}),{rootMargin:'200px'});ports.forEach(p=>obs.observe(p.el))}
    let sceneRaf=0;
    const coarse=matchMedia('(pointer:coarse)');
    let frameInterval=1/22;
    function refreshFrameRate(){frameInterval=(innerWidth<700||coarse.matches)?1/18:1/22;}
    refreshFrameRate();coarse.addEventListener('change',refreshFrameRate);
    window.addEventListener('resize',()=>{refreshFrameRate();wakeScenes()},{passive:true});
    function sceneNeeded(){return !document.hidden&&ports.some(p=>p.visible);}
    function wakeScenes(){if(!sceneRaf&&sceneNeeded()){previous=0;drawElapsed=1;sceneRaf=requestAnimationFrame(tick);}}
    function tick(t){
      sceneRaf=0;
      if(!sceneNeeded()){previous=0;return;}
      const dt=Math.min(.05,previous?(t-previous)/1000:.016);previous=t;
      drawElapsed+=dt;const drawDue=drawElapsed>=frameInterval;if(drawDue)drawElapsed%=frameInterval;
      impulse*=Math.exp(-dt*1.5);const target=.60+impulse*.48;speed+=(target-speed)*(1-Math.exp(-dt*1.9));
      mouseX+=(mouseTX-mouseX)*(1-Math.exp(-dt*2));mouseY+=(mouseTY-mouseY)*(1-Math.exp(-dt*2));
      for(const p of ports){if(!reduced)p.phase=(p.phase+dt*speed)%frameCount;if(drawDue&&p.visible)drawVoid(p);}
      if(sceneNeeded())sceneRaf=requestAnimationFrame(tick);
    }

    const readmeDialog=$('#readme-dialog'),readmeTitle=$('#readme-title'),readmeClose=$('#readme-close');
    const repoBack=$('#repo-back'),repoBreadcrumbs=$('#repo-breadcrumbs'),repoCount=$('#repo-count');
    const repoDirectory=$('#repo-directory'),repoPreviewName=$('#repo-preview-name'),repoPreviewKind=$('#repo-preview-kind');
    const repoPreviewScroll=$('#repo-preview-scroll'),repoPreviewContent=$('#repo-preview-content');
    const repoStatus=$('#repo-status'),repoSource=$('#readme-source-link');
    const repoCache=new Map();
    let repoNav=0,repoCurrent=null,repoPath='',repoFile='',repoRows=[],repoTrigger=null,closeTimer=null;
    const pageParticlesLayer=document.querySelector('.page-particles');
    function startReadmeCosmos(){
      if(pageParticlesLayer && pageParticlesLayer.parentElement!==readmeDialog){
        readmeDialog.insertBefore(pageParticlesLayer,readmeDialog.firstChild);
      }
    }
    function stopReadmeCosmos(){
      if(pageParticlesLayer && pageParticlesLayer.parentElement!==document.body){
        document.body.insertBefore(pageParticlesLayer,document.body.firstChild);
      }
    }

    const TEXT_EXT=/\.(?:md|markdown|mdown|mdx|rst|txt|text|json|jsonc|yaml|yml|xml|toml|ini|conf|cfg|config|env|py|rb|js|mjs|cjs|ts|tsx|jsx|css|scss|html?|sh|bash|zsh|fish|c|h|cc|cpp|hpp|go|rs|java|kt|swift|cs|php|sql|lua|pl|asm|s|ps1|bat|cmd|yara|yar|rules|log|csv|tsv|diff|patch|gradle|properties|service|desktop|dockerfile|gitignore|gitattributes|editorconfig)$/i;
    const IMAGE_EXT=/\.(?:png|jpe?g|gif|webp|bmp|avif|svg)$/i;
    const MARKDOWN_EXT=/\.(?:md|markdown|mdown|mdx)$/i;
    const DOC_NAMES=/^(?:readme|license|licence|makefile|dockerfile|containerfile|cmakelists\.txt|requirements\.txt|gemfile|procfile|justfile|go\.mod|cargo\.toml|package\.json|\.gitignore|\.dockerignore)$/i;
    const sizeLabel=n=>n<1024?`${n} B`:n<1024*1024?`${Math.round(n/1024)} KB`:`${(n/1048576).toFixed(1)} MB`;
    const humanPath=parts=>parts.filter(Boolean).join('/');
    const pathParts=path=>path.split('/').filter(Boolean);
    const encodePath=path=>pathParts(path).map(encodeURIComponent).join('/');

    function parseRepoLink(link){
      try{
        const url=new URL(link.href);
        if(url.hostname!=='github.com')return null;
        const parts=url.pathname.split('/').filter(Boolean).map(decodeURIComponent);
        if(parts.length<2)return null;
        const [owner,repo]=parts;
        if(!/^[\w.-]+$/.test(owner)||!/^[\w.-]+$/.test(repo))return null;
        const kind=parts[2];
        const branch=(kind==='tree'||kind==='blob')&&parts.length>3?parts[3]:'';
        const path=branch?parts.slice(4).join('/'):'';
        const directFile=kind==='blob'?path:'';
        const folder=directFile?pathParts(path).slice(0,-1).join('/'):path;
        return {owner,repo,branch,folder,directFile,projectUrl:link.href};
      }catch{return null}
    }
    function setRepoStatus(message){repoStatus.textContent=message}
    function repoApiUrl(loc,path){
      const base=`https://api.github.com/repos/${encodeURIComponent(loc.owner)}/${encodeURIComponent(loc.repo)}/contents`;
      const url=base+(path?'/'+encodePath(path):'');
      return url+(loc.branch?'?ref='+encodeURIComponent(loc.branch):'');
    }
    function repoContents(loc,path){
      const key=repoApiUrl(loc,path);
      if(repoCache.has(key))return repoCache.get(key);
      const pending=(async()=>{
        const response=await fetch(key,{headers:{Accept:'application/vnd.github+json'},cache:'force-cache'});
        if(response.status===403||response.status===429){
          const remaining=response.headers.get('x-ratelimit-remaining');
          throw new Error(remaining==='0'?'GitHub API rate limit reached. Open this folder on GitHub or try again later.':'GitHub temporarily limited this request. Open it on GitHub to continue.');
        }
        if(response.status===404)throw new Error('This folder or file was not found (or the repository is private).');
        if(!response.ok)throw new Error(`GitHub could not load these files (HTTP ${response.status}).`);
        return response.json();
      })();
      repoCache.set(key,pending);
      pending.catch(()=>{if(repoCache.get(key)===pending)repoCache.delete(key)});
      return pending;
    }
    function buildRepoUrl(loc,path,kind='tree'){
      if(!path)return `https://github.com/${encodeURIComponent(loc.owner)}/${encodeURIComponent(loc.repo)}`;
        if(!loc.branch)return loc.projectUrl;
        return `https://github.com/${encodeURIComponent(loc.owner)}/${encodeURIComponent(loc.repo)}/${kind}/${encodeURIComponent(loc.branch)}/${encodePath(path)}`;
    }
    function makeCrumb(label,path,current=false){
      const button=document.createElement('button');
      button.type='button';button.textContent=label;button.className=current?'repo-crumb-current':'';
      if(current)button.setAttribute('aria-current','location');
      button.addEventListener('click',()=>browseRepoFolder(path));
      return button;
    }
    function renderRepoCrumbs(){
      repoBreadcrumbs.replaceChildren();
      if(!repoCurrent)return;
      const loc=repoCurrent;
      const segments=pathParts(repoPath);
      repoBreadcrumbs.append(makeCrumb(loc.repo,'',!segments.length));
      let prefix='';
      for(let i=0;i<segments.length;i++){
        const slash=document.createElement('span');slash.className='repo-separator';slash.textContent='/';repoBreadcrumbs.append(slash);
        prefix=humanPath([prefix,segments[i]]);
        repoBreadcrumbs.append(makeCrumb(segments[i],prefix,i===segments.length-1));
      }
      if(repoFile){
        const sep=document.createElement('span');sep.textContent='/';sep.className='repo-separator';repoBreadcrumbs.append(sep);
        const name=document.createElement('span');name.className='repo-crumb-current';name.textContent=repoFile.split('/').pop();repoBreadcrumbs.append(name);
      }
      repoBack.disabled=segments.length===0;
    }
    function setRepoPreview(heading,kind,description){
      repoPreviewName.textContent=heading;repoPreviewKind.textContent=kind;
      repoPreviewContent.replaceChildren();
      if(description){const el=document.createElement('p');el.className='repo-hint';el.textContent=description;repoPreviewContent.append(el)}
      repoPreviewScroll.scrollTop=0;
    }
    function drawRepoList(){
      repoDirectory.replaceChildren();
      for(const item of repoRows){
        const btn=document.createElement('button');btn.type='button';btn.className='repo-entry'+(item.path===repoFile?' active':'');
        const icon=document.createElement('span');icon.className='repo-entry-icon';icon.textContent=item.type==='dir'?'▸':'·';icon.setAttribute('aria-hidden','true');
        const name=document.createElement('span');name.className='repo-entry-name';name.textContent=item.name;
        btn.append(icon,name);
        if(item.type!=='dir'&&typeof item.size==='number'){
          const size=document.createElement('span');size.className='repo-entry-size';size.textContent=sizeLabel(item.size);btn.append(size);
        }
        btn.setAttribute('aria-label',`${item.type==='dir'?'Open folder':'Preview file'} ${item.name}`);
        btn.addEventListener('click',()=>item.type==='dir'?browseRepoFolder(item.path):openRepoFile(item));
        repoDirectory.append(btn);
      }
      if(!repoRows.length){const blank=document.createElement('p');blank.className='repo-directory-message';blank.textContent='No files found in this directory.';repoDirectory.append(blank)}
      repoCount.textContent=`${repoRows.length} items`;
    }
    function showRepoError(err,title='Unable to load folder'){
      setRepoPreview(title,'ERROR',err instanceof Error?err.message:String(err));
      setRepoStatus('UNAVAILABLE / OPEN ON GITHUB');
    }
    async function browseRepoFolder(path,{preferredFile='',autoReadme=true}={}){
      if(!repoCurrent)return;
      const ticket=++repoNav;
      const loc=repoCurrent;repoPath=path;repoFile='';repoRows=[];
      repoSource.href=buildRepoUrl(loc,path);
      repoDirectory.replaceChildren();repoCount.textContent='...';
      const loading=document.createElement('p');loading.className='repo-directory-message';loading.textContent='Loading directory...';repoDirectory.append(loading);
      renderRepoCrumbs();setRepoPreview(path?path.split('/').pop():loc.repo,'FOLDER','Fetching the directory listing...');
      setRepoStatus('CONNECTING TO GITHUB...');
      try{
        const data=await repoContents(loc,path);
        if(ticket!==repoNav||!readmeDialog.open)return;
        if(!Array.isArray(data)){
          if(data.type==='file'){
            const parent=pathParts(path).slice(0,-1).join('/');
            await browseRepoFolder(parent,{preferredFile:data.path});
            return;
          }
          throw new Error('GitHub returned a non-directory response.');
        }
        repoRows=data.filter(row=>row&&['dir','file','symlink','submodule'].includes(row.type))
        .sort((a,b)=>Number(b.type==='dir')-Number(a.type==='dir')||a.name.localeCompare(b.name,undefined,{sensitivity:'base'}));
        drawRepoList();setRepoStatus(`${loc.owner}/${loc.repo} / ${repoRows.length} items`);
        repoDirectory.scrollTop=0;
        const desired=repoRows.find(x=>x.type==='file'&&x.path===preferredFile);
        const readme=autoReadme?repoRows.find(x=>x.type==='file'&&/^readme(?:\.[a-z0-9_-]+)?\.(?:md|markdown|mdown|rst|txt)$/i.test(x.name))
        ||repoRows.find(x=>x.type==='file'&&/^readme\.md$/i.test(x.name)):null;
        const folders=repoRows.filter(row=>row.type==='dir').length;
        const files=repoRows.length-folders;
        setRepoPreview(path?path.split('/').pop():loc.repo,'DIRECTORY',
                       `This directory contains ${folders} folder${folders===1?'':'s'} and ${files} file${files===1?'':'s'}. Select any file on the left to read it. A README is not required.`);
        if(desired||readme)void openRepoFile(desired||readme);
      }catch(error){
        if(ticket!==repoNav||!readmeDialog.open)return;
        repoDirectory.replaceChildren();repoCount.textContent='—';
        const msg=document.createElement('p');msg.className='repo-directory-message';msg.textContent='Directory unavailable.';repoDirectory.append(msg);
        showRepoError(error);
      }
    }
    async function downloadRepoFile(item){
      if(item.size>1000000)throw new Error('This file is over 1 MB, so it is not displayed in the browser. You can open it on GitHub.');
      if(!item.download_url||!/^https:\/\/(?:raw\.githubusercontent\.com|github\.com|objects\.githubusercontent\.com)\//.test(item.download_url)){
        const entry=await repoContents(repoCurrent,item.path);
        if(entry&&entry.encoding==='base64'&&entry.content){
          const bytes=Uint8Array.from(atob(entry.content.replace(/\s/g,'')),c=>c.charCodeAt(0));
          return new TextDecoder('utf-8',{fatal:true}).decode(bytes);
        }
        throw new Error('GitHub did not provide a readable download URL for this file.');
      }
      const res=await fetch(item.download_url);
      if(!res.ok)throw new Error(`Could not download file (HTTP ${res.status}).`);
      return await res.text();
    }
    function normalRepoPath(folder,relative){
      let target=relative;
      try{target=decodeURIComponent(relative)}catch{}
      const path=target.startsWith('/')?[]:pathParts(folder);
      for(const part of target.split('/')){
        if(part==='..'){if(!path.length)return null;path.pop()}
        else if(part&&part!=='.')path.push(part);
      }
      return path.join('/');
    }
    function rawGitHubImage(url){
      try{
        const u=new URL(url);
        if(u.hostname==='github.com'){
          const parts=u.pathname.split('/').filter(Boolean);
          if(parts.length>=5&&['blob','raw'].includes(parts[2]))
            return `https://raw.githubusercontent.com/${parts[0]}/${parts[1]}/${parts.slice(3).join('/')}`;
        }
        if(u.hostname==='raw.githubusercontent.com'||u.hostname==='user-images.githubusercontent.com'||
          u.hostname==='github.com'||u.hostname==='images.unsplash.com'||u.hostname==='img.shields.io')return u.href;
        return u.protocol==='https:'?u.href:null;
      }catch{return null}
    }
    function resolveRepoImage(src,item){
      if(!src||/^data:/i.test(src))return null;
      if(/^https:\/\//i.test(src))return rawGitHubImage(src);
        if(/^\/\//.test(src))return rawGitHubImage('https:'+src);
          if(!item.download_url||!item.download_url.startsWith('https://raw.githubusercontent.com/'))return null;
            try{
              const base=new URL(item.download_url);
              if(src.startsWith('/')){
                const encodedSegments=base.pathname.split('/').filter(Boolean);
                if(encodedSegments.length<3)return null;
                const root=`https://raw.githubusercontent.com/${encodedSegments.slice(0,3).join('/')}/`;
                return rawGitHubImage(new URL(src.slice(1),root).href);
              }
              const url=new URL(src,base);
              return url.hostname==='raw.githubusercontent.com'?rawGitHubImage(url.href):null;
            }catch{return null}
    }
    function decorateImage(img){
      img.loading='lazy';img.decoding='async';
      const original=img.currentSrc||img.src;
      if(original){
        const link=document.createElement('a');
        link.href=original;link.target='_blank';link.rel='noopener noreferrer';
        link.setAttribute('aria-label',`Open image in new tab: ${img.alt||'repository image'}`);
        img.parentNode.insertBefore(link,img);link.append(img);
      }
      img.addEventListener('error',()=>{
        if(!img.isConnected)return;
        const note=document.createElement('p');note.className='repo-image-error';
        note.textContent=`Unable to display image: ${img.alt||'GitHub image'}`;
        const link=img.closest('a');
        if(link)link.replaceWith(note);else img.replaceWith(note);
      },{once:true});
    }

    /* GitHub preview: add a copy button to every code block */
    function addRepoCopyButtons(){
      repoPreviewContent.querySelectorAll('pre').forEach(pre=>{
        if(pre.parentElement?.classList.contains('repo-code-block'))return;

        const wrapper=document.createElement('div');
        wrapper.className='repo-code-block';
        pre.parentNode.insertBefore(wrapper,pre);
        wrapper.appendChild(pre);

        const button=document.createElement('button');
        button.type='button';
        button.className='repo-copy-btn';
        button.textContent='COPY';
        button.setAttribute('aria-label','Copy code');

        button.addEventListener('click',async()=>{
          const code=pre.querySelector('code')||pre;
          try{
            await navigator.clipboard.writeText(code.textContent);
            button.textContent='COPIED';
            button.classList.add('copied');
            button.setAttribute('aria-label','Code copied');
            setTimeout(()=>{
              button.textContent='COPY';
              button.classList.remove('copied');
              button.setAttribute('aria-label','Copy code');
            },1500);
          }catch(error){
            button.textContent='FAILED';
            button.setAttribute('aria-label','Copy failed');
            setTimeout(()=>{
              button.textContent='COPY';
              button.setAttribute('aria-label','Copy code');
            },1500);
          }
        });

        wrapper.appendChild(button);
      });
    }

    function renderRepoMarkdown(markdown,item){
      if(!window.marked||!window.DOMPurify){
        repoPreviewContent.textContent=markdown;return;
      }
      const html=window.marked.parse(markdown,{gfm:true,breaks:false});
      repoPreviewContent.innerHTML=window.DOMPurify.sanitize(html,{USE_PROFILES:{html:true}});
      for(const code of repoPreviewContent.querySelectorAll('pre code')){
        const declared=(Array.from(code.classList).find(name=>name.startsWith('language-'))||'').slice(9);
        code.innerHTML=highlightRepoSource(code.textContent,item.name,declared||'');
      }
      const dir=pathParts(item.path).slice(0,-1).join('/');
      const loc=repoCurrent;
      for(const image of repoPreviewContent.querySelectorAll('img[src]')){
        const src=image.getAttribute('src')?.trim()||'';
        const resolved=resolveRepoImage(src,item);
        image.removeAttribute('srcset');
        if(!resolved){image.remove();continue}
        image.src=resolved;
        decorateImage(image);
      }
      for(const source of repoPreviewContent.querySelectorAll('source[srcset]'))source.removeAttribute('srcset');
      for(const link of repoPreviewContent.querySelectorAll('a[href]')){
        const href=link.getAttribute('href')?.trim()||'';
        if(!href)continue;
        if(href.startsWith('#'))continue;
        if(!/^(?:https?:|mailto:|\/\/)/i.test(href)){
          const target=normalRepoPath(dir,href.split(/[?#]/)[0]);
          if(target!==null){
            link.setAttribute('data-repo-target',target);
            link.href=buildRepoUrl(loc,target,'blob');
          }
        }
        link.target='_blank';link.rel='noopener noreferrer';
      }
    }
    function repoLanguage(filename=''){
      const ext=(String(filename).split('.').pop()||'').toLowerCase();
      const map={py:'python',pyw:'python',pyi:'python',c:'c',h:'c',cc:'cpp',cpp:'cpp',cxx:'cpp',hpp:'cpp',hh:'cpp',hxx:'cpp',js:'javascript',mjs:'javascript',cjs:'javascript',jsx:'javascript',ts:'typescript',tsx:'typescript',java:'java',kt:'kotlin',kts:'kotlin',cs:'csharp',go:'go',rs:'rust',rb:'ruby',php:'php',swift:'swift',scala:'scala',sql:'sql',sh:'shell',bash:'shell',zsh:'shell',fish:'shell',ps1:'powershell',psm1:'powershell',json:'json',jsonc:'json',yml:'yaml',yaml:'yaml',toml:'toml',ini:'ini',xml:'markup',html:'markup',htm:'markup',xhtml:'markup',svg:'markup',css:'css',scss:'css',sass:'css',less:'css',md:'markdown',markdown:'markdown',vue:'markup',svelte:'markup',dockerfile:'shell',makefile:'make',mk:'make',cmake:'make',diff:'diff'};
      return map[ext]||'';
    }
    function highlightRepoSource(source,filename,languageHint=''){
      const lang=languageHint||repoLanguage(filename);
      const esc=escapeRepoHtml;
      const words={
        python:'and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case',
        c:'auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while _Bool _Complex _Imaginary',
        cpp:'alignas alignof asm auto bool break case catch char class const constexpr const_cast continue decltype default delete do double dynamic_cast else enum explicit export extern false final float for friend goto if inline int long mutable namespace new noexcept nullptr operator private protected public register reinterpret_cast return short signed sizeof static_assert static_cast struct switch template this thread_local throw true try typedef typeid typename union unsigned using virtual void volatile wchar_t while',
        javascript:'async await break case catch class const continue debugger default delete do else export extends false finally for from function get if import in instanceof let new null of return set static super switch this throw true try typeof undefined var void while with yield',
        typescript:'abstract any as asserts async await bigint boolean break case catch class const constructor continue declare default delete do else enum export extends false finally for from function get if implements import in infer instanceof interface is keyof let module namespace never new null number object of package private protected public readonly require return set static string super switch symbol this throw true try type typeof undefined unique unknown var void while with yield',
        java:'abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for if implements import instanceof int interface long native new package private public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null',
        csharp:'abstract as async await base bool break byte case catch char checked class const decimal default delegate do double else enum event explicit extern false finally fixed float for foreach goto if implicit in int interface internal is lock long namespace new null object operator out override params private protected public readonly ref return sbyte sealed short sizeof stackalloc static string struct switch this throw true try typeof uint ulong unchecked unsafe ushort using var virtual void volatile while',
        go:'break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var',
        rust:'as async await break const continue crate dyn else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while',
        ruby:'alias and begin break case class def defined do else elsif end ensure false for if in module next nil not or redo rescue retry return self super then true undef unless until when while yield',
        php:'abstract and array as break callable case catch class clone const continue declare default do else elseif empty endfor endforeach endif endswitch endwhile eval exit extends final finally fn for foreach function global goto if implements include include_once instanceof insteadof interface isset list namespace new or print private protected public require require_once return static switch throw trait try unset use var while xor yield true false null',
        swift:'as associatedtype async await break case catch class continue default defer deinit do else enum extension fallthrough false fileprivate for func guard if import in init inout internal is let nil open operator private protocol public repeat rethrows return self Self static struct subscript super switch throw throws true try typealias var where while',
        kotlin:'as break class continue do else false for fun if in interface is null object package return super this throw true try typealias typeof val var when while suspend data sealed open override private public internal protected',
        scala:'abstract case catch class def do else extends false final finally for forSome if implicit import lazy match new null object override package private protected return sealed super this throw trait try val var while with yield',
        sql:'add all alter and any as asc begin between by case cast check column commit constraint create cross current_date current_time database default delete desc distinct drop else end except exists fetch foreign from full grant group having in index inner insert intersect into is join key left like limit not null offset on or order outer primary procedure references right rollback row select set table then to top transaction trigger union unique update values view when where',
        shell:'alias bg bind break builtin caller case cd command compgen complete continue coproc declare dirs disown do done echo elif else enable esac eval exec exit export false fc fg fi for function getopts hash help history if in jobs kill let local logout mapfile popd printf pushd pwd read readarray readonly return select set shift shopt source suspend test then time times trap true type typeset ulimit umask unalias unset until wait while',
        powershell:'begin break catch class continue data define do dynamicparam else elseif end exit filter finally for foreach from function if in param process return switch throw trap try until using var while workflow',
        make:'define endef ifeq ifneq ifdef ifndef else endif include override export unexport private vpath'
      };
      const builtins={python:'print len range str int float list dict set tuple open enumerate zip map filter sum min max abs isinstance super',javascript:'Array Object String Number Boolean Math Date JSON Promise Map Set Symbol console window document fetch',typescript:'Array Object String Number Boolean Math Date JSON Promise Map Set Symbol console window document fetch',go:'append cap close complex copy delete imag len make new panic print println real recover',rust:'Some None Ok Err Vec String Option Result Box Rc Arc println format vec panic assert',ruby:'puts print p attr_reader attr_writer attr_accessor require puts raise lambda proc',php:'echo print count strlen array_map isset empty var_dump json_encode json_decode',java:'System String Integer Boolean Math List Map Set Optional',csharp:'Console String Int32 Boolean Task List Dictionary Enumerable',sql:'count sum avg min max coalesce lower upper now',shell:'printf echo cd pwd export source read test'};
      const builtin=new Set((builtins[lang]||'print printf console log String Number Array Object Math len range map filter open close read write').split(/\s+/));
      const keyword=new Set((words[lang]||'if else for while return function class const let var import export from as async await try catch finally throw new true false null undefined').split(/\s+/));
      const typeWords=new Set('void int char short long float double bool boolean string str bytes byte bytearray list tuple dict set object type size_t uint8_t uint16_t uint32_t uint64_t int8_t int16_t int32_t int64_t usize isize i8 i16 i32 i64 u8 u16 u32 u64 f32 f64'.split(' '));
      const re=/(\/\*[\s\S]*?\*\/|`(?:\\[\s\S]|[^`])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#[^\n]*|--[^\n]*|\/\/[^\n]*|\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b|[A-Za-z_$][\w$]*|===|!==|==|!=|<=|>=|=>|->|\+\+|--|&&|\|\||\?\?|\?\.|\*\*|<<|>>|[{}()[\].,;:+\-*\/%=<>!&|^~?@])/g;
      let out='',last=0,m;
      while((m=re.exec(String(source)))!==null){
        if(m[0].length===0){re.lastIndex++;continue;}
        out+=esc(source.slice(last,m.index));const t=m[0];let cls='';
        if(t.startsWith('/*')||t.startsWith('<!--')||t.startsWith('//')||t.startsWith('--')||(/^#/.test(t)&&['python','yaml','toml','ini','ruby','shell','powershell','make'].includes(lang)))cls='comment';
          else if(t.startsWith('\"')||t.startsWith("'")||t.startsWith('`'))cls='string';
          else if(/^\d/.test(t))cls='number';
          else if(keyword.has(t))cls='keyword';
          else if(typeWords.has(t))cls='type';
          else if(builtin.has(t))cls='builtin';
          else if(/^[A-Z_][A-Z0-9_]*$/.test(t))cls='constant';
          else if(/^[A-Za-z_$][\w$]*$/.test(t)&&/^\s*\(/.test(source.slice(re.lastIndex)))cls='function';
          else if(/^(?:===|!==|==|!=|<=|>=|=>|->|\+\+|--|&&|\|\||\?\?|\?\.|\*\*|<<|>>|[+\-*\/%=<>!&|^~?@])$/.test(t))cls='operator';
        out+=cls?`<span class="repo-tok-${cls}">${esc(t)}</span>`:esc(t);last=re.lastIndex;
      }
      return out+esc(source.slice(last));
    }
    function escapeRepoHtml(value){return String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}

    async function openRepoFile(item){
      if(!repoCurrent||item.type==='dir')return;
      const ticket=++repoNav;
      repoFile=item.path;
      repoSource.href=item.html_url||buildRepoUrl(repoCurrent,item.path,'blob');
      renderRepoCrumbs();drawRepoList();
      repoPreviewName.textContent=item.name;
      repoPreviewKind.textContent='LOADING';
      repoPreviewContent.replaceChildren();
      const note=document.createElement('p');note.className='repo-hint';note.textContent='Opening file...';repoPreviewContent.append(note);
      repoPreviewScroll.scrollTop=0;
      setRepoStatus(`${repoCurrent.repo} / ${item.path}`);
      try{
        if(IMAGE_EXT.test(item.name)){
          repoPreviewKind.textContent='IMAGE';repoPreviewContent.replaceChildren();
          const imageUrl=rawGitHubImage(item.download_url||item.html_url||'');
          if(imageUrl){
            const img=document.createElement('img');img.alt=item.name;
            img.src=imageUrl;decorateImage(img);repoPreviewContent.append(img);
            setRepoStatus(`${repoCurrent.repo} / ${item.path} / image`);
          }else setRepoPreview(item.name,'IMAGE','Preview unavailable. Open this image on GitHub.');
          return;
        }
        if(!TEXT_EXT.test(item.name)&&!DOC_NAMES.test(item.name)){
          setRepoPreview(item.name,'FILE',`This ${sizeLabel(item.size||0)} file does not have a text preview. Use Open on GitHub to view or download it.`);return;
        }
        const content=await downloadRepoFile(item);
        if(ticket!==repoNav||!readmeDialog.open)return;
        if(content.length>180000){
          setRepoPreview(item.name,'LARGE FILE',`This file is too large for a smooth in-page preview (${sizeLabel(content.length)}). Open it on GitHub to view the full contents.`);
          setRepoStatus(`${repoCurrent.repo} / ${item.path} / preview skipped`);
          return;
        }
        if(content.includes('\0')){
          setRepoPreview(item.name,'BINARY','This file is binary and cannot be shown as text. Open it on GitHub.');return;
        }
        repoPreviewContent.replaceChildren();
        if(MARKDOWN_EXT.test(item.name)){
          repoPreviewKind.textContent='MARKDOWN';renderRepoMarkdown(content,item);
        }else{
          repoPreviewKind.textContent='SOURCE';
          const pre=document.createElement('pre');const code=document.createElement('code');
          const language=repoLanguage(item.name);
          code.className=language?`language-${language}`:'language-plain';
          code.innerHTML=highlightRepoSource(content,item.name,language);
          pre.append(code);repoPreviewContent.append(pre);
        }
        addRepoCopyButtons();
        setRepoStatus(`${repoCurrent.repo} / ${item.path} / ${sizeLabel(item.size||content.length)}`);
        repoPreviewScroll.scrollTop=0;
      }catch(error){
        if(ticket!==repoNav||!readmeDialog.open)return;
        showRepoError(error,item.name);
      }
    }
    async function openRepoLocation(path){
      const parent=pathParts(path).slice(0,-1).join('/');
      const known=repoRows.find(row=>row.path===path);
      if(known){
        if(known.type==='dir')await browseRepoFolder(path);
        else await openRepoFile(known);
        return;
      }
      try{
        const value=await repoContents(repoCurrent,path);
        if(!readmeDialog.open)return;
        if(Array.isArray(value))await browseRepoFolder(path);
        else if(value&&value.type==='file'){
          if(repoPath!==parent){await browseRepoFolder(parent,{preferredFile:path,autoReadme:false})}
          else await openRepoFile(value);
        }
      }catch(error){showRepoError(error,'Linked path unavailable')}
    }

    let repoLockedScrollY=0;
    function lockRepoBackgroundScroll(){
      if(document.body.classList.contains('repo-scroll-locked'))return;
      repoLockedScrollY=window.scrollY;
      const scrollbar=Math.max(0,window.innerWidth-document.documentElement.clientWidth);
      document.body.style.setProperty('--repo-lock-top',`-${repoLockedScrollY}px`);
      document.body.style.setProperty('--repo-lock-scrollbar',`${scrollbar}px`);
      document.documentElement.classList.add('repo-scroll-locked');
      document.body.classList.add('repo-scroll-locked');
    }
    function unlockRepoBackgroundScroll(){
      if(!document.body.classList.contains('repo-scroll-locked'))return;
      document.body.classList.remove('repo-scroll-locked');
      document.documentElement.classList.remove('repo-scroll-locked');
      document.body.style.removeProperty('--repo-lock-top');
      document.body.style.removeProperty('--repo-lock-scrollbar');
      window.scrollTo({left:0,top:repoLockedScrollY,behavior:'instant'});
    }

    function closeRepoBrowser(){
      if(!readmeDialog.open)return;
      readmeDialog.classList.remove('is-entering');
      readmeDialog.classList.remove('is-visible');
      clearTimeout(closeTimer);
      closeTimer=setTimeout(()=>{if(readmeDialog.open&&!readmeDialog.classList.contains('is-visible'))readmeDialog.close()},
                            window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:540);
    }
    function openRepoBrowser(loc,trigger,title){
      if(!loc)return;
      clearTimeout(closeTimer);
      ++repoNav;repoCurrent=loc;repoTrigger=trigger;repoPath='';repoFile='';repoRows=[];
      readmeTitle.textContent=title;
      if(!readmeDialog.open){
        lockRepoBackgroundScroll();
        readmeDialog.showModal();
      }
      startReadmeCosmos();
      readmeDialog.classList.remove('is-entering');
      requestAnimationFrame(()=>{
        readmeDialog.classList.add('is-visible');
      });
      browseRepoFolder(loc.folder,{preferredFile:loc.directFile});
      readmeClose.focus({preventScroll:true});
    }
    for(const project of $$('.project[data-project]')){
      const link=project.querySelector('.project-copy h3 a[href]');
      if(!link||!parseRepoLink(link))continue;
      link.setAttribute('aria-haspopup','dialog');link.setAttribute('aria-controls','readme-dialog');
      let warmed=false;
      const warmRepo=()=>{
        if(warmed)return;warmed=true;
        const loc=parseRepoLink(link);
        if(loc)repoContents(loc,loc.folder).catch(()=>{});
      };
      link.addEventListener('pointerenter',warmRepo,{once:true,passive:true});
      link.addEventListener('focus',warmRepo,{once:true});
      link.addEventListener('click',event=>{
        if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
        event.preventDefault();openRepoBrowser(parseRepoLink(link),link,link.textContent.trim());
      });
    }
    repoBack.addEventListener('click',()=>{if(repoCurrent&&repoPath)browseRepoFolder(pathParts(repoPath).slice(0,-1).join('/'))});
    readmeClose.addEventListener('click',closeRepoBrowser);
    readmeDialog.addEventListener('click',event=>{if(event.target===readmeDialog||event.target?.classList?.contains('readme-window'))closeRepoBrowser()});
    readmeDialog.addEventListener('cancel',event=>{event.preventDefault();closeRepoBrowser()});
    readmeDialog.addEventListener('close',()=>{unlockRepoBackgroundScroll();++repoNav;repoCurrent=null;stopReadmeCosmos();readmeDialog.classList.remove('is-entering','is-visible');repoTrigger?.focus({preventScroll:true});wakeScenes()});

    repoPreviewContent.addEventListener('click',event=>{
      const link=event.target.closest?.('a[href]');if(!link)return;
      const target=link.getAttribute('data-repo-target');
      if(target!==null&&target!==undefined&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){
        event.preventDefault();openRepoLocation(target);return;
      }
      const href=link.getAttribute('href');
      if(!href||!href.startsWith('#'))return;
      let id=href.slice(1);try{id=decodeURIComponent(id)}catch{}
      const node=[...repoPreviewContent.querySelectorAll('[id]')].find(x=>x.id===id);
      if(node){event.preventDefault();node.scrollIntoView({block:'nearest'})}
    });

    function syncVisibility(){
      html.classList.toggle('document-hidden',document.hidden);
      if(document.hidden){cancelAnimationFrame(sceneRaf);sceneRaf=0;previous=0;stopReadmeCosmos();}
      else if(readmeDialog.open)startReadmeCosmos();else wakeScenes();
    }
    document.addEventListener('visibilitychange',syncVisibility);
    wakeScenes();
})();

(()=>{
  'use strict';
  const canvas=document.getElementById('page-particles-canvas');
  if(!canvas)return;
  const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const rand=i=>{const v=Math.sin(i*127.1+31.9)*43758.5453123;return v-Math.floor(v)};
  const dust=Array.from({length:850},(_,i)=>({x:rand(i*3+1),y:rand(i*3+2),phase:rand(i*3+3),band:i%7,opacity:i%5,size:i%23===0?2:1}));
  let raf=0,last=0,elapsed=0,lastDraw=0;
  function resize(){
    const w=Math.max(360,Math.min(1500,Math.round(innerWidth*.78)));
    const h=Math.max(260,Math.min(950,Math.round(innerHeight*.78)));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;draw(elapsed)}
  }
  function draw(t){
    const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=false;
    const alphas=[.24,.34,.44,.54,.68];
    for(let bucket=0;bucket<alphas.length;bucket++){
      ctx.fillStyle=`rgba(244,244,244,${alphas[bucket]})`;
      for(const p of dust){
        if(p.opacity!==bucket)continue;
        let nx=(p.x+Math.sin(t*.10+p.phase*6.283)*.018+1)%1;
        const wave=Math.sin(nx*7.7+t*.25+p.phase*1.8)*.035+Math.cos(nx*14-t*.17+p.phase*2)*.016;
        let ny=p.y;
        if(p.band<4)ny=.10+p.y*.36+wave;else if(p.band<6)ny=.71+p.y*.22+wave*.7;else ny=p.y+wave*.38;
        ny=(ny+1)%1;ctx.fillRect(Math.round(nx*w),Math.round(ny*h),p.size,p.size);
      }
    }
    ctx.lineWidth=.75;
    for(let k=0;k<6;k++){
      ctx.strokeStyle=`rgba(245,245,245,${.07+(k%3)*.055})`;ctx.beginPath();
      for(let j=0;j<=70;j++){
        const u=j/70;
        const y=h*(.12+k*.073+.075*Math.sin(u*8.6+t*(.12+k*.018)+k*.95)+.023*Math.cos(u*19-t*.17+k));
        if(j===0)ctx.moveTo(u*w,y);else ctx.lineTo(u*w,y);
      }
      ctx.stroke();
    }
  }
  function frame(now){raf=0;if(document.hidden||reduced.matches)return;if(last)elapsed+=Math.min(now-last,100)/1000;last=now;if(now-lastDraw>=1000/12){draw(elapsed);lastDraw=now}raf=requestAnimationFrame(frame)}
  function sync(){cancelAnimationFrame(raf);raf=0;last=0;resize();if(!document.hidden&&!reduced.matches)raf=requestAnimationFrame(frame)}
  addEventListener('resize',sync,{passive:true});document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
  const dialog=document.getElementById('readme-dialog');if(dialog)new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']});
  sync();
})();
