// Main application logic for Toll Trip Planner

// Global variables
let map;
let directionsService;
let directionsRenderer;
let currentRoute = null;
let currentTollGates = [];
let selectedVehicleClass = 1;
let autocompleteStart;
let autocompleteDest;
let markers = [];

// Initialize the application
document.addEventListener("DOMContentLoaded", function () {
  initializeMap();
  initializeAutocomplete();
  setupEventListeners();
  loadSavedTrips();

  // Set default vehicle class as active
  updateVehicleClass(1);
});

// Initialize Google Map
function initializeMap() {
  // Default center: South Africa
  const defaultCenter = { lat: -28.4793, lng: 24.6727 };

  map = new google.maps.Map(document.getElementById("map"), {
    center: defaultCenter,
    zoom: 6,
    mapTypeControl: true,
    streetViewControl: false,
    fullscreenControl: true,
    styles: [
      {
        featureType: "poi",
        elementType: "labels",
        stylers: [{ visibility: "off" }],
      },
    ],
  });

  directionsService = new google.maps.DirectionsService();
  directionsRenderer = new google.maps.DirectionsRenderer({
    map: map,
    suppressMarkers: true,
    polylineOptions: {
      strokeColor: "#4299e1",
      strokeOpacity: 0.8,
      strokeWeight: 5,
    },
  });
}

// Initialize autocomplete for location inputs
function initializeAutocomplete() {
  autocompleteStart = new google.maps.places.Autocomplete(
    document.getElementById("start"),
    {
      types: ["geocode"],
      componentRestrictions: { country: "za" },
    }
  );

  autocompleteDest = new google.maps.places.Autocomplete(
    document.getElementById("destination"),
    {
      types: ["geocode"],
      componentRestrictions: { country: "za" },
    }
  );
}

// Setup all event listeners
function setupEventListeners() {
  // Show route button
  document
    .getElementById("show-route")
    .addEventListener("click", calculateRoute);

  // Use current location button
  document
    .getElementById("locate-me")
    .addEventListener("click", useCurrentLocation);

  // Vehicle class selection
  document.querySelectorAll(".vehicle-option").forEach((option) => {
    option.addEventListener("click", function () {
      const vehicleClass = parseInt(this.dataset.class);
      updateVehicleClass(vehicleClass);
      if (currentRoute) {
        calculateTollCosts();
      }
    });
  });

  // Lock trip button
  document.getElementById("lock-trip").addEventListener("click", lockTrip);

  // Reset trip button
  document.getElementById("reset-trip").addEventListener("click", resetTrip);

  // Copy code button
  document.getElementById("copy-code")?.addEventListener("click", function () {
    const tripCode = document.getElementById("trip-code").textContent;
    copyToClipboard(tripCode);
  });

  // New trip button
  document
    .getElementById("new-trip")
    ?.addEventListener("click", showPlanningView);

  // Allow Enter key to calculate route
  document.getElementById("start").addEventListener("keypress", function (e) {
    if (e.key === "Enter") calculateRoute();
  });

  document
    .getElementById("destination")
    .addEventListener("keypress", function (e) {
      if (e.key === "Enter") calculateRoute();
    });
}

// Use current location for start point
function useCurrentLocation() {
  if (!navigator.geolocation) {
    alert("Geolocation is not supported by your browser");
    return;
  }

  const startInput = document.getElementById("start");
  startInput.value = "Getting location...";
  startInput.disabled = true;

  navigator.geolocation.getCurrentPosition(
    function (position) {
      const geocoder = new google.maps.Geocoder();
      const latlng = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };

      geocoder.geocode({ location: latlng }, function (results, status) {
        if (status === "OK" && results[0]) {
          startInput.value = results[0].formatted_address;
        } else {
          startInput.value = "Current Location";
        }
        startInput.disabled = false;
      });
    },
    function (error) {
      alert("Unable to retrieve your location");
      startInput.value = "";
      startInput.disabled = false;
    }
  );
}

