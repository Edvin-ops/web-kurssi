document.addEventListener("DOMContentLoaded", () => {
  const CUSTOMER_ID = 6;
  const ITEMS_URL = "https://vectorsigma.org" + "/briefer/api/v1/items?customer=" + CUSTOMER_ID + "&lang=fi";
  
  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // Apufunktio: hakee datan ja yrittää uudelleen 429-virheessä
  async function fetchWithRetry(url, maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      const res = await fetch(url);

      // Jos palvelin pyytää hidastamaan (429 Too Many Requests)
      if (res.status === 429) {
        if (attempt === maxRetries) {
          throw new Error("Palvelin on ruuhkautunut (429). Yritä myöhemmin uudelleen.");
        }
        // Luetaan Retry-After-otsikko (sekunteina) tai käytetään varoaikaa (1s, 2s...)
        const retryAfter = res.headers.get("Retry-After");
        const waitSeconds = retryAfter ? Number(retryAfter) : attempt;
        const waitMs = (isNaN(waitSeconds) ? attempt : waitSeconds) * 1000;

        console.warn(`429-virhe, odotetaan ${waitMs} ms ennen yritystä ${attempt + 1}/${maxRetries}...`);
        await sleep(waitMs);
        continue; // Siirrytään seuraavaan yritykseen
      }

      if (!res.ok) {
        throw new Error("Palvelinvirhe: " + res.status);
      }

      return await res.json();
    }
  }

  const saunaLista = document.getElementById("saunat-lista");
  const filterButtons = document.querySelectorAll("[data-filter]");
  const statusLine = document.getElementById("sauna-status");

  function getCategory(capacity) {
    if (capacity > 10) return "iso";
    if (capacity > 4) return "keskikoko";
    return "pieni";
  }

  function getPriceText(evenings) {
    if (!Array.isArray(evenings) || evenings.length === 0) {
      return "Hinta sopimuksen mukaan";
    }
    const prices = evenings.map((e) => e.price).filter((p) => typeof p === "number");
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);

    if (minPrice === maxPrice) return `${minPrice} €/ilta`;
    return `${minPrice}–${maxPrice} €/ilta`;
  }

  function updateSaunas(filter) {
    const saunaCards = document.querySelectorAll(".sauna-kortti");
    let visibleCount = 0;

    saunaCards.forEach((card) => {
      const category = card.dataset.category;
      if (filter === "kaikki" || category === filter) {
        card.hidden = false;
        visibleCount++;
      } else {
        card.hidden = true;
      }
    });

    if (statusLine && saunaCards.length > 0) {
      statusLine.textContent = `Näytetään ${visibleCount} / ${saunaCards.length} saunaa`;
    }
  }

  if (filterButtons.length > 0) {
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterButtons.forEach((b) => {
          b.classList.remove("aktiivinen");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("aktiivinen");
        btn.setAttribute("aria-pressed", "true");

        updateSaunas(btn.dataset.filter);
      });
    });
  }

    async function loadSaunas() {
    if (!saunaLista) return;

    statusLine.textContent = "Ladataan saunoja...";
    saunaLista.innerHTML = "";

    try {
      let allItems = [];
      let nextUrl = ITEMS_URL;

      // Haetaan kaikki sivut niin kauan kuin "next"-linkki on olemassa
      while (nextUrl) {
        const data = await fetchWithRetry(nextUrl);
        if (Array.isArray(data.items)) {
          allItems.push(...data.items);
        }
        // Jos data.next on suhteellinen polku (alkaa "/"), lisätään palvelimen alkuosa
        if (data.next && data.next.startsWith("/")) {
          nextUrl = "https://vectorsigma.org" + data.next;
        } else {
          nextUrl = data.next || null;
        }
      }

      if (allItems.length === 0) {
        statusLine.textContent = "Ei saunoja saatavilla.";
        return;
      }

      allItems.forEach((sauna) => {
        const name = sauna.name || "Nimetön sauna";
        const capacity = typeof sauna.capacity === "number" ? `Max ${sauna.capacity} henkeä` : "Ei ilmoitettu";
        const priceText = getPriceText(sauna.evenings);
        const category = getCategory(sauna.capacity || 0);

        const card = document.createElement("div");
        card.className = "sauna-kortti";
        card.dataset.category = category;

        card.innerHTML = `
          <h3>${name}</h3>
          <p><strong>Kapasiteetti:</strong> ${capacity}</p>
          <p><strong>Hinnat:</strong> ${priceText}</p>
        `;
        saunaLista.appendChild(card);
      });

      updateSaunas("kaikki");
    } catch (error) {
      console.error("Virhe haettaessa saunoja:", error);
      statusLine.textContent = "Saunojen lataaminen epäonnistui. Yritä päivittää sivu.";
    }
  }

  loadSaunas();

    // ASIAKKAAN TIEDOT
  const CUSTOMER_URL = "https://vectorsigma.org" + "/briefer/api/v1/customer?customer=" + CUSTOMER_ID + "&lang=fi";
  const asiakasTiedot = document.getElementById("asiakas-tiedot");
  const asiakasStatus = document.getElementById("asiakas-status");

  async function loadCustomer() {
    if (!asiakasTiedot) return;

    asiakasStatus.textContent = "Ladataan yrityksen tietoja...";
    asiakasTiedot.innerHTML = "";

    try {
      const data = await fetchWithRetry(CUSTOMER_URL);


      // ei tyhjä
      if (!data || Object.keys(data).length === 0) {
        asiakasStatus.textContent = "Yrityksen tietoja ei ole saatavilla.";
        return;
      }

      // Piilotetaan latausteksti, kun data on saatu
      asiakasStatus.textContent = "";

      // Suojataan puuttuvat kentät 
      const company = data.company || "Kuivasjärven Rantasaunat";
      const type = data.type || "";
      const address = data.address || "Osoite ei tiedossa";
      const town = data.town || "";
      const contact = data.contact || "Ei ilmoitettu";
      const evening = data.evening || "Ei ilmoitettu";

      asiakasTiedot.innerHTML = `
        <p><strong>Yritys:</strong> ${company} ${type ? "(" + type + ")" : ""}</p>
        <p><strong>Osoite:</strong> ${address}</p>
        <p><strong>Saunailtojen aukioloaika:</strong> ${evening}</p>
        <p><strong>Yhteyshenkilö:</strong> ${contact}</p>
      `;
    } catch (error) {
      console.error("Virhe haettaessa asiakastietoja:", error);
      asiakasStatus.textContent = "Yrityksen tietojen lataaminen epäonnistui.";
    }
  }

  loadCustomer();


  const form = document.querySelector(".varauslomake");

  if (form) {
    const successBox = document.getElementById("onnistui");
    const savedBox = document.getElementById("tallennettu-varaus");
    const fields = form.querySelectorAll("select, input");

    if (successBox) successBox.hidden = true;

    const saved = JSON.parse(localStorage.getItem("kuivasjarvi_varaus"));
    if (saved && savedBox) {
      savedBox.hidden = false;
      savedBox.textContent = `Viimeisin tallennettu varaus: ${saved.sauna} (${saved.paiva}) – ${saved.nimi}, ${saved.puhelin}`;
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let isValid = true;

      fields.forEach((field) => {
        const errorSpan = field.nextElementSibling;
        if (!field.checkValidity()) {
          errorSpan.textContent = "Täytä tämä kenttä oikein.";
          isValid = false;
        } else {
          errorSpan.textContent = "";
        }
      });

      if (isValid) {
        const data = {
          sauna: form.sauna.value,
          paiva: form.paiva.value,
          nimi: form.nimi.value.trim(),
          puhelin: form.puhelin.value.trim()
        };

        localStorage.setItem("kuivasjarvi_varaus", JSON.stringify(data));
        if (savedBox) {
          savedBox.hidden = false;
          savedBox.textContent = `Viimeisin tallennettu varaus: ${data.sauna} (${data.paiva}) – ${data.nimi}, ${data.puhelin}`;
        }
        if (successBox) successBox.hidden = false;
        form.reset();
      }
    });
  }
  const NEWS_URL ="https://vectorsigma.org/briefer/api/v1/news?customer=6&lang=fi" ;
  const newsContainer= document.getElementById("news");
  const newsStatus= document.getElementById("news-status");
  const READ_NEWS_KEY = "Kuivasjärvi_luetut_uutiset";

    // Muuttaa "2026-12-07" -> "7.12.2026"
  function formatFinnishDate(isoDate) {
    if (!isoDate || typeof isoDate !== "string") return "";
    const parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    const year = parts[0];
    const month = Number(parts[1]);
    const day = Number(parts[2]);
    return `${day}.${month}.${year}`;
  }

  function getReadNewsIds() {
    try {
      const saved =JSON.parse(localStorage.getItem(READ_NEWS_KEY));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }
  
  function markNewsAsRead(id) {
    const readIds = getReadNewsIds();
    if (!readIds.includes(id)) {
      readIds.push(id);
      localStorage.setItem(READ_NEWS_KEY, JSON.stringify(readIds));
    }
  }
  async function loadNews() {
    if (!newsContainer) return;

    if (newsStatus) newsStatus.textContent = "Ladataan uutisia...";

    try {
      const data = await fetchWithRetry(NEWS_URL);
      const items = Array.isArray(data.items) ? data.items.slice(0, 3) : [];

      if (items.length === 0) {
        if (newsStatus) newsStatus.textContent = "Ei tuoreita uutisia.";
        return;
      }

      if (newsStatus) newsStatus.textContent = "";
      newsContainer.innerHTML = "";
      const readIds = getReadNewsIds();

      items.forEach((item) => {
        const article = document.createElement("article");
        article.className = "uutis-kortti";
        article.dataset.id = item.id;

        const isRead = readIds.includes(item.id);
        if (isRead) {
          article.dataset.read = "true";
        }

        const dateEl = document.createElement("p");
        dateEl.className = "uutis-pvm";
        dateEl.textContent = formatFinnishDate(item.date);

        const titleEl = document.createElement("h3");
        titleEl.textContent = item.title || ""; // Säilyttää &-merkit tarkasti

        const textEl = document.createElement("p");
        textEl.textContent = item.text || ""; // Säilyttää &-merkit tarkasti

        const readBtn = document.createElement("button");
        readBtn.type = "button";
        readBtn.textContent = isRead ? "Luettu" : "Merkitse luetuksi";
        readBtn.disabled = isRead;

        readBtn.addEventListener("click", () => {
          markNewsAsRead(item.id);
          article.dataset.read = "true";
          readBtn.textContent = "Luettu";
          readBtn.disabled = true;
        });

        article.append(dateEl, titleEl, textEl, readBtn);
        newsContainer.appendChild(article);
      });
    } catch (error) {
      console.error("Virhe haettaessa uutisia:", error);
      if (newsStatus) {
        newsStatus.textContent = "Uutisten lataaminen epäonnistui.";
      }
    }
  }

  loadNews();
});
