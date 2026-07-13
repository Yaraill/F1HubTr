const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');
const Parser = require('rss-parser');

const app = express();
const PORT = process.env.PORT || 3000;
const parser = new Parser({
    customFields: {
        item: [
            ['media:content', 'mediaContent'],
            ['enclosure', 'enclosure']
        ]
    }
});

app.use(cors());
app.use(express.static(path.join(__dirname)));

const API_BASE = 'https://api.jolpi.ca/ergast/f1';

// --- API Endpoints ---

// 1. Pilotlar Şampiyonası
app.get('/api/standings/drivers', async (req, res) => {
    try {
        const response = await axios.get(`${API_BASE}/current/driverStandings.json`);
        const standings = response.data.MRData.StandingsTable.StandingsLists[0].DriverStandings;
        res.json(standings);
    } catch (error) {
        res.status(500).json({ error: "Veri alınamadı" });
    }
});

// 2. Takımlar Şampiyonası
app.get('/api/standings/constructors', async (req, res) => {
    try {
        const response = await axios.get(`${API_BASE}/current/constructorStandings.json`);
        const standings = response.data.MRData.StandingsTable.StandingsLists[0].ConstructorStandings;
        res.json(standings);
    } catch (error) {
        res.status(500).json({ error: "Veri alınamadı" });
    }
});

// 3. Sıradaki Yarış
app.get('/api/next-race', async (req, res) => {
    try {
        const response = await axios.get(`${API_BASE}/current/next.json`);
        const nextRace = response.data.MRData.RaceTable.Races[0];
        nextRace.weather = "🌤️ 26°C Parçalı Bulutlu";
        nextRace.tires = "🔴 C5 🟡 C4 ⚪ C3";
        res.json(nextRace);
    } catch (error) {
        res.status(500).json({ error: "Veri alınamadı" });
    }
});

// 4. Son Yarış Podyumu ve Dinamik Öne Çıkanlar
app.get('/api/last-race', async (req, res) => {
    try {
        const response = await axios.get(`${API_BASE}/current/last/results.json`);
        const race = response.data.MRData.RaceTable.Races[0];
        const podium = race.Results.slice(0, 3).map(r => ({
            place: parseInt(r.position),
            name: r.Driver.code || r.Driver.familyName.substring(0,3).toUpperCase(),
            driverId: r.Driver.driverId,
            constructorId: r.Constructor.constructorId,
            constructorName: r.Constructor.name
        }));
        
        const fastestLapDriver = race.Results.find(r => r.FastestLap && r.FastestLap.rank === "1");
        
        const radioMap = {
            "spa": { quote: `"Haha, yes guys! Simply lovely."`, author: "Max Verstappen" },
            "monza": { quote: `"Grande macchina! Grazie ragazzi!"`, author: "Charles Leclerc" },
            "silverstone": { quote: `"Get in there! What a race!"`, author: "Lewis Hamilton" },
            "interlagos": { quote: `"That's P1! Let's go!"`, author: "Lando Norris" },
            "jeddah": { quote: `"Yes! Come on! What a feeling!"`, author: "Oscar Piastri" },
            "suzuka": { quote: `"Arigato! What a car, what a team!"`, author: "Max Verstappen" },
            "monaco": { quote: `"We won in Monaco! Incredible!"`, author: "Charles Leclerc" },
            "default": { quote: `"Push push! Great job everyone."`, author: "Team Radio" }
        };
        const radio = radioMap[race.Circuit.circuitId] || radioMap["default"];

        res.json({ 
            raceName: race.raceName, 
            podium,
            highlights: {
                dotd: podium[0]?.name || "Pilot",
                fastestLap: fastestLapDriver ? `${fastestLapDriver.Driver.givenName} ${fastestLapDriver.Driver.familyName}` : "Belirsiz",
                lapTime: fastestLapDriver ? fastestLapDriver.FastestLap.Time.time : "--"
            },
            radio: {
                text: radio.quote,
                author: `- ${radio.author}, ${race.Circuit.circuitName}`
            }
        });
    } catch (error) {
        res.status(500).json({ error: "Son yarış alınamadı" });
    }
});

