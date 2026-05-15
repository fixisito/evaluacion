const express = require('express');
const app = express();
const PORT = 3000;

const pizzaRoutes = require('./src/routes/pizzaRoutes');

app.use(express.urlencoded({extended: true}));
app.use(express.static('public'));

app.use('/pedidos', pizzaRoutes);


app.listen(PORT, () => {
    console.log(`SERVIDOR CORRIENDO EN EL PUERTO ${PORT}`);
});