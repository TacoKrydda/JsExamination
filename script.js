const apiBaseUrl = "https://4a6l0o1px9.execute-api.eu-north-1.amazonaws.com";
let apiKey;
const main = document.createElement("main");
document.body.appendChild(main);
const list = document.createElement("ul");

async function gerApiKey() {
  try {
    const resp = await fetch(`${apiBaseUrl}/key`);
    if (!resp.ok) {
      throw new Error(`Fel ${resp.status} vid hämtning av API-nyckel`);
    }

    const data = await resp.json();
    apiKey = data.key;
  } catch (error) {
    console.error("Kunde inte hämta API-nyckel:", error);
  }
}

// Hämtar data från api
async function loadPlanets() {
  console.log(apiKey);
  if (!apiKey) {
    await gerApiKey(); // hämta nyckel om den inte finns
  }

  list.innerHTML = "<li>Laddar...</li>";
  main.appendChild(list);

  try {
    const resp = await fetch(`${apiBaseUrl}/bodies?errorcode=true`, {
      method: "GET", // görs automatisk men skriver med den ändå för att lära mig hur man skriver en method
      headers: { "x-zocom": apiKey },
    });

    if (!resp.ok) {
      list.innerHTML = `<li>Fel ${resp.status}: Servern is down...<br> Abandoned ship!!! <br> <img src="assets/img/ming.jpg" alt="ming" class="ming" /></li>`;
      document.body.appendChild(list);
      return;
    }

    const data = await resp.json();

    renderPlanetList(data.bodies);
  } catch (error) {
    list.innerHTML = `<li>Fel: ${error.message}</li>`;
    document.body.appendChild(list);
  }
}

// Bygger listan och visar den i HTML
function renderPlanetList(planets) {
  list.innerHTML = "";

  planets.forEach((planet) => {
    const li = document.createElement("li");
    li.className = planet.name.toLowerCase();
    li.addEventListener("click", () => openModal(planet));
    list.appendChild(li);
  });
  main.appendChild(list);
}

// Visar mer detaljer med en modal
function openModal(planet) {
  // Skapa overlay
  const modal = document.createElement("aside");

  // Skapa modal box
  const box = document.createElement("article");

  // Stängningsknapp
  const closeBtn = document.createElement("button");
  closeBtn.textContent = "X";
  closeBtn.addEventListener("click", () => modal.remove());

  // Innehåll
  const html = `
    <h1>${planet.name}</h1>
    <br>
    <h2>${planet.latinName}</h2>
    <br>
    <p>${planet.desc}</p>
    <br>
    <hr>
    <br>
    <p><b>Rotation:</b> ${planet.rotation}</p>
    <p><b>Omkrets:</b> ${planet.circumference}</p>
    <p>Max Temperature ${planet.temp.day}°</p>
    <p>Min Temperature ${planet.temp.night}°</p>
    
    <p><b>Distance:</b> ${planet.distance}</p>
    <p><b>Orbital Period:</b> ${planet.orbitalPeriod}</p>

    <p><b>Moons:</b> ${planet.moons.join(", ") || "Inga"}</p>
  `;

  box.innerHTML = html;
  // box.appendChild(closeBtn);
  modal.appendChild(box);

  // Stäng modal (aside) om man klickar på den transparanta delen
  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.remove();
    }
  });

  // Lägg till modalen i DOM
  main.appendChild(modal);
}

window.addEventListener("load", loadPlanets);
