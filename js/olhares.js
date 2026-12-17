/* Olhares no escuro: no preto acende só o olho que ele tatuou; a luz de brasa sobe e mostra a peça; apaga, pisca e vira o próximo. */
(function () {
  var d = document, cena = d.getElementById('cena'), cv = d.getElementById('gl'), vd = d.getElementById('vd'), foto = d.getElementById('foto');
  var O = window.OLHOS, REC = /[?&]rec=1/.test(location.search), CEL = matchMedia('(max-width:760px)').matches;
  var CALMO = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var P = 5.4, V = '?v=1';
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
      'precision highp float;uniform sampler2D uA;uniform vec2 uR;uniform float uQ,uT,uF,uN,uO,uZ;uniform vec2 uC;uniform vec4 uE,uG;uniform vec2 uI;',
      'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
      'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}',
      'float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+17.1;a*=.5;}return s;}',
      /* olho: elipse inclinada que abre e fecha na vertical */
      'float olho(vec2 q,vec4 e,float a){vec2 v=q-e.xy;float c=cos(a),s=sin(a);v=vec2(v.x*c+v.y*s,-v.x*s+v.y*c)/e.zw;v.y/=max(uO,.02);return 1.-smoothstep(.8,1.12,length(v));}',
      'void main(){',
      ' vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y);',
      ' vec2 q=(px-uC)/uQ+vec2(.5,.4);q=(q-vec2(.5,.4))*(1.-.035*uZ)+vec2(.5,.4);',
      ' vec3 a=vec3(0.);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)a=texture2D(uA,q).rgb;',
      ' float l=dot(a,vec3(.3,.5,.2));',
      ' float fu=fb(vec2(q.x*2.6+uT*.03,q.y*2.3+uT*.16));',
      ' float fu2=fb(vec2(q.x*5.+fu*1.6,q.y*3.6+uT*.3));',
      /* frente de luz: sobe de baixo, com a borda quebrada pela fumaça */
      ' float y=1.-q.y+(fu-.5)*.34+abs(q.x-.5)*.35;',
      ' float lu=1.-smoothstep(uN*1.75-.42,uN*1.75,y);',
      ' float fr=exp(-pow((y-uN*1.75+.2)*4.6,2.))*(1.-smoothstep(.75,1.,uN));',
      ' float tr=.94+.06*sin(uT*11.)*sin(uT*7.3);',
      ' vec3 br=vec3(1.,.3,.07);',
      ' vec3 c=a*lu*1.08;',
      ' c+=l*br*fr*1.5*tr;',
      /* brasa que fica por baixo, como a luz dos reels dele */
      ' float bx=exp(-pow((q.x-.5)*2.2,2.))*smoothstep(.35,1.,q.y);',
      ' c=mix(c,l*br*1.5,clamp(bx*uF*.8,0.,.8)*tr);',
      ' float sm=smoothstep(.42,.85,fu2)*exp(-pow((q.x-.5)*1.25,2.));',
      ' c+=br*sm*smoothstep(.2,1.,q.y)*uF*.17*tr+vec3(.5,.56,.62)*sm*.045*(.35+uF);',
      ' float e=max(olho(q,uE,uI.x),olho(q,uG,uI.y));',
      ' c=mix(c,a*1.12,e*(1.-lu)*smoothstep(.02,.3,uO));',
      ' float ha=exp(-pow(length((q-uE.xy)*vec2(1.,1.3))*11.,2.))+exp(-pow(length((q-uG.xy)*vec2(1.,1.3))*11.,2.));',
      ' vec3 ic=texture2D(uA,uG.xy+vec2(uG.z*.35,uG.w*.3)).rgb;c+=ic*ha*.05*(1.-lu)*uO;',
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
    var U = {}; ['uA', 'uR', 'uQ', 'uT', 'uF', 'uN', 'uO', 'uZ', 'uC', 'uE', 'uG', 'uI'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    function tex(im) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (f) { gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR); });
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (f) { gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE); });
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); return t;
    }
    var tx = [];
    function carrega(i) { return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { tx[i] = tex(im); ok(); }; im.onerror = no; im.src = 'img/hero/' + O[i][0] + '.webp' + V; }); }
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
    function desenha(t) {
      mede();
      var k = Math.floor(t / P), l = t - k * P, i = k % O.length;
      if (!tx[i]) return false;
      var o = O[i][1];
      gl.bindTexture(gl.TEXTURE_2D, tx[i]);
      gl.uniform1f(U.uT, REC ? t : t % 600);
      gl.uniform1f(U.uN, s(.45, 1.75, l) * (1 - s(4.05, 4.75, l)));
      gl.uniform1f(U.uF, .12 + .88 * s(.3, 1.2, l) * (1 - .45 * s(1.5, 2.6, l)) * (1 - s(4.0, 4.8, l)));
      gl.uniform1f(U.uO, s(.02, .2, l) * (1 - s(P - .16, P - .02, l)));
      gl.uniform1f(U.uZ, l / P);
      gl.uniform4f(U.uE, o[0], o[1], o[2], o[3]); gl.uniform4f(U.uG, o[5], o[6], o[7], o[8]); gl.uniform2f(U.uI, o[4], o[9]);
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
