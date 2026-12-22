/* Prix taxe comprise selon le pays du visiteur (22/12/2026). Le pays est déduit du fuseau horaire du navigateur : rien n'est demandé, enregistré ni envoyé.
   Fuseau absent de la liste (États-Unis, Canada, inconnu…) : la page garde ses prix hors taxe. Taux et fuseaux : config.json > vat, lus un par un sur la page de paiement. */
(function () {
  var d = document, ZONES = {"Europe/Paris":["FR",20],"Europe/Berlin":["DE",19],"Europe/Madrid":["ES",21],"Europe/Brussels":["BE",21],"Europe/Rome":["IT",22],"Europe/Lisbon":["PT",23],"Europe/Amsterdam":["NL",21],"Europe/Vienna":["AT",20],"Europe/Luxembourg":["LU",17],"Europe/Dublin":["IE",23],"Europe/Copenhagen":["DK",25],"Europe/Stockholm":["SE",25],"Europe/Helsinki":["FI",25.5],"Europe/Warsaw":["PL",23],"Europe/Bucharest":["RO",21],"Europe/Athens":["GR",24],"Europe/Budapest":["HU",27],"Europe/Prague":["CZ",21],"Europe/Bratislava":["SK",23],"Europe/Ljubljana":["SI",22],"Europe/Zagreb":["HR",25],"Europe/Sofia":["BG",20],"Europe/Tallinn":["EE",24],"Europe/Riga":["LV",21],"Europe/Vilnius":["LT",21],"Europe/Malta":["MT",18],"Asia/Nicosia":["CY",19],"Europe/London":["GB",20],"Europe/Zurich":["CH",8.1],"Europe/Oslo":["NO",25]}, root = d.querySelector('[data-vat]'), zone = '';
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  var hit = Object.prototype.hasOwnProperty.call(ZONES, zone) ? ZONES[zone] : null;
  if (!root || !hit) { return; }
  var t = JSON.parse(root.getAttribute('data-vat')), lang = d.documentElement.lang || 'en';
  var num = function (n, digits) { return n.toFixed(digits).replace('.', t.decimal); };
  var money = function (cents) { return t.pattern.replace('{n}', num(cents / 100, 2)); };
  var gross = function (cents) { return cents + Math.round(cents * hit[1] / 100); };
  var country = hit[0];
  try { country = new Intl.DisplayNames([lang], { type: 'region' }).of(hit[0]) || hit[0]; } catch (e) {}
  [].forEach.call(d.querySelectorAll('[data-price]'), function (el) {
    var cents = Math.round(parseFloat(el.getAttribute('data-price')) * 100), kind = el.getAttribute('data-show');
    if (kind === 'net') { el.textContent = t.incl + ' · ' + t.net.replace('{p}', money(cents)); return; }
    el.textContent = money(gross(cents)) + (kind === 'full' ? ' ' + t.incl : '');
  });
  var note = d.querySelector('[data-vat-note]');
  if (note) { note.textContent = t.note.replace('{rate}', num(hit[1], hit[1] % 1 ? 1 : 0) + t.percent).replace('{country}', country); }
  d.documentElement.setAttribute('data-vat-country', hit[0]);
})();
