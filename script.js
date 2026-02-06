let token = localStorage.getItem('token');

function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    fetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    })
    .then(res => res.json())
    .then(data => {
        if (data.token) {
            token = data.token;
            localStorage.setItem('token', token);
            document.getElementById('login').style.display = 'none';
            document.getElementById('panel').style.display = 'block';
            loadData();
        } else {
            document.getElementById('loginError').textContent = data.error;
        }
    });
}

function logout() {
    localStorage.removeItem('token');
    location.reload();
}

function apiCall(url, options = {}) {
    return fetch(url, {
        ...options,
        headers: { ...options.headers, 'Authorization': `Bearer ${token}` }
    });
}

function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));
    document.querySelectorAll('.nav button').forEach(btn => btn.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');
    event.target.classList.add('active');
}

function loadData() {
    // Carregar produtos
    apiCall('/products').then(res => res.json()).then(products => {
        const list = document.getElementById('productList');
        list.innerHTML = '';
        products.forEach(prod => {
            const item = document.createElement('li');
            item.className = 'product-item';
            item.innerHTML = `
                <div><strong>${prod.name}</strong> - ${prod.category} - R$ ${prod.price}</div>
                <div><button onclick="deleteProduct('${prod._id}')">Excluir</button></div>
            `;
            list.appendChild(item);
        });
        document.getElementById('activeProducts').textContent = products.length;
    });

    // Carregar vendas
    apiCall('/sales').then(res => res.json()).then(sales => {
        const list = document.getElementById('salesList');
        list.innerHTML = '';
        sales.forEach(sale => {
            const item = document.createElement('li');
            item.textContent = `${sale.productId.name} - R$ ${sale.amount}`;
            list.appendChild(item);
        });
        const total = sales.reduce((sum, s) => sum + s.amount, 0);
        document.getElementById('monthlySales').textContent = total;
    });

    // Carregar estatísticas
    apiCall('/stats').then(res => res.json()).then(stats => {
        new Chart(document.getElementById('clicksChart').getContext('2d'), {
            type: 'bar', data: { labels: Object.keys(stats.clicks), datasets: [{ label: 'Cliques', data: Object.values(stats.clicks), backgroundColor: '#D32F2F' }] }
        });
        new Chart(document.getElementById('salesChart').getContext('2d'), {
            type: 'line', data: { labels: Object.keys(stats.sales), datasets: [{ label: 'Vendas (R$)', data: Object.values(stats.sales), borderColor: '#1976D2' }] }
        });
    });
}

document.getElementById('productForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const data = {
        name: document.getElementById('name').value,
        description: document.getElementById('description').value,
        price: parseFloat(document.getElementById('price').value),
        image: document.getElementById('image').value,
        category: document.getElementById('category').value
    };
    apiCall('/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    .then(() => { loadData(); this.reset(); });
});

function deleteProduct(id) {
    apiCall(`/products/${id}`, { method: 'DELETE' }).then(() => loadData());
}

if (token) {
    document.getElementById('login').style.display = 'none';
    document.getElementById('panel').style.display = 'block';
    loadData();
}