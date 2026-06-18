/**
 * ApexConvert - Currency Converter Application Logic
 * Implements searchable dropdowns, keyboard navigation, caching,
 * favorite currency ordering, localStorage history, dark mode,
 * and high-fidelity micro-interactions.
 */

// ==========================================
// 1. Core Currency Mapping Data
// ==========================================
const CURRENCIES = {
  USD: { name: "US Dollar", country: "us", symbol: "$" },
  EUR: { name: "Euro", country: "eu", symbol: "€" },
  GBP: { name: "British Pound", country: "gb", symbol: "£" },
  JPY: { name: "Japanese Yen", country: "jp", symbol: "¥" },
  AUD: { name: "Australian Dollar", country: "au", symbol: "A$" },
  CAD: { name: "Canadian Dollar", country: "ca", symbol: "C$" },
  CHF: { name: "Swiss Franc", country: "ch", symbol: "CHF" },
  CNY: { name: "Chinese Yuan", country: "cn", symbol: "¥" },
  HKD: { name: "Hong Kong Dollar", country: "hk", symbol: "HK$" },
  NZD: { name: "New Zealand Dollar", country: "nz", symbol: "NZ$" },
  SEK: { name: "Swedish Krona", country: "se", symbol: "kr" },
  KRW: { name: "South Korean Won", country: "kr", symbol: "₩" },
  SGD: { name: "Singapore Dollar", country: "sg", symbol: "S$" },
  NOK: { name: "Norwegian Krone", country: "no", symbol: "kr" },
  MXN: { name: "Mexican Peso", country: "mx", symbol: "$" },
  INR: { name: "Indian Rupee", country: "in", symbol: "₹" },
  RUB: { name: "Russian Ruble", country: "ru", symbol: "₽" },
  ZAR: { name: "South African Rand", country: "za", symbol: "R" },
  TRY: { name: "Turkish Lira", country: "tr", symbol: "₺" },
  BRL: { name: "Brazilian Real", country: "br", symbol: "R$" },
  TWD: { name: "New Taiwan Dollar", country: "tw", symbol: "NT$" },
  DKK: { name: "Danish Krone", country: "dk", symbol: "kr" },
  PLN: { name: "Polish Zloty", country: "pl", symbol: "zł" },
  THB: { name: "Thai Baht", country: "th", symbol: "฿" },
  IDR: { name: "Indonesian Rupiah", country: "id", symbol: "Rp" },
  HUF: { name: "Hungarian Forint", country: "hu", symbol: "Ft" },
  CZK: { name: "Czech Koruna", country: "cz", symbol: "Kč" },
  ILS: { name: "Israeli New Shekel", country: "il", symbol: "₪" },
  CLP: { name: "Chilean Peso", country: "cl", symbol: "$" },
  PHP: { name: "Philippine Peso", country: "ph", symbol: "₱" },
  AED: { name: "UAE Dirham", country: "ae", symbol: "د.إ" },
  COP: { name: "Colombian Peso", country: "co", symbol: "$" },
  SAR: { name: "Saudi Riyal", country: "sa", symbol: "ر.س" },
  MYR: { name: "Malaysian Ringgit", country: "my", symbol: "RM" },
  RON: { name: "Romanian Leu", country: "ro", symbol: "lei" },
  ARS: { name: "Argentine Peso", country: "ar", symbol: "$" },
  BGN: { name: "Bulgarian Lev", country: "bg", symbol: "лв" },
  PKR: { name: "Pakistani Rupee", country: "pk", symbol: "₨" },
  KWD: { name: "Kuwaiti Dinar", country: "kw", symbol: "د.ك" },
  OMR: { name: "Omani Rial", country: "om", symbol: "ر.ع." },
  QAR: { name: "Qatari Riyal", country: "qa", symbol: "ر.ق" },
  JOD: { name: "Jordanian Dinar", country: "jo", symbol: "د.ا" },
  BHD: { name: "Bahraini Dinar", country: "bh", symbol: ".د.ب" },
  LKR: { name: "Sri Lankan Rupee", country: "lk", symbol: "Rs" },
  NGN: { name: "Nigerian Naira", country: "ng", symbol: "₦" },
  VND: { name: "Vietnamese Dong", country: "vn", symbol: "₫" },
  UAH: { name: "Ukrainian Hryvnia", country: "ua", symbol: "₴" },
  EGP: { name: "Egyptian Pound", country: "eg", symbol: "E£" },
  ISK: { name: "Icelandic Krona", country: "is", symbol: "kr" },
  PEN: { name: "Peruvian Sol", country: "pe", symbol: "S/." },
  MAD: { name: "Moroccan Dirham", country: "ma", symbol: "د.م." },
  DZD: { name: "Algerian Dinar", country: "dz", symbol: "د.ج" },
  TND: { name: "Tunisian Dinar", country: "tn", symbol: "د.ت" },
  KES: { name: "Kenyan Shilling", country: "ke", symbol: "KSh" },
  GHS: { name: "Ghanaian Cedi", country: "gh", symbol: "₵" },
  UGX: { name: "Ugandan Shilling", country: "ug", symbol: "USh" },
  TZS: { name: "Tanzanian Shilling", country: "tz", symbol: "TSh" },
  CRC: { name: "Costa Rican Colon", country: "cr", symbol: "₡" },
  UYU: { name: "Uruguayan Peso", country: "uy", symbol: "$U" },
  DOP: { name: "Dominican Peso", country: "do", symbol: "RD$" },
  GEL: { name: "Georgian Lari", country: "ge", symbol: "₾" },
  AMD: { name: "Armenian Dram", country: "am", symbol: "֏" },
  AZN: { name: "Azerbaijani Manat", country: "az", symbol: "₼" },
  BYN: { name: "Belarusian Ruble", country: "by", symbol: "Br" },
  KZT: { name: "Kazakhstani Tenge", country: "kz", symbol: "₸" }
};

