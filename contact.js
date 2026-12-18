var contactOpener = null;

function openContact() {
  contactOpener = document.activeElement;
  document.getElementById('contact-overlay').classList.add('open');
  var first = document.querySelector('#contact-form .contact-input');
  if (first) first.focus();
}

function closeContact(e) {
  if (!e || e.target === document.getElementById('contact-overlay') || !e.currentTarget || e.currentTarget.classList.contains('contact-close')) {
    document.getElementById('contact-overlay').classList.remove('open');
    if (contactOpener && contactOpener.focus) contactOpener.focus();
  }
}

document.addEventListener('keydown', function (e) {
  if (!document.getElementById('contact-overlay').classList.contains('open')) return;
  if (e.key === 'Escape') {
    closeContact();
    return;
  }
  if (e.key !== 'Tab') return;
  var items = Array.prototype.filter.call(
    document.querySelectorAll('.contact-modal button, .contact-modal input, .contact-modal textarea'),
    function (el) { return !el.disabled && el.type !== 'hidden' && el.offsetParent !== null; }
  );
  if (!items.length) {
    e.preventDefault();
    return;
  }
  var first = items[0];
  var last = items[items.length - 1];
  var inside = document.querySelector('.contact-modal').contains(document.activeElement);
  if (!inside || (e.shiftKey && document.activeElement === first)) {
    e.preventDefault();
    (e.shiftKey && inside ? last : first).focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
});

async function submitContact(e) {
  e.preventDefault();
  var form = document.getElementById('contact-form');
  var btn  = form.querySelector('.contact-submit');
  btn.textContent = 'sending...';
  btn.disabled = true;
  var res = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    body: new FormData(form),
  });
  if (res.ok) {
    form.style.display = 'none';
    document.getElementById('contact-success').style.display = 'block';
  } else {
    btn.textContent = 'try again';
    btn.disabled = false;
  }
}
