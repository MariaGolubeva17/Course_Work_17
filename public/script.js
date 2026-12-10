// ============ КОНСТАНТЫ И СОСТОЯНИЕ ============
const ADMIN_SECRET_KEY = 'ADMIN2026';
let currentUser = null;
let selectedRole = 'user';

// Товары (в реальном приложении — с сервера)
let products = JSON.parse(localStorage.getItem('kanc_products')) || [
    { article: 'KNC-001', name: 'Бумага А4, 500 листов', category: 'Бумага', price: 450, stock: 120, minStock: 20 },
    { article: 'KNC-002', name: 'Ручка шариковая синяя', category: 'Письменные принадлежности', price: 25, stock: 350, minStock: 50 },
    { article: 'KNC-003', name: 'Карандаш простой HB', category: 'Письменные принадлежности', price: 15, stock: 8, minStock: 30 },
    { article: 'KNC-004', name: 'Папка-регистратор А4', category: 'Папки и органайзеры', price: 180, stock: 45, minStock: 10 },
    { article: 'KNC-005', name: 'Степлер офисный', category: 'Прочее', price: 320, stock: 15, minStock: 5 },
    { article: 'KNC-006', name: 'Скрепки 100 шт', category: 'Прочее', price: 35, stock: 3, minStock: 20 },
    { article: 'KNC-007', name: 'Маркер текстовый жёлтый', category: 'Письменные принадлежности', price: 65, stock: 80, minStock: 15 },
    { article: 'KNC-008', name: 'Блокнот А5 в клетку', category: 'Бумага', price: 95, stock: 60, minStock: 10 },
    { article: 'KNC-009', name: 'Ножницы офисные', category: 'Прочее', price: 150, stock: 22, minStock: 5 },
    { article: 'KNC-010', name: 'Конверты C5 с окном', category: 'Бумага', price: 8, stock: 500, minStock: 100 }
];

// Хранилище пользователей
let users = JSON.parse(localStorage.getItem('kanc_users')) || [
    { id: 1, username: 'admin', password: 'Admin123!', fullName: 'Главный администратор', email: 'admin@kanc.ru', role: 'admin', createdAt: new Date().toISOString() }
];

// ============ УПРАВЛЕНИЕ ЭКРАНАМИ АУТЕНТИФИКАЦИИ ============
function showLogin() {
    document.getElementById('loginScreen').classList.add('active');
    document.getElementById('registerScreen').classList.remove('active');
    clearAuthMessages();
}

function showRegister() {
    document.getElementById('registerScreen').classList.add('active');
    document.getElementById('loginScreen').classList.remove('active');
    clearAuthMessages();
}

function closeAuth() {
    document.getElementById('loginScreen').classList.remove('active');
    document.getElementById('registerScreen').classList.remove('active');
}

function clearAuthMessages() {
    document.querySelectorAll('.auth-error, .auth-success').forEach(el => {
        el.classList.remove('visible');
        el.textContent = '';
    });
}

function showError(elementId, message) {
    const el = document.getElementById(elementId);
    el.textContent = '⚠️ ' + message;
    el.classList.add('visible');
}

function showSuccess(elementId, message) {
    const el = document.getElementById(elementId);
    el.textContent = '✅ ' + message;
    el.classList.add('visible');
}

// ============ ОБРАБОТКА ВХОДА ============
function handleLogin(e) {
    e.preventDefault();
    clearAuthMessages();
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    const user = users.find(u => u.username === username && u.password === password);
    if (!user) {
        showError('loginError', 'Неверный логин или пароль');
        return;
    }
    
    currentUser = user;
    localStorage.setItem('kanc_session', JSON.stringify(user));
    closeAuth();
    updateUIForUser();
    document.getElementById('demo').scrollIntoView({ behavior: 'smooth' });
}

