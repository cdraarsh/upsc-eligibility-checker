import * as React from "react"
import { useState, useEffect } from "react"

// Styles from style.css
const styles = `
:root {
    --primary-color: #3b82f6;
    --primary-hover: #2563eb;
    --bg-color: #f3f4f6;
    --card-bg: #ffffff;
    --text-main: #1f2937;
    --text-muted: #6b7280;
    --border-color: #e5e7eb;
    --success-bg: #d1fae5;
    --success-text: #065f46;
    --error-bg: #fee2e2;
    --error-text: #991b1b;
    --shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    --radius: 0.5rem;
}

* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

.upsc-calculator-container {
    font-family: 'Inter', sans-serif;
    background-color: var(--bg-color);
    color: var(--text-main);
    line-height: 1.5;
    padding: 2rem 1rem;
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
}

.card {
    width: 100%;
    max-width: 500px;
    background: var(--card-bg);
    padding: 2.5rem;
    border-radius: 1rem;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
}

header {
    text-align: center;
    margin-bottom: 2rem;
}

header h1 {
    font-size: 1.875rem;
    font-weight: 700;
    margin-bottom: 0.5rem;
    color: #111827;
}

header p {
    color: var(--text-muted);
}

.form-group {
    margin-bottom: 1.5rem;
}

label {
    display: block;
    font-weight: 500;
    margin-bottom: 0.5rem;
    color: #374151;
}

input, select {
    width: 100%;
    padding: 0.75rem;
    border: 1px solid var(--border-color);
    border-radius: var(--radius);
    font-size: 1rem;
    transition: border-color 0.2s;
    background-color: #f9fafb;
    color: #1f2937;
}

input:focus, select:focus {
    outline: none;
    border-color: var(--primary-color);
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.btn-primary {
    width: 100%;
    padding: 0.875rem;
    background-color: var(--primary-color);
    color: white;
    border: none;
    border-radius: var(--radius);
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 0.2s, transform 0.1s;
}

.btn-primary:hover {
    background-color: var(--primary-hover);
}

.btn-primary:active {
    transform: translateY(1px);
}

.result-card {
    margin-top: 2rem;
    padding: 1.5rem;
    border-radius: var(--radius);
    animation: fadeIn 0.3s ease-out;
}

.hidden {
    display: none;
}

.result-card.eligible {
    background-color: var(--success-bg);
    color: var(--success-text);
    border: 1px solid #a7f3d0;
}

.result-card.not-eligible {
    background-color: var(--error-bg);
    color: var(--error-text);
    border: 1px solid #fecaca;
}

.result-title {
    font-weight: 700;
    font-size: 1.25rem;
    margin-bottom: 0.5rem;
}

.result-details {
    margin-top: 1rem;
    font-size: 0.95rem;
}

.result-details p {
    margin-bottom: 0.25rem;
}

footer {
    margin-top: 2rem;
    text-align: center;
    font-size: 0.875rem;
    color: var(--text-muted);
}

@keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
}

.dob-group {
    display: flex;
    gap: 0.5rem;
}

.dob-select {
    flex: 1;
    min-width: 0;
}

@media (max-width: 400px) {
    .dob-group {
        flex-direction: column;
    }
}
`

