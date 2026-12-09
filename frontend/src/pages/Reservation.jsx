import { useState } from 'react'

function Reservation() {
    const [day, setDay] = useState('')
    const [people, setPeople] = useState('2')
    const [availableHours, setAvailableHours] = useState([])

    const days = [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
    ]

    const hours = [
        '5:00 PM',
        '5:30 PM',
        '6:00 PM',
        '6:30 PM',
        '7:00 PM',
        '7:30 PM',
        '8:00 PM',
    ]

    function findAvailableHours(event) {
        event.preventDefault()

        if (!day) {
            setAvailableHours([])
            return
        }

        const partySize = Number(people)

        if (partySize >= 6) {
            setAvailableHours(['5:00 PM', '7:00 PM'])
        } else if (day === 'Saturday' || day === 'Sunday') {
            setAvailableHours(['5:30 PM', '6:30 PM', '8:00 PM'])
        } else {
            setAvailableHours(hours)
        }
    }

    return (
        <main className="reservation-page">
            <h1>Table Reservation</h1>

            <form onSubmit={findAvailableHours}>
                <label htmlFor="reservation-day">Day</label>
                <select
                    id="reservation-day"
                    value={day}
                    onChange={(event) => setDay(event.target.value)}
                >
                    <option value="">Select a day</option>
                    {days.map((availableDay) => (
                        <option key={availableDay} value={availableDay}>
                            {availableDay}
                        </option>
                    ))}
                </select>

                <label htmlFor="reservation-people">Number of people</label>
                <select
                    id="reservation-people"
                    value={people}
                    onChange={(event) => setPeople(event.target.value)}
                >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((partySize) => (
                        <option key={partySize} value={partySize}>
                            {partySize} {partySize === 1 ? 'person' : 'people'}
                        </option>
                    ))}
                </select>

                <button type="submit">Find</button>
            </form>

            {day && availableHours.length > 0 && (
                <section>
                    <h2>Available Hours</h2>
                    <p>
                        {day} - {people} {people === '1' ? 'person' : 'people'}
                    </p>

                    <div className="available-hours">
                        {availableHours.map((hour) => (
                            <button type="button" key={hour}>
                                {hour}
                            </button>
                        ))}
                    </div>
                </section>
            )}

            {day && availableHours.length === 0 && (
                <p>Select a day and use Find to view availability.</p>
            )}
        </main>
    )
}

export default Reservation