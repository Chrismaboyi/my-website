// Static toll gate database for South Africa (demo purposes)
// Prices are in South African Rand (ZAR)

const TOLL_GATES = [
  {
    id: "TG001",
    name: "N1 Highway - Diamond Hill Toll",
    lat: -25.85,
    lng: 28.15,
    road: "N1",
    province: "Gauteng",
    prices: {
      class1: 23.5, // Light vehicles
      class2: 47.0, // Medium vehicles
      class3: 94.0, // Heavy vehicles
      class4: 141.0, // Extra heavy vehicles
    },
  },
  {
    id: "TG002",
    name: "N1 Highway - Grasmere Toll",
    lat: -26.35,
    lng: 27.9,
    road: "N1",
    province: "Gauteng",
    prices: {
      class1: 18.0,
      class2: 36.0,
      class3: 72.0,
      class4: 108.0,
    },
  },
  {
    id: "TG003",
    name: "N1 Highway - Huguenot Tunnel",
    lat: -33.9,
    lng: 19.1,
    road: "N1",
    province: "Western Cape",
    prices: {
      class1: 45.0,
      class2: 90.0,
      class3: 180.0,
      class4: 270.0,
    },
  },
  {
    id: "TG004",
    name: "N3 Highway - Wilge Toll",
    lat: -27.2,
    lng: 28.4,
    road: "N3",
    province: "Free State",
    prices: {
      class1: 32.0,
      class2: 64.0,
      class3: 128.0,
      class4: 192.0,
    },
  },
  {
    id: "TG005",
    name: "N3 Highway - Tugela Toll",
    lat: -28.75,
    lng: 29.85,
    road: "N3",
    province: "KwaZulu-Natal",
    prices: {
      class1: 28.5,
      class2: 57.0,
      class3: 114.0,
      class4: 171.0,
    },
  },
  {
    id: "TG006",
    name: "N4 Highway - Machado Toll",
    lat: -25.65,
    lng: 28.25,
    road: "N4",
    province: "Gauteng",
    prices: {
      class1: 22.0,
      class2: 44.0,
      class3: 88.0,
      class4: 132.0,
    },
  },
  {
    id: "TG007",
    name: "N4 Highway - Middelburg Toll",
    lat: -25.8,
    lng: 29.45,
    road: "N4",
    province: "Mpumalanga",
    prices: {
      class1: 19.5,
      class2: 39.0,
      class3: 78.0,
      class4: 117.0,
    },
  },
  {
    id: "TG008",
    name: "N2 Highway - Mtunzini Toll",
    lat: -28.95,
    lng: 31.75,
    road: "N2",
    province: "KwaZulu-Natal",
    prices: {
      class1: 21.0,
      class2: 42.0,
      class3: 84.0,
      class4: 126.0,
    },
  },
  {
    id: "TG009",
    name: "N2 Highway - Swartkops Toll",
    lat: -33.85,
    lng: 25.6,
    road: "N2",
    province: "Eastern Cape",
    prices: {
      class1: 16.5,
      class2: 33.0,
      class3: 66.0,
      class4: 99.0,
    },
  },
  {
    id: "TG010",
    name: "N12 Highway - Potchefstroom Toll",
    lat: -26.7,
    lng: 27.1,
    road: "N12",
    province: "North West",
    prices: {
      class1: 17.5,
      class2: 35.0,
      class3: 70.0,
      class4: 105.0,
    },
  },
  {
    id: "TG011",
    name: "R21 Highway - Kempton Park Toll",
    lat: -26.1,
    lng: 28.25,
    road: "R21",
    province: "Gauteng",
    prices: {
      class1: 12.5,
      class2: 25.0,
      class3: 50.0,
      class4: 75.0,
    },
  },
  {
    id: "TG012",
    name: "N14 Highway - Krugersdorp Toll",
    lat: -26.1,
    lng: 27.8,
    road: "N14",
    province: "Gauteng",
    prices: {
      class1: 14.0,
      class2: 28.0,
      class3: 56.0,
      class4: 84.0,
    },
  },
];

// Vehicle class definitions
const VEHICLE_CLASSES = {
  1: {
    name: "Light Vehicle",
    icon: "fas fa-car",
    description: "Cars, SUVs, Bakkies",
  },
  2: {
    name: "Minibus / Medium",
    icon: "fas fa-shuttle-van",
    description: "Minibuses, LDVs",
  },
  3: {
    name: "Heavy Vehicle",
    icon: "fas fa-truck",
    description: "Trucks, Buses",
  },
  4: {
    name: "Extra Heavy",
    icon: "fas fa-trailer",
    description: "Articulated vehicles",
  },
};

// South African cities for autocomplete
const SA_CITIES = [
  "Johannesburg",
  "Pretoria",
  "Cape Town",
  "Durban",
  "Port Elizabeth",
  "Bloemfontein",
  "East London",
  "Pietermaritzburg",
  "Nelspruit",
  "Polokwane",
  "Kimberley",
  "Rustenburg",
  "Welkom",
  "Potchefstroom",
  "George",
  "Midrand",
  "Centurion",
  "Sandton",
  "Randburg",
  "Roodepoort",
];