// ==========================================
// 2. Application State Variables
// ==========================================
let fromCurrency = "USD";
let toCurrency = "EUR";
let favorites = JSON.parse(localStorage.getItem("favorites")) || ["USD", "EUR", "GBP", "JPY", "INR"];
let historyData = JSON.parse(localStorage.getItem("history")) || [];
const rateCache = {};
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes cache expiry

// Custom Dropdown instances
let fromDropdownInstance = null;
let toDropdownInstance = null;

// ==========================================
// 3. Custom Searchable Dropdown Logic (Class)
// ==========================================
class CustomDropdown {
  constructor(type, onSelectCallback) {
    this.type = type; // 'from' or 'to'
    this.onSelect = onSelectCallback;
    
    // Select DOM nodes
    this.container = document.getElementById(`${type}-select-container`);
    this.trigger = document.getElementById(`${type}-select-trigger`);
    this.dropdown = document.getElementById(`${type}-dropdown-menu`);
    this.searchInput = document.getElementById(`${type}-search-input`);
    this.optionsList = document.getElementById(`${type}-options-list`);
    
    this.highlightedIndex = -1;
    this.isOpen = false;
    this.visibleOptions = []; // Array of LI DOM elements currently visible

    this.initEvents();
  }

  // Set up event listeners
  initEvents() {
    // Open dropdown on trigger click
    this.trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      this.toggle();
    });

    // Close dropdown on click outside
    document.addEventListener("click", (e) => {
      if (this.isOpen && !this.container.contains(e.target)) {
        this.close();
      }
    });

    // Search filter input change
    this.searchInput.addEventListener("input", () => {
      this.filterOptions();
    });

    // Trigger keyboard navigation
    this.trigger.addEventListener("keydown", (e) => this.handleTriggerKeys(e));
    this.searchInput.addEventListener("keydown", (e) => this.handleSearchKeys(e));
    this.optionsList.addEventListener("keydown", (e) => this.handleListKeys(e));
  }

  // Toggle open/closed state
  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      // Close other dropdown if open
      if (this.type === "from" && toDropdownInstance && toDropdownInstance.isOpen) {
        toDropdownInstance.close();
      } else if (this.type === "to" && fromDropdownInstance && fromDropdownInstance.isOpen) {
        fromDropdownInstance.close();
      }
      this.open();
    }
  }

  open() {
    this.isOpen = true;
    this.container.classList.add("open");
    this.trigger.setAttribute("aria-expanded", "true");
    this.renderOptionsList();
    this.searchInput.value = "";
    this.filterOptions();
    
    // Auto-focus search field
    setTimeout(() => {
      this.searchInput.focus();
    }, 50);
  }

  close() {
    this.isOpen = false;
    this.container.classList.remove("open");
    this.trigger.setAttribute("aria-expanded", "false");
    this.highlightedIndex = -1;
    this.removeHighlights();
    this.trigger.focus();
  }

  // Render list items dynamically based on favorites and ordering
  renderOptionsList() {
    this.optionsList.innerHTML = "";
    const sortedCodes = Object.keys(CURRENCIES).sort((a, b) => {
      const isFavA = favorites.includes(a);
      const isFavB = favorites.includes(b);
      
      if (isFavA && !isFavB) return -1;
      if (!isFavA && isFavB) return 1;
      
      // If both favorites or both not, sort alphabetically
      return a.localeCompare(b);
    });

    const selectedCode = this.type === "from" ? fromCurrency : toCurrency;

    sortedCodes.forEach((code) => {
      const details = CURRENCIES[code];
      const isSelected = code === selectedCode;
      const isFav = favorites.includes(code);

      const li = document.createElement("li");
      li.className = `dropdown-option-item${isSelected ? " selected" : ""}${isFav ? " favorited" : ""}`;
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", isSelected ? "true" : "false");
      li.setAttribute("data-value", code);
      li.setAttribute("tabindex", "-1");

      li.innerHTML = `
        <div class="option-left">
          <img src="https://flagcdn.com/w40/${details.country}.png" alt="${details.name} Flag" class="option-flag" onerror="this.src='https://flagcdn.com/w40/us.png'">
          <span class="option-code">${code}</span>
          <span class="option-name">${details.name}</span>
        </div>
        <button class="favorite-btn" type="button" aria-label="Favorite ${code}" title="Toggle Favorite">
          <i data-lucide="star" class="star-icon"></i>
        </button>
      `;

      // Select item on click
      li.addEventListener("click", (e) => {
        // Prevent selection if clicked on favorite button
        if (e.target.closest(".favorite-btn")) {
          e.stopPropagation();
          this.toggleFavorite(code);
          return;
        }
        this.selectOption(code);
      });

      this.optionsList.appendChild(li);
    });

    // Re-initialize Lucide icons for stars
    if (window.lucide) {
      window.lucide.createIcons({
        attrs: { class: "star-icon" },
        nameAttr: "data-lucide"
      });
    }
  }

  // Toggle favorite list in localStorage
  toggleFavorite(code) {
    if (favorites.includes(code)) {
      favorites = favorites.filter((fav) => fav !== code);
      showToast(`${code} removed from favorites`, "info");
    } else {
      favorites.push(code);
      showToast(`${code} added to favorites`, "info");
    }
    localStorage.setItem("favorites", JSON.stringify(favorites));
    
    // Sync UI rendering for both instances
    if (fromDropdownInstance) fromDropdownInstance.renderOptionsList();
    if (toDropdownInstance) toDropdownInstance.renderOptionsList();
    
    // Retain focus in search
    this.searchInput.focus();
  }

  // Filter options list matching search query
  filterOptions() {
    const query = this.searchInput.value.toLowerCase().trim();
    const items = this.optionsList.querySelectorAll(".dropdown-option-item");
    this.visibleOptions = [];

    items.forEach((item) => {
      const code = item.getAttribute("data-value").toLowerCase();
      const name = item.querySelector(".option-name").textContent.toLowerCase();
      
      if (code.includes(query) || name.includes(query)) {
        item.style.display = "flex";
        this.visibleOptions.push(item);
      } else {
        item.style.display = "none";
      }
    });

    this.highlightedIndex = -1;
    this.removeHighlights();
  }

  // Handle active selection
  selectOption(code) {
    this.onSelect(code);
    this.close();
  }

  // Update dropdown trigger appearance (icon, label)
  updateTrigger(code) {
    const details = CURRENCIES[code];
    const flagImg = document.getElementById(`${this.type}-selected-flag`);
    const codeText = document.getElementById(`${this.type}-selected-code`);
    const triggerBtn = document.getElementById(`${this.type}-select-trigger`);

    flagImg.src = `https://flagcdn.com/w40/${details.country}.png`;
    flagImg.alt = details.name;
    codeText.textContent = code;
    
    // Update ARIA labels for accessibility
    triggerBtn.setAttribute("aria-label", `${this.type === 'from' ? 'Source' : 'Target'} Currency dropdown. Current selection ${code}`);
  }

  // Highlight list item on keyboard nav
  highlightOption(index) {
    this.removeHighlights();
    
    if (index >= 0 && index < this.visibleOptions.length) {
      const option = this.visibleOptions[index];
      option.classList.add("highlighted");
      option.setAttribute("tabindex", "0");
      
      // Ensure highlighted item is in scroll view
      option.scrollIntoView({ block: "nearest" });
    }
  }

  removeHighlights() {
    this.visibleOptions.forEach((opt) => {
      opt.classList.remove("highlighted");
      opt.setAttribute("tabindex", "-1");
    });
  }

  // ==========================================
  // Keyboard Events Handlers
  // ==========================================
  
  handleTriggerKeys(e) {
    switch (e.key) {
      case "Enter":
      case " ":
      case "ArrowDown":
        e.preventDefault();
        this.open();
        break;
      case "ArrowUp":
        e.preventDefault();
        this.open();
        // Go to bottom item
        setTimeout(() => {
          this.highlightIndexAtEnd();
        }, 60);
        break;
    }
  }

  handleSearchKeys(e) {
    if (this.visibleOptions.length === 0) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        this.highlightedIndex = 0;
        this.highlightOption(this.highlightedIndex);
        break;
      case "ArrowUp":
        e.preventDefault();
        this.highlightedIndex = this.visibleOptions.length - 1;
        this.highlightOption(this.highlightedIndex);
        break;
      case "Escape":
        e.preventDefault();
        this.close();
        break;
      case "Tab":
        this.close();
        break;
    }
  }

  handleListKeys(e) {
    if (this.visibleOptions.length === 0) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        this.highlightedIndex = (this.highlightedIndex + 1) % this.visibleOptions.length;
        this.highlightOption(this.highlightedIndex);
        break;
      case "ArrowUp":
        e.preventDefault();
        this.highlightedIndex = (this.highlightedIndex - 1 + this.visibleOptions.length) % this.visibleOptions.length;
        this.highlightOption(this.highlightedIndex);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (this.highlightedIndex >= 0 && this.highlightedIndex < this.visibleOptions.length) {
          const val = this.visibleOptions[this.highlightedIndex].getAttribute("data-value");
          this.selectOption(val);
        }
        break;
      case "Escape":
        e.preventDefault();
        this.close();
        break;
      case "Tab":
        this.close();
        break;
    }
  }

  highlightIndexAtEnd() {
    if (this.visibleOptions.length > 0) {
      this.highlightedIndex = this.visibleOptions.length - 1;
      this.highlightOption(this.highlightedIndex);
    }
  }
}