// ============ ОБРАБОТКА РЕГИСТРАЦИИ ============
function handleRegister(e) {
    e.preventDefault();
    clearAuthMessages();
    
    const fullName = document.getElementById('regFullName').value.trim();
    const username = document.getElementById('regUsername').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const passwordConfirm = document.getElementById('regPasswordConfirm').value;
    const adminKey = document.getElementById('regAdminKey').value.trim();
    
    // Валидация
    if (fullName.length < 3) {
        showError('registerError', 'ФИО должно содержать минимум 3 символа');
        return;
    }
    if (username.length < 3) {
        showError('registerError', 'Логин должен содержать минимум 3 символа');
        return;
    }
    if (users.some(u => u.username === username)) {
        showError('registerError', 'Пользователь с таким логином уже существует');
        return;
    }
    if (users.some(u => u.email === email)) {
        showError('registerError', 'Email уже зарегистрирован');
        return;
    }
    if (!isPasswordValid(password)) {
        showError('registerError', 'Пароль не соответствует требованиям безопасности');
        return;
    }
    if (password !== passwordConfirm) {
        showError('registerError', 'Пароли не совпадают');
        return;
    }
    if (selectedRole === 'admin' && adminKey !== ADMIN_SECRET_KEY) {
        showError('registerError', 'Неверный секретный ключ администратора');
        return;
    }
    
    const newUser = {
        id: Date.now(),
        username,
        password,
        fullName,
        email,
        role: selectedRole,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('kanc_users', JSON.stringify(users));
    
    showSuccess('registerSuccess', 'Регистрация успешна! Выполняется вход...');
    
    setTimeout(() => {
        currentUser = newUser;
        localStorage.setItem('kanc_session', JSON.stringify(newUser));
        closeAuth();
        updateUIForUser();
        document.getElementById('demo').scrollIntoView({ behavior: 'smooth' });
    }, 1200);
}

// ============ ВЫХОД ============
function logout() {
    currentUser = null;
    localStorage.removeItem('kanc_session');
    updateUIForUser();
    scrollToTop();
}

// ============ ВАЛИДАЦИЯ ПАРОЛЯ ============
function validatePassword() {
    const password = document.getElementById('regPassword').value;
    const confirm = document.getElementById('regPasswordConfirm').value;
    
    const rules = {
        length: password.length >= 8,
        upper: /[A-ZА-ЯЁ]/.test(password),
        lower: /[a-zа-яё]/.test(password),
        digit: /\d/.test(password),
        special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password),
        match: password.length > 0 && password === confirm
    };
    
    // Обновление индикаторов правил
    Object.keys(rules).forEach(key => {
        const el = document.getElementById('rule-' + key);
        if (el) {
            if (rules[key]) el.classList.add('passed');
            else el.classList.remove('passed');
        }
    });
    
    // Расчёт силы пароля
    const passedCount = Object.values(rules).filter(v => v).length;
    const fill = document.getElementById('strengthFill');
    const text = document.getElementById('strengthText');
    
    fill.classList.remove('weak', 'medium', 'strong');
    text.classList.remove('weak', 'medium', 'strong');
    
    if (password.length === 0) {
        text.textContent = 'Введите пароль';
        text.style.color = 'var(--text-light)';
    } else if (passedCount <= 2) {
        fill.classList.add('weak');
        text.classList.add('weak');
        text.textContent = 'Слабый пароль';
    } else if (passedCount <= 4) {
        fill.classList.add('medium');
        text.classList.add('medium');
        text.textContent = 'Средний пароль';
    } else {
        fill.classList.add('strong');
        text.classList.add('strong');
        text.textContent = 'Надёжный пароль';
    }
    
    // Цвета полей ввода
    const passInput = document.getElementById('regPassword');
    const confirmInput = document.getElementById('regPasswordConfirm');
    
    if (password.length > 0) {
        passInput.classList.toggle('valid', isPasswordValid(password));
        passInput.classList.toggle('invalid', !isPasswordValid(password));
    } else {
        passInput.classList.remove('valid', 'invalid');
    }
    
    if (confirm.length > 0) {
        confirmInput.classList.toggle('valid', password === confirm && password.length > 0);
        confirmInput.classList.toggle('invalid', password !== confirm);
    } else {
        confirmInput.classList.remove('valid', 'invalid');
    }
}

function isPasswordValid(password) {
    return password.length >= 8
        && /[A-ZА-ЯЁ]/.test(password)
        && /[a-zа-яё]/.test(password)
        && /\d/.test(password)
        && /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password);
}

