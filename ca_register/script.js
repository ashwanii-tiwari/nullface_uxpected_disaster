document.addEventListener('DOMContentLoaded', function () {
  var $ = function (id) { return document.getElementById(id); };
  var runBtn = $('submitBtn'), realBtn = $('cancelBtn'), status = $('statusMsg');
  var form = $('regForm'), popup = $('popup'), popupText = $('popupText'), popupClose = $('popupClose');
  var slider = $('yearSlider');
  var dodges = 0, frozen = false, done = false;
  var chosen = { course: '', branch: '' };

  // 1. Runaway CANCEL button (it is the real register button)
  function jump() {
    var w = window.innerWidth - runBtn.offsetWidth - 10;
    var h = window.innerHeight - runBtn.offsetHeight - 10;
    runBtn.style.left = Math.max(0, Math.random() * w) + 'px';
    runBtn.style.top = Math.max(0, Math.random() * h) + 'px';
  }
  function near(el, x, y, d) {
    var r = el.getBoundingClientRect();
    var dx = Math.max(r.left - x, 0, x - r.right);
    var dy = Math.max(r.top - y, 0, y - r.bottom);
    return Math.sqrt(dx * dx + dy * dy) < d;
  }
  function chase(x, y) {
    if (frozen || done || !near(runBtn, x, y, 120)) return;
    dodges++;
    if (Math.random() < 1 / 10 || dodges % 15 === 0) {
      frozen = true;
      setTimeout(function () { frozen = false; }, 1200);
      return;
    }
    jump();
  }
  document.addEventListener('mousemove', function (e) { chase(e.clientX, e.clientY); });
  document.addEventListener('touchstart', function (e) { chase(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });

  // 2. Option chips: each one jumps away when the mouse points at it
  function setupChips(groupId, key, shownId, label) {
    var group = $(groupId), chips = Array.prototype.slice.call(group.querySelectorAll('.chip'));
    chips.forEach(function (chip) {
      var hovers = 0;
      function dodge() {
        hovers++;
        if (hovers % 3 === 0 || chip.classList.contains('picked')) return; // every 3rd time it holds still
        var gw = group.clientWidth - chip.offsetWidth, gh = group.clientHeight - chip.offsetHeight;
        var homeX = chip.offsetLeft - Number(chip.dataset.x || 0), homeY = chip.offsetTop - Number(chip.dataset.y || 0);
        var nx = Math.random() * gw - homeX, ny = Math.random() * gh - homeY;
        chip.dataset.x = nx; chip.dataset.y = ny;
        chip.style.transform = 'translate(' + nx + 'px,' + ny + 'px) rotate(' + (Math.random() * 40 - 20) + 'deg)';
      }
      chip.addEventListener('mouseenter', dodge);
      chip.addEventListener('touchstart', dodge, { passive: true });
      chip.addEventListener('click', function () {
        chips.forEach(function (c) { c.classList.remove('picked'); });
        chip.classList.add('picked');
        chosen[key] = chip.textContent;
        $(shownId).textContent = 'Chosen ' + label + ': ' + chip.textContent;
      });
    });
    return { group: group, chips: chips };
  }
  setupChips('courseOptions', 'course', 'courseShown', 'course');
  var branchGroup = setupChips('branchOptions', 'branch', 'branchShown', 'branch');

  // 3. Branch options reshuffle every 7 seconds
  setInterval(function () {
    var list = branchGroup.chips.slice().sort(function () { return Math.random() - 0.5; });
    list.forEach(function (c) { branchGroup.group.appendChild(c); c.style.transform = ''; c.dataset.x = 0; c.dataset.y = 0; });
  }, 7000);

  // 4. Year slider with Roman numerals that drifts by itself
  var roman = ['', 'I', 'II', 'III', 'IV', 'V'];
  function showYear() { $('yearValue').textContent = 'Year: ' + roman[slider.value]; }
  slider.addEventListener('input', showYear);
  setInterval(function () {
    var v = Number(slider.value) + (Math.random() < 0.5 ? -1 : 1);
    slider.value = Math.min(5, Math.max(1, v));
    showYear();
  }, 4500);

  // 5. Name label keeps changing, but always still says what to do
  var labels = [
    '1. Enter your full name',
    '1. Name please (yes, your own)',
    '1. Type your name (the bhoot is judging your spelling)',
    '1. Your name goes here. Not your pet\'s.'
  ];
  var li = 0;
  setInterval(function () { li = (li + 1) % labels.length; $('nameLabel').textContent = labels[li]; }, 5000);

  // 6. Boxes swap places every 12 seconds
  setInterval(function () {
    if (done) return;
    var boxes = document.querySelectorAll('#fields .box'), order = [0, 1, 2, 3, 4].sort(function () { return Math.random() - 0.5; });
    boxes.forEach(function (b, i) { b.style.order = order[i]; });
  }, 12000);

  // 7. Popups
  var quotes = [
    'Do you like pineapple on pizza? The bhoot must know.',
    'Did you hear footsteps behind you just now?',
    'The bhoot wants your WiFi password.',
    'Are you sure you are Motilal ke Moti?',
    'Your registration is 3% complete. Probably.',
    'Please give one samosa to the bhoot to continue.'
  ];
  function showPopup(text) {
    popupText.textContent = text;
    popupClose.style.left = '0'; popupClose.style.top = '0';
    popup.classList.remove('hidden');
  }
  setInterval(function () { if (!done) showPopup(quotes[Math.floor(Math.random() * quotes.length)]); }, 15000);
  popupClose.addEventListener('mouseover', function () {
    if (Math.random() < 0.5) {
      popupClose.style.left = (Math.random() * 160 - 80) + 'px';
      popupClose.style.top = (Math.random() * 60 - 30) + 'px';
    }
  });
  popupClose.addEventListener('click', function () { popup.classList.add('hidden'); });

  // 8. Big REGISTER button is a decoy
  var oracle = [
    'The bhoot whispers: the button you want is the small one that says CANCEL.',
    'The bhoot is laughing! This button does nothing. Try the small CANCEL button.',
    'A bhoot ate your form. Try again, faster.',
    'The bhoot says: this is the decoy button. Catch CANCEL instead.',
    'This button is haunted. Please use another.'
  ];
  var oi = 0;
  realBtn.addEventListener('click', function () {
    showPopup(oracle[oi % oracle.length]); oi++;
    status.textContent = 'Status: wrong button pressed. Catch the small CANCEL button.';
  });

  // 9. The real submit (the small CANCEL button)
  runBtn.addEventListener('click', function () {
    if (done) return;
    var name = $('fullName').value.trim(), reg = $('regNo').value.trim();
    var missing = [];
    if (!name) missing.push('name');
    if (!reg) missing.push('registration number');
    if (!chosen.course) missing.push('course');
    if (!chosen.branch) missing.push('branch');
    if (missing.length) {
      status.textContent = 'Status: still missing: ' + missing.join(', ') + '.';
      return;
    }
    done = true;
    runBtn.classList.add('hidden'); popup.classList.add('hidden');
    $('loadingWrap').classList.remove('hidden');
    status.textContent = 'Status: sending your soul to the haunted server...';
    setTimeout(function () { $('loadingBar').style.width = '99%'; }, 50);
    setTimeout(function () {
      status.textContent = 'Success! Welcome, ' + name + ' (' + reg + ', ' + chosen.course + ', Year ' + roman[slider.value] + ', ' + chosen.branch + '). You are registered for Culrav Avishkar 2026. Probably.';
    }, 7000);
  });

  form.addEventListener('submit', function (e) { e.preventDefault(); });
  showYear();
  jump();
});