// ==========================================
// 4. API Fetching & Cache Service
// ==========================================
async function fetchExchangeRates(baseCurrency) {
  const now = Date.now();
  
  // Check if cache contains base currency rates and isn't expired
  if (rateCache[baseCurrency] && (now - rateCache[baseCurrency].timestamp < CACHE_DURATION)) {
    return rateCache[baseCurrency].data;
  }

  // Fetch rates from open exchangerate-api (completely keyless)
  const url = `https://open.er-api.com/v6/latest/${baseCurrency}`;
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    
    if (data.result === "success") {
      // Store in cache
      rateCache[baseCurrency] = {
        data: data,
        timestamp: now
      };
      return data;
    } else {
      throw new Error(data["error-type"] || "Failed to load exchange rates");
    }
  } catch (error) {
    console.error("Fetch rates failed:", error);
    // If offline or API fails, but we have expired cache, return expired cache as fallback
    if (rateCache[baseCurrency]) {
      showToast("Offline mode: Using cached exchange rates", "info");
      return rateCache[baseCurrency].data;
    }
    throw error;
  }
}

// ==========================================
// 5. Exchange Rate Core Conversion
// ==========================================
async function performConversion(skipHistorySave = false) {
  const amountInput = document.getElementById("amount-input");
  const resultDisplay = document.getElementById("result-display-section");
  const resultValue = document.getElementById("result-value");
  const resultTargetCode = document.getElementById("result-target-code");
  const resultEquation = document.getElementById("result-equation");
  const exchangeRateText = document.getElementById("exchange-rate-text");
  const lastUpdatedText = document.getElementById("last-updated-text");
  const amount = parseFloat(amountInput.value);

  // 1. Input Validation
  if (isNaN(amount) || amount <= 0) {
    showToast("Please enter a valid positive amount", "error");
    return;
  }

  // Show Loading Spinner State
  resultDisplay.classList.add("loading");

  try {
    const data = await fetchExchangeRates(fromCurrency);
    const rates = data.rates;
    
    if (!rates || !rates[toCurrency]) {
      throw new Error(`Target currency ${toCurrency} not supported by this API`);
    }

    const conversionRate = rates[toCurrency];
    const convertedAmount = amount * conversionRate;

    // Formatting outputs professionally
    const sourceSymbol = CURRENCIES[fromCurrency]?.symbol || "";
    const targetSymbol = CURRENCIES[toCurrency]?.symbol || "";

    resultEquation.textContent = `${formatCurrencyValue(amount, fromCurrency)} ${fromCurrency} =`;
    resultValue.textContent = formatCurrencyValue(convertedAmount, toCurrency);
    resultTargetCode.textContent = toCurrency;
    
    // Subtext Details
    exchangeRateText.textContent = `1 ${fromCurrency} = ${formatRateValue(conversionRate)} ${toCurrency}`;
    
    // Parse UTC Date
    const updateTimeStr = data.time_last_update_utc;
    const updateDate = new Date(updateTimeStr);
    const options = { year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false };
    lastUpdatedText.textContent = `Last Updated: ${updateDate.toLocaleString('en-US', options)} UTC`;

    // Save to history (if conversion values changed or not skipped)
    if (!skipHistorySave) {
      saveConversionToHistory(fromCurrency, toCurrency, amount, convertedAmount, conversionRate);
    }
  } catch (error) {
    console.error("Conversion execution failed:", error);
    showToast("Failed to fetch current exchange rates. Please check network connection.", "error");
  } finally {
    // Hide Loading Spinner State
    resultDisplay.classList.remove("loading");
  }
}

