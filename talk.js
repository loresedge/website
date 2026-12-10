/**
 * Lores Edge — contact form.
 *
 * Sends the talk form in the background so the visitor never leaves the page
 * (avoiding the "created by a Google Apps Script user" banner) and reveals the
 * #sent confirmation banner without any framework.
 *
 * If JavaScript or fetch is unavailable the form keeps working as a normal POST.
 */
(function () {
  var form = document.querySelector('.talk-form');
  if (!form) return;

  // Keep the plain HTML POST as fallback when the APIs are missing.
  if (!window.fetch || !window.FormData || !window.URLSearchParams) return;

  var button = form.querySelector('.talk-submit');
  var email = form.querySelector('#email');
  var sending = false;
  var loadTime = Date.now();

  // Common disposable/temporary email providers.
  var DISPOSABLE = (
    'mailinator.com mailinator.net guerrillamail.com guerrillamail.net guerrillamail.org ' +
    'guerrillamail.biz guerrillamail.de guerrillamailblock.com grr.la sharklasers.com ' +
    '10minutemail.com 10minutemail.net tempmail.com tempmail.net temp-mail.org tempmailo.com ' +
    'tempail.com throwawaymail.com yopmail.com yopmail.fr yopmail.net getnada.com nada.email ' +
    'dispostable.com trashmail.com trashmail.net maildrop.cc fakeinbox.com mintemail.com ' +
    'mytemp.email spam4.me pokemail.net spamfree24.org tempr.email discard.email discardmail.com ' +
    'discardmail.de emailondeck.com moakt.com 1secmail.com 1secmail.net 1secmail.org mailnesia.com ' +
    'mailcatch.com inboxkitten.com mailsac.com harakirimail.com burnermail.io tempinbox.com ' +
    'spoofmail.de mohmal.com emailfake.com generator.email smailpro.com'
  ).split(' ');

  if (email) {
    email.addEventListener('input', function () {
      email.setCustomValidity('');
    });
  }

  var honeypot = form.querySelector('.hp-field');

  form.addEventListener('submit', function (event) {
    if (sending) {
      event.preventDefault();
      return;
    }

    // Honeypot filled = bot. Pretend success, send nothing.
    if (honeypot && honeypot.value) {
      event.preventDefault();
      showSent();
      return;
    }

    // Submitted <2s after load = bot. Pretend success, send nothing.
    if (Date.now() - loadTime < 2000) {
      event.preventDefault();
      showSent();
      return;
    }

    if (email && isDisposable(email.value)) {
      email.setCustomValidity(
        email.getAttribute('data-disposable-error') ||
        'Please use a permanent email address.'
      );
      email.reportValidity();
      event.preventDefault();
      return;
    }

    event.preventDefault();
    sending = true;

    var body = new URLSearchParams();
    new FormData(form).forEach(function (value, key) {
      body.append(key, value);
    });

    if (button) {
      button.disabled = true;
      button.classList.add('is-sending');
    }

    fetch(form.action, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString()
    })
      .then(function () {
        form.reset();
        showSent();
      })
      .catch(function () {
        // Network/API failure: fall back to the normal submission so the
        // message still has a chance to go through.
        form.submit();
      })
      .then(function () {
        sending = false;
        if (button) {
          button.disabled = false;
          button.classList.remove('is-sending');
        }
      });
  });

  function isDisposable(value) {
    var domain = String(value).split('@').pop().toLowerCase();
    return DISPOSABLE.indexOf(domain) !== -1;
  }

  function showSent() {
    // #sent is what the CSS uses (:target) to reveal the confirmation banner.
    if (location.hash !== '#sent') {
      location.hash = 'sent';
    }

    var banner = document.getElementById('sent');
    if (banner) {
      banner.setAttribute('tabindex', '-1');
      try {
        banner.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (e) {
        banner.scrollIntoView();
      }
      window.requestAnimationFrame(function () {
        banner.focus({ preventScroll: true });
      });
    }
  }
})();
