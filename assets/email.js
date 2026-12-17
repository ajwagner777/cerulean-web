/*
 * Keeps email addresses out of the served HTML, so address-harvesting bots that
 * read pages without running JavaScript don't find them. Pages carry
 * <span data-email="..."> with the address encoded (each character XORed with
 * 0x5a, as hex, in reverse) and spelled out as the fallback text ("hello at
 * example dot com"). This turns each one into an ordinary mailto link. Same
 * scheme as the Community Autopilot site. Not encryption, just enough to stop
 * scrapers.
 */
(function () {
  var KEY = 0x5a;

  function decode(encoded) {
    var pairs = encoded.match(/../g) || [];
    var out = '';
    for (var i = pairs.length - 1; i >= 0; i--) {
      out += String.fromCharCode(parseInt(pairs[i], 16) ^ KEY);
    }
    return out;
  }

  function linkify() {
    var spans = document.querySelectorAll('span[data-email]');
    for (var i = 0; i < spans.length; i++) {
      var el = spans[i];
      var address = decode(el.getAttribute('data-email') || '');
      if (address.indexOf('@') === -1) continue;
      var link = document.createElement('a');
      for (var j = 0; j < el.attributes.length; j++) {
        var attr = el.attributes[j];
        if (attr.name !== 'data-email') link.setAttribute(attr.name, attr.value);
      }
      link.href = 'mailto:' + address;
      link.textContent = address;
      el.parentNode.replaceChild(link, el);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', linkify);
  } else {
    linkify();
  }
})();
