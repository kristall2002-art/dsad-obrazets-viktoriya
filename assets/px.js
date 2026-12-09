/* Параллакс первого экрана (сцена «Апгрейда сайтов», коммит 54340a7): слои двигаются с разной скоростью,
   вся сцена отыгрывает за первые 100% высоты окна; на компьютере один щелчок колеса, PageDown или стрелка
   докручивают до конца сцены, прокрутка вверх возвращает наверх; на телефоне — один жест пальцем. */
(()=>{
  const $=s=>document.querySelector(s);
  const stage=$('#stage'); if(!stage) return;
  const back=$('#lBack'),mid=$('#lMid'),near=$('#lNear'),bal=$('#lBal'),hero=$('#pxHero'),dim=$('#pxDim'),hint=$('#pxHint');
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches, FINE=matchMedia('(pointer: fine)').matches;
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  let vw=0,vh=0;
  function layout(){ vw=stage.clientWidth; vh=stage.clientHeight; hero.style.top=Math.max(vh*0.13,100)+'px'; }
  let mx=0,my=0,tx=0,ty=0;
  if(!RM){
    if(FINE) addEventListener('pointermove',e=>{tx=(e.clientX/innerWidth-.5)*2;ty=(e.clientY/innerHeight-.5)*2;},{passive:true});
    else addEventListener('deviceorientation',e=>{if(e.gamma==null)return;tx=clamp(e.gamma/20,-1,1);ty=clamp(((e.beta||0)-45)/20,-1,1);},{passive:true});
  }
  function frame(){
    const sy=RM?0:clamp(scrollY,0,vh), p=sy/vh;
    if(sy<vh||p<1.01){
      mx+=(tx-mx)*.08; my+=(ty-my)*.08;
      back.style.transform=`translate3d(${mx*-14}px,${sy*0.70+my*-8}px,0) scale(${1+p*0.06})`;
      mid.style.transformOrigin='50% 100%';
      mid.style.transform=`translate3d(${mx*-34}px,${sy*0.38+my*-10}px,0) scale(${1+p*0.10})`;
      bal.style.transform=`translate3d(${mx*-60-p*vw*0.10}px,${-sy*0.95+my*-24}px,0) scale(${1+p*0.55})`;
      near.style.transform=`translate3d(${mx*-80+p*vw*0.18}px,${-sy*0.45+my*-30}px,0) scale(${1+p*0.75})`;
      hero.style.transform=`translate3d(${mx*-16}px,${sy*0.18}px,0)`;
      hero.style.opacity=(1-clamp(p/0.7,0,1)).toFixed(3);
      dim.style.opacity=clamp((p-0.45)/0.55,0,1).toFixed(3);
      hint.style.opacity=p>0.03?0:1;
    }
    requestAnimationFrame(frame);
  }
  if(FINE && !RM){
    let busy=false, lockUntil=0;
    const ease3=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
    function go(to){
      busy=true; const from=scrollY, t0=performance.now(), D=900;
      (function step(now){
        const t=clamp((now-t0)/D,0,1); scrollTo(0,from+(to-from)*ease3(t));
        if(t<1) requestAnimationFrame(step); else {busy=false; lockUntil=performance.now()+250;}
      })(t0);
    }
    function handle(dir,ev){
      if(document.getElementById('rec')?.classList.contains('on')) return;
      if(busy||performance.now()<lockUntil){ev.preventDefault();return;}
      if(dir>0 && scrollY<vh-2){ev.preventDefault();go(vh);}
      else if(dir<0 && scrollY>0 && scrollY<=vh+2){ev.preventDefault();go(0);}
    }
    addEventListener('wheel',e=>{ if(e.ctrlKey||Math.abs(e.deltaY)<Math.abs(e.deltaX)||!e.deltaY) return; handle(e.deltaY>0?1:-1,e); },{passive:false});
    addEventListener('keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.target.tagName)) return;
      if(e.key==='ArrowDown'||e.key==='PageDown'||(e.key===' '&&!e.shiftKey)) handle(1,e);
      else if(e.key==='ArrowUp'||e.key==='PageUp'||(e.key===' '&&e.shiftKey)) handle(-1,e);
    });
  }
  const imgs=[...stage.querySelectorAll('img')];
  let shown=false;
  const show=()=>{if(shown)return;shown=true;layout();document.documentElement.classList.add('px-ready');requestAnimationFrame(frame);};
  Promise.all(imgs.map(im=>im.complete&&im.naturalWidth?1:new Promise(res=>{im.addEventListener('load',res,{once:true});im.addEventListener('error',res,{once:true});})))
    .then(()=>document.fonts?document.fonts.ready:1).then(show);
  setTimeout(show,4000);
  addEventListener('resize',layout);
})();
