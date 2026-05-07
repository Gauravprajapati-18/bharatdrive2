export interface Vehicle {
  id: string;
  name: string;
  brand: string;
  type: 'SUV' | 'Sedan' | 'Hatchback' | 'Luxury' | 'EV' | 'Bike' | 'Scooter' | 'Truck' | 'Van' | 'Pickup' | 'Auto';
  transmission: 'Manual' | 'Automatic';
  fuelType: 'Petrol' | 'Diesel' | 'EV' | 'CNG';
  seatingCapacity: number;
  pricePerDay: number;
  securityDeposit: number;
  rating: number;
  reviewsCount: number;
  images: string[];
  location: string;
  available: boolean;
  specs: {
    mileage: string;
    engine: string;
    bootSpace: string;
    airbags: number;
  };
  ownerName: string;
  fuelPolicy: string;
  terms: string[];
  reviews: {
    id: string;
    userName: string;
    rating: number;
    date: string;
    comment: string;
  }[];
}

export interface Booking {
  id: string;
  vehicleId: string;
  vehicleName: string;
  vehicleImage: string;
  city: string;
  pickupDate: string;
  dropDate: string;
  pickupTime: string;
  dropTime: string;
  totalDays: number;
  amountPaid: number;
  securityDeposit: number;
  status: 'Pending Verification' | 'Active' | 'Completed' | 'Cancelled';
  paymentMethod: string;
  paymentStatus: 'Paid' | 'Refunded' | 'Pending';
  customerName: string;
  customerDL: string;
  driverAssigned?: {
    name: string;
    phone: string;
    rating: number;
    avatar: string;
    lat: number;
    lng: number;
    status: 'Arriving' | 'At Pickup' | 'In Transit' | 'Completed';
  };
  trackingStatus?: {
    currentAddress: string;
    speed: number;
    fuelPercent: number;
    eta: string;
  };
}

export interface Coupon {
  code: string;
  discountType: 'Percentage' | 'Fixed';
  value: number;
  minBookingValue: number;
  description: string;
}

export interface Dispute {
  id: string;
  bookingId: string;
  customerName: string;
  carName: string;
  issueType: 'Vehicle Damage' | 'Wrong Fuel' | 'Late Return Delay' | 'Security Deposit Refund' | 'Other';
  description: string;
  status: 'Open' | 'Under Investigation' | 'Resolved';
  date: string;
}

export const CITIES = [
  'Delhi NCR',
  'Mumbai',
  'Bengaluru',
  'Pune',
  'Hyderabad',
  'Chennai',
  'Goa',
  'Kolkata'
];

export const COUPONS: Coupon[] = [
  { code: 'BHARAT500', discountType: 'Fixed', value: 500, minBookingValue: 2500, description: 'Flat ₹500 off on bookings above ₹2,500' },
  { code: 'DRIVESAFE', discountType: 'Percentage', value: 10, minBookingValue: 1500, description: '10% off for safe driver pledge up to ₹1,000' },
  { code: 'EVINDIA', discountType: 'Percentage', value: 15, minBookingValue: 2000, description: '15% special discount on electric vehicles' },
  { code: 'FREEWELCOME', discountType: 'Fixed', value: 300, minBookingValue: 1000, description: 'Welcome coupon for your first self-drive trip' }
];