// Helper formatting values for currency formats
function formatCurrencyValue(value, currencyCode) {
  const zeroDecimalCurrencies = ["JPY", "KRW", "VND", "IDR", "HUF"];
  
  if (zeroDecimalCurrencies.includes(currencyCode)) {
    return Math.round(value).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }
  
  if (value < 0.01 && value > 0) {
    // Return high precision decimal places for super small values
    return value.toLocaleString("en-US", { minimumFractionDigits: 4, maximumFractionDigits: 6 });
  }

  return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Format Exchange Rate Values (avoiding flat 0 for fractional rates)
function formatRateValue(rate) {
  if (rate >= 100) {
    return rate.toFixed(2);
  } else if (rate >= 1) {
    return rate.toFixed(4);
  } else if (rate >= 0.0001) {
    return rate.toFixed(6);
  } else {
    return rate.toFixed(8);
  }
}

// ==========================================
// 6. LocalStorage Conversion History
// ==========================================
function saveConversionToHistory(from, to, amount, result, rate) {
  // Prevent saving identical duplicate conversions back-to-back
  const newestItem = historyData[0];
  if (newestItem && newestItem.from === from && newestItem.to === to && newestItem.amount === amount) {
    return;
  }

  const historyItem = {
    id: Date.now(),
    from,
    to,
    amount,
    result,
    rate,
    time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
  };

  historyData.unshift(historyItem);
  
  // Cap history elements to 10 items
  if (historyData.length > 10) {
    historyData.pop();
  }

  localStorage.setItem("history", JSON.stringify(historyData));
  renderHistory();
}

function renderHistory() {
  const historyList = document.getElementById("history-list");
  const emptyState = document.getElementById("history-empty-state");

  // Remove existing list elements (excluding empty state)
  const items = historyList.querySelectorAll(".history-item");
  items.forEach(i => i.remove());

  if (historyData.length === 0) {
    emptyState.style.display = "flex";
    return;
  }

  emptyState.style.display = "none";

  historyData.forEach((item) => {
    const div = document.createElement("div");
    div.className = "history-item";
    div.setAttribute("tabindex", "0");
    div.setAttribute("role", "button");
    div.setAttribute("aria-label", `Apply conversion ${item.amount} ${item.from} to ${item.to}`);

    div.innerHTML = `
      <div class="history-item-left">
        <div class="history-conversion-text">${formatCurrencyValue(item.amount, item.from)} ${item.from} → ${formatCurrencyValue(item.result, item.to)} ${item.to}</div>
        <div class="history-rate-text">Rate: ${formatRateValue(item.rate)}</div>
      </div>
      <div class="history-item-right">
        <span class="history-time">${item.time}</span>
        <span class="history-direction">${item.from} to ${item.to}</span>
      </div>
    `;

    // Click item to apply conversion parameters
    const applyHandler = () => {
      document.getElementById("amount-input").value = item.amount;
      
      // Update Selection State
      fromCurrency = item.from;
      toCurrency = item.to;
      fromDropdownInstance.updateTrigger(fromCurrency);
      toDropdownInstance.updateTrigger(toCurrency);
      
      // Update Symbol Input indicators
      updateInputIndicatorSymbol();

      // Trigger convert and skip duplicate save
      performConversion(true);
      showToast(`Applied history rate ${fromCurrency} → ${toCurrency}`, "info");
    };

    div.addEventListener("click", applyHandler);
    div.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        applyHandler();
      }
    });

    historyList.appendChild(div);
  });
}

