document.querySelector("form").addEventListener("submit", function(event){
    event.preventDefault();

    
    const fromCity = document.querySelectorAll("input")[0].value.trim();
    const toCity = document.querySelectorAll("input")[1].value.trim();


    if (!fromCity || !toCity) {
        alert("Please enter both Departure (From) and Destination (To) cities before searching.");
        return; // Stops execution right here
    }

    const apiUrl = "https://api.flightapi.io/schedule/v2/6a167ea1891ea6627c2f5bef?mode=dep&iata=HYD&year=2026&month=5&day=27&page=4";
    
    // FETCH API
    fetch(apiUrl)
    .then(response => response.json())
    .then(payload => {
        
        
        const allFlights = (payload.data && payload.data.flights) ? payload.data.flights : payload;

        const standardizedFlights = allFlights.map(flight => {
            return {
                from: payload.data?.header?.departureAirport?.city || "Hyderabad",
                to: flight.airport?.city || "N/A",
                f: (flight.carrier?.fs || "") + (flight.carrier?.flightNumber || "N/A"),
                airline: flight.carrier?.name || "N/A",
                
                departure: flight.departureTime?.timeAMPM || "N/A",
                arrival: flight.arrivalTime?.timeAMPM || "N/A",
                price: flight.price || Math.floor(150 + (flight.carrier?.flightNumber ? parseInt(flight.carrier.flightNumber) % 200 : 100))
            };
        });

        // FILTER DATA
        const filteredFlights = standardizedFlights.filter(flight =>
            flight.from.toLowerCase().includes(fromCity.toLowerCase()) &&
            flight.to.toLowerCase().includes(toCity.toLowerCase())
        );

        
        const resultsContainer = document.getElementById("flight-results");
        const listContainer = document.getElementById("flights-list");
        
        
        listContainer.innerHTML = "";

        if(filteredFlights.length === 0) {
            listContainer.innerHTML = `<div class="col-12"><div class="alert alert-warning">No flights found for this route.</div></div>`;
        } else {
            
            filteredFlights.forEach(flight => {
                
                
                const queryParams = new URLSearchParams({
                    from: flight.from,
                    to: flight.to,
                    flightNum: flight.f,
                    airline: flight.airline,
                    dep: flight.departure,
                    arr: flight.arrival,
                    price: flight.price
                }).toString();

                const card = `
                    <div class="col-md-6">
                        <div class="card p-3 shadow-sm my-2">
                            <div class="card-body">
                                <h5 class="card-title">${flight.from} ➔ ${flight.to}</h5>
                                <p class="card-text mb-1"><strong>Flight Number:</strong> ${flight.f}</p>
                                <p class="card-text mb-1"><strong>Airline:</strong> ${flight.airline || 'N/A'}</p>
                                <p class="card-text mb-1"><strong>Departure:</strong> ${flight.departure}</p>
                                <p class="card-text mb-2"><strong>Arrival:</strong> ${flight.arrival}</p>
                                <p class="card-text"><strong>Price:</strong> <span class="text-success fw-bold">$${flight.price}</span></p>
                                
                                <a href="passenger.html?${queryParams}" class="btn btn-primary w-100 mt-2">Book Now</a>
                            </div>
                        </div>
                    </div>
                `;
                listContainer.innerHTML += card;
            });
        }

        
        resultsContainer.classList.remove("d-none");
    })
    .catch(error => {
        console.log("API Error:", error);
        alert("Failed to fetch flight data.");
    });
});