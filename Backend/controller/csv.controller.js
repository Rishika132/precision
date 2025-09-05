const fs = require('fs');
const csv = require('csv-parser');
const { updateBulkInventory } = require('./updateproduct.controller');
const handleCSVUpload = (req, res) => {
  const filePath = req.file.path;
  console.log("filePath", filePath)
  const records = [];

  fs.createReadStream(filePath)
    .pipe(csv())
    .on('data', (row) => {
      if ((row.ProductTitle || row.name) && (row.Code || row.code) && (row.Price || row.price) && (row.PriceBreakdown || row.priceBreakdown)) {
        records.push({
          productTitle: (row.ProductTitle || row.name).trim(),
          code: (row.Code || row.code).trim(),
          price: parseInt((row.Price || row.price).trim(), 10),
          priceBreakdown: parseInt((row.PriceBreakdown || row.priceBreakdown).trim(), 10)
        });
      } else {
        console.log('Skipped row due to missing fields:', row);
      }

    })
    .on('end', async () => {
      fs.unlinkSync(filePath);
      if (records.length === 0) {
        return res.status(400).json({ error: 'No valid records found in CSV' });
      }
      const fakeReq = { body: records };
      const fakeRes = {
        status: (code) => ({
          json: (data) => res.status(code).json(data)
        })
      };

      await updateBulkInventory(fakeReq, fakeRes);
    })
    .on('error', (err) => {
      console.error('CSV Error:', err);
      res.status(500).json({ error: 'Failed to process CSV' });
    });
};
module.exports = { handleCSVUpload };