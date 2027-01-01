/* Cairo International Book Fair 2027 — invitation app */
(function () {
  "use strict";

  var VENUE = "Egypt International Exhibition Center, El-Moshir Tantawy Axis, Fifth Settlement, New Cairo";

  var DAYS = [
    { id: "2027-01-20", dow: "Wed", num: "20", mon: "Jan", full: "Wednesday, 20 January 2027", wknd: false },
    { id: "2027-01-21", dow: "Thu", num: "21", mon: "Jan", full: "Thursday, 21 January 2027", wknd: false },
    { id: "2027-01-22", dow: "Fri", num: "22", mon: "Jan", full: "Friday, 22 January 2027", wknd: true },
    { id: "2027-01-23", dow: "Sat", num: "23", mon: "Jan", full: "Saturday, 23 January 2027", wknd: true },
    { id: "2027-01-24", dow: "Sun", num: "24", mon: "Jan", full: "Sunday, 24 January 2027", wknd: false },
    { id: "2027-01-25", dow: "Mon", num: "25", mon: "Jan", full: "Monday, 25 January 2027", wknd: false },
    { id: "2027-01-26", dow: "Tue", num: "26", mon: "Jan", full: "Tuesday, 26 January 2027", wknd: false },
    { id: "2027-01-27", dow: "Wed", num: "27", mon: "Jan", full: "Wednesday, 27 January 2027", wknd: false },
    { id: "2027-01-28", dow: "Thu", num: "28", mon: "Jan", full: "Thursday, 28 January 2027", wknd: false },
    { id: "2027-01-29", dow: "Fri", num: "29", mon: "Jan", full: "Friday, 29 January 2027", wknd: true },
    { id: "2027-01-30", dow: "Sat", num: "30", mon: "Jan", full: "Saturday, 30 January 2027", wknd: true },
    { id: "2027-01-31", dow: "Sun", num: "31", mon: "Jan", full: "Sunday, 31 January 2027", wknd: false },
    { id: "2027-02-01", dow: "Mon", num: "1", mon: "Feb", full: "Monday, 1 February 2027", wknd: false },
    { id: "2027-02-02", dow: "Tue", num: "2", mon: "Feb", full: "Tuesday, 2 February 2027", wknd: false }
  ];

  var TIMES = [
    { id: "11:00 AM", title: "11:00 AM", note: "Late morning" },
    { id: "2:00 PM", title: "2:00 PM", note: "Afternoon" },
    { id: "5:00 PM", title: "5:00 PM", note: "Late afternoon" }
  ];

  var NO_LABELS = [
    "no",
    "nope",
    "busy?",
    "bold move",
    "shy button",
    "nice try!",
    "books > couch",
    "plot twist: no",
    "still running",
    "too slow!",
    "wrong choice",
    "almost got me",
    "you know it\u2019s Yes"
  ];

  var NO_CAPTIONS = [
    "Pssst\u2026 one button is shy.",
    "It keeps moving. I think it means well.",
    "Cardio for your cursor. Love that for you.",
    "Yes is standing right there, very patiently.",
    "At this point the books are rooting for Yes."
  ];

  var state = {
    step: 1,
    noAttempts: 0,
    noX: 0,
    noY: 0,
    noScale: 1,
    lastEvade: 0,
    day: null,
    time: null,
    confirming: false,
    confirmed: false
  };

  var $ = function (id) { return document.getElementById(id); };

  var liveRegion = $("live-region");
  var yesBtn = $("yes-btn");
  var noBtn = $("no-btn");
  var runway = $("no-arena");
  var noCaption = $("no-nudge");
  var dayGrid = $("day-grid");
  var timeList = $("time-list");
  var toTimeBtn = $("to-time-btn");
  var toSummaryBtn = $("to-summary-btn");
  var chosenChip = $("chosen-day-chip");
  var summaryDay = $("summary-day");
  var summaryTime = $("summary-time");
  var sentenceEl = $("copy-sentence");
  var copyBtn = $("copy-btn");
  var copyLabel = $("copy-btn-label");
  var copyFeedback = $("copy-feedback");
  var confirmBtn = $("confirm-btn");
  var confirmLabel = $("confirm-btn-label");
  var confirmNote = $("confirm-note");
  var changePlanBtn = $("change-plan-btn");
  var partyOverlay = $("party-overlay");
  var screenConfetti = $("confetti-layer");
  var cardConfetti = $("card-confetti");

  var CONFETTI_COLORS = ["#C94A4A", "#F0B94D", "#266948", "#E67A6E", "#4A8BA8", "#F4A261"];

  function announce(msg) {
    if (!liveRegion) return;
    liveRegion.textContent = "";
    window.requestAnimationFrame(function () { liveRegion.textContent = msg; });
  }

  function reduceMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* ---------------- steps ---------------- */

  function showStep(n, direction) {
    var current = document.querySelector(".step.is-active");
    var next = $("step-" + n);
    if (!next) return;
    if (current === next) return;

    if (current) {
      current.hidden = true;
      current.classList.remove("is-active", "is-entering-forward", "is-entering-back");
    }
    next.hidden = false;
    next.classList.add("is-active");
    var cls = direction === "back" ? "is-entering-back" : "is-entering-forward";
    next.classList.add(cls);
    window.setTimeout(function () { next.classList.remove(cls); }, 460);

    state.step = n;
    window.scrollTo({ top: 0, behavior: reduceMotion() ? "auto" : "smooth" });
    var heading = next.querySelector("h1, h2");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
  }

  function goNext(n) {
    if (n === 3) buildDays();
    if (n === 4) renderChosenDay();
    if (n === 5) {
      renderSummary();
      celebrate();
      burstCardConfetti();
    }
    showStep(n, "forward");
  }

  /* ---------------- evasive no button ---------------- */

  function placeNo(x, y, scale) {
    var w = noBtn.offsetWidth;
    var h = noBtn.offsetHeight;
    var aw = runway.clientWidth;
    var ah = runway.clientHeight;

    var padX = Math.max(6, (w * scale - w) / 2 + 6);
    var padY = Math.max(6, (h * scale - h) / 2 + 6);
    var minX = padX;
    var maxX = Math.max(minX, aw - w - padX);
    var minY = padY;
    var maxY = Math.max(minY, ah - h - padY);

    var cx = Math.min(maxX, Math.max(minX, x));
    var cy = Math.min(maxY, Math.max(minY, y));

    state.noX = cx;
    state.noY = cy;
    state.noScale = scale;

    var tilt = state.noAttempts === 0 ? 0 : Math.sin(state.noAttempts * 2.1) * 7;
    noBtn.style.transform =
      "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0) rotate(" + tilt.toFixed(1) + "deg) scale(" + scale.toFixed(3) + ")";
  }

  function centerNo() {
    if (!runway.clientWidth) return;
    placeNo((runway.clientWidth - noBtn.offsetWidth) / 2, 12, state.noScale);
  }

  function growYes() {
    var padV = Math.min(34, 18 + state.noAttempts * 2.6);
    var size = Math.min(1.52, 1.18 + state.noAttempts * 0.06);
    yesBtn.style.paddingTop = padV.toFixed(1) + "px";
    yesBtn.style.paddingBottom = padV.toFixed(1) + "px";
    yesBtn.style.fontSize = size.toFixed(3) + "rem";
  }

  function evadeNo() {
    var now = Date.now();
    if (now - state.lastEvade < 200) return;
    state.lastEvade = now;

    state.noAttempts += 1;
    var label = NO_LABELS[state.noAttempts % NO_LABELS.length];
    noBtn.textContent = label;
    noBtn.setAttribute("aria-label", label + " — this button moves away when you try to pick it");

    var nextScale = Math.max(0.84, 1 - state.noAttempts * 0.022);
    growYes();

    var w = noBtn.offsetWidth;
    var h = noBtn.offsetHeight;
    var aw = runway.clientWidth;
    var ah = runway.clientHeight;
    var minX = 6;
    var maxX = Math.max(minX, aw - w - 6);
    var minY = 6;
    var maxY = Math.max(minY, ah - h - 6);
    var spanX = Math.max(0, maxX - minX);
    var spanY = Math.max(0, maxY - minY);

    var targetX = state.noX;
    var targetY = state.noY;
    var best = -1;
    for (var i = 0; i < 10; i++) {
      var cx = minX + Math.random() * spanX;
      var cy = minY + Math.random() * spanY;
      var d = Math.hypot(cx - state.noX, cy - state.noY);
      if (d > best) { best = d; targetX = cx; targetY = cy; }
      if (d > Math.max(spanX * 0.5, 100)) break;
    }

    placeNo(targetX, targetY, nextScale);

    var caption = NO_CAPTIONS[Math.min(NO_CAPTIONS.length - 1, Math.floor(state.noAttempts / 2))];
    noCaption.textContent = caption;
    announce("The no button moved away and now says " + label + ". The Yes button grew.");
  }

  noBtn.addEventListener("pointerenter", function (e) {
    if (e.pointerType === "mouse") evadeNo();
  });
  noBtn.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    evadeNo();
  });
  noBtn.addEventListener("click", function (e) {
    e.preventDefault();
    evadeNo();
  });
  noBtn.addEventListener("focus", function () { evadeNo(); });
  noBtn.addEventListener("touchstart", function (e) {
    e.preventDefault();
    evadeNo();
  }, { passive: false });

  yesBtn.addEventListener("click", function () {
    celebrate();
    announce("Lovely. Taking you to the details.");
    window.setTimeout(function () { showStep(2, "forward"); }, 480);
  });

  /* ---------------- celebration ---------------- */

  function celebrate() {
    if (reduceMotion() || !partyOverlay) return;
    partyOverlay.innerHTML = "";

    var balloons = 12;
    for (var i = 0; i < balloons; i++) {
      var b = document.createElement("span");
      b.className = "balloon";
      var left = 6 + i * 8 + (Math.random() * 3 - 1.5);
      var color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      var delay = Math.random() * 0.35;
      var dur = 1.9 + Math.random() * 0.9;
      var drift = Math.round(Math.random() * 70 - 35) + "px";
      b.style.left = left.toFixed(1) + "%";
      b.style.backgroundColor = color;
      b.style.setProperty("--bdelay", delay.toFixed(2) + "s");
      b.style.setProperty("--bdur", dur.toFixed(2) + "s");
      b.style.setProperty("--bdrift", drift);
      partyOverlay.appendChild(b);

      var ring = document.createElement("span");
      ring.className = "pop-burst";
      ring.style.left = "calc(" + left.toFixed(1) + "% + " + drift + ")";
      ring.style.top = (20 + Math.random() * 14).toFixed(1) + "%";
      ring.style.setProperty("--pcolor", color);
      ring.style.setProperty("--pdelay", (delay + dur * 0.76).toFixed(2) + "s");
      partyOverlay.appendChild(ring);
    }

    for (var side = 0; side < 2; side++) {
      var isLeft = side === 0;
      for (var j = 0; j < 22; j++) {
        var c = document.createElement("span");
        c.className = "cannon-piece";
        c.style.left = isLeft ? "4%" : "96%";
        c.style.bottom = "12%";
        c.style.backgroundColor = CONFETTI_COLORS[(j + side) % CONFETTI_COLORS.length];
        c.style.borderRadius = j % 3 === 0 ? "999px" : "2px";
        var cx = (isLeft ? 1 : -1) * (90 + Math.random() * 320);
        var cy = -(180 + Math.random() * 340);
        c.style.setProperty("--cx", Math.round(cx) + "px");
        c.style.setProperty("--cy", Math.round(cy) + "px");
        c.style.setProperty("--crot", Math.round((Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 480)) + "deg");
        c.style.setProperty("--cdur", (1.35 + Math.random() * 0.85).toFixed(2) + "s");
        c.style.setProperty("--cdelay", (Math.random() * 0.18).toFixed(2) + "s");
        partyOverlay.appendChild(c);
      }
    }

    window.setTimeout(function () {
      if (partyOverlay) partyOverlay.innerHTML = "";
    }, 3600);
  }

  function burstCardConfetti() {
    if (reduceMotion() || !cardConfetti) return;
    cardConfetti.innerHTML = "";
    for (var i = 0; i < 26; i++) {
      var p = document.createElement("span");
      p.className = "card-piece";
      p.style.left = (Math.random() * 96).toFixed(1) + "%";
      p.style.backgroundColor = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      p.style.borderRadius = i % 3 === 0 ? "999px" : "2px";
      p.style.setProperty("--fdur", (1.6 + Math.random() * 1.1).toFixed(2) + "s");
      p.style.setProperty("--fdelay", (Math.random() * 0.5).toFixed(2) + "s");
      p.style.setProperty("--fdrift", Math.round(Math.random() * 60 - 30) + "px");
      p.style.setProperty("--frot", Math.round(Math.random() * 620 - 310) + "deg");
      cardConfetti.appendChild(p);
    }
    window.setTimeout(function () { if (cardConfetti) cardConfetti.innerHTML = ""; }, 3200);
  }

  /* ---------------- step 3: days ---------------- */

  function buildDays() {
    if (dayGrid.childElementCount) return;
    DAYS.forEach(function (d) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "day-card";
      btn.setAttribute("aria-pressed", "false");
      btn.dataset.day = d.id;

      var name = document.createElement("span");
      name.className = "day-name";
      name.textContent = d.dow;

      var num = document.createElement("span");
      num.className = "day-num";
      num.textContent = d.num;

      var mon = document.createElement("span");
      mon.className = "day-month";
      mon.textContent = d.mon;

      btn.appendChild(name);
      btn.appendChild(num);
      btn.appendChild(mon);

      if (d.wknd) {
        var badge = document.createElement("span");
        badge.className = "wknd-badge day-wknd";
        badge.textContent = "Wknd";
        btn.appendChild(badge);
      }

      btn.addEventListener("click", function () { pickDay(d, btn); });
      dayGrid.appendChild(btn);
    });
  }

  function pickDay(d, btn) {
    state.day = d;
    Array.prototype.forEach.call(dayGrid.children, function (el) {
      el.setAttribute("aria-pressed", "false");
      el.classList.remove("pop");
    });
    btn.setAttribute("aria-pressed", "true");
    // restart the spring pop
    void btn.offsetWidth;
    btn.classList.add("pop");

    toTimeBtn.disabled = false;
    announce(d.full + " selected" + (d.wknd ? ", a weekend day in Egypt" : "") + ".");
  }

  function renderChosenDay() {
    chosenChip.textContent = state.day ? state.day.full : "No day picked yet";
  }

  /* ---------------- step 4: times ---------------- */

  function buildTimes() {
    if (timeList.childElementCount) return;
    TIMES.forEach(function (t) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "time-card";
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", "false");
      btn.dataset.time = t.id;

      var dot = document.createElement("span");
      dot.className = "time-dot";
      dot.setAttribute("aria-hidden", "true");

      var copy = document.createElement("span");
      copy.className = "time-copy";
      var label = document.createElement("span");
      label.className = "time-label";
      label.textContent = t.title;
      var note = document.createElement("span");
      note.className = "time-note";
      note.textContent = t.note;
      copy.appendChild(label);
      copy.appendChild(note);

      btn.appendChild(dot);
      btn.appendChild(copy);

      btn.addEventListener("click", function () { pickTime(t, btn); });
      timeList.appendChild(btn);
    });
  }

  function pickTime(t, btn) {
    state.time = t;
    Array.prototype.forEach.call(timeList.children, function (el) {
      el.setAttribute("aria-checked", "false");
      el.classList.remove("pop");
    });
    btn.setAttribute("aria-checked", "true");
    void btn.offsetWidth;
    btn.classList.add("pop");

    toSummaryBtn.disabled = false;
    announce(t.title + ", " + t.note.toLowerCase() + ", selected.");
  }

  /* ---------------- step 5: summary, copy, confirm ---------------- */

  function messageText() {
    var day = state.day ? state.day.full : "";
    var time = state.time ? state.time.title : "";
    return "Plot twist: I said Yes! Let's hit the Cairo International Book Fair on " + day +
      " at " + time + " \u2014 " + VENUE +
      ". Bring good energy (and room for too many books).";
  }

  function renderSummary() {
    summaryDay.textContent = state.day ? state.day.full : "—";
    summaryTime.textContent = state.time ? state.time.title : "—";
    sentenceEl.textContent = messageText();
  }

  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    var ok = false;
    try {
      ta.select();
      ta.setSelectionRange(0, text.length);
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function copyMessage() {
    var text = messageText();

    var succeed = function () {
      copyBtn.classList.add("is-copied");
      copyLabel.textContent = "Copied!";
      copyFeedback.className = "copy-feedback ok";
      copyFeedback.textContent = "Message copied. Paste it to me anywhere.";
      announce("Message copied to the clipboard.");
      window.setTimeout(function () {
        copyBtn.classList.remove("is-copied");
        copyLabel.textContent = "Copy message";
      }, 2400);
    };

    var fail = function () {
      copyBtn.classList.remove("is-copied");
      copyLabel.textContent = "Copy message";
      copyFeedback.className = "copy-feedback warn";
      copyFeedback.textContent = "Couldn't reach the clipboard — select the message above and copy it by hand.";
      announce("Copying failed. The message is above and can be selected by hand.");
      if (window.getSelection && sentenceEl) {
        var range = document.createRange();
        range.selectNodeContents(sentenceEl);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(succeed, function () {
        if (legacyCopy(text)) succeed(); else fail();
      });
    } else if (legacyCopy(text)) {
      succeed();
    } else {
      fail();
    }
  }

  function setConfirm(stateName, label, noteHtml) {
    confirmBtn.classList.remove("is-pending", "is-done", "is-failed");
    if (stateName) confirmBtn.classList.add("is-" + stateName);
    confirmLabel.textContent = label;
    if (noteHtml) confirmNote.innerHTML = noteHtml;
  }

  var CONFIRM_URL = "https://script.google.com/macros/s/AKfycbxdkOELNyCVc7fB1CsJqJQEE5CD_S7QGn15GsHzyncXdNR1oyuPDSP7loOUZz3INs7f/exec";

  function postConfirm(payload) {
    return fetch(CONFIRM_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    }).then(function (res) {
      return res.json();
    });
  }

  function jsonpConfirm(payload) {
    return new Promise(function (resolve, reject) {
      var name = "bfcb" + Date.now();
      var script = document.createElement("script");
      var done = false;
      var timer = window.setTimeout(function () { cleanup(); reject(new Error("timeout")); }, 15000);

      function cleanup() {
        if (done) return;
        done = true;
        window.clearTimeout(timer);
        try { delete window[name]; } catch (e) { window[name] = undefined; }
        if (script.parentNode) script.parentNode.removeChild(script);
      }

      window[name] = function (data) { cleanup(); resolve(data); };
      script.onerror = function () { cleanup(); reject(new Error("script error")); };
      script.src = CONFIRM_URL + "?callback=" + name +
        "&day=" + encodeURIComponent(payload.day) +
        "&time=" + encodeURIComponent(payload.time);
      document.head.appendChild(script);
    });
  }

  function sendConfirmation(payload) {
    return postConfirm(payload).catch(function () { return jsonpConfirm(payload); });
  }

  function confirmPlan() {
    if (state.confirming || state.confirmed) return;
    if (!state.day || !state.time) {
      announce("Pick a day and a time first.");
      return;
    }

    var payload = {
      day: state.day.full,
      dayId: state.day.id,
      time: state.time.title,
      venue: VENUE,
      confirmedAt: new Date().toISOString()
    };

    state.confirming = true;
    confirmBtn.disabled = true;
    setConfirm("pending", "Sending\u2026", confirmNote.innerHTML);

    var controller = window.AbortController ? new AbortController() : null;
    var timer = window.setTimeout(function () {
      if (controller) controller.abort();
    }, 12000);

    sendConfirmation(payload).then(function (data) {
      window.clearTimeout(timer);
      if (data && data.ok === true) {
        state.confirmed = true;
        state.confirming = false;
        setConfirm("done", "Confirmed \u2014 I\u2019ve been notified",
          "Sent at " + (data.sentAtLocal || "just now") + ". Your day and time are with me, and a copy is in my inbox.");
        announce("Confirmed. The notification was sent.");
        celebrate();
        burstCardConfetti();
      } else {
        throw new Error((data && data.error) || "send failed");
      }
    }).catch(function () {
      window.clearTimeout(timer);
      state.confirming = false;
      confirmBtn.disabled = false;
      setConfirm("failed", "Couldn\u2019t send \u2014 try again",
        "<strong>Nothing was sent.</strong> Your day and time are still here. Press again in a moment, or copy the message above and send it to me yourself.");
      announce("The notification could not be sent. Nothing was sent.");
    });
  }

  copyBtn.addEventListener("click", copyMessage);
  confirmBtn.addEventListener("click", confirmPlan);
  changePlanBtn.addEventListener("click", function () {
    buildDays();
    showStep(3, "back");
  });

  document.addEventListener("click", function (e) {
    var next = e.target.closest ? e.target.closest("[data-next]") : null;
    if (next) {
      var n = parseInt(next.getAttribute("data-next"), 10);
      if (!isNaN(n)) goNext(n);
      return;
    }
    var back = e.target.closest ? e.target.closest("[data-back]") : null;
    if (back) {
      var prev = state.step - 1;
      if (prev >= 1) showStep(prev, "back");
    }
  });

  /* ---------------- init ---------------- */

  function init() {
    buildDays();
    buildTimes();
    window.requestAnimationFrame(centerNo);
    window.addEventListener("resize", function () {
      if (state.step === 1) placeNo(state.noX, state.noY, state.noScale);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { if (state.step === 1) centerNo(); });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
