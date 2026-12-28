// Only confirmed form handlers emit generate_lead. Keep contact intent separate.
(() => {
  if (window.wolfpakIntentTracking) return;
  window.wolfpakIntentTracking = true;
  function track(name) {
    try {
      if (typeof gtag === 'function') gtag('event', name, {
        send_to: 'G-KL37H24170',
        language: document.documentElement.lang || 'en',
        page_path: location.pathname
      });
    } catch {}
  }
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href]');
    if (!a) return;
    if (a.protocol === 'mailto:') return track('contact_email_click');
    if (a.protocol === 'tel:') return track('contact_phone_click');
    if (a.hasAttribute('data-booking-link') || a.hostname === 'calendar.app.google')
      return track('booking_calendar_click');
    if (a.origin !== location.origin) return;
    if (a.pathname === '/discovery-call.html' || a.hash === '#discovery')
      track('discovery_call_cta');
    else if (a.pathname === '/market-readiness.html') track('assessment_cta');
  }, true);
  const assessment = document.querySelector('.assessment-layout');
  if (assessment) {
    let started = false, complete = false;
    assessment.addEventListener('change', e => {
      if (!e.target.matches('select,.question input')) return;
      if (!started) { started = true; track('assessment_start'); }
      setTimeout(() => {
        const fields = [...assessment.querySelectorAll('select')];
        if (!complete && fields.length >= 5 && fields.every(s => s.value)
            && document.querySelector('#gaps li')) {
          complete = true;
          track('assessment_complete');
        }
      }, 0);
    });
  }
})();
