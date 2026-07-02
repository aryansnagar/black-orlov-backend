const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.send('Order API is running');
});

app.post('/api/orders', async (req, res) => {
    try {
        const { name, email, address, phone, order_items, date_of_order } = req.body;

        if (!name || !email || !address || !phone || !order_items || !date_of_order) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }

        const query = `
            INSERT INTO order_details (name, email, address, phone, order_items, date_of_order)
            VALUES (?, ?, ?, ?, ?, ?)
        `;

        const [result] = await pool.execute(query, [
            name,
            email,
            address,
            phone,
            JSON.stringify(order_items),
            date_of_order
        ]);

        res.status(201).json({
            success: true,
            message: 'Order saved successfully',
            orderId: result.insertId
        });

    } catch (err) {
        console.error('Error saving order:', err);
        res.status(500).json({ success: false, message: 'Server error', error: err.message });
    }
});

app.get('/api/orders', async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM order_details ORDER BY id DESC');
        res.status(200).json({ success: true, data: rows });
    } catch (err) {
        console.error('Error fetching orders:', err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = app;