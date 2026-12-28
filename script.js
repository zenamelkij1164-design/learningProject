/*global window, document */
(function () {
    'use strict';

    window.addEventListener('DOMContentLoaded', function () {
        var burger = document.getElementById('burger');
        var nav = document.getElementById('nav');
        var links = document.querySelectorAll('.nav a[href^="#"]');
        var dropdownLinks = document.querySelectorAll('.nav__item--dropdown > .nav__link');
        var track = document.querySelector('.slider__track');
        var slides = document.querySelectorAll('.slide');
        var prevBtn = document.getElementById('prev');
        var nextBtn = document.getElementById('next');
        var counter = document.getElementById('counter');
        var current = 0;
        var faqButtons = document.querySelectorAll('.faq__q');
        var form = document.getElementById('contactForm');
        var submitBtn = document.getElementById('submitBtn');
        var status = document.getElementById('formStatus');
        var i;

        /* 1. Мобильное меню (CSS-transition) */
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

        /* Закрытие меню при клике по якорю */
        for (i = 0; i < links.length; i += 1) {
            links[i].addEventListener('click', function () {
                if (window.matchMedia('(max-width: 1199px)').matches && nav && burger) {
                    nav.classList.remove('is-open');
                    burger.classList.remove('is-active');
                    burger.setAttribute('aria-expanded', 'false');
                }
            });
        }

        /* 2. Слайдер отзывов */
        function goTo(index) {
            var nextIndex = index;
            if (nextIndex < 0) {
                nextIndex = slides.length - 1;
            }
            if (nextIndex >= slides.length) {
                nextIndex = 0;
            }
            current = nextIndex;
            track.style.transform = 'translateX(-' + (current * 100) + '%)';
            counter.textContent = ('0' + (current + 1)).slice(-2) + ' / ' +
                ('0' + slides.length).slice(-2);
        }

        if (prevBtn && nextBtn && track && counter && slides.length > 0) {
            prevBtn.addEventListener('click', function () {
                goTo(current - 1);
            });
            nextBtn.addEventListener('click', function () {
                goTo(current + 1);
            });
            goTo(0);
        }

        /* 3. FAQ-аккордеон */
        for (i = 0; i < faqButtons.length; i += 1) {
            faqButtons[i].addEventListener('click', function () {
                this.parentElement.classList.toggle('is-open');
            });
        }

        /* 4. Отправка формы без перезагрузки на Formcarry */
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

                window.fetch('https://formcarry.com/s/-IOJVwRsXwS', {
                    method: 'POST',
                    body: data,
                    headers: { 'Accept': 'application/json' }
                })
                    .then(function (response) {
                        if (!response.ok) {
                            throw new Error('Ошибка отправки');
                        }
                        return response.json();
                    })
                    .then(function (result) {
                        if (result && result.status === 'success') {
                            status.textContent = 'Спасибо! Заявка успешно отправлена.';
                            status.classList.add('form__status--ok');
                            form.reset();
                        } else {
                            throw new Error('Ошибка валидации Formcarry');
                        }
                    })
                    .catch(function () {
                        status.textContent = 'Не удалось отправить форму. Попробуйте ещё раз.';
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
