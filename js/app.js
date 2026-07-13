const API_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') 
    ? 'http://localhost:3000/api' 
    : 'https://RENDER_APP_NAME.onrender.com/api'; // TODO: Replace RENDER_APP_NAME with actual Render URL

let fullCalendar = [];

// Navigation Logic
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelectorAll('.nav-links a').forEach(l => l.classList.remove('active'));
        e.target.classList.add('active');
        const targetId = e.target.getAttribute('data-target');
        document.querySelectorAll('.page-section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(targetId).classList.add('active');
    });
});

// Modals
const modal = document.getElementById('circuit-modal');
const driverModal = document.getElementById('driver-modal');
const teamModal = document.getElementById('team-modal');

const closeModalBtn = document.querySelector('.modal-close');
const driverModalCloseBtn = document.querySelector('.driver-modal-close');
const teamModalCloseBtn = document.querySelector('.team-modal-close');

function closeModal(m) {
    m.classList.remove('show');
    document.body.classList.remove('modal-open');
    if (m === modal) {
        document.getElementById('weekend-schedule-box').style.display = 'none';
    }
}

function showModal(m) {
    m.classList.add('show');
    document.body.classList.add('modal-open');
}

if (closeModalBtn) closeModalBtn.onclick = () => closeModal(modal);
if (driverModalCloseBtn) driverModalCloseBtn.onclick = () => closeModal(driverModal);
if (teamModalCloseBtn) teamModalCloseBtn.onclick = () => closeModal(teamModal);

window.onclick = (e) => {
    if (e.target === modal) closeModal(modal);
    if (e.target === driverModal) closeModal(driverModal);
    if (e.target === teamModal) closeModal(teamModal);
};

// Open Detailed Modal
function openDetailedModal(raceData, isNextRace = false) {
    const details = raceData.details || {};
    document.getElementById('modal-circuit-name').textContent = raceData.circuitName;
    document.getElementById('modal-circuit-country').textContent = raceData.country;
    document.getElementById('modal-circuit-image').src = details.imageUrl;
    document.getElementById('modal-circuit-length').textContent = details.length;
    document.getElementById('modal-circuit-corners').textContent = details.corners;
    document.getElementById('modal-famous-corner').textContent = details.famousCorner;
    document.getElementById('modal-top-speed').textContent = details.topSpeed || "--";

    if (isNextRace && raceData.sessions) {
        document.getElementById('weekend-schedule-box').style.display = 'block';
        const s = raceData.sessions;
        const formatTime = (isoString) => {
            if (!isoString) return '--';
            const d = new Date(isoString);
            const langCode = document.documentElement.lang === 'en' ? 'en-US' : 'tr-TR';
            return d.toLocaleDateString(langCode, { weekday: 'short', hour: '2-digit', minute: '2-digit' });
        };
        
        const isEn = document.documentElement.lang === 'en';
        const l_fp1 = isEn ? "Practice 1:" : "1. Antrenman:";
        const l_fp2 = isEn ? "Practice 2:" : "2. Antrenman:";
        const l_fp3 = isEn ? "Practice 3:" : "3. Antrenman:";
        const l_sprint = "Sprint:";
        const l_quali = isEn ? "Qualifying:" : "Sıralama:";
        const l_race = isEn ? "Race:" : "Yarış:";
        
        let html = '';
        if (s.fp1) html += `<li><span>${l_fp1}</span> <strong>${formatTime(s.fp1)}</strong></li>`;
        if (s.fp2 && !s.sprint) html += `<li><span>${l_fp2}</span> <strong>${formatTime(s.fp2)}</strong></li>`;
        if (s.fp3) html += `<li><span>${l_fp3}</span> <strong>${formatTime(s.fp3)}</strong></li>`;
        if (s.sprint) html += `<li><span>${l_sprint}</span> <strong>${formatTime(s.sprint)}</strong></li>`;
        if (s.quali) html += `<li><span>${l_quali}</span> <strong>${formatTime(s.quali)}</strong></li>`;
        html += `<li><span class="f1-red">${l_race}</span> <strong class="f1-red">${formatTime(raceData.date)}</strong></li>`;
        
        document.getElementById('schedule-list').innerHTML = html;
    } else {
        document.getElementById('weekend-schedule-box').style.display = 'none';
    }

    showModal(modal);
}

