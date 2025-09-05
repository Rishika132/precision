const Product = require("../model/product.model");
const { sendAPIRequest } = require("../index");
const syncStatus = require('../model/syncstatus.model');
const { createShopifyProduct } = require("../utils/productCreate");

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
//product saved in shopify
const SyncProducts = async (req, res) => {

  try {
    await syncStatus.findOneAndUpdate({}, { syncing: true, }, { upsert: true });
    const { countskip } = await syncStatus.findOneAndUpdate(
      {},
      { $inc: { countskip: 60 } },
      { new: true, upsert: true }
    );
    const skip = countskip - 60;
    const products = await Product.find().skip(skip).limit(60);

    for (let p of products) {
      const result = await createShopifyProduct(p);
      if (result.userErrors) {
        console.error(" Error:", result.userErrors);
      }
      await delay(500);
    }
    console.log("product added");
  } catch (err) {
    console.error("Error:", err);
  }
};

//fetch product in miva
const add = (async () => {
  try {
    const request = {
      Store_Code: process.env.STORE_CODE,
      Function: "ProductList_Load_Query",
      Miva_Request_Timestamp: Math.floor(Date.now() / 1000),
    };
    const content = JSON.stringify(request);
    const response = JSON.parse(await sendAPIRequest(content));
    console.log(response);
    const products = response.data.data || [];
    console.log("products", products)
    if (products.length > 0) {
      for (let item of products) {
        await Product.findOneAndUpdate(
          { code: item.code },
          {
            code: item.code,
            productid: item.id,
            json: item,
          },
          { upsert: true, new: true }
        );
      }
      console.log("Products saved in MongoDB");
    } else {
      console.log("No products found ");
    }
    return res.status(200).json({ message: "Product saved" });
  } catch (err) {
    console.error("Error:", err.message);
    return res.status(500).json({ message: "Internal server error" });
  }
});

const fetchProducts = async (request, response) => {
  Product.find()
    .then(result => {
      return response.status(200).json({ products: result });
    }).catch(err => {
      return response.status(500).json({ error: "Internal Server Error" });
    });
}

const fetchStatus = async (request, response) => {
  syncStatus.find()
    .then(result => {
      return response.status(200).json({ status: result });
    }).catch(err => {
      return response.status(500).json({ error: "Internal Server Error" });
    });
}

const getSyncData = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 50;

    const skip = (page - 1) * limit;

    const data = await Product.find().skip(skip).limit(limit).lean();
    const totalCount = await Product.countDocuments();

    return res.status(200).json({
      message: "Sync data fetched",
      currentPage: page,
      totalPages: Math.ceil(totalCount / limit),
      totalCount,
      dataCount: data.length,
      data,
    });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch sync data" });
  }
};


module.exports = { SyncProducts, add, fetchProducts, fetchStatus, getSyncData };
