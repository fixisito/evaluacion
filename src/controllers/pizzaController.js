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

    pedidos.forEach((p, index) => {
        const totalRedondeado = Math.round(p.totalConIva);
        const nombreEscapado = p.nombreCliente.replace(/'/g, "\\'");
        const ingredientesEscapados = (p.ingredientes || 'Sin ingredientes').replace(/'/g, "\\'");

        filas += `
            <tr>
                <td>${p.nombreCliente}</td>
                <td>${p.tamano}</td>
                <td>${p.ingredientes || 'Sin ingredientes'}</td>
                <td>$${p.precioUnitario}</td>
                <td>${p.cantidad}</td>
                <td>$${totalRedondeado}</td>
                <td class="text-center">
                    <button class="btn btn-sm btn-secondary" onclick="descargarPDF('${nombreEscapado}', '${p.tamano}', '${ingredientesEscapados}', ${p.precioUnitario}, ${p.cantidad}, ${totalRedondeado})">
                        Descargar Boleta
                    </button>
                </td>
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
            <table class="table table-bordered table-striped align-middle">
                <thead class="table-dark">
                    <tr>
                        <th>Nombre</th>
                        <th>Tamaño</th>
                        <th>Ingredientes</th>
                        <th>Precio Unitario</th>
                        <th>Cantidad</th>
                        <th>Total con IVA</th>
                        <th class="text-center">Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    ${filas.length > 0 ? filas : '<tr><td colspan="7" class="text-center">No hay pedidos registrados</td></tr>'}
                </tbody>
            </table>
            
            <h3 class="mt-4">Total Acumulado de todos los pedidos: $${totalAcumulado}</h3>
            <br>
            <a href="/" class="btn btn-secondary">Volver al formulario</a>

            <!-- usamos jsPDF -->
            <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
            <script>
                function descargarPDF(nombre, tamano, ingredientes, precioUnitario, cantidad, total) {
                    const { jsPDF } = window.jspdf;
                    const doc = new jsPDF();
                    
                    doc.setFont("courier", "bold");
                    doc.setFontSize(16);
                    doc.text("PIZZERIA DON NODE", 10, 20);
                    
                    doc.setFont("courier", "normal");
                    doc.setFontSize(12);
                    doc.text("----------------------------------------", 10, 28);
                    doc.text("Cliente: " + nombre, 10, 35);
                    doc.text("Tamaño: " + tamano, 10, 42);
                    doc.text("Ingredientes: " + ingredientes, 10, 49);
                    doc.text("Precio Unitario: $" + precioUnitario, 10, 56);
                    doc.text("Cantidad: " + cantidad, 10, 63);
                    doc.text("----------------------------------------", 10, 70);
                    
                    doc.setFont("courier", "bold");
                    doc.text("TOTAL PAGADO (con IVA): $" + total, 10, 78);
                    
                    doc.setFont("courier", "normal");
                    doc.text("¡Gracias por su preferencia!", 10, 90);
                    
                    doc.save("boleta_" + nombre.toLowerCase().replace(/[^a-z0-9]/g, "_") + ".pdf");
                }
            </script>
        </body>
        </html>
    `);
}

module.exports = { registrarPedido, listarPedidos };