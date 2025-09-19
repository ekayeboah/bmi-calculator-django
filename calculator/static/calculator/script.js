/* calculator/static/calculator/script.js */

/* ---------------------------
   DOM references
   --------------------------- */
const form = document.getElementById('bmiForm');
const heightInput = document.getElementById('height');
const weightInput = document.getElementById('weight');
const calculateBtn = document.getElementById('calculateBtn');
const resultDiv = document.getElementById('result');
const errorDiv = document.getElementById('error');
const unitRadios = document.querySelectorAll('input[name="unit"]');

/* ---------------------------
   Helper: Show error messages
   --------------------------- */
function showError(msg) {
  errorDiv.textContent = msg;
  errorDiv.classList.remove('hidden');
  resultDiv.classList.add('hidden');
}

/* ---------------------------
   Helper: Display result with category styling
   --------------------------- */
function showResult(bmi, category) {
  resultDiv.textContent = `Your BMI is ${bmi} (${category})`;
  resultDiv.className = `result ${category.toLowerCase()}`;
  resultDiv.classList.remove('hidden');
  errorDiv.classList.add('hidden');
}

/* ---------------------------
   Determine category from BMI numeric value
   --------------------------- */
function getCategory(bmiNum) {
  if (bmiNum < 18.5) return 'Underweight';
  if (bmiNum < 25) return 'Normal';
  if (bmiNum < 30) return 'Overweight';
  return 'Obese';
}

/* ---------------------------
   Calculate BMI client-side
   --------------------------- */
function calculateClientSide() {
  const height = parseFloat(heightInput.value);
  const weight = parseFloat(weightInput.value);
  const unit = document.querySelector('input[name="unit"]:checked').value;

  // hide previous messages
  resultDiv.classList.add('hidden');
  errorDiv.classList.add('hidden');

  // Validate positive numbers
  if (isNaN(height) || isNaN(weight) || height <= 0 || weight <= 0) {
    showError('Please enter valid positive numbers.');
    return;
  }

  let bmi;
  if (unit === 'metric') {
    // if height likely given in cm (value > 10) convert to meters
    const hMeters = height > 10 ? height / 100 : height;
    bmi = weight / (hMeters * hMeters);
  } else {
    // imperial: 703 * lbs / (in)^2
    bmi = 703 * weight / (height * height);
  }

  const bmiRounded = parseFloat(bmi.toFixed(1));
  const category = getCategory(bmiRounded);
  showResult(bmiRounded, category);
}

/* ---------------------------
   Optional: AJAX call to Django API endpoint
   (server-side calculation)
   set USE_SERVER_API=true to use server endpoint instead of client-side
   --------------------------- */
const USE_SERVER_API = false; // set to true if you want to call the Django API

// Helper: get CSRF token from cookie (for fetch POST)
function getCookie(name) {
  let cookieValue = null;
  if (document.cookie && document.cookie !== '') {
    const cookies = document.cookie.split(';');
    for (let c of cookies) {
      c = c.trim();
      if (c.startsWith(name + '=')) {
        cookieValue = decodeURIComponent(c.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
}

async function calculateServerSide() {
  const height = parseFloat(heightInput.value);
  const weight = parseFloat(weightInput.value);
  const unit = document.querySelector('input[name="unit"]:checked').value;

  // basic validation
  if (isNaN(height) || isNaN(weight) || height <= 0 || weight <= 0) {
    showError('Please enter valid positive numbers.');
    return;
  }

  // prepare payload
  const payload = {
    unit,
    height,
    weight
  };

  try {
    const resp = await fetch('/api/calculate/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRFToken': getCookie('csrftoken')  // required for Django CSRF
      },
      body: JSON.stringify(payload)
    });

    const data = await resp.json();
    if (!resp.ok) {
      showError(data.error || 'Server error');
      return;
    }
    showResult(data.bmi, data.category);
  } catch (err) {
    showError('Network or server error. See console for details.');
    console.error(err);
  }
}

/* ---------------------------
   Radio change: update placeholders
   --------------------------- */
unitRadios.forEach(radio => {
  radio.addEventListener('change', () => {
    if (radio.checked && radio.value === 'metric') {
      heightInput.placeholder = 'Enter height in cm';
      weightInput.placeholder = 'Enter weight in kg';
    } else if (radio.checked && radio.value === 'imperial') {
      heightInput.placeholder = 'Enter height in inches';
      weightInput.placeholder = 'Enter weight in pounds';
    }
  });
});

/* ---------------------------
   Event bindings
   --------------------------- */
calculateBtn.addEventListener('click', () => {
  if (USE_SERVER_API) {
    calculateServerSide();
  } else {
    calculateClientSide();
  }
});

// on reset hide messages and reset placeholders to metric defaults
form.addEventListener('reset', () => {
  resultDiv.classList.add('hidden');
  errorDiv.classList.add('hidden');
  // Wait a tick for radio reset then update placeholders - default metric checked
  setTimeout(() => {
    document.getElementById('metric').checked = true;
    heightInput.placeholder = 'Enter height in cm';
    weightInput.placeholder = 'Enter weight in kg';
  }, 10);
});