function togglePassword(inputId, btn) {
    const input = document.getElementById(inputId);
    if (input.type === 'password') {
        input.type = 'text';
        btn.textContent = '🙈';
    } else {
        input.type = 'password';
        btn.textContent = '👁️';
    }
}

// ============ ВЫБОР РОЛИ ============
function selectRole(role) {
    selectedRole = role;
    document.querySelectorAll('.role-option').forEach(el => {
        el.classList.toggle('active', el.dataset.role === role);
    });
    const adminField = document.getElementById('adminKeyField');
    if (role === 'admin') {
        adminField.classList.add('visible');
        document.getElementById('regAdminKey').required = true;
    } else {
        adminField.classList.remove('visible');
        document.getElementById('regAdminKey').required = false;
        document.getElementById('regAdminKey').value = '';
    }
}

// ============ ОБНОВЛЕНИЕ ИНТЕРФЕЙСА ============
function updateUIForUser() {
    const btnContainer = document.getElementById('authButtonContainer');
    const demoPrompt = document.getElementById('demoLoginPrompt');
    const demoContent = document.getElementById('demoContent');
    const adminPanel = document.getElementById('adminPanel');
    const subtitle = document.getElementById('demoSubtitle');
    
    if (currentUser) {
        const roleLabel = currentUser.role === 'admin' ? 'Админ' : 'Пользователь';
        const initials = currentUser.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
        btnContainer.innerHTML = `
            <div class="user-menu">
                <span>${initials}</span>
                <span>${currentUser.fullName.split(' ')[0]}</span>
                <span class="role-badge">${roleLabel}</span>
                <button class="btn-logout" onclick="logout()">Выйти</button>
            </div>
        `;
        demoPrompt.style.display = 'none';
        demoContent.style.display = 'block';
        subtitle.textContent = `Добро пожаловать, ${currentUser.fullName}!`;
        
        if (currentUser.role === 'admin') {
            adminPanel.style.display = 'block';
            renderUsersList();
            updateAdminStats();
        } else {
            adminPanel.style.display = 'none';
        }
        renderProducts();
    } else {
        btnContainer.innerHTML = `<button class="btn" onclick="showLogin()" style="padding: 0.5rem 1.2rem; font-size: 0.9rem;">Войти</button>`;
        demoPrompt.style.display = 'block';
        demoContent.style.display = 'none';
        adminPanel.style.display = 'none';
        subtitle.textContent = 'Войдите в систему, чтобы получить доступ к демо';
    }
}

// ============ РАБОТА С ТОВАРАМИ ============
function saveProducts() {
    localStorage.setItem('kanc_products', JSON.stringify(products));
}

function getStockClass(stock, minStock) {
    if (stock <= minStock * 0.3) return 'stock-low';
    if (stock <= minStock) return 'stock-warn';
    return 'stock-ok';
}

function renderProducts() {
    if (!currentUser) return;
    const search = document.getElementById('searchInput').value.toLowerCase();
    const category = document.getElementById('filterCategory').value;
    
    const filtered = products.filter(p => {
        const matchSearch = p.name.toLowerCase().includes(search) || p.article.toLowerCase().includes(search);
        const matchCategory = !category || p.category === category;
        return matchSearch && matchCategory;
    });
    
    const tbody = document.getElementById('productsTable');
    tbody.innerHTML = filtered.map(p => `
        <tr>
            <td><strong>${p.article}</strong></td>
            <td>${p.name}</td>
            <td>${p.category}</td>
            <td>${p.price.toFixed(2)}</td>
            <td class="${getStockClass(p.stock, p.minStock)}">${p.stock} шт.</td>
            <td>
                <button class="action-btn action-edit" onclick="editProduct(${products.indexOf(p)})">✏️</button>
                <button class="action-btn action-delete" onclick="deleteProduct(${products.indexOf(p)})">🗑️</button>
            </td>
        </tr>
    `).join('');
    
    updateStats();
}

function updateStats() {
    document.getElementById('statTotal').textContent = products.length;
    const categories = new Set(products.map(p => p.category));
    document.getElementById('statCategories').textContent = categories.size;
    document.getElementById('statStock').textContent = products.reduce((s, p) => s + p.stock, 0);
    document.getElementById('statLow').textContent = products.filter(p => p.stock <= p.minStock).length;
}

