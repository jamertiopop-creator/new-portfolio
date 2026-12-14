"use strict";

(function () {
  /* ---------- Configuration ----------
     Le formulaire fonctionne avec WhatsApp : à l'envoi, WhatsApp s'ouvre avec le message prérempli.
     EMAIL    : adresse affichée sur le site (et utilisée si aucun numéro WhatsApp n'est renseigné).
     WHATSAPP : numéro au format international, sans « + » ni espaces (237 + 9 chiffres).
     SOCIAL   : collez l'adresse de chaque profil ; un lien laissé vide n'est pas affiché. */
  var CONFIG = {
    EMAIL: "jamertiopop@gmail.com",
    WHATSAPP: "237654793535",
    SOCIAL: {
      github: "",
      linkedin: "htpps://www.linkedin.com/in/jamer-tiopop-648ba2450",
      instagram: "",
      facebook: ""
    }
  };

  /* ---------- Raccourcis vers les éléments ---------- */
  var root = document.documentElement;
  var header = document.getElementById("header");
  var toggle = document.getElementById("navToggle");
  var menu = document.getElementById("navMenu");
  var toTop = document.getElementById("toTop");
  var themeToggle = document.getElementById("themeToggle");
  var links = document.querySelectorAll(".nav-link");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- Thème clair / sombre ----------
     Au premier chargement, le script de <head> a déjà appliqué le choix enregistré
     ou, à défaut, la préférence du système. Ici : bouton, mémorisation, suivi du système. */
  var THEME_KEY = "theme";

  function storedTheme() {
    try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; }
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    themeToggle.setAttribute("aria-label", theme === "dark" ? "Activer le mode clair" : "Activer le mode sombre");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0f1114" : "#f6f5f1");
  }

  applyTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light");

  themeToggle.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.classList.add("theme-anim");
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    setTimeout(function () { root.classList.remove("theme-anim"); }, 450);
  });

  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var onSystemChange = function (e) {
      if (!storedTheme()) applyTheme(e.matches ? "dark" : "light");
    };
    if (mq.addEventListener) mq.addEventListener("change", onSystemChange);
    else if (mq.addListener) mq.addListener(onSystemChange);
  }

  /* ---------- Menu mobile ---------- */
  function setMenu(open) {
    menu.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  }

  toggle.addEventListener("click", function () {
    setMenu(!menu.classList.contains("open"));
  });

  links.forEach(function (link) {
    link.addEventListener("click", function () { setMenu(false); });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("open")) {
      setMenu(false);
      toggle.focus();
    }
  });

  document.addEventListener("click", function (e) {
    if (menu.classList.contains("open") && !menu.contains(e.target) && !toggle.contains(e.target)) {
      setMenu(false);
    }
  });

  /* ---------- Effet au défilement + bouton « retour en haut » ---------- */
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var y = window.scrollY || window.pageYOffset;
      header.classList.toggle("scrolled", y > 8);
      toTop.classList.toggle("show", y > 600);
      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* ---------- Coordonnées et réseaux (depuis CONFIG) ---------- */
  document.querySelectorAll("[data-link='email']").forEach(function (a) {
    a.href = "mailto:" + CONFIG.EMAIL;
  });
  document.querySelectorAll("[data-text='email']").forEach(function (el) {
    el.textContent = CONFIG.EMAIL;
  });
  document.querySelectorAll("[data-link='whatsapp']").forEach(function (a) {
    if (CONFIG.WHATSAPP) a.href = "https://wa.me/" + CONFIG.WHATSAPP;
  });

  document.querySelectorAll("[data-social]").forEach(function (item) {
    var url = CONFIG.SOCIAL[item.getAttribute("data-social")];
    if (!url) return;
    var a = item.querySelector("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    item.hidden = false;
  });

  /* ---------- Photo : initiale de secours si l'image est introuvable ---------- */
  var portrait = document.getElementById("portrait");
  var portraitImg = document.getElementById("portraitImg");

  function showFallback() { portrait.classList.add("no-photo"); }
  portraitImg.addEventListener("error", showFallback);
  if (portraitImg.complete && portraitImg.naturalWidth === 0) showFallback();

  /* ---------- Apparition progressive des éléments ---------- */
  var revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(function (item) { revealObserver.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("visible"); });
  }

  /* ---------- Lien actif dans la navigation ---------- */
  if ("IntersectionObserver" in window) {
    var sections = document.querySelectorAll("main section[id]");
    var activeObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) {
          var active = link.getAttribute("href") === "#" + entry.target.id;
          link.classList.toggle("active", active);
          if (active) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(function (s) { activeObserver.observe(s); });
  }

  /* ---------- Formulaire de contact ---------- */
  var form = document.getElementById("contactForm");
  var statusEl = document.getElementById("formStatus");
  var hintEl = document.getElementById("formHint");
  var FIELDS = ["nom", "email", "sujet", "message"];
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  hintEl.textContent = CONFIG.WHATSAPP
    ? "Au clic, WhatsApp s'ouvre avec votre message prérempli : il ne reste qu'à appuyer sur « Envoyer »."
    : "Au clic, votre application de messagerie s'ouvre avec le message prérempli.";

  function setStatus(message, type) {
    statusEl.textContent = message;
    statusEl.className = "form-status " + (type || "");
  }

  function validate(data) {
    var errors = {};
    if (data.nom.length < 2) errors.nom = "Indiquez votre nom (2 caractères minimum).";
    if (!EMAIL_RE.test(data.email)) errors.email = "Indiquez une adresse e-mail valide.";
    if (data.sujet.length < 3) errors.sujet = "Le sujet doit contenir au moins 3 caractères.";
    if (data.message.length < 10) errors.message = "Le message doit contenir au moins 10 caractères.";
    return errors;
  }

  function showErrors(errors) {
    var firstInvalid = null;
    FIELDS.forEach(function (name) {
      var input = form.elements[name];
      var out = document.getElementById("err-" + name);
      if (errors[name]) {
        input.setAttribute("aria-invalid", "true");
        out.textContent = errors[name];
        if (!firstInvalid) firstInvalid = input;
      } else {
        input.removeAttribute("aria-invalid");
        out.textContent = "";
      }
    });
    if (firstInvalid) firstInvalid.focus();
  }

  // Efface l'erreur d'un champ dès que l'utilisateur le modifie
  FIELDS.forEach(function (name) {
    form.elements[name].addEventListener("input", function () {
      this.removeAttribute("aria-invalid");
      document.getElementById("err-" + name).textContent = "";
    });
  });

  function messageText(data) {
    return "Nouveau message du portfolio\n\n" +
      "Nom : " + data.nom + "\n" +
      "Email : " + data.email + "\n" +
      "Sujet : " + data.sujet + "\n\n" +
      data.message;
  }

  /* Envoi par WhatsApp (ou, à défaut de numéro, par le client mail). Le message n'est PAS encore
     envoyé à ce stade : le visiteur doit confirmer dans l'application. On l'indique honnêtement. */
  function sendMessage(data) {
    if (CONFIG.WHATSAPP) {
      var url = "https://wa.me/" + CONFIG.WHATSAPP + "?text=" + encodeURIComponent(messageText(data));
      var win = window.open(url, "_blank");
      if (win) win.opener = null;
      else window.location.href = url;
      setStatus("WhatsApp est ouvert avec votre message. Appuyez sur « Envoyer » dans WhatsApp pour le transmettre.", "info");
    } else {
      var body = encodeURIComponent(data.message + "\n\n— " + data.nom + " (" + data.email + ")");
      window.location.href = "mailto:" + CONFIG.EMAIL + "?subject=" + encodeURIComponent(data.sujet) + "&body=" + body;
      setStatus("Votre application de messagerie s'ouvre. Envoyez le message pour le transmettre.", "info");
    }
    form.reset();
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var data = {
      nom: form.elements.nom.value.trim(),
      email: form.elements.email.value.trim(),
      sujet: form.elements.sujet.value.trim(),
      message: form.elements.message.value.trim()
    };

    var errors = validate(data);
    showErrors(errors);
    if (Object.keys(errors).length) {
      setStatus("Veuillez corriger les champs signalés.", "ko");
      return;
    }

    sendMessage(data);
  });
})();