export const INITIAL_VEHICLES: Vehicle[] = [
  {
    id: 'car-1',
    name: 'Thar 4x4',
    brand: 'Mahindra',
    type: 'SUV',
    transmission: 'Automatic',
    fuelType: 'Diesel',
    seatingCapacity: 4,
    pricePerDay: 3600,
    securityDeposit: 5000,
    rating: 4.9,
    reviewsCount: 142,
    images: [
      'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=800'
    ],
    location: 'Goa',
    available: true,
    specs: {
      mileage: '12 kmpl',
      engine: '2184 cc mHawk',
      bootSpace: '150 Litres',
      airbags: 2
    },
    ownerName: 'Deccan Odyssey Fleets',
    fuelPolicy: 'Full-to-Full fuel policy. Return car with equal fuel.',
    terms: [
      'Min age 21 years with valid DL',
      'Speed limit of 110 km/hr capped by RTO',
      'Security deposit refundable within 24 hours of return',
      'No state border crossing permits included'
    ],
    reviews: [
      { id: 'rev-1', userName: 'Rajesh Kumar', rating: 5, date: '12 May 2026', comment: 'Absolute beast on the Goa sands! The automatic diesel version is so smooth.' },
      { id: 'rev-2', userName: 'Ananya Sharma', rating: 4, date: '28 Apr 2026', comment: 'Great car condition, fully cleaned. Perfect road presence.' }
    ]
  },
  {
    id: 'car-2',
    name: 'Nexon EV Max',
    brand: 'Tata',
    type: 'EV',
    transmission: 'Automatic',
    fuelType: 'EV',
    seatingCapacity: 5,
    pricePerDay: 2800,
    securityDeposit: 3000,
    rating: 4.8,
    reviewsCount: 96,
    images: [
      'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&q=80&w=800'
    ],
    location: 'Bengaluru',
    available: true,
    specs: {
      mileage: '437 km range',
      engine: '105 kW Electric Motor',
      bootSpace: '350 Litres',
      airbags: 6
    },
    ownerName: 'GreenWheels India',
    fuelPolicy: 'Receive at 85%+ state of charge, return with at least 15% charge.',
    terms: [
      'Min age 18 years with original DL',
      'FASTag preloaded with toll auto-debit',
      'Charging accessories and cables are placed in trunk. Do not lose them.'
    ],
    reviews: [
      { id: 'rev-3', userName: 'Sriram Iyer', rating: 5, date: '04 May 2026', comment: 'Incredible savings in Bangalore traffic! Zero noise, fast charging works everywhere.' }
    ]
  },
  {
    id: 'car-3',
    name: 'Innova Crysta',
    brand: 'Toyota',
    type: 'SUV',
    transmission: 'Automatic',
    fuelType: 'Diesel',
    seatingCapacity: 7,
    pricePerDay: 4800,
    securityDeposit: 6000,
    rating: 4.9,
    reviewsCount: 310,
    images: [
      'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&q=80&w=800'
    ],
    location: 'Mumbai',
    available: true,
    specs: {
      mileage: '14 kmpl',
      engine: '2393 cc Diesel',
      bootSpace: '300 Litres (seats folded)',
      airbags: 7
    },
    ownerName: 'Royal Travels Chauffeur Co',
    fuelPolicy: 'Return with equivalent fuel level.',
    terms: [
      'Perfect family car',
      'Chauffeur-driven optional addon available at ₹1,000/day extra',
      'No luggage allowed on roof racks unless specified'
    ],
    reviews: [
      { id: 'rev-4', userName: 'Vikram Singh', rating: 5, date: '10 May 2026', comment: 'Extremely comfortable for my family trip to Lonavala. The captain seats are the best.' }
    ]
  },
  {
    id: 'car-4',
    name: 'Creta',
    brand: 'Hyundai',
    type: 'SUV',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seatingCapacity: 5,
    pricePerDay: 2900,
    securityDeposit: 4000,
    rating: 4.7,
    reviewsCount: 185,
    images: [
      'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=800'
    ],
    location: 'Delhi NCR',
    available: true,
    specs: {
      mileage: '16.8 kmpl',
      engine: '1497 cc Kappa Petrol',
      bootSpace: '433 Litres',
      airbags: 6
    },
    ownerName: 'Apex SelfDrive',
    fuelPolicy: 'Full-to-Full fuel policy.',
    terms: [
      'Clean car guaranteed',
      'Pre-installed GPS for safety monitoring',
      'No smoking inside the vehicle. Fine of ₹2,500 applies.'
    ],
    reviews: [
      { id: 'rev-5', userName: 'Rohit Verma', rating: 4.5, date: '15 Apr 2026', comment: 'Panoramic sunroof was amazing. Perfect city ride.' }
    ]
  },
  {
    id: 'car-5',
    name: 'City i-VTEC',
    brand: 'Honda',
    type: 'Sedan',
    transmission: 'Manual',
    fuelType: 'Petrol',
    seatingCapacity: 5,
    pricePerDay: 2400,
    securityDeposit: 3500,
    rating: 4.6,
    reviewsCount: 88,
    images: [
      'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&q=80&w=800'
    ],
    location: 'Pune',
    available: true,
    specs: {
      mileage: '17.4 kmpl',
      engine: '1498 cc i-VTEC',
      bootSpace: '506 Litres',
      airbags: 4
    },
    ownerName: 'SpeedWay Rental Pune',
    fuelPolicy: 'Full-to-Full fuel policy.',
    terms: [
      'Original driving license required',
      'Over-speeding alerts trigger at 100 km/h',
      'Pets allowed with prior notification'
    ],
    reviews: []
  },
  {
    id: 'car-6',
    name: 'Swift VXI',
    brand: 'Maruti Suzuki',
    type: 'Hatchback',
    transmission: 'Manual',
    fuelType: 'Petrol',
    seatingCapacity: 5,
    pricePerDay: 1400,
    securityDeposit: 2000,
    rating: 4.5,
    reviewsCount: 215,
    images: [
      'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80&w=800'
    ],
    location: 'Pune',
    available: true,
    specs: {
      mileage: '22.3 kmpl',
      engine: '1197 cc DualJet',
      bootSpace: '268 Litres',
      airbags: 2
    },
    ownerName: 'SpeedWay Rental Pune',
    fuelPolicy: 'Full-to-Full policy.',
    terms: [
      'Extremely economical and easy to park',
      'Excellent for Pune traffic and Sinhagad fort trip',
      'Refundable security deposit returned via UPI instantly'
    ],
    reviews: []
  },
  {
    id: 'car-7',
    name: '3 Series Gran Limousine',
    brand: 'BMW',
    type: 'Luxury',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seatingCapacity: 5,
    pricePerDay: 9500,
    securityDeposit: 15000,
    rating: 5.0,
    reviewsCount: 32,
    images: [
      'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&q=80&w=800'
    ],
    location: 'Mumbai',
    available: true,
    specs: {
      mileage: '15.3 kmpl',
      engine: '1998 cc TwinPower Turbo',
      bootSpace: '480 Litres',
      airbags: 8
    },
    ownerName: 'Elite Luxury Car Club',
    fuelPolicy: 'Full tank Petrol (95 Octane) is given. Return filled with Premium Petrol.',
    terms: [
      'Minimum user age must be 25 years',
      'Two valid Govt IDs and physical original passport/DL copy required',
      'Chauffeur optionally provided at ₹1,500 per day for safe driving.'
    ],
    reviews: [
      { id: 'rev-6', userName: 'Varun Grover', rating: 5, date: '21 Mar 2026', comment: 'Rented for our wedding anniversary. Pure luxury and impeccable condition!' }
    ]
  },
  {
    id: 'car-8',
    name: 'XUV700 AX7',
    brand: 'Mahindra',
    type: 'SUV',
    transmission: 'Automatic',
    fuelType: 'Diesel',
    seatingCapacity: 7,
    pricePerDay: 4200,
    securityDeposit: 5000,
    rating: 4.8,
    reviewsCount: 114,
    images: [
      'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&q=80&w=800'
    ],
    location: 'Delhi NCR',
    available: true,
    specs: {
      mileage: '15.1 kmpl',
      engine: '2184 cc mHawk Turbo',
      bootSpace: '240 Litres (all seats up)',
      airbags: 7
    },
    ownerName: 'Apex SelfDrive',
    fuelPolicy: 'Full-to-Full policy.',
    terms: [
      'ADAS safety feature pre-activated',
      'Speed warning system enabled',
      'No state tax included for out-of-NCR driving'
    ],
    reviews: []
  },
  {
    id: 'bike-1',
    name: 'Classic 350',
    brand: 'Royal Enfield',
    type: 'Bike',
    transmission: 'Manual',
    fuelType: 'Petrol',
    seatingCapacity: 2,
    pricePerDay: 900,
    securityDeposit: 1500,
    rating: 4.8,
    reviewsCount: 188,
    images: [
      'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&q=80&w=800'
    ],
    location: 'Goa',
    available: true,
    specs: {
      mileage: '35 kmpl',
      engine: '349 cc J-series',
      bootSpace: 'Side pannier optional',
      airbags: 0
    },
    ownerName: 'Konkan Moto Rentals',
    fuelPolicy: 'Full-to-Full fuel policy. Helmet included for rider and pillion.',
    terms: [
      'Two-wheeler license required',
      'Helmet must be worn by rider and pillion',
      'Beach sand riding is not allowed'
    ],
    reviews: [
      { id: 'rev-bike-1', userName: 'Neha Rao', rating: 5, date: '17 May 2026', comment: 'Perfect bike for Goa roads. Pickup was quick and helmet quality was good.' }
    ]
  },
  {
    id: 'scooter-1',
    name: 'Activa 6G',
    brand: 'Honda',
    type: 'Scooter',
    transmission: 'Automatic',
    fuelType: 'Petrol',
    seatingCapacity: 2,
    pricePerDay: 450,
    securityDeposit: 1000,
    rating: 4.6,
    reviewsCount: 241,
    images: [
      'https://images.unsplash.com/photo-1612305865136-4d5c6f5a11f4?auto=format&fit=crop&q=80&w=800'
    ],
    location: 'Chennai',
    available: true,
    specs: {
      mileage: '48 kmpl',
      engine: '109.5 cc BS6',
      bootSpace: '18 Litres under-seat',
      airbags: 0
    },
    ownerName: 'Marina City Wheels',
    fuelPolicy: 'Return with the same fuel level as pickup.',
    terms: [
      'Helmet included with rental',
      'City riding only unless approved by host',
      'Late return after 30 minutes is billed hourly'
    ],
    reviews: []
  },
  {
    id: 'truck-1',
    name: 'Ultra 1918',
    brand: 'Tata',
    type: 'Truck',
    transmission: 'Manual',
    fuelType: 'Diesel',
    seatingCapacity: 3,
    pricePerDay: 7200,
    securityDeposit: 12000,
    rating: 4.7,
    reviewsCount: 56,
    images: [
      'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&q=80&w=800'
    ],
    location: 'Delhi NCR',
    available: true,
    specs: {
      mileage: '7.5 kmpl loaded',
      engine: '5005 cc Diesel',
      bootSpace: '18 ft cargo deck',
      airbags: 0
    },
    ownerName: 'North India Logistics Fleet',
    fuelPolicy: 'Diesel full-to-full policy. Toll and weighbridge charges extra.',
    terms: [
      'Commercial driving license required',
      'Load limit must not exceed declared payload',
      'Interstate permit support available on request'
    ],
    reviews: []
  },
  {
    id: 'van-1',
    name: 'Traveller 12 Seater',
    brand: 'Force',
    type: 'Van',
    transmission: 'Manual',
    fuelType: 'Diesel',
    seatingCapacity: 12,
    pricePerDay: 6200,
    securityDeposit: 9000,
    rating: 4.8,
    reviewsCount: 83,
    images: [
      'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=800'
    ],
    location: 'Hyderabad',
    available: true,
    specs: {
      mileage: '11 kmpl',
      engine: '2596 cc Diesel',
      bootSpace: 'Rear luggage bay',
      airbags: 0
    },
    ownerName: 'Deccan Group Transport',
    fuelPolicy: 'Return with equivalent fuel level. Driver addon recommended.',
    terms: [
      'Tourist permit enabled',
      'Best for family and corporate group travel',
      'Driver allowance separate for overnight trips'
    ],
    reviews: []
  },
  {
    id: 'pickup-1',
    name: 'Bolero Pik-Up ExtraLong',
    brand: 'Mahindra',
    type: 'Pickup',
    transmission: 'Manual',
    fuelType: 'Diesel',
    seatingCapacity: 2,
    pricePerDay: 3800,
    securityDeposit: 6000,
    rating: 4.5,
    reviewsCount: 71,
    images: [
      'https://images.unsplash.com/photo-1591768793355-74d04bb6608f?auto=format&fit=crop&q=80&w=800'
    ],
    location: 'Pune',
    available: true,
    specs: {
      mileage: '14 kmpl',
      engine: '2523 cc m2DiCR',
      bootSpace: '9 ft cargo bed',
      airbags: 0
    },
    ownerName: 'Pune Goods Mobility',
    fuelPolicy: 'Full-to-Full diesel policy.',
    terms: [
      'Commercial goods declaration required',
      'No hazardous cargo permitted',
      'Daily kilometer cap applies after 250 km'
    ],
    reviews: []
  },
  {
    id: 'auto-1',
    name: 'Compact Auto Rickshaw',
    brand: 'Bajaj',
    type: 'Auto',
    transmission: 'Manual',
    fuelType: 'CNG',
    seatingCapacity: 3,
    pricePerDay: 700,
    securityDeposit: 1200,
    rating: 4.4,
    reviewsCount: 39,
    images: [
      'https://images.unsplash.com/photo-1596770842515-1b6a61bb5e4f?auto=format&fit=crop&q=80&w=800'
    ],
    location: 'Kolkata',
    available: true,
    specs: {
      mileage: '30 km/kg CNG',
      engine: '236 cc DTS-i',
      bootSpace: 'Small rear luggage shelf',
      airbags: 0
    },
    ownerName: 'Kolkata Local Mobility Co',
    fuelPolicy: 'Return with equivalent CNG level.',
    terms: [
      'Local city route rental only',
      'Commercial badge required for public rides',
      'Best for short-distance local movement'
    ],
    reviews: []
  },
  {
    id: 'ev-scooter-1',
    name: 'S1 Pro',
    brand: 'Ola Electric',
    type: 'Scooter',
    transmission: 'Automatic',
    fuelType: 'EV',
    seatingCapacity: 2,
    pricePerDay: 650,
    securityDeposit: 1500,
    rating: 4.7,
    reviewsCount: 129,
    images: [
      'https://images.unsplash.com/photo-1623070137921-088e3fca0d6f?auto=format&fit=crop&q=80&w=800'
    ],
    location: 'Bengaluru',
    available: true,
    specs: {
      mileage: '181 km range',
      engine: '8.5 kW Electric Motor',
      bootSpace: '36 Litres under-seat',
      airbags: 0
    },
    ownerName: 'GreenWheels India',
    fuelPolicy: 'Return with minimum 20% battery charge.',
    terms: [
      'Portable charger included',
      'City commute package',
      'Battery abuse and waterlogging damage not covered'
    ],
    reviews: []
  }
];

