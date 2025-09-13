window.onload = function () {
    const form = document.querySelector('form');
    const inputs = document.querySelectorAll('input');
    const popup = document.querySelector('.modal-overlay');
    const link = document.getElementById('link');
    const title = document.getElementById('title');
    const button = document.getElementById('button');

    const validations = {
        'full-name': {
            regExp: /^[а-яa-z\s]+$/i,
            error: 'Full Name может содержать только буквы и пробел'
        },
        username: {
            regExp: /^[а-яa-z0-9_-]+$/i,
            error: 'Your username может содержать только буквы, цифры, подчеркивание и тире'
        },
        email: {
            regExp: /^[^@\s]+@[^@\s]+\.[^@\s]+$/i,
            error: 'Введите корректный e-mail'
        },
        password: {
            regExp: /(?=.*[A-Z])(?=.*\d)(?=.*[-().,:;?!*+%<>@\[\]{}\/\\_$#]).{8,}/,
            minLength: 8,
            error: 'Пароль должен содержать ≥8 символов, заглавную букву, цифру и спецсимвол'
        },
        'r-password': {
            error: 'Пароли не совпадают'
        },
        checkbox: {
            error: 'Необходимо согласиться с условиями пользования'
        }
    };

    const getClients = () => JSON.parse(localStorage.getItem('clients')) || [];
    const saveClients = clients => localStorage.setItem('clients', JSON.stringify(clients));

    let hasError = false;

    // --- Установка ошибок ---
    function setError(input, text = '') {
        if (input.type !== 'checkbox') input.style.borderBottomColor = text ? 'red' : '#C6C6C4';
        const errorElem = input.type === 'checkbox' ? input.parentElement.querySelector('small') : input.nextElementSibling;
        errorElem.innerText = text;
        errorElem.style.display = text ? 'block' : 'none';
        if (text) hasError = true;
        return !text;
    }

    // --- Валидация одного поля ---
    function validateInput(input) {
        const val = input.type === 'checkbox' ? input.checked : input.value.trim();
        const id = input.id;

        if (!val && input.type !== 'checkbox') return setError(input, `Заполните поле ${input.parentNode.querySelector('label')?.textContent.trim()}`);

        const rule = validations[id];
        if (rule) {
            if (id === 'r-password') {
                const passVal = document.getElementById('password').value.trim();
                if (val !== passVal) return setError(input, rule.error);
            } else if (id === 'password' && (val.length < rule.minLength || !rule.regExp.test(val))) {
                return setError(input, rule.error);
            } else if (rule.regExp && !rule.regExp.test(val)) {
                return setError(input, rule.error);
            } else if (id === 'checkbox' && !val) {
                return setError(input, rule.error);
            }
        }

        return setError(input, '');
    }

    // --- Динамическая проверка ---
    inputs.forEach(input => {
        input.addEventListener('input', () => validateInput(input));
        if (input.type === 'checkbox') input.addEventListener('change', () => validateInput(input));
    });

    const passwordInput = document.getElementById('password');
    const repeatInput = document.getElementById('r-password');
    if (passwordInput && repeatInput) {
        passwordInput.addEventListener('input', () => validateInput(repeatInput));
        repeatInput.addEventListener('input', () => validateInput(repeatInput));
    }

    // --- Очистка ошибок ---
    function clearErrors() {
        hasError = false;
        inputs.forEach(input => setError(input, ''));
    }

    // --- Регистрация ---
    form.addEventListener('submit', e => {
        e.preventDefault();
        if (button.innerText !== 'Sign Up') return;

        clearErrors();
        inputs.forEach(input => validateInput(input));
        if (hasError) return;

        const newClient = {
            fullName: document.getElementById('full-name').value.trim(),
            userName: document.getElementById('username').value.trim(),
            email: document.getElementById('email').value.trim(),
            password: passwordInput.value.trim()
        };

        const clients = getClients();
        clients.push(newClient);
        saveClients(clients);

        popup.classList.add('modal-active');
        form.reset();
    });

// --- Popup ОК ---
    document.getElementById('ok-button').onclick = () => {
        popup.classList.remove('modal-active');
        moveToLogin();
    };

// --- Переход на логин ---
    link.onmousedown = moveToLogin;

    function moveToLogin() {
        title.innerText = 'Log in to the system';
        inputs.forEach(input => {
            const label = input.parentNode.querySelector('label')?.textContent.trim();
            if (label !== 'Your username' && label !== 'Password') input.parentElement.remove();
        });

        button.innerText = 'Sign In';
        link.innerText = 'Registration';
        link.onmousedown = () => window.location.reload();

        form.onsubmit = e => {
            e.preventDefault();
            clearErrors();

            const usernameInput = document.getElementById('username');
            const passwordInput = document.getElementById('password');

            validateInput(usernameInput);
            validateInput(passwordInput);
            if (hasError) return;

            const clients = getClients();
            const user = clients.find(c => c.userName === usernameInput.value);

            if (!user) return setError(usernameInput, 'Такой пользователь не зарегистрирован');
            if (user.password !== passwordInput.value) return setError(passwordInput, 'Неверный пароль');

            moveToPersonalAccount(user);
        };
    }

    function moveToPersonalAccount(client) {
        title.innerText = `Welcome, ${client.fullName}!`;
        button.innerText = 'Exit';
        form.onclick = () => window.location.reload();
        const titleText = document.querySelector('.title-text');
        if (titleText) titleText.remove();
        form.innerHTML = '';
        form.appendChild(button.parentElement);
    }
};