function clearHistory() {
  if (historyData.length === 0) return;
  
  historyData = [];
  localStorage.setItem("history", JSON.stringify(historyData));
  renderHistory();
  showToast("Activity history cleared", "info");
}

// ==========================================
// 7. Toast Notifications System
// ==========================================
function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  
  // Icon configuration based on type
  let iconName = "info";
  if (type === "success") iconName = "check-circle";
  if (type === "error") iconName = "alert-circle";

  toast.innerHTML = `
    <span class="toast-icon"><i data-lucide="${iconName}"></i></span>
    <span class="toast-message">${message}</span>
    <button class="toast-close" aria-label="Close notification"><i data-lucide="x"></i></button>
  `;

  // Auto-remove events
  const removeToast = () => {
    toast.classList.add("removing");
    toast.addEventListener("transitionend", () => {
      toast.remove();
    });
  };

  // Close button click
  toast.querySelector(".toast-close").addEventListener("click", (e) => {
    e.stopPropagation();
    removeToast();
  });

  // Append & render icons
  container.appendChild(toast);
  if (window.lucide) {
    window.lucide.createIcons({
      attrs: { class: "toast-svg" },
      nameAttr: "data-lucide"
    });
  }

  // Clear auto timeout
  setTimeout(removeToast, 4000);
}