export default function UPSC_Calculator() {
    // State
    const [examYear, setExamYear] = useState<number>(new Date().getFullYear())
    const [dobYear, setDobYear] = useState<string>("")
    const [dobMonth, setDobMonth] = useState<string>("0") // Default Jan
    const [dobDay, setDobDay] = useState<string>("1")
    const [category, setCategory] = useState<string>("general")
    const [attempts, setAttempts] = useState<string>("0")
    const [result, setResult] = useState<any>(null)

    // Option Lists
    const [examYearOptions, setExamYearOptions] = useState<number[]>([])
    const [dobYearOptions, setDobYearOptions] = useState<number[]>([])
    const [dobDayOptions, setDobDayOptions] = useState<number[]>([])

    // Initialization
    useEffect(() => {
        const currentYear = new Date().getFullYear()

        // Exam Years: Current + 5
        const eOptions = []
        for (let i = 0; i <= 5; i++) eOptions.push(currentYear + i)
        setExamYearOptions(eOptions)

        // DOB Years: Current-15 down to 1980
        const dOptions = []
        const maxDobYear = currentYear - 15
        for (let y = maxDobYear; y >= 1980; y--) dOptions.push(y)
        setDobYearOptions(dOptions)

        // Default DOB selection
        const defaultDobYear = currentYear - 21
        if (defaultDobYear <= maxDobYear && defaultDobYear >= 1980) {
            setDobYear(defaultDobYear.toString())
        } else {
            setDobYear(maxDobYear.toString())
        }

    }, [])

    // Update Days when Year/Month changes
    useEffect(() => {
        if (!dobYear || !dobMonth) return

        const year = parseInt(dobYear)
        const month = parseInt(dobMonth)
        const daysInMonth = new Date(year, month + 1, 0).getDate() // Month is 0-indexed for Date constructor

        const dOptions = []
        for (let d = 1; d <= daysInMonth; d++) dOptions.push(d)
        setDobDayOptions(dOptions)

        // Adjust selected day if out of range
        if (parseInt(dobDay) > daysInMonth) {
            setDobDay("1")
        }

    }, [dobYear, dobMonth, dobDay])

    const calculateEligibility = (e: React.FormEvent) => {
        e.preventDefault()

        if (!dobYear || !dobMonth || !dobDay) {
            alert('Please select your complete Date of Birth')
            return
        }

        // Use Date constructor to avoid timezone parsing issues with strings
        const dob = new Date(parseInt(dobYear), parseInt(dobMonth), parseInt(dobDay))
        const cutoffDate = new Date(examYear, 7, 1) // Aug 1st

        // Calculate Age
        let age = cutoffDate.getFullYear() - dob.getFullYear()
        const m = cutoffDate.getMonth() - dob.getMonth()
        if (m < 0 || (m === 0 && cutoffDate.getDate() < dob.getDate())) {
            age--
        }

        let limits = { min: 21, max: 32, label: 'General', maxAttempts: 6 }

        switch (category) {
            case 'general':
            case 'ews':
                limits.max = 32
                limits.maxAttempts = 6
                limits.label = category === 'ews' ? 'EWS' : 'General'
                break
            case 'obc':
                limits.max = 35
                limits.maxAttempts = 9
                limits.label = 'OBC'
                break
            case 'sc_st':
                limits.max = 37
                limits.maxAttempts = Infinity
                limits.label = 'SC/ST'
                break
            case 'pwbd_gen_ews':
                limits.max = 42
                limits.maxAttempts = 9
                limits.label = 'PwBD (Gen/EWS)'
                break
            case 'pwbd_obc':
                limits.max = 45
                limits.maxAttempts = 9
                limits.label = 'PwBD (OBC)'
                break
            case 'pwbd_sc_st':
                limits.max = 47
                limits.maxAttempts = Infinity
                limits.label = 'PwBD (SC/ST)'
                break
        }

        const minAgeDate = new Date(examYear - 21, 7, 1)
        const maxAgeDate = new Date(examYear - limits.max, 7, 2)

        // Reset times for pure date comparison
        const dobTime = dob.setHours(0, 0, 0, 0)
        const minTime = minAgeDate.setHours(0, 0, 0, 0)
        const maxTime = maxAgeDate.setHours(0, 0, 0, 0)

        let isEligible = false
        let reason = ''
        let attemptsLeft = -1

        const attemptsNum = parseInt(attempts)

        if (dobTime > minTime) {
            isEligible = false
            reason = `You are underage. You must be 21 years old by August 1st, ${examYear}.`
        } else if (dobTime < maxTime) {
            isEligible = false
            reason = `You are overage. For ${limits.label}, the upper age limit is ${limits.max} years.`
        } else if (limits.maxAttempts !== Infinity && attemptsNum >= limits.maxAttempts) {
            isEligible = false
            reason = `You have exhausted your attempts. Max attempts for ${limits.label} is ${limits.maxAttempts}.`
        } else {
            isEligible = true
            reason = `You are eligible for UPSC CSE ${examYear}!`
            if (limits.maxAttempts !== Infinity) {
                attemptsLeft = limits.maxAttempts - attemptsNum
            }
        }

        setResult({
            isEligible,
            reason,
            baseAge: age,
            cutoffDateLabel: `August 1st, ${examYear}`,
            attemptsLeft,
            maxAttempts: limits.maxAttempts
        })
    }

    // Checking if attempts input should be shown
    const showAttempts = category !== 'sc_st' && category !== 'pwbd_sc_st'

    return (
        <div className="upsc-calculator-container">
            <style>{styles}</style>
            <div className="card">
                <header>
                    <h1>UPSC Eligibility Calculator</h1>
                    <p>Check your age eligibility for the Civil Services Examination</p>
                </header>

                <main>
                    <form onSubmit={calculateEligibility}>
                        <div className="form-group">
                            <label>Date of Birth</label>
                            <div className="dob-group">
                                <select
                                    className="dob-select"
                                    value={dobYear}
                                    onChange={(e) => setDobYear(e.target.value)}
                                    required
                                >
                                    <option value="" disabled>Year</option>
                                    {dobYearOptions.map(y => <option key={y} value={y}>{y}</option>)}
                                </select>
                                <select
                                    className="dob-select"
                                    value={dobMonth}
                                    onChange={(e) => setDobMonth(e.target.value)}
                                    required
                                >
                                    <option value="" disabled>Month</option>
                                    {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((m, i) => (
                                        <option key={i} value={i}>{m}</option>
                                    ))}
                                </select>
                                <select
                                    className="dob-select"
                                    value={dobDay}
                                    onChange={(e) => setDobDay(e.target.value)}
                                    required
                                >
                                    <option value="" disabled>Day</option>
                                    {dobDayOptions.map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="category">Category</label>
                            <select
                                id="category"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                required
                            >
                                <option value="general">General (UR)</option>
                                <option value="ews">EWS (Economically Weaker Section)</option>
                                <option value="obc">OBC (Other Backward Classes)</option>
                                <option value="sc_st">SC/ST (Scheduled Castes/Tribes)</option>
                                <option value="pwbd_gen_ews">PwBD - General/EWS</option>
                                <option value="pwbd_obc">PwBD - OBC</option>
                                <option value="pwbd_sc_st">PwBD - SC/ST</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="exam-year">Target Exam Year</label>
                            <select
                                id="exam-year"
                                value={examYear}
                                onChange={(e) => setExamYear(parseInt(e.target.value))}
                            >
                                {examYearOptions.map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                        </div>

                        {showAttempts && (
                            <div className="form-group">
                                <label htmlFor="attempts">Number of Attempts Already Given</label>
                                <select
                                    id="attempts"
                                    value={attempts}
                                    onChange={(e) => setAttempts(e.target.value)}
                                >
                                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => <option key={n} value={n}>{n}</option>)}
                                </select>
                            </div>
                        )}

                        <button type="submit" className="btn-primary">Check Eligibility</button>
                    </form>

                    {result && (
                        <div className={`result-card ${result.isEligible ? 'eligible' : 'not-eligible'}`}>
                            <div className="result-title">{result.isEligible ? 'Eligible ✅' : 'Not Eligible ❌'}</div>
                            <div className="result-message">{result.reason}</div>
                            <div className="result-details">
                                <p><strong>Your Age on {result.cutoffDateLabel}:</strong> {result.baseAge} years</p>
                                {result.isEligible && result.maxAttempts !== Infinity && (
                                    <p><strong>Attempts Remaining:</strong> {result.attemptsLeft}</p>
                                )}
                            </div>
                        </div>
                    )}
                </main>

                <footer>
                    <p>Note: Age is calculated as of August 1st of the exam year.</p>
                </footer>
            </div>
        </div>
    )
}
