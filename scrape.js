const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');

async function scrape() {
    try {
        const res = await axios.get('https://api.jolpi.ca/ergast/f1/current.json');
        const circuits = res.data.MRData.RaceTable.Races.map(r => ({id: r.Circuit.circuitId, url: r.Circuit.url}));
        let svgMap = {};
        
        for (const c of circuits) {
            try {
                const wRes = await axios.get(c.url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } });
                const $ = cheerio.load(wRes.data);
                // Look for infobox track maps
                let svgUrl = $('table.infobox a.image img').first().attr('src') || $('a.image img[src$=".svg"]').first().attr('src');
                if (svgUrl) {
                    svgUrl = svgUrl.replace(/\/thumb\//, '/');
                    svgUrl = svgUrl.substring(0, svgUrl.lastIndexOf('/'));
                    svgMap[c.id] = 'https:' + svgUrl;
                    console.log(`Found SVG for ${c.id}: ${svgMap[c.id]}`);
                }
            } catch(e) {
                console.error(`Failed for ${c.id}: ${e.message}`);
            }
        }
        
        // Manual override for Madring if it fails
        svgMap['madring'] = 'https://upload.wikimedia.org/wikipedia/commons/e/e0/Madring_%282026%29.svg';
        
        fs.writeFileSync('svgs.json', JSON.stringify(svgMap, null, 2));
        console.log('Scraping done!');
    } catch(e) {
        console.error(e);
    }
}
scrape();
