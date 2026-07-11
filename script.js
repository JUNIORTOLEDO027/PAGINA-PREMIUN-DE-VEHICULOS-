let cart = [];

if (localStorage.getItem('cart')) {
    cart = JSON.parse(localStorage.getItem('cart'));
    document.getElementById('cartCount').textContent = cart.length;
}

async function loadVehicles() {
    try {
        const res = await fetch('vehiculo.json');
        const data = await res.json();
        const grid = document.getElementById('vehiculos-grid');
        grid.innerHTML = data.vehiculos.map(v => `
            <div class="col-md-6 col-lg-4 mb-4">
                <div class="card h-100 bg-dark text-white border border-warning">
                    <img src="${v.imagen}" class="card-img-top" style="height:240px;object-fit:cover;">
                    <div class="card-body d-flex flex-column">
                        <h5>${v.marca} ${v.modelo}</h5>
                        <p class="text-warning fs-4">$${v.precio_venta.toLocaleString()}</p>
                        <button onclick="addToCart('${v.marca}', '${v.modelo}', ${v.precio_venta})" class="btn btn-warning mt-auto">Añadir al Carrito</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch(e){ console.error(e); }
}

function addToCart(marca, modelo, precio) {
    cart.push({marca, modelo, precio});
    localStorage.setItem('cart', JSON.stringify(cart));
    document.getElementById('cartCount').textContent = cart.length;
    Swal.fire('Añadido', `${marca} ${modelo}`, 'success');
}

function toggleCart() {
    if (cart.length === 0) return Swal.fire('Carrito vacío', '', 'info');
    let html = cart.map((item, i) => `<p>${item.marca} ${item.modelo} - $${item.precio.toLocaleString()} <button onclick="removeFromCart(${i});toggleCart()" class="btn btn-sm btn-danger">X</button></p>`).join('');
    Swal.fire({
        title: 'Carrito',
        html: html + `<hr><button onclick="generatePDFDirect()" class="btn btn-warning w-100">Generar PDF</button>`
    });
}

function removeFromCart(i) {
    cart.splice(i, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    document.getElementById('cartCount').textContent = cart.length;
}

function generatePDFDirect() {
    const nombre = prompt("Nombre del Cliente:", "Juan Pérez");
    if (!nombre) return;

    let texto = `FACTURA - LUXURY DRIVING JT\n\nCliente: ${nombre}\nFecha: ${new Date().toLocaleDateString()}\n\n`;
    let total = 0;

    cart.forEach(item => {
        texto += `${item.marca} ${item.modelo} - $${item.precio.toLocaleString()}\n`;
        total += item.precio;
    });

    texto += `\nTotal: $${total.toLocaleString()}\n\nGracias por su compra!`;

    const blob = new Blob([texto], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Factura_${nombre}.txt`;
    a.click();

    Swal.fire('Archivo generado', 'Descargado como .txt (más estable)', 'success');

    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    document.getElementById('cartCount').textContent = 0;
}

document.addEventListener('DOMContentLoaded', loadVehicles);