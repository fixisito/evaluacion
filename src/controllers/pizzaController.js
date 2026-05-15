const pizzaModel = require('../models/pizzaModel');

const preciosBase = {
    Chica: 3990,
    Mediana: 5990,
    Grande: 8490
};

const preciosExtra = {
    Chica: 500,
    Mediana: 800,
    Grande: 1200
};

function registrarPedido(req, res) {
    const { nombreCliente, tamano, cantidad } = req.body;
    let { ingredientes } = req.body;

    if (!ingredientes) {
        ingredientes = [];
    } else if (!Array.isArray(ingredientes)) {
        ingredientes = [ingredientes];
    }

    const cantidadIngredientes = ingredientes.length;
    
    let ingredientesExtra = 0;
    if (cantidadIngredientes > 3) {
        ingredientesExtra = cantidadIngredientes - 3;
    }

    const precioBase = preciosBase[tamano];
    const valorExtra = preciosExtra[tamano];
    const precioUnitario = precioBase + (ingredientesExtra * valorExtra);

    const total = precioUnitario * parseInt(cantidad, 10);
    const iva = total * 0.19;
    const totalConIva = total + iva;

    const nuevoPedido = {
        nombreCliente,
        tamano,
        ingredientes: ingredientes.join(', '),
        precioUnitario,
        cantidad: parseInt(cantidad, 10),
        totalConIva
    };

    pizzaModel.guardarPedido(nuevoPedido);

    res.redirect('/pedidos/lista');
}

function listarPedidos(req, res) {
    const pedidos = pizzaModel.obtenerPedidos();

    let filas = '';
    let totalAcumulado = 0;

    pedidos.forEach(p => {
        const totalRedondeado = Math.round(p.totalConIva);
        filas += `
            <tr>
                <td>${p.nombreCliente}</td>
                <td>${p.tamano}</td>
                <td>${p.ingredientes}</td>
                <td>$${p.precioUnitario}</td>
                <td>${p.cantidad}</td>
                <td>$${totalRedondeado}</td>
            </tr>
        `;
        totalAcumulado += totalRedondeado;
    });

    res.send(`
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <title>Lista de Pedidos - Pizzería Don Node</title>
            <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.8/css/bootstrap.min.css" integrity="sha512-2bBQCjcnw658Lho4nlXJcc6WkV/UxpE/sAokbXPxQNGqmNdQrWqtw26Ns9kFF/yG792pKR1Sx8/Y1Lf1XN4GKA==" crossorigin="anonymous" referrerpolicy="no-referrer" />
        </head>
        <body class="container mt-4">
            <h1 class="mb-4">Lista de Pedidos</h1>
            <table class="table table-bordered table-striped">
                <thead class="table-dark">
                    <tr>
                        <th>Nombre</th>
                        <th>Tamaño</th>
                        <th>Ingredientes</th>
                        <th>Precio Unitario</th>
                        <th>Cantidad</th>
                        <th>Total con IVA</th>
                    </tr>
                </thead>
                <tbody>
                    ${filas.length > 0 ? filas : '<tr><td colspan="6" class="text-center">No hay pedidos registrados</td></tr>'}
                </tbody>
            </table>
            
            <h3 class="mt-4">Total Acumulado de todos los pedidos: $${totalAcumulado}</h3>
            <br>
            <a href="/" class="btn btn-secondary">Volver al formulario</a>
        </body>
        </html>
    `);
}

module.exports = { registrarPedido, listarPedidos };