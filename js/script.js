document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('calculator-form');
    const resultContainer = document.getElementById('result-container');
    const examYearSelect = document.getElementById('exam-year');

    // DOB Elements
    const dobYearSelect = document.getElementById('dob-year');
    const dobMonthSelect = document.getElementById('dob-month');
    const dobDaySelect = document.getElementById('dob-day');

    // Populate Exam Years (Current Year + 5 future years)
    const currentYear = new Date().getFullYear();
    for (let i = 0; i <= 5; i++) {
        const year = currentYear + i;
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        if (i === 0) option.selected = true; // Select current year by default
        examYearSelect.appendChild(option);
    }

    // Populate DOB Years (Current Year - 15 down to 1980)
    const maxDobYear = currentYear - 15;
    const minDobYear = 1980;
    for (let y = maxDobYear; y >= minDobYear; y--) {
        const option = document.createElement('option');
        option.value = y;
        option.textContent = y;
        dobYearSelect.appendChild(option);
    }

    // Populate DOB Days (Initial 1-31)
    populateDays(31);

    // Default Selection Logic: Approx 21 years ago
    const defaultDobYear = currentYear - 21;
    // Check if default year is within range (it should be)
    if (defaultDobYear <= maxDobYear && defaultDobYear >= minDobYear) {
        dobYearSelect.value = defaultDobYear;
    } else {
        dobYearSelect.value = maxDobYear; // Fallback
    }
    dobMonthSelect.value = "0"; // January
    dobDaySelect.value = "1";

    // Event Listeners for Date Logic (Leap Years, Days in Month)
    dobYearSelect.addEventListener('change', updateDayOptions);
    dobMonthSelect.addEventListener('change', updateDayOptions);

    function populateDays(days) {
        const currentSelection = dobDaySelect.value;
        dobDaySelect.innerHTML = '<option value="" disabled selected>Day</option>';
        for (let d = 1; d <= days; d++) {
            const option = document.createElement('option');
            option.value = d;
            option.textContent = d;
            dobDaySelect.appendChild(option);
        }
        // Restore selection if valid
        if (currentSelection && currentSelection <= days) {
            dobDaySelect.value = currentSelection;
        } else {
            // If previously selected day > new max days (e.g. 31st > 30), reset to 1
            dobDaySelect.value = "1";
        }
    }

    function updateDayOptions() {
        const year = parseInt(dobYearSelect.value);
        const month = parseInt(dobMonthSelect.value);

        if (isNaN(year) || isNaN(month)) return;

        // Days in month calculation
        // Month is 0-indexed in JS Date: 1 = Feb, 0 = Jan
        // new Date(year, month + 1, 0).getDate() gives last day of current month
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        populateDays(daysInMonth);
    }

    // Trigger update once to set correct days for default selection
    updateDayOptions();


    const attemptsGroup = document.getElementById('attempts-group');
    const attemptsSelect = document.getElementById('attempts');
    const categorySelect = document.getElementById('category');

    // Toggle Attempts Visibility based on Category
    function toggleAttemptsVisibility() {
        const category = categorySelect.value;
        // SC/ST and PwBD-SC/ST have unlimited attempts
        if (category === 'sc_st' || category === 'pwbd_sc_st') {
            attemptsGroup.classList.add('hidden');
        } else {
            attemptsGroup.classList.remove('hidden');
        }
    }

    categorySelect.addEventListener('change', toggleAttemptsVisibility);
    // Initial check
    toggleAttemptsVisibility();


    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const year = dobYearSelect.value;
        const month = dobMonthSelect.value; // 0-11
        const day = dobDaySelect.value;

        // Validation
        if (!year || !month || !day) {
            alert('Please select your complete Date of Birth');
            return;
        }

        const dobString = `${year}-${String(parseInt(month) + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const examYear = parseInt(document.getElementById('exam-year').value, 10);
        const attempts = parseInt(attemptsSelect.value, 10);

        const eligibility = calculateEligibility(dobString, document.getElementById('category').value, examYear, attempts);
        displayResult(eligibility);
    });

    function calculateEligibility(dobStr, category, examYear, attempts) {
        const dob = new Date(dobStr);
        const cutoffDate = new Date(examYear, 7, 1); // August 1st of exam year (Month is 0-indexed, so 7 is August)

        // Calculate age
        let age = cutoffDate.getFullYear() - dob.getFullYear();
        const m = cutoffDate.getMonth() - dob.getMonth();
        if (m < 0 || (m === 0 && cutoffDate.getDate() < dob.getDate())) {
            age--;
        }

        let limits = { min: 21, max: 32, label: 'General', maxAttempts: 6 };

        switch (category) {
            case 'general':
            case 'ews':
                limits.max = 32;
                limits.maxAttempts = 6;
                limits.label = category === 'ews' ? 'EWS' : 'General';
                break;
            case 'obc':
                limits.max = 35;
                limits.maxAttempts = 9;
                limits.label = 'OBC';
                break;
            case 'sc_st':
                limits.max = 37;
                limits.maxAttempts = Infinity;
                limits.label = 'SC/ST';
                break;
            case 'pwbd_gen_ews':
                limits.max = 42;
                limits.maxAttempts = 9;
                limits.label = 'PwBD (Gen/EWS)';
                break;
            case 'pwbd_obc':
                limits.max = 45;
                limits.maxAttempts = 9;
                limits.label = 'PwBD (OBC)';
                break;
            case 'pwbd_sc_st':
                limits.max = 47;
                limits.maxAttempts = Infinity;
                limits.label = 'PwBD (SC/ST)';
                break;
        }

        const minAgeDate = new Date(examYear - 21, 7, 1); // Aug 1, Year-21
        const maxAgeDate = new Date(examYear - limits.max, 7, 2); // Aug 2, Year-Max

        // Reset times for pure date comparison
        const dobTime = dob.setHours(0, 0, 0, 0);
        const minTime = minAgeDate.setHours(0, 0, 0, 0);
        const maxTime = maxAgeDate.setHours(0, 0, 0, 0);

        let isEligible = false;
        let reason = '';
        let attemptsLeft = -1;

        if (dobTime > minTime) {
            isEligible = false;
            reason = `You are underage. You must be 21 years old by August 1st, ${examYear}.`;
        } else if (dobTime < maxTime) {
            isEligible = false;
            reason = `You are overage. For ${limits.label}, the upper age limit is ${limits.max} years.`;
        } else if (limits.maxAttempts !== Infinity && attempts >= limits.maxAttempts) {
            isEligible = false;
            reason = `You have exhausted your attempts. Max attempts for ${limits.label} is ${limits.maxAttempts}.`;
        } else {
            isEligible = true;
            reason = `You are eligible for UPSC CSE ${examYear}!`;
            if (limits.maxAttempts !== Infinity) {
                attemptsLeft = limits.maxAttempts - attempts;
            }
        }

        return {
            isEligible,
            reason,
            baseAge: age,
            cutoffDateLabel: `August 1st, ${examYear}`,
            attemptsLeft: attemptsLeft,
            maxAttempts: limits.maxAttempts
        };
    }

    function displayResult(result) {
        resultContainer.classList.remove('hidden', 'eligible', 'not-eligible');

        let attemptsHtml = '';
        if (result.isEligible) {
            if (result.maxAttempts !== Infinity) {
                attemptsHtml = `<p><strong>Attempts Remaining:</strong> ${result.attemptsLeft}</p>`;
            }
        }

        if (result.isEligible) {
            resultContainer.classList.add('eligible');
            resultContainer.innerHTML = `
                <div class="result-title">Eligible ✅</div>
                <div class="result-message">${result.reason}</div>
                <div class="result-details">
                    <p><strong>Your Age on ${result.cutoffDateLabel}:</strong> ${result.baseAge} years</p>
                    ${attemptsHtml}
                </div>
            `;
        } else {
            resultContainer.classList.add('not-eligible');
            resultContainer.innerHTML = `
                <div class="result-title">Not Eligible ❌</div>
                <div class="result-message">${result.reason}</div>
                 <div class="result-details">
                    <p><strong>Your Age on ${result.cutoffDateLabel}:</strong> ${result.baseAge} years</p>
                </div>
            `;
        }
    }
});
