(() => {
  const C = window.CONFIG || {}, $ = (id) => document.getElementById(id);
  const scene = $('scene'), ticket = $('ticket'), ombre = $('ombre'), verso = $('verso'), recto = $('recto'), form = $('form');
  const calme = matchMedia('(prefers-reduced-motion: reduce)');
  const demo = !C.ENDPOINT;

  // ---------- Phase du jeu ----------
  let phase = C.PHASE || 'jeu';
  const essai = demo && new URLSearchParams(location.search).get('phase');
  if (['jeu', 'teasing', 'termine'].includes(essai)) phase = essai;
  if (phase === 'auto') {
    const t = Date.now();
    phase = t < Date.parse(C.OUVERTURE) ? 'teasing' : t >= Date.parse(C.FERMETURE) ? 'termine' : 'jeu';
  }
  const textes = {
    teasing: ['Ton évasion se prépare.', 'Le 3 mars 2027, le manga sort en librairie et le jeu ouvre. À gagner : un séjour à San Francisco et Alcatraz.', '3 mars'],
    termine: ['Les portes sont refermées.', 'Merci à tous ! Le nom du gagnant sera annoncé à Japan Expo, en juillet 2027.', 'Terminé']
  };
  if (textes[phase]) {
    const [h, p, m] = textes[phase];
    $('h1').textContent = h; $('texte').textContent = p; $('mot').textContent = m;
    $('mot').hidden = false; $('jouer').hidden = true; $('lien').hidden = true;
    scene.classList.add('fin');
  }

  // Épaisseur du ticket
  for (const z of [3, 1.5, 0, -1.5, -3]) {
    const i = new Image(); i.src = 'assets/tranche.png'; i.alt = ''; i.className = 'tranche'; i.draggable = false;
    i.style.transform = `translateZ(${z}px)`; ticket.prepend(i);
  }

  // ---------- Mise en place selon l'écran ----------
  let L = 390, y0 = 0, s0 = .488;
  const mesurer = () => {
    L = scene.clientWidth;
    if (scene.classList.contains('dos')) return;
    const haut = $('haut').offsetTop + $('haut').offsetHeight - 24, bas = $('bas').offsetTop, libre = bas - haut;
    s0 = Math.max(.24, Math.min(.488, (libre - 34) / 560));
    y0 = haut + libre / 2 - (60 + 346);
  };

  // ---------- Mouvement ----------
  let dos = false, valide = false, k = 0, rx = 0, ry = 0, vx = 0, vy = 0, main = null, plat = false, angle = 0, t = performance.now();
  const z0 = phase === 'termine' ? -84 : -108;
  const pose = (ax, ay, o) => {
    const e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, a = Math.sin(Math.PI * k), f = 1 - e;
    const X = 12 * f - 16 * a + ax, Y = -14 * f + 180 * e + ay, Z = z0 * f, H = 110 * a, ty = y0 * f, fin = Math.min(1, (L - 20) / 308);
    let s = s0 + (fin - s0) * e - .04 * a;
    const R = Math.PI / 180, cx = Math.cos(X * R), sx = Math.sin(X * R), cy = Math.cos(Y * R), sy = Math.sin(Y * R), cz = Math.cos(Z * R), sz = Math.sin(Z * R);
    for (let n = 0; n < 3; n++) { // le ticket ne dépasse jamais de l'écran
      let m = 1;
      for (const [u, v] of [[154, 346], [154, -346], [-154, 346], [-154, -346]]) {
        const x = (u * cz - v * sz) * s, y = (u * sz + v * cz) * s, z1 = -x * sy, z = y * sx + z1 * cx + H;
        m = Math.max(m, Math.abs(x * cy * 1300 / (1300 - z)) / (L / 2 - 8));
      }
      s /= m;
    }
    angle = Y;
    return `translate3d(${o * (14 + 40 * a)}px,${ty + o * (22 + 60 * a)}px,${o ? 0 : H}px) rotateX(${X}deg) rotateY(${Y}deg) rotateZ(${Z}deg) scale(${s})`;
  };
  const image = (n) => {
    requestAnimationFrame(image);
    const dt = Math.min(.04, (n - t) / 1000), s = n / 1000; t = n;
    const cible = dos ? 1 : 0;
    if (k !== cible) {
      k = calme.matches ? cible : dos ? Math.min(1, k + dt / 1.25) : Math.max(0, k - dt / 1.25);
      if (k === 0) auRepos();
    }
    if (!main) {
      const but = Math.round(ry / 360) * 360;
      vy += (-60 * (ry - but) - 8 * vy) * dt; ry += vy * dt;
      vx += (-90 * rx - 9 * vx) * dt; rx += vx * dt;
    }
    let by = phase === 'termine' ? 208 : 0, bx = 0;
    if (!calme.matches && !main) {
      if (phase === 'teasing') by = (s * 32) % 360;
      else { by += Math.sin(s * .9) * (phase === 'termine' ? 9 : 11) * (1 - k); bx = Math.cos(s * .7) * 4 * (1 - k); }
    } else if (phase === 'teasing' && !main) by = 194;
    const X = rx + bx, Y = ry + by;
    ombre.style.transform = pose(X, Y, 1);
    const p = pose(X, Y, 0);
    // Une fois retourné et immobile, le dos quitte la 3D : le texte est net
    const net = k === 1 && Math.abs(ry % 360) < .15 && Math.abs(rx) < .15 && Math.abs(vy) < 1 && Math.abs(vx) < 1;
    const fin = Math.min(1, (L - 20) / 308);
    ticket.style.transform = net ? (fin < 1 ? `scale(${fin})` : 'none') : p;
    if (net !== plat) {
      plat = net;
      ticket.style.transformStyle = net ? 'flat' : 'preserve-3d';
      for (const c of ticket.children) if (c !== verso) c.style.visibility = net ? 'hidden' : 'visible';
      verso.style.transform = net ? 'none' : '';
      verso.style.backfaceVisibility = verso.style.webkitBackfaceVisibility = net ? 'visible' : '';
    }
    $('lueur').style.backgroundPosition = `0 ${50 + (angle + 14) * 2.6}%`;
    $('ville').style.transform = `translate(${-Math.sin(Y * Math.PI / 180) * 16}px,${12 * Math.tanh(X / 40)}px) scale(${1 + k * .06})`;
  };

  // ---------- Recto / verso ----------
  const auRepos = () => {
    if (phase !== 'jeu') return;
    form.hidden = true;
    if (valide) { $('mot').textContent = 'Bonne chance'; $('mot').classList.add('long'); $('mot').hidden = false; }
  };
  const tourner = (v) => {
    dos = v; if (v) form.hidden = false;
    scene.classList.toggle('dos', v); $('revenir').hidden = !v;
    scrollTo(0, 0); mesurer();
    if (v) setTimeout(() => dos && $('revenir').focus({ preventScroll: true }), 1400);
  };
  $('jouer').onclick = () => tourner(true);
  $('revenir').onclick = () => { tourner(false); $('jouer').focus({ preventScroll: true }); };

  // Faire tourner le ticket au doigt
  ticket.addEventListener('pointerdown', (e) => {
    if (dos || k > 0) return;
    main = { x: e.clientX, y: e.clientY, rx, ry }; ticket.setPointerCapture(e.pointerId);
    if (phase === 'jeu' && !valide) form.hidden = false;
  });
  ticket.addEventListener('pointermove', (e) => {
    if (!main) return;
    const a = ry; ry = main.ry + (e.clientX - main.x) * .8; rx = main.rx - (e.clientY - main.y) * .25; vy = (ry - a) * 30;
  });
  for (const n of ['pointerup', 'pointercancel']) ticket.addEventListener(n, () => { main = null; });

  // ---------- Formulaire ----------
  const erreur = (id, msg) => { $('e-' + id).textContent = msg; $(id)?.setAttribute('aria-invalid', String(!!msg)); return !msg; };
  const auj = new Date().toISOString().slice(0, 10); $('naissance').max = auj;
  const verifier = () => {
    const n = $('naissance').value;
    return [
      erreur('prenom', $('prenom').value.trim() ? '' : 'À remplir'),
      erreur('nomf', $('nomf').value.trim() ? '' : 'À remplir'),
      erreur('email', /^\S+@\S+\.\S+$/.test($('email').value.trim()) ? '' : 'Vérifie ton adresse'),
      erreur('naissance', n && n >= '1900-01-01' && n <= auj ? '' : 'À remplir'),
      erreur('reglement', $('reglement').checked ? '' : 'Coche cette case pour participer.')
    ].every(Boolean);
  };
  let essaye = false;
  form.addEventListener('input', () => { if (essaye) verifier(); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); essaye = true; $('e-envoi').textContent = '';
    if (!verifier()) { vy = calme.matches ? 0 : 190; form.querySelector('[aria-invalid=true]').focus(); return; }
    const d = Object.fromEntries(new FormData(form)); d.reglement = true;
    if (d.site) return; // robot
    delete d.site;
    if (!demo) {
      $('valider').disabled = true; $('valider').textContent = 'Envoi…';
      try {
        const r = await fetch(C.ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
        if (!r.ok) throw r.status;
      } catch (x) {
        $('e-envoi').textContent = x === 409 ? 'Cette adresse participe déjà.' : 'Envoi impossible. Vérifie ta connexion et réessaie.';
        return;
      } finally { $('valider').disabled = false; $('valider').textContent = 'Valider'; }
    }
    valide = true;
    $('nom-prenom').textContent = d.prenom.trim(); $('nom-nom').textContent = d.nom.trim(); $('nom').hidden = false;
    $('h1').textContent = `C'est validé, ${d.prenom.trim()}.`;
    $('texte').textContent = demo ? "Démo : rien n'a été envoyé ni enregistré." : 'Tirage au sort début juin 2027. Bonne chance !';
    $('jouer').hidden = true; scene.classList.add('fin');
    document.activeElement?.blur(); tourner(false);
  });

  mesurer();
  addEventListener('resize', mesurer); addEventListener('load', mesurer); document.fonts?.ready.then(mesurer);
  requestAnimationFrame(image);
})();
