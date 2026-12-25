/* The free tools. Everything runs in the browser: nothing typed here is sent
 * anywhere. The numbers come from the page itself (build/data/rates.mjs). */
(function () {
  'use strict';

  var dataNode = document.getElementById('tool-data');
  var data = dataNode ? JSON.parse(dataNode.textContent) : null;

  function rupees(n) { return '₹' + Math.round(n).toLocaleString('en-IN'); }
  /* Rounds to a tidy figure, so an estimate doesn't look exact. */
  function tidy(n) {
    var step = n >= 10000 ? 1000 : n >= 2000 ? 500 : 100;
    return Math.max(step, Math.round(n / step) * step);
  }
  function percent(n) { return (n >= 10 ? n.toFixed(1) : n.toFixed(2)) + '%'; }

  function setUpEngagement(form) {
    var out = form.parentElement.querySelector('output');
    function show(rate, rating, note) {
      out.querySelector('[data-rate]').textContent = rate;
      out.querySelector('[data-rating]').textContent = rating;
      out.querySelector('[data-note]').textContent = note;
    }
    function update() {
      var f = form.elements;
      var followers = Number(f.followers.value);
      if (!(followers > 0) || f.likes.value === '' || f.comments.value === '') return show('Enter the numbers', '–', '');
      var interactions = Number(f.likes.value) + Number(f.comments.value);
      if (interactions < 0) return show('Enter the numbers', '–', '');
      var rate = interactions / followers * 100;
      var band = data.engagement.filter(function (b) { return followers >= b.min; }).pop();
      var rating = rate < band.median ? 'Low' : rate < band.india[0] ? 'Average' : rate <= band.india[1] ? 'Good' : 'High';
      var notes = [];
      if (rate > 100) notes.push('That is more likes and comments than followers. Check the numbers, or the post may have gone viral.');
      else if (rating === 'High') notes.push('Higher than usual. Read the comments to make sure they are genuine.');
      if (followers < 1000) notes.push('Rated with the 1K to 10K group, the smallest we have figures for.');
      var views = Number(f.views.value);
      if (views > 0) notes.push('By views, ' + percent(interactions / views * 100) + ' of viewers liked or commented.');
      show(percent(rate), rating, notes.join(' '));
    }
    form.addEventListener('input', update);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    update();
  }

  function setUpRates(form) {
    var out = form.parentElement.querySelector('output');
    var campaign = out.querySelector('[data-campaign]');
    function update() {
      var f = form.elements;
      var price = data.platforms[f.platform.value].price[f.tier.value];
      var factor = data.niches[f.niche.value] * data.cities[f.city.value];
      var low = tidy(price[0] * factor);
      var high = tidy(price[1] * factor);
      out.querySelector('[data-range]').textContent = rupees(low) + ' to ' + rupees(high);
      var query = { create: 'campaign', min: low, max: high };
      // The app has no separate type for a full YouTube video.
      if (f.platform.value !== 'YOUTUBE_VIDEO') query.platform = f.platform.value;
      campaign.href = '/app/?' + new URLSearchParams(query);
    }
    form.addEventListener('input', update);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    update();
  }

  // ---------------------------------------------------------- contract

  var USAGE = {
    organic: "Organic social only. The brand may share or repost the content on its own social pages with credit to the creator. It may not use the content in paid ads without the creator's written agreement.",
    paid: "Paid ads and whitelisting. The brand may use the content in paid ads for this campaign, including ads run through the creator's account once the creator grants access."
  };

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      if (window.jspdf) return resolve();
      var script = document.createElement('script');
      script.src = src;
      script.onload = function () { resolve(); };
      script.onerror = function () { reject(new Error('Could not load ' + src)); };
      document.head.appendChild(script);
    });
  }
  function loadFont(name) {
    return fetch('/assets/vendor/' + name)
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then(function (buffer) {
        var binary = '';
        new Uint8Array(buffer).forEach(function (byte) { binary += String.fromCharCode(byte); });
        return btoa(binary);
      });
  }

  /* Draws the agreement at a text size and returns where it ended. */
  function drawContract(doc, terms, size) {
    var left = 48, width = 499, y = 48;
    var line = size * 1.4;
    function text(value, x, w, style, color) {
      doc.setFont('Noto', style).setFontSize(size).setTextColor(color || '#1c1a24');
      var lines = doc.splitTextToSize(value, w);
      doc.text(lines, x, y, { baseline: 'top', lineHeightFactor: 1.4 });
      return lines.length * line;
    }
    doc.setFont('Noto', 'bold').setFontSize(18).setTextColor('#1c1a24');
    doc.text('Influencer Collaboration Agreement', left, y, { baseline: 'top' });
    y += 28;
    y += text('Date: ' + terms.date, left, width, 'normal', '#625e70') + 8;
    doc.setDrawColor('#e5e7eb').line(left, y, left + width, y);
    y += 10;

    [
      ['Brand', terms.brand], ['Creator', terms.creator], ['Deliverables', terms.deliverables], ['Rate', terms.rate],
      ['Timeline', terms.days + (terms.days === 1 ? ' day' : ' days') + ' from the date both sides sign']
    ].forEach(function (row) {
      text(row[0], left, 100, 'bold');
      y += text(row[1], left + 110, width - 110, 'normal') + 4;
    });
    y += 6;

    [
      ['Revisions', terms.revisions === 0
        ? 'No free revisions are included.'
        : terms.revisions + ' free revision' + (terms.revisions === 1 ? '' : 's') + ' included. A revision covers changes within the agreed deliverables. Anything more needs new terms.'],
      ['Content usage rights', USAGE[terms.usage]],
      ['Paid partnership disclosure (ASCI)', 'The creator must clearly label every post as advertising, as the ASCI influencer guidelines require: use the platform\'s "Paid Partnership" tag where there is one, and "Ad" or "#ad" where viewers see it without tapping "more". The brand must not ask for the label to be removed or hidden.'],
      ['Payment', 'The brand pays the full rate within 7 days of approving the deliverables. The brand must approve them or ask for a revision within 5 days of receiving them. The rate does not include GST. If tax must be deducted at source, the brand deducts it and gives the creator the certificate.'],
      ['Honest content', 'The creator gives an honest opinion and makes no false claims. The brand is responsible for the facts it supplies about its product.'],
      ['Cancellation', 'Either side may cancel in writing before work starts, at no cost. After that, the brand pays for the work already done.'],
      ['Disputes', 'Both sides first try to settle a problem in writing. Indian law applies to this agreement.']
    ].forEach(function (clause) {
      y += text(clause[0], left, width, 'bold', '#2952AB');
      y += text(clause[1], left, width, 'normal') + 6;
    });

    y += 30;
    [[terms.brand, 'For the brand', left], [terms.creator, 'Creator', left + 262]].forEach(function (side) {
      doc.setDrawColor('#1c1a24').line(side[2], y, side[2] + 237, y);
      var top = y;
      y += 8;
      y += text(side[0], side[2], 237, 'bold');
      y += text(side[1] + '. Signature and date', side[2], 237, 'normal', '#625e70');
      y = top;
    });
    y += 8 + line * 4;

    doc.setFont('Noto', 'normal').setFontSize(8).setTextColor('#625e70');
    doc.text('Made with the free contract generator at shout-out.me. A general template, not legal advice.', left, 812);
    return y;
  }

  function makeContract(terms) {
    return Promise.all([loadScript('/assets/vendor/jspdf.umd.min.js'), loadFont('NotoSans-Regular.ttf'), loadFont('NotoSans-Bold.ttf')])
      .then(function (loaded) {
        // Shrinks the text a little at a time until it fits on one page.
        for (var size = 10; ; size -= 0.5) {
          var doc = new window.jspdf.jsPDF({ unit: 'pt', format: 'a4', compress: true });
          doc.addFileToVFS('r.ttf', loaded[1]); doc.addFont('r.ttf', 'Noto', 'normal');
          doc.addFileToVFS('b.ttf', loaded[2]); doc.addFont('b.ttf', 'Noto', 'bold');
          doc.setProperties({ title: 'Influencer Collaboration Agreement' });
          if (drawContract(doc, terms, size) <= 795 || size <= 6) return doc;
        }
      });
  }

  function setUpContract(form) {
    var error = form.querySelector('[role=alert]');
    var submit = form.querySelector('[type=submit]');
    function fail(message) { error.textContent = message; error.hidden = !message; }
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var f = form.elements;
      var typed = [f.brand.value, f.creator.value, f.deliverables.value].map(function (v) { return v.trim(); });
      if (typed.some(function (v) { return !v; })) return fail('Fill in the brand, creator and deliverables.');
      // The PDF font covers English and European letters only.
      if (/[^\u0020-\u007e\u00a0-\u017f\u2013\u2014\u2018-\u201d\u2022\u2026\u20b9\s]/.test(typed.join(' '))) {
        return fail('Please use English letters. The PDF can’t show other scripts or emoji yet.');
      }
      fail('');
      submit.disabled = true;
      submit.textContent = 'Making your PDF…';
      makeContract({
        date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
        brand: typed[0], creator: typed[1], deliverables: typed[2],
        rate: rupees(Number(f.rate.value)), days: Number(f.days.value),
        usage: f.usage.value, revisions: Number(f.revisions.value)
      })
        .then(function (doc) { doc.save('influencer-agreement.pdf'); })
        .catch(function (e) { console.error(e); fail('The PDF could not be made. Check your connection and try again.'); })
        .finally(function () { submit.disabled = false; submit.textContent = 'Download PDF'; });
    });
  }

  var setUp = { engagement: setUpEngagement, rates: setUpRates, contract: setUpContract };
  Object.keys(setUp).forEach(function (id) {
    var form = document.getElementById(id);
    if (form) setUp[id](form);
  });
})();
