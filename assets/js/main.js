// Studio Dimension — shared interactions
(function(){
  // Nav solid-on-scroll + mobile toggle
  var nav = document.querySelector('.nav');
  var toggle = document.querySelector('.nav__toggle');
  var links = document.querySelector('.nav__links');
  if (nav){
    var onScroll = function(){ nav.classList.toggle('is-solid', window.scrollY > 40); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive:true });
  }
  if (toggle && links){
    toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', function(){
      var isOpen = links.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    links.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){
        links.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Category filters (index page)
  var filterBar = document.querySelector('.filters');
  if (filterBar){
    var buttons = filterBar.querySelectorAll('button');
    var cards = document.querySelectorAll('.card');
    buttons.forEach(function(btn){
      btn.addEventListener('click', function(){
        buttons.forEach(function(b){ b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        var cat = btn.dataset.cat;
        cards.forEach(function(card){
          var show = cat === 'all' || card.dataset.cat === cat;
          card.hidden = !show;
        });
      });
    });
  }

  // 3D pointer tilt on project cards
  var inners = document.querySelectorAll('.card__inner');
  inners.forEach(function(el){
    var card = el.closest('.card');
    var raf = null;
    function onMove(e){
      var rect = card.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width - 0.5;
      var y = (e.clientY - rect.top) / rect.height - 0.5;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function(){
        el.style.transform = 'rotateY(' + (x*10) + 'deg) rotateX(' + (-y*10) + 'deg)';
      });
    }
    function onLeave(){
      if (raf) cancelAnimationFrame(raf);
      el.style.transform = 'rotateY(0deg) rotateX(0deg)';
    }
    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseleave', onLeave);
  });

  // Reveal-on-scroll (used once, sparingly, per section not per card)
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting){
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold:0.18 });
    reveals.forEach(function(el){ io.observe(el); });
  } else {
    reveals.forEach(function(el){ el.classList.add('is-visible'); });
  }

  // Values band: cycle active word subtly (single deliberate motion)
  var valueWords = document.querySelectorAll('.values__row span');
  if (valueWords.length){
    var vi = 0;
    setInterval(function(){
      valueWords.forEach(function(s){ s.classList.remove('is-active'); });
      valueWords[vi % valueWords.length].classList.add('is-active');
      vi++;
    }, 1800);
  }

  // Project hero parallax (single signature motion on detail pages)
  var pheroImg = document.querySelector('.phero__img');
  if (pheroImg){
    var ticking = false;
    window.addEventListener('scroll', function(){
      if (!ticking){
        window.requestAnimationFrame(function(){
          var y = window.scrollY;
          pheroImg.style.transform = 'translateY(' + (y * 0.18) + 'px) scale(' + (1 + Math.min(y,600)/6000) + ')';
          ticking = false;
        });
        ticking = true;
      }
    }, { passive:true });
  }
})();