// Calculate and display route
function calculateRoute() {
  const start = document.getElementById("start").value;
  const destination = document.getElementById("destination").value;

  if (!start || !destination) {
    alert("Please enter both start and destination locations");
    return;
  }

  // Show loading state
  const routeBtn = document.getElementById("show-route");
  const originalText = routeBtn.innerHTML;
  routeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Calculating...';
  routeBtn.disabled = true;

  const request = {
    origin: start,
    destination: destination,
    travelMode: google.maps.TravelMode.DRIVING,
    unitSystem: google.maps.UnitSystem.METRIC,
    region: "ZA",
  };

  directionsService.route(request, function (result, status) {
    routeBtn.innerHTML = originalText;
    routeBtn.disabled = false;

    if (status === "OK") {
      directionsRenderer.setDirections(result);
      currentRoute = result;

      // Extract route path for toll gate detection
      const routePath = result.routes[0].overview_path;

      // Find toll gates on this route
      currentTollGates = findTollGatesOnRoute(routePath, TOLL_GATES, 5);

      // Update map stats
      updateMapStats(result);

      // Show toll gates on map
      displayTollGatesOnMap(currentTollGates);

      // Calculate and display toll costs
      calculateTollCosts();

      // Show results section
      document.getElementById("results-section").style.display = "block";
      document.getElementById("confirmation-section").style.display = "none";

      // Scroll to results if on mobile
      if (window.innerWidth < 768) {
        document
          .getElementById("results-section")
          .scrollIntoView({ behavior: "smooth" });
      }
    } else {
      alert(
        "Could not calculate route. Please check your locations and try again."
      );
    }
  });
}

// Update vehicle class selection
function updateVehicleClass(vehicleClass) {
  selectedVehicleClass = vehicleClass;

  // Update UI
  document.querySelectorAll(".vehicle-option").forEach((option) => {
    option.classList.remove("active");
  });

  const selectedOption = document.querySelector(
    `.vehicle-option[data-class="${vehicleClass}"]`
  );
  if (selectedOption) {
    selectedOption.classList.add("active");
  }

  // Update selected vehicle display
  const vehicleInfo = VEHICLE_CLASSES[vehicleClass];
  document.getElementById("selected-vehicle").textContent = vehicleInfo.name;
}

// Calculate toll costs for current route
function calculateTollCosts() {
  if (!currentTollGates.length) {
    document.getElementById("toll-count").textContent = "0";
    document.getElementById("total-cost").textContent = "R0.00";
    document.getElementById("toll-gates-list").innerHTML =
      '<p class="no-tolls">No toll gates found on this route</p>';
    return;
  }

  let totalCost = 0;
  const tollList = document.getElementById("toll-gates-list");
  tollList.innerHTML = "";

  currentTollGates.forEach((gate) => {
    const cost = gate.prices[`class${selectedVehicleClass}`];
    totalCost += cost;

    const gateElement = document.createElement("div");
    gateElement.className = "toll-gate-item";
    gateElement.innerHTML = `
            <div class="gate-info">
                <h4>${gate.name}</h4>
                <p><i class="fas fa-road"></i> ${gate.road} • ${
      gate.province
    }</p>
            </div>
            <div class="gate-cost">${formatCurrency(cost)}</div>
        `;
    tollList.appendChild(gateElement);
  });

  // Update totals
  document.getElementById("toll-count").textContent = currentTollGates.length;
  document.getElementById("total-cost").textContent = formatCurrency(totalCost);
  document.getElementById(
    "toll-count-map"
  ).textContent = `${currentTollGates.length} tolls`;
}

// Display toll gates on map
function displayTollGatesOnMap(tollGates) {
  // Clear existing markers
  markers.forEach((marker) => marker.setMap(null));
  markers = [];

  // Add new markers
  tollGates.forEach((gate) => {
    const marker = new google.maps.Marker({
      position: { lat: gate.lat, lng: gate.lng },
      map: map,
      title: gate.name,
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 10,
        fillColor: "#e53e3e",
        fillOpacity: 1,
        strokeColor: "#ffffff",
        strokeWeight: 2,
      },
    });

    // Add info window
    const infoWindow = new google.maps.InfoWindow({
      content: `
                <div class="map-info-window">
                    <h3>${gate.name}</h3>
                    <p><strong>Road:</strong> ${gate.road}</p>
                    <p><strong>Prices:</strong></p>
                    <ul>
                        <li>Class 1: ${formatCurrency(gate.prices.class1)}</li>
                        <li>Class 2: ${formatCurrency(gate.prices.class2)}</li>
                        <li>Class 3: ${formatCurrency(gate.prices.class3)}</li>
                        <li>Class 4: ${formatCurrency(gate.prices.class4)}</li>
                    </ul>
                </div>
            `,
    });

    marker.addListener("click", () => {
      infoWindow.open(map, marker);
    });

    markers.push(marker);
  });
}

