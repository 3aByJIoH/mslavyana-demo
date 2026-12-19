(function () {
  'use strict';

  // Mobile Drawer
  const burger = document.querySelector('[data-burger]');
  const drawer = document.querySelector('[data-drawer]');
  const drawerClose = document.querySelector('[data-drawer-close]');

  function setDrawer(open) {
    if (!drawer || !burger) return;
    drawer.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (burger && drawer) {
    burger.addEventListener('click', () => setDrawer(!drawer.classList.contains('is-open')));
    if (drawerClose) drawerClose.addEventListener('click', () => setDrawer(false));
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) setDrawer(false);
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawer(false));
    });
  }

  // Demo Modal (Payment / Waitlist / Consultation)
  const modal = document.querySelector('[data-demo-modal]');
  const modalTitle = document.querySelector('[data-modal-title]');
  const modalSubtitle = document.querySelector('[data-modal-subtitle]');
  const modalProductInput = document.querySelector('[data-modal-product]');
  const modalSubmitBtn = document.querySelector('[data-modal-submit]');
  const modalForm = document.querySelector('[data-demo-form]');
  const modalResult = document.querySelector('[data-demo-result]');
  const modalError = document.querySelector('[data-form-error]');

  function openModal(trigger) {
    if (!modal) return;
    const title = trigger.getAttribute('data-title') || 'Заявка (демо-режим)';
    const subtitle =
      trigger.getAttribute('data-subtitle') ||
      'В рабочей версии эта форма сразу передаёт заявку в платёжную систему или Telegram-бот.';
    const product = trigger.getAttribute('data-product') || title;
    const cta = trigger.getAttribute('data-cta') || 'Отправить демо-заявку';

    if (modalTitle) modalTitle.textContent = title;
    if (modalSubtitle) modalSubtitle.textContent = subtitle;
    if (modalProductInput) modalProductInput.value = product;
    if (modalSubmitBtn) modalSubmitBtn.textContent = cta;
    if (modalResult) modalResult.classList.remove('is-visible');
    if (modalError) modalError.classList.remove('is-visible');
    if (modalForm) modalForm.reset();

    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-demo]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(btn);
    });
  });

  if (modal) {
    modal.querySelectorAll('[data-modal-close]').forEach((btn) => {
      btn.addEventListener('click', closeModal);
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
        setDrawer(false);
      }
    });
  }

  // Phone helper (+7 Russian default instead of +1 US)
  document.querySelectorAll('input[type="tel"]').forEach((input) => {
    input.addEventListener('focus', () => {
      if (!input.value.trim()) input.value = '+7 ';
    });
    input.addEventListener('blur', () => {
      if (input.value.trim() === '+7') input.value = '';
    });
  });

  // Demo form submit
  if (modalForm) {
    modalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (modalForm.querySelector('[name="name"]')?.value || '').trim();
      const contact = (modalForm.querySelector('[name="phone"]')?.value || '').trim();
      const consentPd = modalForm.querySelector('[name="consent_pd"]')?.checked;
      const consentOffer = modalForm.querySelector('[name="consent_offer"]')?.checked;

      if (!name || contact.length < 6 || !consentPd || !consentOffer) {
        if (modalError) {
          modalError.textContent =
            'Заполните имя, телефон (+7) и поставьте обе галочки согласия — по 152-ФЗ чекбоксы не предзаполняются.';
          modalError.classList.add('is-visible');
        }
        return;
      }

      if (modalError) modalError.classList.remove('is-visible');
      if (modalResult) {
        const product = modalProductInput ? modalProductInput.value : '';
        modalResult.innerHTML =
          '<strong>Демо-заявка проверена («' +
          product.replace(/</g, '&lt;') +
          '»).</strong><br>Оплата сейчас отключена для демонстрации. При переносе на основной домен сюда за 15 минут подключается ЮKassa, Продамус, Tribute или Telegram-бот — без ежемесячной абонентки за конструктор.';
        modalResult.classList.add('is-visible');
      }
    });
  }

  // Copy-to-clipboard buttons (Social Plan page)
  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-copy-target');
      const target = document.getElementById(id);
      if (!target) return;
      const text = target.textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
        const orig = btn.textContent;
        btn.textContent = 'Скопировано';
        setTimeout(() => {
          btn.textContent = orig;
        }, 1800);
      } catch (_) {
        const area = document.createElement('textarea');
        area.value = text;
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
        const orig = btn.textContent;
        btn.textContent = 'Скопировано';
        setTimeout(() => {
          btn.textContent = orig;
        }, 1800);
      }
    });
  });

  // Persistent checklist on Social Plan page
  const STORAGE_KEY = 'mslavyana_social_plan_v1';
  const checkInputs = document.querySelectorAll('[data-plan-check]');
  if (checkInputs.length) {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch (_) {
      saved = {};
    }

    const updateProgress = () => {
      const total = checkInputs.length;
      const done = Array.from(checkInputs).filter((el) => el.checked).length;
      const out = document.querySelector('[data-plan-progress]');
      if (out) out.textContent = done + ' из ' + total;
    };

    checkInputs.forEach((input) => {
      const key = input.getAttribute('data-plan-check');
      if (saved[key]) {
        input.checked = true;
        input.closest('.check-item')?.classList.add('is-done');
      }
      input.addEventListener('change', () => {
        saved[key] = input.checked;
        input.closest('.check-item')?.classList.toggle('is-done', input.checked);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
        } catch (_) {}
        updateProgress();
      });
    });
    updateProgress();
  }
})();
