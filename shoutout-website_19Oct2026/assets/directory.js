/* Swaps the sample creator cards for real ones, when creators who chose to
 * appear on the website match this city and niche. If the server can't be
 * reached, or nobody matches yet, the labelled samples stay. */
(function () {
  'use strict';

  var LANGUAGES = {
    ENGLISH: 'English', HINDI: 'Hindi', TELUGU: 'Telugu', TAMIL: 'Tamil', MARATHI: 'Marathi',
    BENGALI: 'Bengali', KANNADA: 'Kannada', GUJARATI: 'Gujarati', URDU: 'Urdu'
  };
  var list = document.querySelector('[data-directory]');
  if (!list) return;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function button(className, text) {
    var a = el('a', className, text);
    a.href = '/app/';
    return a;
  }
  function initials(name) {
    return name.trim().split(/\s+/).map(function (p) { return p.charAt(0); }).join('').slice(0, 2).toUpperCase();
  }

  function photo(creator) {
    var fallback = el('span', 'creator-photo', initials(creator.name));
    fallback.setAttribute('aria-hidden', 'true');
    if (!/^https:\/\//.test(creator.photoUrl || '')) return fallback;
    var img = el('img', 'creator-photo');
    img.alt = ''; img.loading = 'lazy'; img.width = 56; img.height = 56;
    img.onerror = function () { img.replaceWith(fallback); };
    img.src = creator.photoUrl;
    return img;
  }

  function card(creator) {
    var article = el('article', 'card creator');
    var head = el('div', 'creator-head');
    head.appendChild(photo(creator));
    var who = el('div');
    who.appendChild(el('h3', '', creator.name));
    who.appendChild(el('p', 'muted small', [creator.niches.join(', '), creator.city].filter(Boolean).join(' · ')));
    head.appendChild(who);
    if (creator.verified) head.appendChild(el('span', 'badge', 'Verified'));
    article.appendChild(head);

    if (creator.languages.length) {
      article.appendChild(el('p', 'small creator-langs', creator.languages.map(function (l) { return LANGUAGES[l] || l; }).join(', ')));
    }
    var facts = el('dl', 'facts');
    [
      ['followers', creator.followerTier],
      ['engagement', creator.engagementRate === null ? null : creator.engagementRate + '%'],
      ['starting rate', creator.startingRate === null ? null : '₹' + Math.round(creator.startingRate).toLocaleString('en-IN')]
    ].forEach(function (fact) {
      if (!fact[1]) return;
      var row = el('div');
      row.appendChild(el('dt', '', fact[0]));
      row.appendChild(el('dd', '', fact[1]));
      facts.appendChild(row);
    });
    article.appendChild(facts);

    var actions = el('div', 'creator-actions');
    actions.appendChild(button('btn solid', 'Invite Creator'));
    actions.appendChild(button('btn line', 'View Full Profile'));
    article.appendChild(actions);
    return article;
  }

  var query = new URLSearchParams();
  if (list.dataset.city) query.set('city', list.dataset.city);
  if (list.dataset.niche) query.set('niche', list.dataset.niche);
  fetch(list.dataset.api + '/directory/creators?' + query)
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (data) {
      if (!data.items.length) return;
      var cards = data.items.map(card);
      list.replaceChildren.apply(list, cards);
      document.querySelector('[data-sample-note]').hidden = true;
    })
    .catch(function (error) { console.warn('Showing sample creators.', error); });
})();
