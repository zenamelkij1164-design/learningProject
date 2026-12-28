/*global window, document */
(function () {
    'use strict';

    window.addEventListener('DOMContentLoaded', function () {
        var burger = document.getElementById('burger');
        var nav = document.getElementById('nav');
        var dropdownLinks = document.querySelectorAll('.nav__item--dropdown > .nav__link');
        var navLinks = document.querySelectorAll('.nav a[href^="#"]');
        var faqButtons = document.querySelectorAll('.faq__q');
        var form = document.getElementById('contactForm');
        var submitBtn = document.getElementById('submitBtn');
        var status = document.getElementById('formStatus');
        var i;

        /* 1. Мобильное меню */
        if (burger && nav) {
            burger.addEventListener('click', function () {
                var isOpen = nav.classList.toggle('is-open');
                burger.classList.toggle('is-active', isOpen);
                burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            });
        }

        /* Подменю на мобильном */
        for (i = 0; i < dropdownLinks.length; i += 1) {
            dropdownLinks[i].addEventListener('click', function (e) {
                if (window.matchMedia('(max-width: 1199px)').matches) {
                    e.preventDefault();
                    this.parentElement.classList.toggle('is-open');
                }
            });
        }

        /* Закрытие меню по клику на ссылку */
        for (i = 0; i < navLinks.length; i += 1) {
            navLinks[i].addEventListener('click', function () {
                if (window.matchMedia('(max-width: 1199px)').matches && nav && burger) {
                    nav.classList.remove('is-open');
                    burger.classList.remove('is-active');
                    burger.setAttribute('aria-expanded', 'false');
                }
            });
        }

        /* 2. FAQ */
        for (i = 0; i < faqButtons.length; i += 1) {
            faqButtons[i].addEventListener('click', function () {
                this.parentElement.classList.toggle('is-open');
            });
        }

        /* 3. Валидация и отправка формы */
        function setError(fieldName, message) {
            var el = document.querySelector('.form__error[data-for="' + fieldName + '"]');
            if (el) {
                el.textContent = message || '';
            }
        }

        function validateForm() {
            var valid = true;
            var name = document.getElementById('name').value.trim();
            var phone = document.getElementById('phone').value.trim();
            var email = document.getElementById('email').value.trim();

            setError('name', '');
            setError('phone', '');
            setError('email', '');

            if (name === '') {
                setError('name', 'Укажите имя');
                valid = false;
            }
            if (phone === '') {
                setError('phone', 'Укажите телефон');
                valid = false;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                setError('email', 'Некорректный e-mail');
                valid = false;
            }
            return valid;
        }

        if (form && submitBtn && status) {
            form.addEventListener('submit', function (e) {
                var originalText;
                var data;

                e.preventDefault();
                status.textContent = '';
                status.className = 'form__status';

                if (!validateForm()) {
                    return;
                }

                submitBtn.disabled = true;
                originalText = submitBtn.textContent;
                submitBtn.textContent = 'ОТПРАВКА...';

                data = new window.FormData(form);

                window.fetch('https://formspree.io/f/YOUR_FORM_ID', {
                    method: 'POST',
                    body: data,
                    headers: { 'Accept': 'application/json' }
                })
                    .then(function (response) {
                        if (!response.ok) {
                            throw new Error('Ошибка');
                        }
                        return response.json();
                    })
                    .then(function () {
                        status.textContent = 'Заявка отправлена!';
                        status.classList.add('form__status--ok');
                        form.reset();
                    })
                    .catch(function () {
                        status.textContent = 'Ошибка отправки. Попробуйте ещё раз.';
                        status.classList.add('form__status--err');
                    })
                    .then(function () {
                        submitBtn.disabled = false;
                        submitBtn.textContent = originalText;
                    });
            });
        }
    });
}());