// Fetch Calendar and Render Circuits Grid
async function fetchAndRenderCalendar() {
    try {
        const response = await fetch(`${API_URL}/calendar`);
        fullCalendar = await response.json();
        
        const grid = document.getElementById('circuit-grid');
        grid.innerHTML = fullCalendar.map((race, index) => {
            const isEn = document.documentElement.lang === 'en';
            const completedText = isEn ? "Completed" : "Tamamlandı";
            const isCompleted = race.isCompleted ? "completed-race" : "";
            const badge = race.isCompleted ? `<span class='completed-badge'>${completedText}</span>` : "";
            const img = race.details.imageUrl;
            
            return `
                <div class="circuit-card glass clickable ${isCompleted}" onclick='openDetailedModalByIndex(${index})'>
                    ${badge}
                    <img src="${img}" class="mini-map" alt="${race.circuitName}">
                    <h3>${race.raceName}</h3>
                    <p>${race.country} | ${race.details.length}</p>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error("Takvim alınamadı", error);
    }
}

window.openDetailedModalByIndex = function(index) {
    if(fullCalendar[index]) {
        openDetailedModal(fullCalendar[index], false);
    }
}

// Open Driver Profile Modal
window.openDriverProfile = async function(driverId, name, team) {
    try {
        const res = await fetch(`${API_URL}/drivers/${driverId}`);
        const data = await res.json();
        
        document.getElementById('driver-photo').src = data.photo;
        document.getElementById('driver-name').textContent = name;
        document.getElementById('driver-team').textContent = team;
        document.getElementById('driver-number').textContent = data.number;
        document.getElementById('driver-age').textContent = data.age;
        document.getElementById('driver-wins').textContent = data.wins;
        document.getElementById('driver-podiums').textContent = data.podiums;

        showModal(driverModal);
    } catch (error) {
        console.error("Pilot profili alınamadı", error);
    }
}

// Open Team Profile Modal
window.openTeamProfile = async function(teamId) {
    try {
        const res = await fetch(`${API_URL}/teams/${teamId}`);
        const data = await res.json();
        
        const logoEl = document.getElementById('team-logo');
        if (data.logo) {
            logoEl.style.display = 'inline-block';
            logoEl.src = data.logo;
        } else {
            logoEl.style.display = 'none';
        }
        
        document.getElementById('team-name').textContent = data.name;
        document.getElementById('team-base').textContent = data.base;
        document.getElementById('team-championships').textContent = data.championships;
        document.getElementById('team-last-champion').textContent = data.lastChampion;
        document.getElementById('team-wins').textContent = data.wins;
        document.getElementById('team-poles').textContent = data.poles;

        showModal(teamModal);
    } catch (error) {
        console.error("Takım profili alınamadı", error);
    }
}

// Fetch and Render Next Race
async function renderNextRace() {
    try {
        const response = await fetch(`${API_URL}/next-race`);
        const nextRace = await response.json();
        
        const isEn = document.documentElement.lang === 'en';
        const langCode = isEn ? 'en-US' : 'tr-TR';
        
        document.getElementById('next-race-name').textContent = `${nextRace.raceName}`;
        
        const raceDate = new Date(`${nextRace.date}T${nextRace.time || '15:00:00Z'}`);
        document.getElementById('next-race-date').textContent = raceDate.toLocaleDateString(langCode, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        
        document.getElementById('next-race-weather').textContent = (isEn ? "Est. Weather: " : "Tahmini Hava: ") + nextRace.weather;
        document.getElementById('next-race-tires').textContent = (isEn ? "Tires: " : "Lastikler: ") + nextRace.tires;

        const nextRaceClickable = document.getElementById('next-race-clickable');
        if (nextRaceClickable) {
            nextRaceClickable.onclick = () => {
                const raceDetails = fullCalendar.find(r => r.round === nextRace.round);
                if(raceDetails) {
                    openDetailedModal(raceDetails, true);
                }
            };
        }

        setInterval(() => {
            const now = new Date().getTime();
            const distance = raceDate.getTime() - now;

            if (distance < 0) {
                const raceStartedText = document.documentElement.lang === 'en' ? "Race Started/Finished!" : "Yarış Başladı/Bitti!";
                document.getElementById('countdown').innerHTML = `<h2 style='color: var(--f1-red);'>${raceStartedText}</h2>`;
                return;
            }

            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);

            document.getElementById('days').textContent = days.toString().padStart(2, '0');
            document.getElementById('hours').textContent = hours.toString().padStart(2, '0');
            document.getElementById('mins').textContent = minutes.toString().padStart(2, '0');
            document.getElementById('secs').textContent = seconds.toString().padStart(2, '0');
        }, 1000);
    } catch (error) {
        console.error("Sıradaki yarış alınamadı", error);
    }
}

// Fetch and Render Standings
async function renderStandings() {
    try {
        const [driversRes, constructorsRes] = await Promise.all([
            fetch(`${API_URL}/standings/drivers`),
            fetch(`${API_URL}/standings/constructors`)
        ]);

        const drivers = await driversRes.json();
        const constructors = await constructorsRes.json();

        const getTeamColor = (constructorId) => {
            const colors = { red_bull: "#3671C6", mclaren: "#FF8000", ferrari: "#E80020", mercedes: "#27F4D2", aston_martin: "#229971", alpine: "#0090FF", williams: "#005AFF", haas: "#B6BABD", rb: "#6692FF", sauber: "#52E252", audi: "#E80020", cadillac: "#FFCC00" };
            return colors[constructorId] || "#ffffff";
        };

        const driverList = document.getElementById('driver-summary-list');
        if (driverList) {
            driverList.innerHTML = drivers.slice(0, 5).map((d) => `
                <li class="clickable" onclick="openDriverProfile('${d.Driver.driverId}', '${d.Driver.givenName} ${d.Driver.familyName}', '${d.Constructors[0].name}')">
                    <div>
                        <strong>${d.position}.</strong> 
                        <span class="team-color" style="background-color: ${getTeamColor(d.Constructors[0].constructorId)}"></span>
                        ${d.Driver.givenName} ${d.Driver.familyName}
                    </div>
                    <strong>${d.points} P</strong>
                </li>
            `).join('');
        }

        const constructorList = document.getElementById('constructor-summary-list');
        if (constructorList) {
            constructorList.innerHTML = constructors.slice(0, 5).map((c) => `
                <li class="clickable" onclick="openTeamProfile('${c.Constructor.constructorId}')">
                    <div>
                        <strong>${c.position}.</strong> 
                        <span class="team-color" style="background-color: ${getTeamColor(c.Constructor.constructorId)}"></span>
                        ${c.Constructor.name}
                    </div>
                    <strong>${c.points} P</strong>
                </li>
            `).join('');
        }

        const driverTbody = document.getElementById('full-driver-table');
        if (driverTbody) {
            driverTbody.innerHTML = drivers.map((d) => `
                <tr class="clickable" onclick="openDriverProfile('${d.Driver.driverId}', '${d.Driver.givenName} ${d.Driver.familyName}', '${d.Constructors[0].name}')">
                    <td>${d.position}</td>
                    <td><span class="team-color" style="background-color: ${getTeamColor(d.Constructors[0].constructorId)}"></span> ${d.Driver.givenName} ${d.Driver.familyName}</td>
                    <td>${d.Constructors[0].name}</td>
                    <td><strong>${d.points}</strong></td>
                </tr>
            `).join('');
        }

        const constructorTbody = document.getElementById('full-constructor-table');
        if (constructorTbody) {
            constructorTbody.innerHTML = constructors.map((c) => `
                <tr class="clickable" onclick="openTeamProfile('${c.Constructor.constructorId}')">
                    <td>${c.position}</td>
                    <td><span class="team-color" style="background-color: ${getTeamColor(c.Constructor.constructorId)}"></span> ${c.Constructor.name}</td>
                    <td><strong>${c.points}</strong></td>
                </tr>
            `).join('');
        }
    } catch (error) {
        console.error("Puan durumları alınamadı", error);
    }
}

// Fetch Last Race Podium and Highlights
async function renderPodium() {
    try {
        const res = await fetch(`${API_URL}/last-race`);
        const data = await res.json();
        
        const raceNameEl = document.getElementById('podium-race-name');
        if (raceNameEl) raceNameEl.textContent = data.raceName;

        const getTeamColor = (cId) => {
            const colors = { red_bull: "#3671C6", mclaren: "#FF8000", ferrari: "#E80020", mercedes: "#27F4D2", aston_martin: "#229971", alpine: "#0090FF", williams: "#005AFF", haas: "#B6BABD", rb: "#6692FF", sauber: "#52E252", audi: "#E80020", cadillac: "#FFCC00" };
            return colors[cId] || "#555";
        };

        const podiumResultsEl = document.getElementById('podium-results');
        if (podiumResultsEl) {
            podiumResultsEl.innerHTML = data.podium.map(p => `
                <div class="podium-place podium-${p.place} clickable" onclick="openDriverProfile('${p.driverId}', '${p.name}', '${p.constructorName}')">
                    <span class="pilot-name">${p.name}</span>
                    <div class="podium-step" style="background-color: ${getTeamColor(p.constructorId)}; color: white;">${p.place}</div>
                </div>
            `).join('');
        }
        
        if (data.highlights) {
            document.getElementById('dotd').textContent = data.highlights.dotd;
            document.getElementById('fastest-lap').textContent = data.highlights.fastestLap;
            document.getElementById('fastest-time').textContent = data.highlights.lapTime;
        }
        
        if (data.radio) {
            document.getElementById('radio-text').textContent = data.radio.text;
            document.getElementById('radio-author').textContent = data.radio.author;
        }

    } catch (error) {
        console.error("Podyum alınamadı", error);
    }
}

// Fetch News RSS
async function renderNews() {
    try {
        const res = await fetch(`${API_URL}/news`);
        const news = await res.json();
        
        const newsGrid = document.getElementById('news-grid');
        if (newsGrid) {
            newsGrid.innerHTML = news.map(n => `
                <div class="news-card clickable" onclick="window.open('${n.link}', '_blank')">
                    <div class="news-image" style="background-image: ${n.img}; background-size: cover; background-position: center;"></div>
                    <div class="news-content">
                        <h3>${n.title}</h3>
                        <p>${n.desc}</p>
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error("Haberler alınamadı", error);
    }
}

// Initialize App
document.addEventListener('DOMContentLoaded', async () => {
    await fetchAndRenderCalendar();
    
    renderNextRace();
    renderStandings();
    renderPodium();
    renderNews();

    // Theme Toggle Logic
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (themeToggleBtn) {
        if (localStorage.getItem('theme') === 'light') {
            document.body.classList.add('light-theme');
            themeToggleBtn.textContent = '🌙';
        }
        themeToggleBtn.addEventListener('click', () => {
            document.body.classList.toggle('light-theme');
            const isLight = document.body.classList.contains('light-theme');
            localStorage.setItem('theme', isLight ? 'light' : 'dark');
            themeToggleBtn.textContent = isLight ? '🌙' : '☀️';
        });
    }
});
