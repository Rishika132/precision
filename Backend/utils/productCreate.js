const { graphqlRequest } = require("./shopify");
 const createShopifyProduct = async (product) => {
  const query = `
    mutation MyMutation($product: ProductCreateInput!) {
      productCreate(product: $product) {
        product {
          id
          title
        }
        userErrors {
          field
          message
        }
      }
    }`;

  const variables = {
    product: {
      title: product.json.name
    }
  };
  console.log(" Sending GraphQL query to Shopify...");
      const data = await graphqlRequest({ query, variables});
      console.log(data)
      console.log(" Received Shopify response.");

//   const data = await response.json();
  return data;

};

module.exports = { createShopifyProduct };