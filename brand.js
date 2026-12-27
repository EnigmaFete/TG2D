/* TG2D — comportements communs : menu, simulateur, comparateur, demande de devis */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Menu mobile */
  const menu = $('#tgMenu');
  if (menu) {
    $('#tgOpen').addEventListener('click', () => menu.showModal());
    $('#tgClose').addEventListener('click', () => menu.close());
    menu.addEventListener('click', (e) => { if (e.target === menu || e.target.closest('a')) menu.close(); });
  }

  /* Comparateur gros œuvre / finitions */
  const ba = $('.tg-ba');
  if (ba) $('input', ba).addEventListener('input', (e) => ba.style.setProperty('--p', e.target.value + '%'));

  /* Filtres : réalisations et journal */
  const chips = $$('.tg-chip');
  chips.forEach((c) => c.addEventListener('click', () => {
    chips.forEach((o) => o.setAttribute('aria-pressed', String(o === c)));
    const want = c.dataset.filter === '*' ? null : c.dataset.filter.split('|');
    $$('[data-category]').forEach((a) => { a.hidden = !!want && !want.includes(a.dataset.category); });
  }));

  /* Carrières : « Postuler » choisit le poste dans le formulaire */
  $$('[data-poste]').forEach((a) => a.addEventListener('click', () => { $('#c-poste').value = a.dataset.poste; }));

  /* Simulateur de budget */
  const sim = $('#simulateur');
  if (sim) {
    const TYPES = {
      villa: { name: 'Villa haut standing', min: 4600, max: 6800, months: 8, besoin: 'tce' },
      immeuble: { name: 'Immeuble & résidentiel R+', min: 3600, max: 5200, months: 12, besoin: 'gros-oeuvre' },
      industriel: { name: 'Entrepôt & logistique', min: 2700, max: 4100, months: 7, besoin: 'industriel' },
      commercial: { name: 'Showroom & retail', min: 3200, max: 4800, months: 6, besoin: 'commercial' },
      renovation: { name: 'Rénovation & réhabilitation', min: 2200, max: 3900, months: 5, besoin: 'renovation' }
    };
    const SCOPES = {
      tce: { name: "Tous corps d'état", k: 1 },
      go: { name: 'Gros œuvre seul', k: 0.5 },
      so: { name: 'Second œuvre', k: 0.55 }
    };
    const REGIONS = { casa: 1, rabat: 1.02, tanger: 1.05, marrakech: 1.05, autre: 1.08 };
    const state = { type: 'villa', scope: 'tce' };
    const range = $('#simRange'), num = $('#simSurface'), region = $('#simRegion');
    const mad = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');

    const update = () => {
      const surface = Math.min(25000, Math.max(80, parseInt(num.value, 10) || 650));
      const t = TYPES[state.type], s = SCOPES[state.scope], k = s.k * REGIONS[region.value];
      const lo = mad(surface * t.min * k), hi = mad(surface * t.max * k);
      $('#simPrice').innerHTML = `<span>${lo}</span> à <span>${hi} MAD</span>`;

      let m = t.months;
      if (surface > 5000) m = Math.round(m * 1.5);
      else if (surface > 2000) m = Math.round(m * 1.25);
      else if (surface < 300) m = Math.max(4, Math.round(m * 0.75));
      if (state.scope !== 'tce') m = Math.max(3, Math.round(m * 0.65));
      $('#simDelay').textContent = `${Math.max(2, m - 1)} à ${m + 2} mois`;

      const msg = `Demande préparée avec le simulateur TG2D :\n- Projet : ${t.name}\n- Surface : ${surface} m²\n- Localisation : ${region.selectedOptions[0].text}\n- Travaux : ${s.name}\n- Estimation indicative : ${lo} à ${hi} MAD HT`;
      $('#simSend').href = `contact.html?besoin=${t.besoin}&msg=${encodeURIComponent(msg)}#contactForm`;
      $('#simWa').href = `https://wa.me/212618392328?text=${encodeURIComponent('Bonjour TG2D,\n' + msg)}`;
    };

    $$('[data-type],[data-scope]', sim).forEach((b) => b.addEventListener('click', () => {
      const key = b.dataset.type ? 'type' : 'scope';
      state[key] = b.dataset[key];
      $$(`[data-${key}]`, sim).forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      update();
    }));
    range.addEventListener('input', () => { num.value = range.value; update(); });
    num.addEventListener('input', () => { range.value = num.value; update(); });
    region.addEventListener('change', update);
    update();
  }

  /* Demande de devis (accueil et contact) */
  const form = $('#devisForm, #contactForm');
  if (form) {
    /* Champs préremplis depuis le simulateur : ?besoin=…&profil=…&msg=… */
    const q = new URLSearchParams(location.search);
    const fill = (name, v) => {
      const el = form.elements[name];
      if (!el || !v) return;
      if (el.options && ![...el.options].some((o) => o.value === v)) return;
      el.value = v;
    };
    fill('besoin', q.get('besoin')); fill('profil', q.get('profil')); fill('message', q.get('msg') || q.get('message'));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = $('button[type="submit"]', form), msg = $('.tg-msg', form), label = btn.textContent;
      const show = (ok, text) => { msg.hidden = false; msg.dataset.ok = ok ? '1' : '0'; msg.textContent = text; };
      btn.disabled = true; btn.textContent = 'Envoi en cours…'; msg.hidden = true;
      try {
        const r = await fetch('api/submit-inquiry.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(Object.fromEntries(new FormData(form)))
        });
        const d = await r.json();
        if (!d.success) throw new Error(d.error);
        form.reset();
        show(true, `Votre demande est enregistrée${d.reference ? ' sous la référence ' + d.reference : ''}. Un ingénieur vous répond sous 48 h ouvrées.`);
      } catch (err) {
        const known = err instanceof Error && err.message && !(err instanceof TypeError) && !(err instanceof SyntaxError);
        show(false, known ? err.message : "L'envoi n'a pas abouti. Appelez-nous au +212 618-392328 ou écrivez à contact@tg2d.ma.");
      } finally {
        btn.disabled = false; btn.textContent = label;
      }
    });
  }
})();
