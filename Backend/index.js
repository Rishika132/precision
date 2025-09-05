const crypto =  require("crypto");
const axios = require('axios');


const API_URL = "https://www.discountflies.com/mm5/json.mvc";
const API_TOKEN = "1c87f6ed4aff85e85a0a6b4aa61f50b2";
const API_SIGNING_KEY ="R66qtaPgKG/k4CFOJcQ2oqkzaqRYpXccG3D9iGQ4zak="; 
const API_SIGNING_DIGEST = "sha256"; // sha256, sha1, or null


function generateAuthHeader(apiToken, signingKey, digest, data) {
  if (!["sha256", "sha1"].includes(digest)) {
    return `MIVA ${apiToken}`;
  }

  const decodedKey = Buffer.from(signingKey, "base64");
  const signature = crypto
    .createHmac(digest, decodedKey)
    .update(data,"utf8")
    .digest("base64");

  return `MIVA-HMAC-${digest.toUpperCase()} ${apiToken}:${signature}`;
}


async function sendAPIRequest(content) {
  const headers = {
    "Content-Type": "application/json",
    "X-Miva-API-Authorization": generateAuthHeader(
      API_TOKEN,
      API_SIGNING_KEY,
      API_SIGNING_DIGEST,
      content
    ),
    "Accept": '*/*',
  };
 console.log(headers)
    const response = await axios.post(API_URL, content, { headers });

  if (response.status !== 200) {
    throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
  }
 
  return await JSON.stringify(response.data,null,2);

}
module .exports = {sendAPIRequest};