export const MOCK_REVIEWS = [
  { id: '1', car: 'Thar 4x4', user: 'Amit Patel', rating: 5, text: 'Awesome experience renting this Thar in Goa. Fast pick up.', date: 'May 14, 2026' },
  { id: '2', car: 'Nexon EV Max', user: 'Divya R.', rating: 5, text: 'Cleanest EV, hassle-free charging, saved a lot of money in Bengaluru!', date: 'May 10, 2026' },
  { id: '3', car: 'Innova Crysta', user: 'Harish Nair', rating: 4, text: 'Superb chauffeur service. Very polite driver who guided us well.', date: 'May 08, 2026' }
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'BND-9281',
    vehicleId: 'car-1',
    vehicleName: 'Mahindra Thar 4x4',
    vehicleImage: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=800',
    city: 'Goa',
    pickupDate: '2026-05-20',
    dropDate: '2026-05-23',
    pickupTime: '10:00 AM',
    dropTime: '10:00 AM',
    totalDays: 3,
    amountPaid: 10300,
    securityDeposit: 5000,
    status: 'Active',
    paymentMethod: 'UPI (GPay)',
    paymentStatus: 'Paid',
    customerName: 'Aman Deep Singh',
    customerDL: 'DL-1420210087452',
    driverAssigned: {
      name: 'Ramesh Sawant',
      phone: '+91 98765 43210',
      rating: 4.8,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
      lat: 15.4989,
      lng: 73.8278,
      status: 'In Transit'
    },
    trackingStatus: {
      currentAddress: 'Panaji Promenade, Near Casino Pride, Goa',
      speed: 45,
      fuelPercent: 80,
      eta: '12 mins to Drop point'
    }
  },
  {
    id: 'BND-4819',
    vehicleId: 'car-2',
    vehicleName: 'Tata Nexon EV Max',
    vehicleImage: 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&q=80&w=800',
    city: 'Bengaluru',
    pickupDate: '2026-06-01',
    dropDate: '2026-06-03',
    pickupTime: '09:00 AM',
    dropTime: '09:00 PM',
    totalDays: 2.5,
    amountPaid: 7000,
    securityDeposit: 3000,
    status: 'Pending Verification',
    paymentMethod: 'HDFC Credit Card',
    paymentStatus: 'Paid',
    customerName: 'Kavita Iyer',
    customerDL: 'KA-0320221094321',
  }
];

