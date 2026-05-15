let pedidos = [];

function guardarPedido(pedido) {
    pedidos.push(pedido);
}

function obtenerPedidos() {
    return pedidos;
}

module.exports = { guardarPedido, obtenerPedidos };