// 5. Güncel Haberler (RSS) + Resimler
app.get('/api/news', async (req, res) => {
    try {
        const feed = await parser.parseURL('https://www.motorsport.com/rss/f1/news/');
        const news = feed.items.slice(0, 4).map(item => {
            let img = "linear-gradient(45deg, #1a1a24, #2a2a35)";
            if (item.mediaContent && item.mediaContent['$'] && item.mediaContent['$'].url) {
                img = `url(${item.mediaContent['$'].url})`;
            } else if (item.enclosure && item.enclosure.url) {
                img = `url(${item.enclosure.url})`;
            }
            return {
                title: item.title,
                desc: item.contentSnippet ? item.contentSnippet.substring(0, 90) + '...' : '',
                link: item.link,
                img: img
            };
        });
        res.json(news);
    } catch (error) {
        res.status(500).json({ error: "Haberler alınamadı" });
    }
});

// 6. Takvim ve Detaylı Pistler (GÜVENİLİR F1 RESMİ HARİTALARI)
const circuitDetails = {
    "bahrain": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Bahrain_Circuit.png", corners: 15, famousCorner: "T10 (Keskin Sol)", length: "5.412 km", topSpeed: "327 km/h" },
    "jeddah": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Saudi_Arabia_Circuit.png", corners: 27, famousCorner: "T27 (Son Viraj)", length: "6.174 km", topSpeed: "335 km/h" },
    "albert_park": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Australia_Circuit.png", corners: 14, famousCorner: "T11-12 Şikanı", length: "5.278 km", topSpeed: "323 km/h" },
    "suzuka": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Japan_Circuit.png", corners: 18, famousCorner: "130R / S-Curves", length: "5.807 km", topSpeed: "328 km/h" },
    "shanghai": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/China_Circuit.png", corners: 16, famousCorner: "T1 (Salyangoz)", length: "5.451 km", topSpeed: "330 km/h" },
    "miami": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Miami_Circuit.png", corners: 19, famousCorner: "Marina Alanı", length: "5.412 km", topSpeed: "335 km/h" },
    "imola": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Emilia_Romagna_Circuit.png", corners: 19, famousCorner: "Acque Minerali", length: "4.909 km", topSpeed: "318 km/h" },
    "monaco": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Monaco_Circuit.png", corners: 19, famousCorner: "Fairmont Hairpin", length: "3.337 km", topSpeed: "288 km/h" },
    "villeneuve": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Canada_Circuit.png", corners: 14, famousCorner: "Wall of Champions", length: "4.361 km", topSpeed: "335 km/h" },
    "madring": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Spain_Circuit.png", corners: 20, famousCorner: "IFEMA Fuar Alanı", length: "5.474 km", topSpeed: "332 km/h" },
    "red_bull_ring": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Austria_Circuit.png", corners: 10, famousCorner: "T3", length: "4.318 km", topSpeed: "326 km/h" },
    "silverstone": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Great_Britain_Circuit.png", corners: 18, famousCorner: "Maggotts & Becketts", length: "5.891 km", topSpeed: "320 km/h" },
    "hungaroring": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Hungary_Circuit.png", corners: 14, famousCorner: "T1", length: "4.381 km", topSpeed: "310 km/h" },
    "spa": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Belgium_Circuit.png", corners: 19, famousCorner: "Eau Rouge / Raidillon", length: "7.004 km", topSpeed: "340 km/h" },
    "zandvoort": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Netherlands_Circuit.png", corners: 14, famousCorner: "Tarzan & Eğimli Viraj", length: "4.259 km", topSpeed: "315 km/h" },
    "monza": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Italy_Circuit.png", corners: 11, famousCorner: "Parabolica", length: "5.793 km", topSpeed: "350 km/h" },
    "baku": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Baku_Circuit.png", corners: 20, famousCorner: "Kale Bölümü (T8)", length: "6.003 km", topSpeed: "345 km/h" },
    "marina_bay": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Singapore_Circuit.png", corners: 19, famousCorner: "Singapore Sling", length: "4.940 km", topSpeed: "305 km/h" },
    "americas": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/USA_Circuit.png", corners: 20, famousCorner: "T1 (Tepe)", length: "5.513 km", topSpeed: "325 km/h" },
    "rodriguez": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Mexico_Circuit.png", corners: 17, famousCorner: "Stadyum Bölümü", length: "4.304 km", topSpeed: "355 km/h" },
    "interlagos": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Brazil_Circuit.png", corners: 15, famousCorner: "Senna S", length: "4.309 km", topSpeed: "330 km/h" },
    "vegas": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Las_Vegas_Circuit.png", corners: 17, famousCorner: "Strip Düzlüğü", length: "6.201 km", topSpeed: "348 km/h" },
    "losail": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Qatar_Circuit.png", corners: 16, famousCorner: "T1", length: "5.419 km", topSpeed: "328 km/h" },
    "yas_marina": { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Abu_Dhabi_Circuit.png", corners: 16, famousCorner: "T7 Hairpin", length: "5.281 km", topSpeed: "335 km/h" }
};

app.get('/api/calendar', async (req, res) => {
    try {
        const response = await axios.get(`${API_BASE}/current.json`);
        const races = response.data.MRData.RaceTable.Races;
        
        const enrichedRaces = races.map(race => {
            const cid = race.Circuit.circuitId;
            const details = circuitDetails[cid] || { imageUrl: "https://media.formula1.com/image/upload/f_auto/q_auto/v1677244985/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Bahrain_Circuit.png", corners: "?", famousCorner: "?", length: "?", topSpeed: "?" };
            const raceDate = new Date(`${race.date}T${race.time || '00:00:00Z'}`);
            return {
                round: race.round,
                raceName: race.raceName,
                circuitId: cid,
                circuitName: race.Circuit.circuitName,
                country: race.Circuit.Location.country,
                date: raceDate,
                isCompleted: raceDate < new Date(),
                details: details,
                sessions: {
                    fp1: race.FirstPractice ? new Date(`${race.FirstPractice.date}T${race.FirstPractice.time}`) : null,
                    fp2: race.SecondPractice ? new Date(`${race.SecondPractice.date}T${race.SecondPractice.time}`) : null,
                    fp3: race.ThirdPractice ? new Date(`${race.ThirdPractice.date}T${race.ThirdPractice.time}`) : null,
                    quali: race.Qualifying ? new Date(`${race.Qualifying.date}T${race.Qualifying.time}`) : null,
                    sprint: race.Sprint ? new Date(`${race.Sprint.date}T${race.Sprint.time}`) : null,
                }
            };
        });
        res.json(enrichedRaces);
    } catch (error) {
        res.status(500).json({ error: "Takvim alınamadı" });
    }
});

// 7. Pilot Profilleri (Detaylı Bilgi ve Fotoğraflar)
const driverProfiles = {
    "max_verstappen": { photo: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/M/MAXVER01_Max_Verstappen/maxver01.png", number: 3, age: 27, wins: 63, podiums: 112, poles: 40 },
    "leclerc": { photo: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/C/CHALEC01_Charles_Leclerc/chalec01.png", number: 16, age: 27, wins: 8, podiums: 42, poles: 26 },
    "norris": { photo: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/L/LANNOR01_Lando_Norris/lannor01.png", number: 1, age: 25, wins: 4, podiums: 26, poles: 8 },
    "sainz": { photo: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/C/CARSAI01_Carlos_Sainz/carsai01.png", number: 55, age: 30, wins: 4, podiums: 26, poles: 6 },
    "russell": { photo: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/G/GEORUS01_George_Russell/georus01.png", number: 63, age: 26, wins: 3, podiums: 15, poles: 4 },
    "hamilton": { photo: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/L/LEWHAM01_Lewis_Hamilton/lewham01.png", number: 44, age: 40, wins: 105, podiums: 202, poles: 104 },
    "perez": { photo: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/S/SERPER01_Sergio_Perez/serper01.png", number: 11, age: 35, wins: 6, podiums: 39, poles: 3 },
    "piastri": { photo: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/O/OSCPIA01_Oscar_Piastri/oscpia01.png", number: 81, age: 24, wins: 3, podiums: 11, poles: 0 },
    "alonso": { photo: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/F/FERALO01_Fernando_Alonso/feralo01.png", number: 14, age: 43, wins: 32, podiums: 106, poles: 22 },
    "stroll": { photo: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/L/LANSTR01_Lance_Stroll/lanstr01.png", number: 18, age: 26, wins: 0, podiums: 3, poles: 1 },
    "antonelli": { photo: "img/drivers/antonelli.webp", number: 12, age: 19, wins: 0, podiums: 0, poles: 0 },
    "hadjar": { photo: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/I/ISAHAD01_Isack_Hadjar/isahad01.png", number: 6, age: 21, wins: 0, podiums: 0, poles: 0 },
    "bearman": { photo: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/O/OLIBEA01_Oliver_Bearman/olibea01.png", number: 87, age: 20, wins: 0, podiums: 0, poles: 0 },
    "colapinto": { photo: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/F/FRACOL01_Franco_Colapinto/fracol01.png", number: 43, age: 22, wins: 0, podiums: 0, poles: 0 },
    "lawson": { photo: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/L/LIALAW01_Liam_Lawson/lialaw01.png", number: 30, age: 24, wins: 0, podiums: 0, poles: 0 },
    "bortoleto": { photo: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/G/GABBOR01_Gabriel_Bortoleto/gabbor01.png", number: 5, age: 21, wins: 0, podiums: 0, poles: 0 },
    "arvid_lindblad": { photo: "img/drivers/lindblad.webp", number: 41, age: 18, wins: 0, podiums: 0, poles: 0 },
    "gasly": { photo: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/P/PIEGAS01_Pierre_Gasly/piegas01.png", number: 10, age: 29, wins: 1, podiums: 4, poles: 0 },
    "ocon": { photo: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/E/ESTOCO01_Esteban_Ocon/estoco01.png", number: 31, age: 28, wins: 1, podiums: 3, poles: 0 },
    "albon": { photo: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/A/ALEALB01_Alexander_Albon/alealb01.png", number: 23, age: 29, wins: 0, podiums: 2, poles: 0 },
    "hulkenberg": { photo: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/N/NICHUL01_Nico_Hulkenberg/nichul01.png", number: 27, age: 37, wins: 0, podiums: 0, poles: 1 },
    "bottas": { photo: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/V/VALBOT01_Valtteri_Bottas/valbot01.png", number: 77, age: 35, wins: 10, podiums: 67, poles: 20 },
    "default": { photo: "https://media.formula1.com/d_driver_fallback_image.png/content/dam/fom-website/drivers/default.png", number: "?", age: "?", wins: 0, podiums: 0, poles: 0 }
};

app.get('/api/drivers/:id', (req, res) => {
    const profile = driverProfiles[req.params.id] || driverProfiles["default"];
    res.json(profile);
});

// 8. Takım Profilleri
const teamProfiles = {
    "red_bull": { name: "Red Bull Racing", logo: "img/teams/red_bull.png", wins: 121, poles: 103, championships: 6, lastChampion: 2023, base: "Milton Keynes, UK" },
    "mclaren": { name: "McLaren", logo: "img/teams/mclaren.png", wins: 188, poles: 160, championships: 10, lastChampion: 2025, base: "Woking, UK" },
    "ferrari": { name: "Ferrari", logo: "img/teams/ferrari.png", wins: 248, poles: 254, championships: 16, lastChampion: 2008, base: "Maranello, Italy" },
    "mercedes": { name: "Mercedes", logo: "img/teams/mercedes.png", wins: 128, poles: 139, championships: 8, lastChampion: 2021, base: "Brackley, UK" },
    "aston_martin": { name: "Aston Martin", logo: "img/teams/aston_martin.png", wins: 1, poles: 1, championships: 0, lastChampion: "-", base: "Silverstone, UK" },
    "alpine": { name: "Alpine F1", logo: "img/teams/alpine.png", wins: 1, poles: 0, championships: 2, lastChampion: 2006, base: "Enstone, UK" },
    "williams": { name: "Williams", logo: "img/teams/williams.png", wins: 114, poles: 128, championships: 9, lastChampion: 1997, base: "Grove, UK" },
    "haas": { name: "Haas F1", logo: "img/teams/haas.png", wins: 0, poles: 1, championships: 0, lastChampion: "-", base: "Kannapolis, USA" },
    "rb": { name: "RB F1 Team", logo: "img/teams/rb.png", wins: 2, poles: 1, championships: 0, lastChampion: "-", base: "Faenza, Italy" },
    "sauber": { name: "Sauber", logo: "img/teams/sauber.png", wins: 1, poles: 1, championships: 0, lastChampion: "-", base: "Hinwil, Switzerland" },
    "audi": { name: "Audi F1", logo: "img/teams/sauber.png", wins: 0, poles: 0, championships: 0, lastChampion: "-", base: "Neuburg, Germany" },
    "cadillac": { name: "Cadillac F1", logo: "img/teams/williams.png", wins: 0, poles: 0, championships: 0, lastChampion: "-", base: "Detroit, USA" },
    "default": { name: "Takım", logo: "", wins: 0, poles: 0, championships: 0, lastChampion: "-", base: "-" }
};

app.get('/api/teams/:id', (req, res) => {
    const profile = teamProfiles[req.params.id] || teamProfiles["default"];
    res.json(profile);
});

// Ana Dizin (Frontend)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`F1 Sunucusu çalışıyor: http://localhost:${PORT}`);
});
