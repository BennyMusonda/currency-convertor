// Free API; rates are based on 1 US Dollar.
const API_URL = "https://open.er-api.com/v6/latest/USD";

const popularCurrencies = ["ZMW", "CDF", "EUR", "GBP", "ZAR", "KES"];
const flags = { ZMW: "🇿🇲", CDF: "🇨🇩", EUR: "🇪🇺", GBP: "🇬🇧", ZAR: "🇿🇦", KES: "🇰🇪" };
const currencyNames = new Intl.DisplayNames(["en"], { type: "currency" });

const amountInput = document.getElementById("amount");
const fromSelect = document.getElementById("fromCurrency");
const toSelect = document.getElementById("toCurrency");
const swapBtn = document.getElementById("swapBtn");
const resultBox = document.getElementById("result");
const rateInfo = document.getElementById("rateInfo");
const rateGrid = document.getElementById("rateGrid");
const updatedText = document.getElementById("updated");

let rates = {};

async function loadRates() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`Rates request failed (${response.status}).`);
    const data = await response.json();
    if (data.result !== "success" || !data.rates) throw new Error("The API did not return rates.");

    rates = data.rates;
    fillDropdowns();
    showRateCards();
    updatedText.textContent = data.time_last_update_utc
      ? `Last updated: ${new Date(data.time_last_update_utc).toLocaleString()}`
      : "Rate update time unavailable.";
    convert();
  } catch (error) {
    console.error(error);
    resultBox.textContent = "Could not load rates. Check your connection and refresh the page.";
    rateInfo.textContent = "";
    updatedText.textContent = "Live rates are temporarily unavailable.";
  }
}

function fillDropdowns() {
  const options = Object.keys(rates).sort().map((code) => {
    let name;
    try { name = currencyNames.of(code); } catch { name = code; }
    return new Option(`${code} - ${name || code}`, code);
  });
  fromSelect.replaceChildren(...options.map((option) => option.cloneNode(true)));
  toSelect.replaceChildren(...options.map((option) => option.cloneNode(true)));
  fromSelect.value = "USD";
  toSelect.value = rates.ZMW ? "ZMW" : "USD";
}

function showRateCards() {
  rateGrid.replaceChildren();
  popularCurrencies.filter((code) => rates[code]).forEach((code) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "rate-card";
    card.setAttribute("aria-label", `Convert 1 US Dollar to ${code}`);

    const flag = document.createElement("span");
    flag.className = "flag";
    flag.setAttribute("aria-hidden", "true");
    flag.textContent = flags[code];
    const name = document.createElement("strong");
    name.textContent = code;
    const value = document.createElement("span");
    value.className = "value";
    value.textContent = formatNumber(rates[code]);
    card.append(flag, name, value);
    card.addEventListener("click", () => {
      fromSelect.value = "USD";
      toSelect.value = code;
      convert();
      document.getElementById("converter").scrollIntoView({ behavior: "smooth", block: "start" });
      amountInput.focus({ preventScroll: true });
    });
    rateGrid.append(card);
  });
}

function convert() {
  const amount = Number.parseFloat(amountInput.value);
  const from = fromSelect.value;
  const to = toSelect.value;
  if (!rates[from] || !rates[to]) return;

  if (!Number.isFinite(amount) || amount < 0) {
    resultBox.textContent = "Enter an amount of 0 or more.";
    rateInfo.textContent = "";
    return;
  }

  const converted = (amount / rates[from]) * rates[to];
  resultBox.textContent = `${formatNumber(amount)} ${from} = ${formatNumber(converted)} ${to}`;
  rateInfo.textContent = `1 ${from} = ${formatNumber(rates[to] / rates[from])} ${to}`;
}

function formatNumber(number) {
  const decimals = Math.abs(number) < 1 ? 6 : 2;
  return number.toLocaleString("en-US", { maximumFractionDigits: decimals });
}

swapBtn.addEventListener("click", () => {
  const oldFrom = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = oldFrom;
  convert();
});

amountInput.addEventListener("input", convert);
fromSelect.addEventListener("change", convert);
toSelect.addEventListener("change", convert);
document.getElementById("year").textContent = new Date().getFullYear();
loadRates();
