// Domy jako nové – posuvník před/po, mobilní menu, formulář poptávky.
(function () {
  "use strict";

  // Rok v patičce
  var rok = document.getElementById("rok");
  if (rok) rok.textContent = new Date().getFullYear();

  // Mobilní menu
  var btn = document.querySelector(".menu-tlacitko");
  var menu = document.getElementById("menu");
  if (btn && menu) {
    btn.addEventListener("click", function () {
      var open = menu.classList.toggle("otevreno");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        menu.classList.remove("otevreno");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Posuvník před a po
  document.querySelectorAll(".pred-po").forEach(function (fig) {
    var input = fig.querySelector(".pred-po__ovladac");
    if (!input) return;
    var set = function (v) { fig.style.setProperty("--pos", v + "%"); };
    input.addEventListener("input", function () { set(input.value); });

    // Jednorázová nápověda pohybem, když je posuvník poprvé vidět
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) return;
    var touched = false;
    input.addEventListener("pointerdown", function () { touched = true; });
    input.addEventListener("keydown", function () { touched = true; });
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      var keys = [50, 28, 72, 50], i = 0, start = null, dur = 700;
      function step(t) {
        if (touched) return;
        if (start === null) start = t;
        var p = Math.min((t - start) / dur, 1);
        var e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        var v = keys[i] + (keys[i + 1] - keys[i]) * e;
        set(v.toFixed(1));
        input.value = v;
        if (p < 1) { requestAnimationFrame(step); return; }
        i++; start = null;
        if (i < keys.length - 1) requestAnimationFrame(step);
      }
      setTimeout(function () { requestAnimationFrame(step); }, 600);
    }, { threshold: 0.6 });
    io.observe(fig);
  });

  // Formulář poptávky (Web3Forms)
  var form = document.getElementById("poptavka");
  if (!form) return;
  var stav = form.querySelector(".formular__stav");
  var tl = form.querySelector('button[type="submit"]');

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    stav.className = "formular__stav";
    var chybi = [];
    form.querySelectorAll("[required]").forEach(function (el) {
      var ok = el.value.trim() !== "";
      el.classList.toggle("chyba", !ok);
      if (!ok) chybi.push(el);
    });
    if (chybi.length) {
      stav.textContent = "Vyplňte prosím jméno, telefon a obec.";
      stav.classList.add("chyba");
      chybi[0].focus();
      return;
    }
    var key = form.querySelector('[name="access_key"]').value;
    if (!key || key.indexOf("DOPLNIT") === 0) {
      stav.textContent = "Formulář zatím není napojený. Napište nám prosím na info@domyjakonove.cz.";
      stav.classList.add("chyba");
      return;
    }
    var data = new FormData(form);
    var obnovit = [];
    form.querySelectorAll('[name="obnovit"]:checked').forEach(function (c) { obnovit.push(c.value); });
    data.delete("obnovit");
    data.append("Co obnovit", obnovit.join(", ") || "neuvedeno");

    tl.disabled = true;
    tl.textContent = "Odesílám…";
    fetch(form.action, { method: "POST", body: data, headers: { Accept: "application/json" } })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j.success) {
          form.reset();
          stav.textContent = "Děkujeme, poptávka dorazila. Ozveme se co nejdřív.";
          stav.classList.add("ok");
        } else {
          throw new Error(j.message || "chyba");
        }
      })
      .catch(function () {
        stav.textContent = "Odeslání se nepovedlo. Zkuste to prosím znovu, nebo napište na info@domyjakonove.cz.";
        stav.classList.add("chyba");
      })
      .finally(function () {
        tl.disabled = false;
        tl.textContent = "Odeslat poptávku";
      });
  });
})();
