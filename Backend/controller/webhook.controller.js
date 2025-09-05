const Product = require("../model/product.model");
const Webhook = async (req, res) => {
    try {
        const order = req.body;
        console.log(" New Order Received from Miva");
        console.log(JSON.stringify(order, null, 2));
        res.status(200).send({ message: "Order received successfully" });
    }
    catch (err) {
        console.error(" Webhook error:", err.message);
        return res.status(500).json({ error: "Webhook processing failed" });
    }
}

const Webhook2 = async (req, res) => {
    try {
        const { order } = req.body;
        const lineItems = order.line_items || [];
        const inserted = [];
        
        for (const item of lineItems) {
            const quantity = item.quantity;
            const name = item.name;

            if (!quantity || !name) continue;

            const updated = await Product.findOneAndUpdate(
                { "json.name": name },
                { $inc: { "json.quantity": -quantity } },
                { new: true, upsert: true }
            );

            if (updated) {
                console.log(" Updated:", updated);
                inserted.push(updated);
            } else {
                console.log(` Product not found with name: ${name}`);
            }
        }
        return res.status(200).json({ message: " Order synced", inserted });
    } catch (err) {
        console.error(" Webhook error:", err.message);
        return res.status(500).json({ error: "Failed to handle webhook" });
    }
};

module.exports = { Webhook, Webhook2 };