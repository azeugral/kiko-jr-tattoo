/* Olhares no escuro: os olhos tatuados abrem em close, procuram, a pupila reage à luz; a câmera recua e mostra a peça; pisca, escurece e vira o próximo. */
(function () {
  var d = document, cena = d.getElementById('cena'), cv = d.getElementById('gl'), vd = d.getElementById('vd'), foto = d.getElementById('foto');
  var O = window.OLHOS, REC = /[?&]rec=1/.test(location.search), CEL = matchMedia('(max-width:760px)').matches;
  var CALMO = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var P = 5.4, V = '?v=2';
  function fixo() { cena.classList.add('parado'); }
  if (CALMO && !REC) { fixo(); return; }
  if (CEL && !REC) {
    vd.hidden = false; vd.src = 'img/hero/olhares.mp4' + V;
    var pr = vd.play();
    var volta = function () { vd.hidden = true; vd.removeAttribute('src'); liga(); };
    if (pr && pr.catch) pr.catch(volta);
    vd.addEventListener('error', volta, { once: true });
    return;
  }
  liga();

  function liga() {
    var gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: REC });
    if (!gl) { fixo(); return; }
    var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    var FS = [
      'precision highp float;uniform sampler2D uA,uB,uL,uM;uniform vec2 uR,uC,uGz;uniform float uQ,uT,uF,uN,uO,uZ,uPu,uV;uniform vec3 uE,uG,uI;',
      'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
      'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}',
      'float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+17.1;a*=.5;}return s;}',
      /* a faixa dos olhos (.64 x .32 do quadro) tem textura propria, em alta */
      'vec2 fx(vec2 q){return (q-vec2(.18,.24))/vec2(.64,.32);}',
      'void main(){',
      ' vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y);',
      ' vec2 sc=(px-uC)/uQ;',
      ' vec2 q=sc/uZ+vec2(mix(uV,.5,clamp(1.6-uZ,0.,1.)),.4);',
      ' vec2 b=fx(q);vec3 a=vec3(0.);',
      ' if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)a=texture2D(uA,q).rgb;',
      ' vec2 bd=min(b,1.-b);float wb=smoothstep(0.,.06,min(bd.x,bd.y));',
      ' vec2 bc=clamp(b,0.,1.);a=mix(a,texture2D(uB,bc).rgb,wb);',
      ' vec3 m=texture2D(uM,bc).rgb;float k=smoothstep(.02,.1,m.g)*wb;',
      ' vec3 ol=vec3(0.);float som=1.;',
      ' if(k>0.){',
      /* iris: desloca com o olhar e a pupila abre e fecha, sem mexer na borda do olho */
      '  vec3 P=q.x<.5?uE:uG;float f=smoothstep(0.,.75,m.g);',
      '  vec2 s=q-uGz*min(P.z,.021)*f;vec2 d=s-P.xy;float r=length(d)/P.z;',
      '  s=P.xy+d*(1.+uPu*f*pow(max(1.-r*.8,0.),1.5));',
      '  ol=texture2D(uB,fx(s)).rgb;',
      /* palpebras: a de cima desce 80%, a de baixo sobe o resto */
      '  float v=(m.r-.1)/.8,c=1.-uO,e=c*.8-.04,g=1.02-c*.2;',
      '  float al=max(1.-smoothstep(e-.035,e+.02,v),smoothstep(g-.02,g+.035,v));',
      '  som=mix(1.,smoothstep(-.04,.34,v-e),.75*smoothstep(0.,.15,uO+.15));',
      '  float des=v<(e+g)*.5?(.8-e):(.8-g);',
      '  vec3 pa=texture2D(uL,bc+vec2(0.,des*m.b/3.)).rgb;',
      '  pa*=1.-.9*exp(-pow((v-e)*17.,2.))-.9*exp(-pow((v-g)*22.,2.));',
      '  a=mix(a,mix(ol*som,pa,al),k);k*=1.-al;',
      ' }',
      ' float l=dot(a,vec3(.3,.5,.2));',
      ' float fu=fb(vec2(sc.x*2.6+uT*.03,sc.y*2.3+uT*.16)+7.);',
      ' float fu2=fb(vec2(sc.x*5.+fu*1.6,sc.y*3.6+uT*.3)+7.);',
      ' float y=.6-sc.y+(fu-.5)*.34+abs(sc.x)*.35;',
      ' float lu=1.-smoothstep(uN*1.75-.42,uN*1.75,y);',
      ' float fr=exp(-pow((y-uN*1.75+.2)*4.6,2.))*(1.-smoothstep(.75,1.,uN));',
      ' float tr=.94+.06*sin(uT*11.)*sin(uT*7.3);',
      ' vec3 br=vec3(1.,.3,.07);',
      ' vec3 c=a*lu*1.08;',
      ' c+=l*br*fr*1.5*tr;',
      ' float bx=exp(-pow(sc.x*2.2,2.))*smoothstep(-.05,.6,sc.y);',
      ' c=mix(c,l*br*1.5,clamp(bx*uF*.8,0.,.8)*tr*(1.-k));',
      /* no escuro o pelo em volta aparece de leve: luz fria de cima, brasa de baixo e o brilho do proprio olho */
      ' float esc=1.-lu;',
      ' c+=l*(vec3(.40,.47,.56)*.16*smoothstep(.22,-.12,sc.y)+br*.30*smoothstep(-.02,.34,sc.y)*tr)*esc*exp(-pow(sc.x*1.1,2.));',
      ' vec2 e1=(q-uE.xy)/uE.z,e2=(q-uG.xy)/uG.z;float ha=exp(-dot(e1,e1)*.22)+exp(-dot(e2,e2)*.22);',
      ' c+=uI*ha*(l*.5+.018)*esc*uO*(1.-k);',
      ' c=mix(c,a*mix(1.16,1.05,lu)+uI*l*.1*esc,k*smoothstep(.0,.25,uO));',
      ' float sm=smoothstep(.42,.85,fu2)*exp(-pow(sc.x*1.25,2.));',
      ' c+=br*sm*smoothstep(-.2,.6,sc.y)*uF*.17*tr+vec3(.5,.56,.62)*sm*.045*(.35+uF);',
      ' c+=vec3(.027,.031,.039);c+=(h(px+fract(uT)*91.)-.5)*.022;',
      ' gl_FragColor=vec4(c,1.);}'
    ].join('\n');
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; }
    var pr;
    try { pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); }
    catch (e) { console.warn(e); fixo(); return; }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['uA', 'uB', 'uL', 'uM', 'uR', 'uC', 'uGz', 'uQ', 'uT', 'uF', 'uN', 'uO', 'uZ', 'uPu', 'uV', 'uE', 'uG', 'uI'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    ['uA', 'uB', 'uL', 'uM'].forEach(function (k, i) { gl.uniform1i(U[k], i); });
    function tex(im) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (f) { gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR); });
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (f) { gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE); });
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); return t;
    }
    var tx = [], SUF = ['', '-o', '-f', '-m'];
    function carrega(i) {
      return Promise.all(SUF.map(function (u) {
        return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = 'img/hero/' + O[i].n + u + '.webp' + V; });
      })).then(function (L) { gl.activeTexture(gl.TEXTURE0); tx[i] = L.map(tex); });
    }
    var W = 0, H = 0;
    function mede() {
      var r = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(cv.clientWidth * r), hh = Math.round(cv.clientHeight * r);
      if (!w || (w === W && hh === H)) return;
      W = cv.width = w; H = cv.height = hh; gl.viewport(0, 0, W, H); gl.uniform2f(U.uR, W, H);
      /* o quadrado da peça segue a mesma medida do CSS (foto e vídeo) */
      var q = foto.offsetWidth * r; gl.uniform1f(U.uQ, q);
      gl.uniform2f(U.uC, (foto.offsetLeft + foto.offsetWidth / 2) * r, (foto.offsetTop + foto.offsetWidth * .4) * r);
    }
    function s(a, b, x) { x = Math.min(Math.max((x - a) / (b - a), 0), 1); return x * x * (3 - 2 * x); }
    function ease(a, b, x) { x = Math.min(Math.max((x - a) / (b - a), 0), 1); return x < .5 ? 4 * x * x * x : 1 - Math.pow(2 - 2 * x, 3) / 2; }
    /* piscada: fecha rápido, abre um pouco mais devagar */
    function pisca(t0, l) { return s(t0, t0 + .08, l) * (1 - s(t0 + .1, t0 + .28, l)); }
    function desenha(t) {
      mede();
      var k = Math.floor(t / P), l = t - k * P, i = k % O.length, o = O[i];
      if (!tx[i]) return false;
      for (var j = 0; j < 4; j++) { gl.activeTexture(gl.TEXTURE0 + j); gl.bindTexture(gl.TEXTURE_2D, tx[i][j]); }
      var q = foto.offsetWidth, larg = REC ? q * .56 : Math.min(cv.clientWidth * .84, q * 1.04), perto = Math.max(larg / (o.vao * q), 1.5);
      /* começa colado nos olhos, recua até a peça inteira e volta para os olhos antes de trocar */
      var c = 1 - ease(.95, 2.15, l) + ease(P - .95, P + .25, l);
      gl.uniform1f(U.uZ, Math.exp(Math.log(perto) * c) * (1 + .03 * s(0, 1.2, l) * c + .035 * s(2, P, l) * (1 - c)));
      gl.uniform1f(U.uV, o.meio);
      gl.uniform1f(U.uT, REC ? t : t % 600);
      gl.uniform1f(U.uN, s(.85, 2, l) * (1 - s(P - 1.05, P - .4, l)));
      gl.uniform1f(U.uF, .3 + .7 * s(.6, 1.4, l) * (1 - .5 * s(1.8, 2.8, l)) * (1 - s(P - 1.1, P - .3, l)));
      /* pálpebras: abre pesada, pisca uma vez com a peça à mostra, fecha no fim */
      var ab = .5 * s(.02, .22, l) + .5 * s(.3, .52, l);
      gl.uniform1f(U.uO, ab * (1 - pisca(3.05, l)) * (1 - s(P - .26, P - .06, l)));
      /* olhar: salta para um lado, para o outro, e encara quem está vendo */
      var gx = -.42 * s(.5, .58, l) + .84 * s(.78, .88, l) - .42 * s(1.12, 1.24, l) + .34 * s(3.16, 3.24, l) - .34 * s(3.85, 3.95, l);
      var gy = .1 * s(.5, .58, l) - .1 * s(1.12, 1.24, l) + .02 * Math.sin(t * 2.1);
      gl.uniform2f(U.uGz, (k % 2 ? -gx : gx) + .015 * Math.sin(t * 3.3), gy);
      /* pupila: dilatada no escuro, contrai quando a luz chega */
      gl.uniform1f(U.uPu, -.38 * (1 - s(.95, 1.3, l)) + .4 * s(1, 1.35, l) * (1 - .6 * s(1.6, 2.6, l)) - .5 * s(P - 1, P - .4, l));
      gl.uniform3f(U.uE, o.p[0], o.p[1], o.p[2]); gl.uniform3f(U.uG, o.p[3], o.p[4], o.p[5]); gl.uniform3f(U.uI, o.cor[0], o.cor[1], o.cor[2]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return true;
    }
    if (REC) {
      Promise.all(O.map(function (_, i) { return carrega(i); })).then(function () { window.__P = P; window.__N = O.length; window.__quadro = desenha; window.__pronto = true; });
      return;
    }
    carrega(0).then(function () {
      for (var i = 1; i < O.length; i++) carrega(i);
      var t = 0, ult = 0, raf = 0, vis = true;
      function q(a) { raf = 0; if (d.hidden || !vis) { ult = 0; return; } if (ult) { var dt = Math.min((a - ult) / 1000, .05); t += dt; if (!desenha(t)) t -= dt; } else desenha(t); ult = a; pede(); }
      function pede() { if (!raf) raf = requestAnimationFrame(q); }
      pede();
      new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis) pede(); }).observe(cena);
      d.addEventListener('visibilitychange', function () { if (!d.hidden) pede(); });
    }).catch(fixo);
  }
})();