function openProductModal() { document.getElementById('productModal').classList.add('active'); }
function closeProductModal() {
    document.getElementById('productModal').classList.remove('active');
    ['newArticle', 'newName', 'newPrice', 'newStock'].forEach(id => document.getElementById(id).value = '');
}

function addProduct() {
    const article = document.getElementById('newArticle').value.trim();
    const name = document.getElementById('newName').value.trim();
    const category = document.getElementById('newCategory').value;
    const price = parseFloat(document.getElementById('newPrice').value);
    const stock = parseInt(document.getElementById('newStock').value);
    
    if (!article || !name || isNaN(price) || isNaN(stock)) {
        alert('Пожалуйста, заполните все поля корректно');
        return;
    }
    
    products.push({ article, name, category, price, stock, minStock: Math.max(5, Math.floor(stock * 0.2)) });
    saveProducts();
    renderProducts();
    closeProductModal();
    if (currentUser.role === 'admin') updateAdminStats();
}

function deleteProduct(idx) {
    if (confirm(`Удалить товар "${products[idx].name}"?`)) {
        products.splice(idx, 1);
        saveProducts();
        renderProducts();
        if (currentUser.role === 'admin') updateAdminStats();
    }
}

function editProduct(idx) {
    const p = products[idx];
    const newStock = prompt(`Изменить остаток для "${p.name}" (текущий: ${p.stock}):`, p.stock);
    if (newStock !== null && !isNaN(newStock)) {
        p.stock = parseInt(newStock);
        saveProducts();
        renderProducts();
    }
}

document.getElementById('searchInput').addEventListener('input', renderProducts);
document.getElementById('filterCategory').addEventListener('change', renderProducts);

// ============ ПАНЕЛЬ АДМИНИСТРАТОРА ============
function renderUsersList() {
    const list = document.getElementById('usersList');
    list.innerHTML = users.map(u => {
        const initials = u.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
        const date = new Date(u.createdAt).toLocaleDateString('ru-RU');
        const canDelete = u.id !== currentUser.id;
        return `
            <div class="user-row">
                <div class="user-info">
                    <div class="user-avatar">${initials}</div>
                    <div class="user-details">
                        <div class="user-name">${u.fullName}</div>
                        <div class="user-login">@${u.username} · ${u.email} · с ${date}</div>
                    </div>
                </div>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <span class="role-tag ${u.role}">${u.role === 'admin' ? '🛡️ Администратор' : '👤 Пользователь'}</span>
                    ${canDelete ? `<button class="action-btn action-delete" onclick="deleteUser(${u.id})">🗑️</button>` : ''}
                </div>
            </div>
        `;
    }).join('');
}

function deleteUser(id) {
    if (!confirm('Удалить этого пользователя?')) return;
    users = users.filter(u => u.id !== id);
    localStorage.setItem('kanc_users', JSON.stringify(users));
    renderUsersList();
    updateAdminStats();
}

function updateAdminStats() {
    document.getElementById('adminStatUsers').textContent = users.filter(u => u.role === 'user').length;
    document.getElementById('adminStatAdmins').textContent = users.filter(u => u.role === 'admin').length;
    document.getElementById('adminStatProducts').textContent = products.length;
    const totalValue = products.reduce((s, p) => s + p.price * p.stock, 0);
    document.getElementById('adminStatValue').textContent = totalValue.toLocaleString('ru-RU') + ' ₽';
}

function switchAdminTab(tabName, btn) {
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + tabName).classList.add('active');
}

// ============ УТИЛИТЫ ============
function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ============ ИНИЦИАЛИЗАЦИЯ ============
(function init() {
    const session = localStorage.getItem('kanc_session');
    if (session) {
        try {
            currentUser = JSON.parse(session);
            const exists = users.find(u => u.id === currentUser.id);
            if (!exists) {
                currentUser = null;
                localStorage.removeItem('kanc_session');
            }
        } catch(e) {
            currentUser = null;
            localStorage.removeItem('kanc_session');
        }
    }
    updateUIForUser();
})();