async function fetchAssets() {
  try {
    const response = await fetch('https://www.oncehuman.game/');
    const data = await response.text();
    const imgMatch = data.match(/https:\/\/[^"]+\.png/g);
    console.log('PNGs:', [...new Set(imgMatch)]);
  } catch (error) {
    console.error('Error:', error);
  }
}
fetchAssets();
