const Product = require("../model/product.model");
const updateBulkInventory = async (req, res) => {
  const updates = req.body;
  console.log(req.body);

  if (!Array.isArray(updates) || updates.length === 0) {
    return res.status(400).json({ error: "Request body must be a non-empty array." });
  }

  const results = [];

  for (const item of updates) {
    const { productTitle, price, priceBreakdown } = item;

    if (!productTitle || price === undefined || priceBreakdown === undefined) {
      results.push({ code, success: false, error: "Missing code, price, or priceBreakdown" });
      continue;
    }
    const totalprice = parseFloat((Number(price) + ((Number(price) * Number(priceBreakdown)) / 100)).toFixed(2));
    try {

      await Product.findOneAndUpdate(
        { "json.name": productTitle },
        {
          "json.name": productTitle,
          "json.price": totalprice,
          priceBreakdown
        },
        { new: true, upsert: true }
      );
      results.push({ productTitle, totalprice, success: true });

    } catch (err) {
      console.error(`Error updating ${code}:`, err.message);
      results.push({ code, success: false, error: err.message });
    }
  }

  return res.status(200).json({ message: "Bulk inventory update completed", results });
};

//priceBreakdown
const updateProducts = async (req, res) => {
  const { priceBreakdown } = req.body;
  console.log("Request body:", req.body);

  if (priceBreakdown === undefined || isNaN(Number(priceBreakdown))) {
    return res.status(400).json({ error: "priceBreakdown must be a valid number." });
  }

  const results = [];

  try {
    const products = await Product.find({});

    if (products.length === 0) {
      return res.status(404).json({ error: "No products found in the database." });
    }

    for (const product of products) {
      const productTitle = product.json.name;
      const currentPrice = Number(product.json.price);
      const code = product.code;

      const totalprice = parseFloat((Number(currentPrice) + ((Number(currentPrice) * Number(priceBreakdown)) / 100)).toFixed(2));

      try {
        await Product.findOneAndUpdate(
          { "json.name": productTitle },
          {
            "json.price": totalprice,
            priceBreakdown
          },
          { new: true }
        );
        console.log("product update", productTitle)
        results.push({ productTitle, totalprice, success: true });
      } catch (err) {
        console.error(`Error updating product ${productTitle}:`, err.message);
        results.push({ productTitle, code, success: false, error: err.message });
      }
    }

    return res.status(200).json({ message: "Bulk inventory update completed", results });
  } catch (err) {
    console.error("Error fetching products:", err.message);
    return res.status(500).json({ error: "Failed to process bulk update" });
  }
};

module.exports = { updateBulkInventory, updateProducts };
