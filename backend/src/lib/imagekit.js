const ImageKit = require('imagekit');

const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY || 'public_default_key',
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY || 'private_default_key',
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT || 'https://ik.imagekit.io/gotrip',
});

module.exports = { imagekit };
