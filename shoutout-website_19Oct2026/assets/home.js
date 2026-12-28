/* Draws the homepage creator cards, case studies and cost estimator from
 * /data/homepage.json. No libraries. If the file can't be loaded, the
 * sections that need it stay hidden and the rest of the page still works. */
(function () {
  'use strict';

  var APP = '/app/';

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function rupees(n) { return '₹' + Math.round(n).toLocaleString('en-IN'); }
  function compact(n) {
    if (n >= 1e5) return (n / 1e5).toFixed(1).replace(/\.0$/, '') + ' lakh';
    if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
    return String(Math.round(n));
  }
  /* Rounds to a tidy figure, so an estimate doesn't look exact. */
  function tidy(n) {
    var step = n >= 10000 ? 1000 : n >= 2000 ? 500 : 100;
    return Math.max(step, Math.round(n / step) * step);
  }
  function link(className, text, href) {
    var a = el('a', className, text);
    a.href = href;
    return a;
  }
  function showSection(id, sample) {
    var section = document.getElementById(id);
    section.hidden = false;
    section.querySelectorAll('[data-sample-note]').forEach(function (note) { note.hidden = !sample; });
    return section;
  }

  function drawCreators(data) {
    var section = showSection('creators', data.sample);
    var list = section.querySelector('[data-list]');
    data.items.slice(0, 6).forEach(function (c) {
      var card = el('article', 'card creator');
      var head = el('div', 'creator-head');
      if (c.photo) {
        var img = el('img', 'creator-photo');
        img.src = c.photo; img.alt = ''; img.loading = 'lazy'; img.width = 56; img.height = 56;
        head.appendChild(img);
      } else {
        var initials = c.name.split(' ').map(function (p) { return p.charAt(0); }).join('').slice(0, 2);
        var avatar = el('span', 'creator-photo', initials);
        avatar.setAttribute('aria-hidden', 'true');
        head.appendChild(avatar);
      }
      var who = el('div');
      who.appendChild(el('h3', '', c.name));
      who.appendChild(el('p', 'muted small', c.niche + ' · ' + c.city));
      head.appendChild(who);
      card.appendChild(head);

      var facts = el('dl', 'facts');
      [[compact(c.followers), c.platform + ' followers'], [c.engagement + '%', 'engagement'], [rupees(c.startingRate), 'starting rate']]
        .forEach(function (f) {
          var d = el('div');
          d.appendChild(el('dt', '', f[1]));
          d.appendChild(el('dd', '', f[0]));
          facts.appendChild(d);
        });
      card.appendChild(facts);

      var actions = el('div', 'creator-actions');
      actions.appendChild(link('btn solid', 'Invite Creator', APP));
      actions.appendChild(link('btn line', 'View Full Profile', APP));
      card.appendChild(actions);
      list.appendChild(card);
    });
  }

  function drawCaseStudies(data) {
    var section = showSection('results', data.sample);
    var list = section.querySelector('[data-list]');
    data.items.slice(0, 3).forEach(function (s) {
      var card = el('article', 'card');
      card.appendChild(el('h3', '', s.brand));
      card.appendChild(el('p', 'muted small', s.place));
      var stats = el('div', 'stats');
      s.stats.forEach(function (x) {
        var d = el('div');
        d.appendChild(el('strong', '', x.value));
        d.appendChild(el('span', 'muted small', x.label));
        stats.appendChild(d);
      });
      card.appendChild(stats);
      card.appendChild(el('p', '', s.summary));
      list.appendChild(card);
    });
  }

  function setUpEstimator(data) {
    var section = showSection('estimator', false);
    var form = section.querySelector('form');
    var f = form.elements;
    function fill(select, entries) {
      entries.forEach(function (e) { select.add(new Option(e[1], e[0])); });
    }
    fill(f.platform, Object.keys(data.platforms).map(function (k) { return [k, data.platforms[k].label]; }));
    fill(f.tier, Object.keys(data.tiers).map(function (k) { return [k, data.tiers[k]]; }));
    fill(f.city, Object.keys(data.cities).map(function (k) { return [k, data.cities[k].label]; }));

    function update() {
      var rate = data.platforms[f.platform.value][f.tier.value];
      var city = data.cities[f.city.value];
      var count = Math.min(50, Math.max(1, Math.round(Number(f.count.value)) || 1));
      var low = tidy(rate.price[0] * city.priceFactor * count);
      var high = tidy(rate.price[1] * city.priceFactor * count);
      section.querySelector('[data-budget]').textContent = rupees(low) + ' to ' + rupees(high);
      section.querySelector('[data-reach]').textContent =
        compact(tidy(rate.reach[0] * city.localShare * count)) + ' to ' +
        compact(tidy(rate.reach[1] * city.localShare * count)) + ' people';
      section.querySelector('[data-post]').href = APP + '?' + new URLSearchParams({
        create: 'campaign', platform: f.platform.value, min: low, max: high
      });
    }
    form.addEventListener('input', update);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    f.count.addEventListener('change', function () {
      f.count.value = Math.min(50, Math.max(1, Math.round(Number(f.count.value)) || 1));
      update();
    });
    update();
  }

  fetch('/data/homepage.json')
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (data) {
      drawCreators(data.creators);
      drawCaseStudies(data.caseStudies);
      setUpEstimator(data.estimator);
    })
    .catch(function (error) { console.error('Homepage data could not be loaded.', error); });
})();