// ==========================================
// 8. Clipboard Copy Logic
// ==========================================
function copyConvertedAmount() {
  const resultVal = document.getElementById("result-value").textContent;
  const targetCode = document.getElementById("result-target-code").textContent;
  const clipboardText = `${resultVal} ${targetCode}`;

  navigator.clipboard.writeText(clipboardText).then(() => {
    showToast(`Copied ${clipboardText} to clipboard!`, "success");
  }).catch((err) => {
    console.error("Clipboard copy failed:", err);
    showToast("Failed to copy to clipboard", "error");
  });
}

// ==========================================
// 9. Extra UI Sync & Actions
// ==========================================
function updateInputIndicatorSymbol() {
  const indicator = document.getElementById("currency-symbol-indicator");
  indicator.textContent = CURRENCIES[fromCurrency]?.symbol || "";
}

function handleSwapCurrencies() {
  // Rotate swap button transition
  const swapBtn = document.getElementById("swap-currencies-btn");
  swapBtn.classList.add("swapping");
  setTimeout(() => swapBtn.classList.remove("swapping"), 300);

  // Swap codes
  const temp = fromCurrency;
  fromCurrency = toCurrency;
  toCurrency = temp;

  // Sync Select Dropdowns trigger nodes
  fromDropdownInstance.updateTrigger(fromCurrency);
  toDropdownInstance.updateTrigger(toCurrency);
  
  // Sync Amount symbol
  updateInputIndicatorSymbol();

  // Convert
  performConversion();
  showToast("Currencies swapped", "info");
}