// Update map statistics
function updateMapStats(routeResult) {
  const route = routeResult.routes[0];
  const leg = route.legs[0];

  document.getElementById("distance").textContent = leg.distance.text;
  document.getElementById("duration").textContent = leg.duration.text;
}

// Lock the trip and generate trip code
function lockTrip() {
  const start = document.getElementById("start").value;
  const destination = document.getElementById("destination").value;

  if (!currentRoute || !currentTollGates.length) {
    alert("Please calculate a route with toll gates first");
    return;
  }

  // Calculate total cost
  let totalCost = 0;
  currentTollGates.forEach((gate) => {
    totalCost += gate.prices[`class${selectedVehicleClass}`];
  });

  // Create trip snapshot
  const routePath = currentRoute.routes[0].overview_path;
  const tripSnapshot = createTripSnapshot(
    start,
    destination,
    routePath,
    currentTollGates,
    selectedVehicleClass,
    totalCost
  );

  // Generate trip code
  const tripCode = generateTripCode(
    start,
    destination,
    selectedVehicleClass,
    totalCost,
    tripSnapshot.timestamp
  );

  // Save to localStorage
  saveTripToStorage(tripSnapshot);

  // Update confirmation UI
  document.getElementById(
    "locked-route"
  ).textContent = `${start} → ${destination}`;
  document.getElementById("locked-vehicle").textContent =
    VEHICLE_CLASSES[selectedVehicleClass].name;
  document.getElementById("locked-gates").textContent = `${
    currentTollGates.length
  } gate${currentTollGates.length !== 1 ? "s" : ""}`;
  document.getElementById("locked-cost").textContent =
    formatCurrency(totalCost);
  document.getElementById("trip-code").textContent = tripCode;

  // Generate QR code
  generateQRCode(tripCode, "qr-container");

  // Switch to confirmation view
  document.getElementById("results-section").style.display = "none";
  document.getElementById("confirmation-section").style.display = "block";
}

// Reset the trip planner
function resetTrip() {
  // Clear route
  directionsRenderer.setDirections({ routes: [] });

  // Clear markers
  markers.forEach((marker) => marker.setMap(null));
  markers = [];

  // Reset inputs
  document.getElementById("start").value = "";
  document.getElementById("destination").value = "Pretoria";

  // Reset results
  document.getElementById("results-section").style.display = "none";
  document.getElementById("confirmation-section").style.display = "none";

  // Reset map
  map.setCenter({ lat: -28.4793, lng: 24.6727 });
  map.setZoom(6);

  // Reset stats
  document.getElementById("distance").textContent = "0 km";
  document.getElementById("duration").textContent = "0 min";
  document.getElementById("toll-count-map").textContent = "0 tolls";

  currentRoute = null;
  currentTollGates = [];
}

// Show planning view (from confirmation)
function showPlanningView() {
  document.getElementById("confirmation-section").style.display = "none";
  document.getElementById("results-section").style.display = "block";
}

// Load saved trips from localStorage
function loadSavedTrips() {
  const trips = loadTripsFromStorage();
  // Could display these in a history panel
  console.log("Loaded trips:", trips.length);
}

// Add custom styles for map info windows
const style = document.createElement("style");
style.textContent = `
    .map-info-window {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        padding: 10px;
        max-width: 250px;
    }
    
    .map-info-window h3 {
        margin: 0 0 10px 0;
        color: #2c3e50;
        font-size: 14px;
    }
    
    .map-info-window p {
        margin: 5px 0;
        font-size: 12px;
        color: #4a5568;
    }
    
    .map-info-window ul {
        margin: 5px 0;
        padding-left: 15px;
    }
    
    .map-info-window li {
        font-size: 11px;
        color: #718096;
    }
    
    .no-tolls {
        text-align: center;
        padding: 30px;
        color: #718096;
        font-style: italic;
    }
`;
document.head.appendChild(style);
