// Get references to the HTML elements
const currencyFromEl = document.getElementById('currency-from');
const amountFromEl = document.getElementById('amount-from');
const currencyToEl = document.getElementById('currency-to');
const resultTextEl = document.getElementById('result-text');
const rateDisplayEl = document.getElementById('rate-display');
const spinnerEl = document.getElementById('spinner');
const errorMessageEl = document.getElementById('error-message');

// ---- IMPORTANT: Replace with your actual API Key ----
const apiKey = '930b954df0d23e819283876d';
const apiUrl = `https://v6.exchangerate-api.com/v6/${apiKey}`;

// --- Helper Functions for UI ---
function showSpinner() {
    spinnerEl.style.display = 'block';
}

function hideSpinner() {
    spinnerEl.style.display = 'none';
}

function displayError(message) {
    errorMessageEl.textContent = message;
    errorMessageEl.style.display = 'block';
}

function hideError() {
    errorMessageEl.style.display = 'none';
}

// Function to populate currency dropdowns
async function populateCurrencies() {
    showSpinner();
    hideError();
    try {
        const response = await fetch(`${apiUrl}/codes`);
        const data = await response.json();

        if (data.result === 'success') {
            const currencies = data.supported_codes;
            currencies.forEach(([code, name]) => {
                const optionFrom = new Option(`${code} - ${name}`, code);
                const optionTo = new Option(`${code} - ${name}`, code);
                currencyFromEl.add(optionFrom);
                currencyToEl.add(optionTo);
            });
            // Set default values
            currencyFromEl.value = 'USD';
            currencyToEl.value = 'INR'; // Changed to INR for relevance
            
            await convertCurrency(); // Initial conversion on page load
        } else {
            displayError('Could not load currency list.');
        }
    } catch (error) {
        console.error("Error populating currencies:", error);
        displayError('Network error. Please check your connection.');
    } finally {
        hideSpinner();
    }
}

// Function to perform the currency conversion
async function convertCurrency() {
    hideError();
    const fromCurrency = currencyFromEl.value;
    const toCurrency = currencyToEl.value;
    const amount = parseFloat(amountFromEl.value);

    // Validate amount before making an API call
    if (isNaN(amount) || amount < 0) {
        resultTextEl.textContent = '...';
        rateDisplayEl.textContent = 'Please enter a valid amount.';
        return;
    }

    showSpinner();
    try {
        const response = await fetch(`${apiUrl}/pair/${fromCurrency}/${toCurrency}/${amount}`);
        const data = await response.json();

        if (data.result === 'success') {
            resultTextEl.textContent = `${data.conversion_result.toFixed(2)}`;
            rateDisplayEl.textContent = `1 ${fromCurrency} = ${data.conversion_rate} ${toCurrency}`;
        } else {
            displayError('Error during conversion. Please try again.');
        }
    } catch (error) {
        console.error("Error during conversion:", error);
        displayError('Network error. Could not fetch rate.');
    } finally {
        hideSpinner();
    }
}

// Event Listeners to trigger conversion on any change
currencyFromEl.addEventListener('change', convertCurrency);
amountFromEl.addEventListener('input', convertCurrency);
currencyToEl.addEventListener('change', convertCurrency);

// Initialize the application
populateCurrencies();