export const DRIVER_TRIPS = [
  {
    id: 'trip-101',
    customerName: 'Arjun Mehra',
    customerPhone: '+91 91234 56789',
    pickupAddress: 'Terminal 2, Mumbai International Airport',
    dropAddress: 'JW Marriott, Juhu, Mumbai',
    carName: 'Toyota Innova Crysta (MH-02-EE-4412)',
    time: 'Today, 04:30 PM',
    status: 'Assigned',
    earning: 1200,
    notes: 'Please pick up near Gate 4, carrying 3 suitcases.'
  },
  {
    id: 'trip-102',
    customerName: 'Priya Sharma',
    customerPhone: '+91 99887 76655',
    pickupAddress: 'Bandra West Shopping Complex',
    dropAddress: 'Hiranandani Gardens, Powai',
    carName: 'Honda City i-VTEC (MH-03-AA-9901)',
    time: 'Yesterday',
    status: 'Completed',
    earning: 850,
    notes: 'Silent passenger, safe navigation requested.'
  }
];

export const INITIAL_DISPUTES: Dispute[] = [
  {
    id: 'DSP-001',
    bookingId: 'BND-2281',
    customerName: 'Rahul Deshmukh',
    carName: 'Mahindra Thar 4x4',
    issueType: 'Security Deposit Refund',
    description: 'Booking ended 3 days ago. Car returned with full fuel and clean. Deposit of ₹5000 not yet credited back to UPI.',
    status: 'Under Investigation',
    date: '2026-05-15'
  },
  {
    id: 'DSP-002',
    bookingId: 'BND-1893',
    customerName: 'Suresh Raina',
    carName: 'Hyundai Creta',
    issueType: 'Vehicle Damage',
    description: 'Host claiming left scratch on bumper. Scratch was pre-existing, and I have photos uploaded in initial checkin.',
    status: 'Open',
    date: '2026-05-17'
  }
];
