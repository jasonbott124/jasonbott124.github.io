/* On small screens, turn photo grids into single slots that cycle through their photos. */
(function(){
  var mq=window.matchMedia('(max-width:760px)');
  var reduce=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var SEL='.gallery:not(.g3), .s-grid, .bahamas-grid, .pod-photos';
  var slots=[], moved=[];
  function build(){
    // fold the small Antarctic row into the big Antarctic set so there are fewer slots
    var g3=document.querySelector('.gallery.g3'), sg=document.querySelector('.s-grid');
    document.querySelectorAll(SEL).forEach(function(box,n){
      var items=[].slice.call(box.children).filter(function(el){return (el.tagName==='FIGURE'||el.tagName==='IMG')&&!el.querySelector('video');});
      if(box===sg&&g3) [].slice.call(g3.children).forEach(function(el){ if(!el.querySelector('video')){ moved.push(el); box.insertBefore(el,box.firstChild); items.unshift(el);} });
      if(items.length<2) return;
      box.classList.add('rot');
      items.forEach(function(el){el.classList.add('rot-item'); var im=el.tagName==='IMG'?el:el.querySelector('img'); if(im) im.loading='eager';});
      var dots=document.createElement('div');dots.className='rot-dots';dots.setAttribute('aria-hidden','true');
      var many=items.length>8;
      if(many){dots.classList.add('count');} else items.forEach(function(){dots.appendChild(document.createElement('i'));});
      box.appendChild(dots);
      var s={box:box,items:items,dots:dots.children,dotsEl:dots,many:many,i:0,timer:null,delay:4200+n*700};
      if(box===sg&&g3) g3.classList.add('rot-folded');
      box.addEventListener('click',function(e){ if(e.target.closest('a')) return; show(s,s.i+1); restart(s); });
      slots.push(s); show(s,0);
    });
    var io=new IntersectionObserver(function(es){es.forEach(function(e){var s=slots.filter(function(x){return x.box===e.target;})[0]; if(!s) return; if(e.isIntersecting) restart(s); else stop(s);});},{threshold:.3});
    slots.forEach(function(s){io.observe(s.box);});
  }
  function show(s,i){
    s.items[s.i].classList.remove('on'); if(!s.many) s.dots[s.i].classList.remove('on');
    s.i=(i+s.items.length)%s.items.length;
    s.items[s.i].classList.add('on');
    if(s.many) s.dotsEl.textContent=(s.i+1)+' / '+s.items.length; else s.dots[s.i].classList.add('on');
  }
  function stop(s){clearInterval(s.timer);s.timer=null;}
  function restart(s){stop(s); if(!reduce) s.timer=setInterval(function(){show(s,s.i+1);},s.delay);}
  function teardown(){
    slots.forEach(function(s){stop(s);s.box.classList.remove('rot');s.dotsEl.remove();s.items.forEach(function(el){el.classList.remove('rot-item','on');});});
    var g3=document.querySelector('.gallery.g3'); moved.forEach(function(el){g3.appendChild(el);}); moved=[];
    document.querySelectorAll('.rot-folded').forEach(function(el){el.classList.remove('rot-folded');});
    slots=[];
  }
  function apply(){ teardown(); if(mq.matches) build(); }
  if(mq.addEventListener) mq.addEventListener('change',apply); else mq.addListener(apply);
  apply();
})();
