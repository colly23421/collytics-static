(function () {
  'use strict';

  // Rok w stopce
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Menu mobilne
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Zamknij menu' : 'Otwórz menu');
    });

    // Zamknij menu po kliknięciu w link
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Otwórz menu');
      });
    });

    // Zamknij klawiszem Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  // Jeden otwarty element FAQ naraz
  var faqItems = document.querySelectorAll('.accordion details');
  faqItems.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (item.open) {
        faqItems.forEach(function (other) {
          if (other !== item) other.open = false;
        });
      }
    });
  });

  // Formularz kontaktowy – ten sam dostawca i klucz co na /kontakt
  var leadForm = document.getElementById('leadForm');
  if (leadForm) {
    var status = leadForm.querySelector('.form-status');
    var submitBtn = leadForm.querySelector('button[type="submit"]');

    var setStatus = function (text, cls) {
      status.textContent = text;
      status.className = 'form-status ' + (cls || '');
    };

    leadForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = leadForm.querySelector('input[name="name"]').value.trim();
      var email = leadForm.querySelector('input[name="email"]').value.trim();
      var phone = leadForm.querySelector('input[name="phone"]').value.trim();
      var message = leadForm.querySelector('textarea[name="message"]').value.trim();
      var consent = leadForm.querySelector('input[name="consent"]').checked;

      if (!name || !email || !phone || !message) {
        setStatus('Wypełnij wszystkie pola formularza.', 'is-error');
        return;
      }
      if (!consent) {
        setStatus('Musisz wyrazić zgodę na przetwarzanie danych.', 'is-error');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Wysyłanie...';

      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_key: '7eb642f4-bed3-4900-9563-7901d60120c8',
          to: 'piotr@collytics.io',
          subject: 'Zapytanie z landingu: opinie w Google (' + name + ')',
          name: name,
          email: email,
          phone: phone,
          message: message,
          consent: 'tak'
        })
      })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res.success) {
            leadForm.reset();
            setStatus('Dziękujemy! Odpowiemy najszybciej jak to możliwe.', 'is-success');
          } else {
            setStatus(res.message || 'Wystąpił błąd. Spróbuj ponownie.', 'is-error');
          }
        })
        .catch(function () {
          setStatus('Nie udało się wysłać wiadomości. Spróbuj ponownie później.', 'is-error');
        })
        .finally(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Wyślij wiadomość';
        });
    });
  }
})();
