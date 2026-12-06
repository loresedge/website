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
  var sending = false;

  form.addEventListener('submit', function (event) {
    if (sending) {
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
