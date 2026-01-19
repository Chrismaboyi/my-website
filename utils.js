// Utility functions for the Toll Trip Planner

// Calculate distance between two points (Haversine formula)
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in kilometers
}

// Find toll gates near a route
function findTollGatesOnRoute(routePath, tollGates, maxDistanceKm = 5) {
  const gatesOnRoute = [];

  tollGates.forEach((gate) => {
    // Find the closest point on the route to this toll gate
    let minDistance = Infinity;

    for (let i = 0; i < routePath.length - 1; i++) {
      const point1 = routePath[i];
      const point2 = routePath[i + 1];

      // Calculate distance from gate to line segment
      const distance = pointToLineDistance(
        gate.lat,
        gate.lng,
        point1.lat(),
        point1.lng(),
        point2.lat(),
        point2.lng()
      );

      if (distance < minDistance) {
        minDistance = distance;
      }
    }

    // If gate is within threshold distance, add it to results
    if (minDistance <= maxDistanceKm) {
      gatesOnRoute.push({
        ...gate,
        distanceFromRoute: minDistance,
      });
    }
  });

  // Sort by position along route (simple approximation)
  return gatesOnRoute.sort((a, b) => {
    const startPoint = routePath[0];
    const distA = calculateDistance(
      startPoint.lat(),
      startPoint.lng(),
      a.lat,
      a.lng
    );
    const distB = calculateDistance(
      startPoint.lat(),
      startPoint.lng(),
      b.lat,
      b.lng
    );
    return distA - distB;
  });
}

// Calculate distance from point to line segment
function pointToLineDistance(px, py, x1, y1, x2, y2) {
  const A = px - x1;
  const B = py - y1;
  const C = x2 - x1;
  const D = y2 - y1;

  const dot = A * C + B * D;
  const lenSq = C * C + D * D;
  let param = -1;

  if (lenSq !== 0) {
    param = dot / lenSq;
  }

  let xx, yy;

  if (param < 0) {
    xx = x1;
    yy = y1;
  } else if (param > 1) {
    xx = x2;
    yy = y2;
  } else {
    xx = x1 + param * C;
    yy = y1 + param * D;
  }

  const dx = px - xx;
  const dy = py - yy;

  // Convert to kilometers (approximate)
  return Math.sqrt(dx * dx + dy * dy) * 111; // 1 degree ≈ 111km
}

// Generate unique trip code
function generateTripCode(
  start,
  destination,
  vehicleClass,
  totalCost,
  timestamp
) {
  // Create a hash from trip data
  const data = `${start}-${destination}-${vehicleClass}-${totalCost}-${timestamp}`;
  let hash = 0;

  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }

  // Convert to positive hex string
  const hex = Math.abs(hash).toString(16).toUpperCase().substring(0, 6);

  // Get city codes
  const startCode = start.substring(0, 3).toUpperCase();
  const destCode = destination.substring(0, 3).toUpperCase();

  return `TP-${startCode}${destCode}-${hex}`;
}

// Generate a checksum for data validation
function generateChecksum(data) {
  let checksum = 0;
  const str = JSON.stringify(data);

  for (let i = 0; i < str.length; i++) {
    checksum = (checksum + str.charCodeAt(i) * (i + 1)) % 256;
  }

  return checksum.toString(16).padStart(2, "0").toUpperCase();
}

// Format currency (South African Rand)
function formatCurrency(amount) {
  return "R" + amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, "$&,");
}

// Create trip snapshot object
function createTripSnapshot(
  start,
  destination,
  routePolyline,
  tollGates,
  vehicleClass,
  totalCost
) {
  return {
    id: Date.now().toString(36) + Math.random().toString(36).substr(2),
    start: start,
    destination: destination,
    routeHash: btoa(JSON.stringify(routePolyline)).substring(0, 20),
    tollGateIds: tollGates.map((gate) => gate.id),
    vehicleClass: vehicleClass,
    vehicleClassName: VEHICLE_CLASSES[vehicleClass].name,
    totalCost: totalCost,
    timestamp: new Date().toISOString(),
    lockedAt: Date.now(),
    checksum: generateChecksum({
      start,
      destination,
      tollGates: tollGates.map((g) => g.id),
      vehicleClass,
      totalCost,
    }),
  };
}

// Save trip to localStorage
function saveTripToStorage(tripSnapshot) {
  const trips = JSON.parse(localStorage.getItem("lockedTrips") || "[]");
  trips.push(tripSnapshot);
  localStorage.setItem("lockedTrips", JSON.stringify(trips));
  return tripSnapshot;
}

// Load trips from localStorage
function loadTripsFromStorage() {
  return JSON.parse(localStorage.getItem("lockedTrips") || "[]");
}

// Generate QR code for trip
function generateQRCode(tripCode, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = "";

  QRCode.toCanvas(
    container,
    tripCode,
    {
      width: 200,
      height: 200,
      color: {
        dark: "#2c3e50",
        light: "#ffffff",
      },
    },
    function (error) {
      if (error) {
        console.error("QR Code generation error:", error);
        container.innerHTML = "<p>QR Code unavailable</p>";
      }
    }
  );
}

// Copy text to clipboard
function copyToClipboard(text) {
  navigator.clipboard
    .writeText(text)
    .then(() => {
      // Show success message (you could add a toast notification here)
      alert("Trip code copied to clipboard!");
    })
    .catch((err) => {
      console.error("Failed to copy:", err);
      alert("Failed to copy code. Please copy it manually.");
    });
}