// Theme management (Light vs Dark)
function initTheme() {
  const savedTheme = localStorage.getItem("theme") || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);
  
  const themeToggle = document.getElementById("theme-toggle-btn");
  themeToggle.addEventListener("click", () => {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    
    document.documentElement.setAttribute("data-theme", nextTheme);
    localStorage.setItem("theme", nextTheme);
    
    showToast(`Switched to ${nextTheme} mode`, "success");
  });
}

// Auto-convert on changes with debouncing for text typing
let debounceTimer;
function debounceAutoConvert() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    performConversion();
  }, 400);
}

// ==========================================
// 10. Initialization entry point
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  // Initialize Lucide icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Create custom dropdown control units
  fromDropdownInstance = new CustomDropdown("from", (code) => {
    fromCurrency = code;
    fromDropdownInstance.updateTrigger(code);
    updateInputIndicatorSymbol();
    performConversion();
  });

  toDropdownInstance = new CustomDropdown("to", (code) => {
    toCurrency = code;
    toDropdownInstance.updateTrigger(code);
    performConversion();
  });

  // Setup Initial triggers
  fromDropdownInstance.updateTrigger(fromCurrency);
  toDropdownInstance.updateTrigger(toCurrency);
  updateInputIndicatorSymbol();

  // Load conversions & Theme
  renderHistory();
  initTheme();

  // Register Form listeners
  document.getElementById("converter-form").addEventListener("submit", (e) => {
    e.preventDefault();
    performConversion();
  });

  document.getElementById("swap-currencies-btn").addEventListener("click", handleSwapCurrencies);
  document.getElementById("copy-result-btn").addEventListener("click", copyConvertedAmount);
  document.getElementById("clear-history-btn").addEventListener("click", clearHistory);
  
  // Real-time auto conversion listeners
  document.getElementById("amount-input").addEventListener("input", debounceAutoConvert);

  // Kickoff first conversion
  performConversion(true); // pass true to prevent filling up the history logs on load
});
