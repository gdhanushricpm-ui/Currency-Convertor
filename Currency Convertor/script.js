const amountInput = document.getElementById('amount');
const fromCurrency = document.getElementById('from-currency');
const toCurrency = document.getElementById('to-currency');
const fromFlag = document.getElementById('from-flag');
const toFlag = document.getElementById('to-flag');
const swapBtn = document.getElementById('swap-btn');
const rateInfo = document.getElementById('rate-info');
const convertedAmount = document.getElementById('converted-amount');
const fromSymbol = document.getElementById('from-symbol');

let exchangeRates = {};

// Comprehensive list of common currencies for better UI
const currencies = [
    "USD", "AED", "ARS", "AUD", "BGN", "BRL", "BSD", "CAD", "CHF", "CLP", "CNY", "COP", "CZK", "DKK", 
    "DOP", "EGP", "EUR", "FJD", "GBP", "GTQ", "HKD", "HRK", "HUF", "IDR", "ILS", "INR", "ISK", "JMD", 
    "JPY", "KRW", "KZT", "MXN", "MYR", "NOK", "NZD", "PAB", "PEN", "PHP", "PKR", "PLN", "PYG", "RON", 
    "RUB", "SAR", "SEK", "SGD", "THB", "TRY", "TWD", "UAH", "UYU", "VND", "ZAR"
];

// Mapping currency codes to symbols (basic)
const currencySymbols = {
    USD: '$', EUR: '€', GBP: '£', JPY: '¥', INR: '₹', AUD: '$', CAD: '$', CHF: 'CHf', CNY: '¥', 
    SEK: 'kr', NZD: '$', MXN: '$', SGD: '$', HKD: '$', NOK: 'kr', KRW: '₩', TRY: '₺', RUB: '₽', 
    BRL: 'R$', ZAR: 'R', AED: 'د.إ', PHP: '₱', IDR: 'Rp', MYR: 'RM'
};

// Initialization
async function init() {
    populateCurrencySelectors();
    await fetchRates('USD');
    
    // Set defaults
    fromCurrency.value = 'USD';
    toCurrency.value = 'INR';
    updateFlags();
    calculate();

    // Event Listeners
    amountInput.addEventListener('input', calculate);
    fromCurrency.addEventListener('change', () => {
        updateFlags();
        fetchRates(fromCurrency.value).then(calculate);
    });
    toCurrency.addEventListener('change', () => {
        updateFlags();
        calculate();
    });
    swapBtn.addEventListener('click', swapCurrencies);
}

function populateCurrencySelectors() {
    currencies.sort().forEach(currency => {
        const option1 = document.createElement('option');
        option1.value = currency;
        option1.innerText = currency;
        fromCurrency.appendChild(option1);

        const option2 = document.createElement('option');
        option2.value = currency;
        option2.innerText = currency;
        toCurrency.appendChild(option2);
    });
}

async function fetchRates(baseCurrency) {
    try {
        const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${baseCurrency}`);
        const data = await response.json();
        exchangeRates = data.rates;
    } catch (error) {
        console.error("Error fetching rates:", error);
        rateInfo.innerText = "Error fetching rates. Please try again later.";
    }
}

function updateFlags() {
    const fromCode = fromCurrency.value.substring(0, 2).toLowerCase();
    const toCode = toCurrency.value.substring(0, 2).toLowerCase();
    
    fromFlag.src = `https://flagcdn.com/w40/${fromCode}.png`;
    toFlag.src = `https://flagcdn.com/w40/${toCode}.png`;
    
    // Fallback for missing flags
    fromFlag.onerror = () => { fromFlag.src = 'https://via.placeholder.com/40x25?text=' + fromCurrency.value; };
    toFlag.onerror = () => { toFlag.src = 'https://via.placeholder.com/40x25?text=' + toCurrency.value; };

    // Update symbol
    fromSymbol.innerText = currencySymbols[fromCurrency.value] || fromCurrency.value;
}

function calculate() {
    const amount = parseFloat(amountInput.value);
    const to = toCurrency.value;
    const rate = exchangeRates[to];

    if (isNaN(amount) || amount < 0) {
        convertedAmount.innerText = '0.00';
        return;
    }

    if (rate) {
        const result = (amount * rate).toFixed(2);
        
        // Format numbers with commas
        const formattedResult = new Intl.NumberFormat('en-US', { style: 'currency', currency: to }).format(amount * rate);
        
        // Pulse animation for visual feedback
        convertedAmount.classList.remove('pulse');
        void convertedAmount.offsetWidth; // trigger reflow
        convertedAmount.classList.add('pulse');
        
        convertedAmount.innerText = formattedResult;
        
        // Update rate info text
        rateInfo.innerText = `1 ${fromCurrency.value} = ${rate.toFixed(4)} ${to}`;
    }
}

function swapCurrencies() {
    const temp = fromCurrency.value;
    fromCurrency.value = toCurrency.value;
    toCurrency.value = temp;
    
    updateFlags();
    fetchRates(fromCurrency.value).then(calculate);
}

// Run app
init();
