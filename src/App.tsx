import React, { useState, useMemo, useEffect } from 'react';
import {
  Car,
  Search,
  Calendar,
  ShieldCheck,
  CreditCard,
  UserCheck,
  Coins,
  User,
  Plus,
  Tag,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Phone,
  Upload,
  Info,
  X,
  Sliders,
  Briefcase,
  Navigation,
  Layers,
  HelpCircle,
  FileText
} from 'lucide-react';
import {
  Vehicle,
  Booking,
  Coupon,
  Dispute,
  CITIES,
  COUPONS,
  INITIAL_VEHICLES,
  MOCK_REVIEWS,
  INITIAL_BOOKINGS,
  DRIVER_TRIPS,
  INITIAL_DISPUTES
} from './data/mockData';
import { triggerZipDownload } from './utils/zipExporter';

type Role = 'customer' | 'driver' | 'admin';
type VehicleType = 'SUV' | 'Sedan' | 'Hatchback' | 'Luxury' | 'EV' | 'Bike' | 'Scooter' | 'Truck' | 'Van' | 'Pickup' | 'Auto';

type AuthUser = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  createdAt: string;
};

type AuthSession = {
  token: string;
  userId: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
};

const USERS_STORAGE_KEY = 'bharatdrive_users_db';
const SESSION_STORAGE_KEY = 'bharatdrive_auth_session';

const ROLE_DASHBOARD_PATHS: Record<Role, string> = {
  customer: '/customer-dashboard',
  driver: '/driver-dashboard',
  admin: '/admin-dashboard'
};

const ROLE_LABELS: Record<Role, string> = {
  customer: 'Customer',
  driver: 'Driver',
  admin: 'Admin'
};

const VEHICLE_TYPES: VehicleType[] = ['SUV', 'EV', 'Sedan', 'Hatchback', 'Luxury', 'Bike', 'Scooter', 'Truck', 'Van', 'Pickup', 'Auto'];

const getStoredUsers = (): AuthUser[] => {
  try {
    return JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
};

const getStoredSession = (): AuthSession | null => {
  try {
    return JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) || 'null');
  } catch {
    return null;
  }
};

const getProtectedRouteRole = (path: string): Role | null => {
  if (path === ROLE_DASHBOARD_PATHS.customer) return 'customer';
  if (path === ROLE_DASHBOARD_PATHS.driver) return 'driver';
  if (path === ROLE_DASHBOARD_PATHS.admin) return 'admin';
  return null;
};

const createSessionToken = (email: string, role: Role) => {
  return btoa(`${email}:${role}:${Date.now()}:${Math.random().toString(36).slice(2)}`);
};

export default function App() {
  // Global Shared States for Prototype Demonstration
  const [vehicles, setVehicles] = useState<Vehicle[]>(INITIAL_VEHICLES);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [disputes, setDisputes] = useState<Dispute[]>(INITIAL_DISPUTES);
  const [coupons, setCoupons] = useState<Coupon[]>(COUPONS);
  const [notifications, setNotifications] = useState<{ id: string; title: string; body: string; type: 'info' | 'success' | 'warn'; time: string }[]>([
    { id: '1', title: 'Welcome to BHARATDRIVE!', body: 'Browse self-drive & chauffeur cars in top Indian cities. Flat discounts active!', type: 'success', time: 'Just now' },
    { id: '2', title: 'KYC Notice', body: 'Please upload a clear picture of your Driver License for quick approval.', type: 'info', time: '5 mins ago' }
  ]);

  // Local route and authentication state for role-based access control.
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname === '/' ? '/login' : window.location.pathname);
  const [authSession, setAuthSession] = useState<AuthSession | null>(() => getStoredSession());
  const [authError, setAuthError] = useState<string>('');
  const [authSuccess, setAuthSuccess] = useState<string>('');
  const [authName, setAuthName] = useState<string>('');
  const [authEmail, setAuthEmail] = useState<string>('');
  const [authPassword, setAuthPassword] = useState<string>('');
  const [authRole, setAuthRole] = useState<Role>('customer');

  // View Controls
  // Active Mode: customer, driver, fleet, admin
  const [activeMode, setActiveMode] = useState<'customer' | 'driver' | 'fleet' | 'admin'>('customer');

  // Customer sub-navigation tabs
  const [customerTab, setCustomerTab] = useState<'splash' | 'discover' | 'my-trips' | 'support' | 'profile'>('discover');

  // Interactive Booking flow memory state
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [searchCity, setSearchCity] = useState<string>('Delhi NCR');
  const [pickupDate, setPickupDate] = useState<string>('2026-05-24');
  const [dropDate, setDropDate] = useState<string>('2026-05-27');
  const [pickupTime, setPickupTime] = useState<string>('10:00 AM');
  const [dropTime, setDropTime] = useState<string>('10:00 AM');
  const [driverChauffeurSelected, setDriverChauffeurSelected] = useState<boolean>(false);
  
  // Document Upload state
  const [uploadedDLName, setUploadedDLName] = useState<string>('');
  const [uploadedIDName, setUploadedIDName] = useState<string>('');
  const [isUploadingDL, setIsUploadingDL] = useState<boolean>(false);
  const [isUploadingID, setIsUploadingID] = useState<boolean>(false);
  
  // Promo code state
  const [typedCoupon, setTypedCoupon] = useState<string>('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState<string>('');
  
  // Payment step state
  const [paymentMethod, setPaymentMethod] = useState<string>('upi');
  const [upiId, setUpiId] = useState<string>('user@okaxis');
  const [cardNumber, setCardNumber] = useState<string>('4315 8892 1045 6172');
  const [cardExpiry, setCardExpiry] = useState<string>('08/29');
  const [cardCvv, setCardCvv] = useState<string>('323');
  const [isPaying, setIsPaying] = useState<boolean>(false);
  const [justCompletedBooking, setJustCompletedBooking] = useState<Booking | null>(null);

  // Filter States for Vehicle search
  const [filterType, setFilterType] = useState<string>('All');
  const [filterTransmission, setFilterTransmission] = useState<string>('All');
  const [filterFuel, setFilterFuel] = useState<string>('All');
  const [priceRange, setPriceRange] = useState<number>(10000);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('rating');

  // Customer rating inputs
  const [newReviewCarId, setNewReviewCarId] = useState<string>('');
  const [newReviewText, setNewReviewText] = useState<string>('');
  const [newReviewRating, setNewReviewRating] = useState<number>(5);

  // Live Tracking Simulator Animation
  const [simulatedSpeed, setSimulatedSpeed] = useState<number>(42);
  const [simulatedFuel, setSimulatedFuel] = useState<number>(78);
  const [markerProgress, setMarkerProgress] = useState<number>(30); // % progress along interactive map road

  // Support ticket state
  const [supportMessage, setSupportMessage] = useState<string>('');
  const [supportTickets, setSupportTickets] = useState<{ id: string; issue: string; date: string; status: string }[]>([
    { id: 'TKT-041', issue: 'Toll plaza charges in Bangalore - FASTag refund status', date: '2026-05-18', status: 'Closed' }
  ]);

  // Driver App States
  const [driverTrips, setDriverTrips] = useState(DRIVER_TRIPS);
  const [driverStateMsg, setDriverStateMsg] = useState<string>('Waiting for pick-up time');

  // Fleet Owner States
  const [newCarName, setNewCarName] = useState('');
  const [newCarBrand, setNewCarBrand] = useState('Tata');
  const [newCarType, setNewCarType] = useState<VehicleType>('SUV');
  const [newCarTransmission, setNewCarTransmission] = useState<'Manual' | 'Automatic'>('Automatic');
  const [newCarFuel, setNewCarFuel] = useState<'Petrol' | 'Diesel' | 'EV' | 'CNG'>('Petrol');
  const [newCarSeats, setNewCarSeats] = useState(5);
  const [newCarPrice, setNewCarPrice] = useState(2500);
  const [newCarDeposit, setNewCarDeposit] = useState(3000);
  const [newCarCity, setNewCarCity] = useState('Delhi NCR');
  const [newCarMileage, setNewCarMileage] = useState('16 kmpl');
  const [newCarSuccessMsg, setNewCarSuccessMsg] = useState('');

  // Admin states
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponValue, setNewCouponValue] = useState(400);
  const [newCouponType, setNewCouponType] = useState<'Percentage' | 'Fixed'>('Fixed');
  const [newCouponMin, setNewCouponMin] = useState(2000);
  const [newCouponDesc, setNewCouponDesc] = useState('Special campaign discount');
  const [adminMsg, setAdminMsg] = useState('');

  // Alert dismiss helper
  const addNotification = (title: string, body: string, type: 'info' | 'success' | 'warn' = 'info') => {
    setNotifications(prev => [
      { id: Date.now().toString(), title, body, type, time: 'Just now' },
      ...prev
    ]);
  };

  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
  };

  const resetAuthForm = () => {
    setAuthError('');
    setAuthSuccess('');
    setAuthName('');
    setAuthEmail('');
    setAuthPassword('');
    setAuthRole('customer');
  };

  const startAuthSession = (user: AuthUser) => {
    const session: AuthSession = {
      token: createSessionToken(user.email, user.role),
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: new Date().toISOString()
    };
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    setAuthSession(session);
    setActiveMode(user.role);
    navigateTo(ROLE_DASHBOARD_PATHS[user.role]);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    const name = authName.trim();
    const email = authEmail.trim().toLowerCase();
    const password = authPassword.trim();

    if (!name || !email || !password) {
      setAuthError('Please fill name, email, password, and role.');
      return;
    }

    if (password.length < 6) {
      setAuthError('Password must be at least 6 characters for this secure session demo.');
      return;
    }

    const users = getStoredUsers();
    if (users.some(user => user.email.toLowerCase() === email)) {
      setAuthError('This email is already registered. Please login with the correct role.');
      return;
    }

    const newUser: AuthUser = {
      id: `usr-${Date.now()}`,
      name,
      email,
      password,
      role: authRole,
      createdAt: new Date().toISOString()
    };

    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([...users, newUser]));
    setAuthSuccess(`Registration successful as ${ROLE_LABELS[authRole]}. Redirecting to your dashboard...`);
    addNotification('Registration Complete', `${name} registered as ${ROLE_LABELS[authRole]}.`, 'success');
    startAuthSession(newUser);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    const email = authEmail.trim().toLowerCase();
    const password = authPassword.trim();
    const users = getStoredUsers();
    const user = users.find(item => item.email.toLowerCase() === email && item.password === password);

    if (!user) {
      setAuthError('Invalid email or password. Please check your credentials.');
      return;
    }

    if (user.role !== authRole) {
      setAuthError(`Role mismatch. This account is registered as ${ROLE_LABELS[user.role]}, not ${ROLE_LABELS[authRole]}.`);
      return;
    }

    setAuthSuccess(`Login verified. Redirecting to ${ROLE_LABELS[user.role]} dashboard...`);
    addNotification('Login Verified', `${user.name} authenticated as ${ROLE_LABELS[user.role]}.`, 'success');
    startAuthSession(user);
  };

  const handleLogout = () => {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    setAuthSession(null);
    resetAuthForm();
    navigateTo('/login');
    addNotification('Logged Out', 'Authentication session has been cleared.', 'info');
  };

  // Simulating vehicle tracking animation
  useEffect(() => {
    const interval = setInterval(() => {
      setMarkerProgress(prev => {
        const next = prev + 4;
        return next > 100 ? 5 : next;
      });
      setSimulatedSpeed(prev => {
        const delta = Math.floor(Math.random() * 15) - 7;
        const nextSpeed = prev + delta;
        return nextSpeed < 20 ? 30 : nextSpeed > 90 ? 75 : nextSpeed;
      });
      setSimulatedFuel(prev => {
        // Slow realistic fuel reduction
        const nextFuel = prev - 0.2;
        return nextFuel < 10 ? 80 : parseFloat(nextFuel.toFixed(1));
      });
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname === '/' ? '/login' : window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const protectedRole = getProtectedRouteRole(currentPath);
    if (protectedRole && authSession?.role === protectedRole) {
      setActiveMode(protectedRole);
    }
  }, [currentPath, authSession]);

  // Filter & Sort Logic for Cars
  const filteredVehicles = useMemo(() => {
    return vehicles.filter(car => {
      // City check
      if (searchCity && car.location.toLowerCase() !== searchCity.toLowerCase()) {
        return false;
      }
      // Type check
      if (filterType !== 'All' && car.type !== filterType) {
        return false;
      }
      // Transmission check
      if (filterTransmission !== 'All' && car.transmission !== filterTransmission) {
        return false;
      }
      // Fuel check
      if (filterFuel !== 'All' && car.fuelType !== filterFuel) {
        return false;
      }
      // Price limit check
      if (car.pricePerDay > priceRange) {
        return false;
      }
      // Search query text check (search in brand or name)
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return car.brand.toLowerCase().includes(query) || car.name.toLowerCase().includes(query);
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-low') {
        return a.pricePerDay - b.pricePerDay;
      }
      if (sortBy === 'price-high') {
        return b.pricePerDay - a.pricePerDay;
      }
      if (sortBy === 'rating') {
        return b.rating - a.rating;
      }
      return 0;
    });
  }, [vehicles, searchCity, filterType, filterTransmission, filterFuel, priceRange, searchQuery, sortBy]);

  // Calculate Total Days & Cost
  const totalDays = useMemo(() => {
    const d1 = new Date(pickupDate);
    const d2 = new Date(dropDate);
    const diffTime = Math.abs(d2.getTime() - d1.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 1;
  }, [pickupDate, dropDate]);

  const baseRentalCost = useMemo(() => {
    if (!selectedVehicle) return 0;
    return selectedVehicle.pricePerDay * totalDays;
  }, [selectedVehicle, totalDays]);

  const driverCost = useMemo(() => {
    return driverChauffeurSelected ? 1000 * totalDays : 0;
  }, [driverChauffeurSelected, totalDays]);

  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.discountType === 'Fixed') {
      return appliedCoupon.value;
    } else {
      return Math.round((baseRentalCost * appliedCoupon.value) / 100);
    }
  }, [appliedCoupon, baseRentalCost]);

  const finalTotal = useMemo(() => {
    if (!selectedVehicle) return 0;
    const total = baseRentalCost + driverCost + selectedVehicle.securityDeposit - discountAmount;
    return total > 0 ? total : 0;
  }, [selectedVehicle, baseRentalCost, driverCost, discountAmount]);

  // Actions
  const handleApplyCoupon = () => {
    setCouponError('');
    const code = typedCoupon.trim().toUpperCase();
    const found = coupons.find(c => c.code === code);
    if (!found) {
      setCouponError('Invalid coupon code!');
      setAppliedCoupon(null);
      return;
    }
    if (baseRentalCost < found.minBookingValue) {
      setCouponError(`Min booking value for this coupon is ₹${found.minBookingValue}`);
      setAppliedCoupon(null);
      return;
    }
    setAppliedCoupon(found);
    addNotification('Coupon Applied!', `You saved ₹${found.discountType === 'Fixed' ? found.value : found.value + '%'} using ${code}.`, 'success');
  };

  const handleDocumentUpload = (type: 'DL' | 'ID') => {
    if (type === 'DL') {
      setIsUploadingDL(true);
      setTimeout(() => {
        setUploadedDLName('DL_AMANDEEP_IN_8820.jpg');
        setIsUploadingDL(false);
        addNotification('Driving License Processed', 'OCR automatically extracted Name: Aman Deep Singh, Expiry: 2038.', 'success');
      }, 1000);
    } else {
      setIsUploadingID(true);
      setTimeout(() => {
        setUploadedIDName('AADHAAR_CARD_8812.png');
        setIsUploadingID(false);
        addNotification('Aadhaar Document Processed', 'Identity verified successfully.', 'success');
      }, 1000);
    }
  };

  const handleSimulatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicle) return;
    setIsPaying(true);

    setTimeout(() => {
      const newBooking: Booking = {
        id: `BND-${Math.floor(1000 + Math.random() * 9000)}`,
        vehicleId: selectedVehicle.id,
        vehicleName: `${selectedVehicle.brand} ${selectedVehicle.name}`,
        vehicleImage: selectedVehicle.images[0],
        city: searchCity,
        pickupDate,
        dropDate,
        pickupTime,
        dropTime,
        totalDays,
        amountPaid: finalTotal,
        securityDeposit: selectedVehicle.securityDeposit,
        status: 'Active',
        paymentMethod: paymentMethod === 'upi' ? `UPI (${upiId})` : 'Card ending in ' + cardNumber.slice(-4),
        paymentStatus: 'Paid',
        customerName: 'Aman Deep Singh',
        customerDL: uploadedDLName || 'DL-TEMP-100234',
        driverAssigned: {
          name: 'Vikram Chawla',
          phone: '+91 99912 34567',
          rating: 4.9,
          avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
          lat: 28.6139,
          lng: 77.2090,
          status: 'Arriving'
        },
        trackingStatus: {
          currentAddress: 'Terminal 1 Arrivals Area, Near Gate 2A',
          speed: 40,
          fuelPercent: 95,
          eta: '14 mins'
        }
      };

      setBookings(prev => [newBooking, ...prev]);
      setJustCompletedBooking(newBooking);
      setIsPaying(false);
      setCustomerTab('my-trips');
      setSelectedVehicle(null);
      // Reset inputs
      setUploadedDLName('');
      setUploadedIDName('');
      setAppliedCoupon(null);
      setTypedCoupon('');
      
      addNotification(
        'Booking Confirmed!', 
        `Your booking ${newBooking.id} for ${newBooking.vehicleName} has been verified and confirmed!`, 
        'success'
      );
    }, 1500);
  };

  // Submit support ticket
  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportMessage.trim()) return;
    const newTkt = {
      id: `TKT-0${Math.floor(10 + Math.random() * 90)}`,
      issue: supportMessage,
      date: new Date().toISOString().split('T')[0],
      status: 'Open'
    };
    setSupportTickets(prev => [newTkt, ...prev]);
    setSupportMessage('');
    addNotification('Ticket Raised', 'Support agent will contact you within 15 minutes on WhatsApp/Call.', 'success');
  };

  // Submit Review for a Car
  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewCarId || !newReviewText.trim()) return;
    
    setVehicles(prev => prev.map(v => {
      if (v.id === newReviewCarId) {
        const newRev = {
          id: `rev-${Date.now()}`,
          userName: 'Aman Deep Singh',
          rating: newReviewRating,
          date: 'Today',
          comment: newReviewText
        };
        const updatedReviews = [newRev, ...v.reviews];
        // calculate new average
        const totalRating = updatedReviews.reduce((sum, r) => sum + r.rating, 0);
        const avg = parseFloat((totalRating / updatedReviews.length).toFixed(1));
        return {
          ...v,
          reviews: updatedReviews,
          rating: avg,
          reviewsCount: updatedReviews.length
        };
      }
      return v;
    }));

    setNewReviewText('');
    setNewReviewCarId('');
    addNotification('Review Submitted', 'Thank you for sharing your experience. Rating updated!', 'success');
  };

  // Fleet Owner - Add Car Action
  const handleAddVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCarName.trim()) {
      alert('Please enter a car model name.');
      return;
    }
    const newId = `car-${Date.now()}`;
    const newV: Vehicle = {
      id: newId,
      name: newCarName,
      brand: newCarBrand,
      type: newCarType,
      transmission: newCarTransmission,
      fuelType: newCarFuel,
      seatingCapacity: Number(newCarSeats),
      pricePerDay: Number(newCarPrice),
      securityDeposit: Number(newCarDeposit),
      rating: 5.0,
      reviewsCount: 0,
      images: [
        'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=800'
      ],
      location: newCarCity,
      available: true,
      specs: {
        mileage: newCarMileage,
        engine: '1498 cc Petrol/Diesel',
        bootSpace: '380 Litres',
        airbags: 6
      },
      ownerName: 'Sharma Fleet Operators',
      fuelPolicy: 'Full-to-Full fuel policy. Return car with equal fuel.',
      terms: [
        'Min age 21 years with valid DL',
        'Speed limit of 110 km/hr capped by RTO',
        'Security deposit refundable within 24 hours of return'
      ],
      reviews: []
    };

    setVehicles(prev => [newV, ...prev]);
    setNewCarName('');
    setNewCarSuccessMsg(`Success! ${newCarBrand} ${newCarName} is now live in ${newCarCity}!`);
    addNotification('New Fleet Registered', `${newCarBrand} ${newCarName} added in ${newCarCity}.`, 'success');
    
    setTimeout(() => {
      setNewCarSuccessMsg('');
    }, 5000);
  };

  // Toggle vehicle availability (Fleet management)
  const toggleVehicleAvailability = (id: string) => {
    setVehicles(prev => prev.map(v => {
      if (v.id === id) {
        const nextState = !v.available;
        addNotification('Vehicle Status Updated', `${v.brand} ${v.name} status changed to ${nextState ? 'Available' : 'In Shop/Reserved'}.`);
        return { ...v, available: nextState };
      }
      return v;
    }));
  };

  // Create new coupon (Admin)
  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode.trim()) return;
    const item: Coupon = {
      code: newCouponCode.trim().toUpperCase(),
      discountType: newCouponType,
      value: Number(newCouponValue),
      minBookingValue: Number(newCouponMin),
      description: newCouponDesc
    };
    setCoupons(prev => [item, ...prev]);
    setNewCouponCode('');
    setAdminMsg(`Coupon ${item.code} created successfully! Try using it during checkout!`);
    addNotification('New Coupon Active', `Coupon code ${item.code} has been added.`, 'success');
    setTimeout(() => setAdminMsg(''), 4000);
  };

  // Resolve Dispute
  const handleResolveDispute = (id: string, action: 'Refunded' | 'Closed') => {
    setDisputes(prev => prev.map(d => {
      if (d.id === id) {
        addNotification('Dispute Status Updated', `Dispute ${id} marked as ${action}.`, 'success');
        return { ...d, status: 'Resolved' };
      }
      return d;
    }));
  };

  // Admin Accept/Reject KYC Document
  const handleKycStatus = (bookingId: string, isApproved: boolean) => {
    setBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        addNotification('KYC Verification Processed', `Booking ${bookingId} documents have been ${isApproved ? 'Approved' : 'Rejected'}.`, isApproved ? 'success' : 'warn');
        return {
          ...b,
          status: isApproved ? 'Active' : 'Cancelled'
        };
      }
      return b;
    }));
  };

  const protectedRouteRole = getProtectedRouteRole(currentPath);
  const isAuthRoute = currentPath === '/login' || currentPath === '/register' || currentPath === '/';
  const authPageMode: 'login' | 'register' = currentPath === '/register' ? 'register' : 'login';

  const AuthPage = () => (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 selection:bg-orange-500 selection:text-white">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 rounded-3xl overflow-hidden border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="relative p-8 md:p-10 bg-gradient-to-br from-slate-950 via-slate-900 to-orange-950/40 flex flex-col justify-between min-h-[520px]">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_left,#f97316,transparent_35%),radial-gradient(circle_at_bottom_right,#10b981,transparent_30%)]" />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/30 text-orange-400 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-widest mb-6">
              <ShieldCheck className="w-4 h-4" />
              Secure Role-Based Access
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white">BHARATDRIVE</h1>
            <p className="text-slate-300 text-sm mt-4 max-w-md leading-6">
              One authentication gateway for Customer, Driver, and Admin dashboards. Each session is validated by email, password, and selected role before dashboard access is granted.
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {(['customer', 'driver', 'admin'] as Role[]).map((role) => (
              <div key={role} className="bg-slate-950/70 border border-slate-800 p-3 rounded-xl">
                <span className="text-orange-400 font-black block">{ROLE_LABELS[role]}</span>
                <span className="text-slate-500 text-[10px]">Redirects to {ROLE_DASHBOARD_PATHS[role]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-black text-white">{authPageMode === 'login' ? 'Login' : 'Create Account'}</h2>
              <p className="text-xs text-slate-400 mt-1">
                {authPageMode === 'login' ? 'Verify your account and selected role.' : 'Select a role. It will be stored with your account.'}
              </p>
            </div>
            <button
              onClick={() => {
                resetAuthForm();
                navigateTo(authPageMode === 'login' ? '/register' : '/login');
              }}
              className="bg-slate-950 hover:bg-slate-800 border border-slate-800 px-3 py-2 rounded-lg text-xs font-bold text-orange-400"
            >
              {authPageMode === 'login' ? 'Register' : 'Login'}
            </button>
          </div>

          {authSession && (
            <div className="mb-4 p-3 bg-emerald-950/50 border border-emerald-800 rounded-xl text-xs text-emerald-300 flex justify-between items-center gap-3">
              <span>Already logged in as {authSession.name} ({ROLE_LABELS[authSession.role]}).</span>
              <button onClick={() => navigateTo(ROLE_DASHBOARD_PATHS[authSession.role])} className="bg-emerald-500 text-slate-950 px-3 py-1 rounded font-black whitespace-nowrap">
                Continue
              </button>
            </div>
          )}

          <form onSubmit={authPageMode === 'login' ? handleLogin : handleRegister} className="space-y-4">
            {authPageMode === 'register' && (
              <div>
                <label className="block text-xs text-slate-300 font-bold mb-1">Full Name</label>
                <input
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Aman Deep Singh"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-sm text-white outline-none focus:border-orange-500"
                />
              </div>
            )}

            <div>
              <label className="block text-xs text-slate-300 font-bold mb-1">Email Address</label>
              <input
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="user@bharatdrive.in"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-sm text-white outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-300 font-bold mb-1">Password</label>
              <input
                type="password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-3 text-sm text-white outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-300 font-bold mb-2">Select Role</label>
              <div className="grid grid-cols-3 gap-2">
                {(['customer', 'driver', 'admin'] as Role[]).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setAuthRole(role)}
                    className={`rounded-xl border p-3 text-xs font-black transition-all ${authRole === role ? 'bg-orange-500 text-slate-950 border-orange-400' : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'}`}
                  >
                    {ROLE_LABELS[role]}
                  </button>
                ))}
              </div>
            </div>

            {authError && <div className="bg-red-950/60 border border-red-800 text-red-300 text-xs p-3 rounded-xl font-bold">{authError}</div>}
            {authSuccess && <div className="bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs p-3 rounded-xl font-bold">{authSuccess}</div>}

            <button type="submit" className="w-full bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 font-black py-3 rounded-xl hover:brightness-110 transition-all">
              {authPageMode === 'login' ? `Login as ${ROLE_LABELS[authRole]}` : `Register as ${ROLE_LABELS[authRole]}`}
            </button>
          </form>

          <div className="mt-5 text-[11px] text-slate-500 bg-slate-950 border border-slate-800 rounded-xl p-3 leading-5">
            Demo security note: this front-end prototype stores users and sessions in localStorage. For production, move verification, password hashing, and JWT/session issuance to a backend database and API.
          </div>
        </div>
      </div>
    </div>
  );

  const AccessDeniedPage = () => (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="max-w-lg w-full bg-slate-900 border border-red-900/60 rounded-3xl p-8 text-center shadow-2xl">
        <div className="w-16 h-16 bg-red-500/10 border border-red-500/30 rounded-full flex items-center justify-center mx-auto mb-5 text-red-400">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-black text-white">Access Denied / Unauthorized</h1>
        <p className="text-sm text-slate-400 mt-3 leading-6">
          You do not have permission to open this dashboard. Customer, Driver, and Admin modules are protected by role-specific authentication.
        </p>
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 mt-5 text-xs text-left text-slate-400 space-y-1">
          <p><strong className="text-slate-200">Requested route:</strong> {currentPath}</p>
          <p><strong className="text-slate-200">Required role:</strong> {protectedRouteRole ? ROLE_LABELS[protectedRouteRole] : 'Protected route'}</p>
          <p><strong className="text-slate-200">Current session:</strong> {authSession ? `${authSession.name} (${ROLE_LABELS[authSession.role]})` : 'Not logged in'}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
          <button onClick={() => navigateTo('/login')} className="bg-orange-500 hover:bg-orange-600 text-slate-950 font-black py-3 rounded-xl">
            Go to Login
          </button>
          {authSession ? (
            <button onClick={() => navigateTo(ROLE_DASHBOARD_PATHS[authSession.role])} className="bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-xl">
              My Dashboard
            </button>
          ) : (
            <button onClick={() => navigateTo('/register')} className="bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-xl">
              Register
            </button>
          )}
        </div>
      </div>
    </div>
  );

  if (isAuthRoute) {
    return AuthPage();
  }

  if (!protectedRouteRole || !authSession || authSession.role !== protectedRouteRole) {
    return AccessDeniedPage();
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-orange-500 selection:text-white">
      
      {/* Secure session ribbon: role switching is disabled after login. */}
      <div className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-2 flex flex-col md:flex-row md:items-center md:justify-between gap-2 text-xs">
          
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-slate-400 uppercase tracking-widest font-semibold text-[10px]">
              Secure Session
            </span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-300 font-medium">
              Logged in as <strong className="text-orange-400">{authSession.name}</strong> ({ROLE_LABELS[authSession.role]})
            </span>
            <span className="hidden md:inline text-slate-500">|</span>
            <span className="hidden md:inline text-slate-500 font-mono">{authSession.token.slice(0, 18)}...</span>
          </div>

          <div className="flex flex-wrap gap-2 bg-slate-950 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => navigateTo(ROLE_DASHBOARD_PATHS[authSession.role])}
              className="px-3 py-1.5 rounded-md font-bold transition-all flex items-center gap-1.5 bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 shadow-sm"
            >
              {authSession.role === 'customer' && <Car className="w-3.5 h-3.5" />}
              {authSession.role === 'driver' && <Navigation className="w-3.5 h-3.5" />}
              {authSession.role === 'admin' && <UserCheck className="w-3.5 h-3.5" />}
              <span>My {ROLE_LABELS[authSession.role]} Dashboard</span>
            </button>

            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-md font-bold transition-all flex items-center gap-1.5 text-red-300 hover:text-white hover:bg-red-500/20 border border-red-900/40"
            >
              <span>Logout</span>
            </button>
          </div>

        </div>
      </div>

      {/* BRAND & MOCK NOTIFICATIONS MARQUEE */}
      <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-amber-700 py-1 px-4 text-center text-xs font-bold text-white flex justify-center items-center gap-2 overflow-x-auto whitespace-nowrap">
        <span>🇮🇳 BHARATDRIVE MVP: Launching in {CITIES.length} major Indian cities with over {vehicles.length} high-quality certified cars!</span>
        <span className="hidden md:inline bg-white/20 px-2 py-0.5 rounded text-[10px]">99.9% Trip completion rate</span>
      </div>

      {/* ANDROID STUDIO INTERACTIVE PREVIEW PANEL */}
      <div className="bg-slate-900/90 border-b border-slate-800 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="bg-emerald-500 text-slate-950 font-extrabold px-2.5 py-0.5 rounded text-[10px]">ANDROID STUDIO INTEGRATION</span>
            <span className="text-slate-300">Package ID: <strong className="font-mono text-orange-400">com.bharatdrive.app</strong></span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-400 hidden sm:inline">SDK Target: API Level 34 (Android 14)</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                addNotification('Native Haptic Feedback', 'Simulating Android VIBRATE permission response.', 'success');
                alert('📱 [Android Vibrate Simulator] Simulated native tactile feedback response successful!');
              }}
              className="bg-slate-950 hover:bg-slate-800 text-[11px] text-slate-300 font-bold px-3 py-1.5 rounded border border-slate-800 transition-all flex items-center gap-1.5"
            >
              🎯 Trigger Haptic
            </button>

            <button
              onClick={() => {
                addNotification('Native Android Toast', 'Toast: BHARATDRIVE active GPS link established.', 'info');
                alert('💬 [Android Toast Notification] "Established secure RTO connection with vehicle OBD port."');
              }}
              className="bg-slate-950 hover:bg-slate-800 text-[11px] text-slate-300 font-bold px-3 py-1.5 rounded border border-slate-800 transition-all flex items-center gap-1.5"
            >
              💬 Android Toast
            </button>

            <button
              onClick={() => {
                addNotification('Android Permissions Granted', 'ACCESS_FINE_LOCATION permission verified.', 'success');
                alert('📡 [ACCESS_FINE_LOCATION Permission Request]\nStatus: GRANTED\nAccuracy: High precision (Sub-3 meters)');
              }}
              className="bg-slate-950 hover:bg-slate-800 text-[11px] text-emerald-400 font-bold px-3 py-1.5 rounded border border-emerald-950 transition-all flex items-center gap-1.5"
            >
              📡 Verify GPS Permission
            </button>

            <button
              onClick={async () => {
                addNotification('Preparing Codebase ZIP', 'Bundling all files for Android Studio...', 'info');
                try {
                  await triggerZipDownload();
                  addNotification('ZIP Exported Successfully', 'BHARATDRIVE_Android_Studio_Codebase.zip download triggered!', 'success');
                } catch(e) {
                  alert('Error creating ZIP, please download the files individually.');
                }
              }}
              className="bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-slate-950 font-black px-4 py-1.5 rounded transition-all shadow cursor-pointer flex items-center gap-1"
            >
              📦 Download Codebase ZIP
            </button>
          </div>
        </div>
      </div>

      {/* PERSPECTIVE RENDER CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 gap-6">

        {/* NOTIFICATIONS TRAY & DEMO HIGHLIGHT */}
        <div className="flex flex-col lg:flex-row items-stretch justify-between gap-4 bg-slate-900/60 p-4 rounded-xl border border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-orange-500/10 text-orange-500 rounded-lg">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                BHARATDRIVE <span className="text-xs bg-orange-500/20 text-orange-400 px-2.5 py-0.5 rounded-full font-bold ml-1.5 uppercase border border-orange-500/30">MVP Phase 1</span>
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Connecting India with reliable self-drive cars and experienced chauffeurs. Fully compliant with RTO regulations.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 mr-2">Latest Logs:</span>
            {notifications.slice(0, 2).map((notif) => (
              <div 
                key={notif.id} 
                className="bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 flex items-center gap-2 text-xs flex-shrink-0 animate-fadeIn"
              >
                <span className={`w-1.5 h-1.5 rounded-full ${notif.type === 'success' ? 'bg-emerald-400' : notif.type === 'warn' ? 'bg-amber-400' : 'bg-blue-400'}`} />
                <span className="font-semibold text-slate-300">{notif.title}:</span>
                <span className="text-slate-400 text-[11px] truncate max-w-[180px]">{notif.body}</span>
              </div>
            ))}
            <button 
              onClick={() => setNotifications([{ id: 'clear', title: 'Logs reset', body: 'All logs cleared', type: 'info', time: 'now' }])}
              className="text-[10px] text-slate-500 hover:text-slate-300 underline"
            >
              Clear
            </button>
          </div>
        </div>

        {/* ----------------- RENDER MODE A: CUSTOMER INTERFACE ----------------- */}
        {activeMode === 'customer' && (
          <div className="space-y-6">
            
            {/* Customer Sub-Nav Tabs representing the Screens from PRD Section 8 */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-3">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setCustomerTab('discover')}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
                    customerTab === 'discover' 
                      ? 'bg-slate-800 text-white border-b-2 border-orange-500' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Search className="w-4 h-4 text-orange-500" />
                  Find Cars
                </button>

                <button
                  onClick={() => setCustomerTab('my-trips')}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all relative flex items-center gap-2 ${
                    customerTab === 'my-trips' 
                      ? 'bg-slate-800 text-white border-b-2 border-orange-500' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Clock className="w-4 h-4 text-emerald-400" />
                  My Trips & GPS
                  {bookings.filter(b => b.status === 'Active' || b.status === 'Pending Verification').length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-emerald-500 text-slate-950 text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                      {bookings.filter(b => b.status === 'Active' || b.status === 'Pending Verification').length}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setCustomerTab('support')}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
                    customerTab === 'support' 
                      ? 'bg-slate-800 text-white border-b-2 border-orange-500' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <HelpCircle className="w-4 h-4 text-blue-400" />
                  Help Support FAQ
                </button>

                <button
                  onClick={() => setCustomerTab('profile')}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
                    customerTab === 'profile' 
                      ? 'bg-slate-800 text-white border-b-2 border-orange-500' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <User className="w-4 h-4 text-amber-400" />
                  My Profile & Documents
                </button>

                <button
                  onClick={() => setCustomerTab('splash')}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all text-purple-400 hover:text-purple-200 flex items-center gap-2 ${
                    customerTab === 'splash' ? 'bg-purple-950/40 text-purple-200' : ''
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  View Splash Screen
                </button>
              </div>

              {/* Quick info tag */}
              <div className="bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 text-xs flex items-center gap-2">
                <span className="text-slate-400">Current City:</span>
                <select 
                  value={searchCity} 
                  onChange={(e) => setSearchCity(e.target.value)} 
                  className="bg-slate-950 text-orange-400 font-bold border-none outline-none cursor-pointer focus:ring-1 focus:ring-orange-500 rounded px-1"
                >
                  {CITIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* SCREEN RENDER A1: SPLASH SCREEN */}
            {customerTab === 'splash' && (
              <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-2xl p-8 text-center max-w-2xl mx-auto border border-slate-800 relative overflow-hidden my-6">
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl"></div>
                <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-emerald-500/10 rounded-full blur-2xl"></div>

                <div className="w-20 h-20 bg-orange-500/10 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-orange-500/20 shadow-xl">
                  <Car className="w-10 h-10" />
                </div>

                <h1 className="text-3xl font-extrabold text-white mb-2">BHARATDRIVE</h1>
                <p className="text-slate-400 text-sm max-w-md mx-auto mb-6">
                  Experience self-drive freedom across India. No security deposits on top EVs, verified local cars, & 24/7 road assistance.
                </p>

                <div className="grid grid-cols-3 gap-3 mb-8">
                  <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                    <span className="block text-xl font-bold text-orange-500">22 kmpl</span>
                    <span className="text-[10px] text-slate-400">Top-tier Mileage</span>
                  </div>
                  <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                    <span className="block text-xl font-bold text-emerald-400">0%</span>
                    <span className="text-[10px] text-slate-400">Hidden Fees Guarantee</span>
                  </div>
                  <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                    <span className="block text-xl font-bold text-indigo-400">4.8★</span>
                    <span className="text-[10px] text-slate-400">Verified User Rating</span>
                  </div>
                </div>

                <button
                  onClick={() => setCustomerTab('discover')}
                  className="bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold px-8 py-3 rounded-lg hover:brightness-110 transition-all flex items-center justify-center gap-2 mx-auto shadow-lg shadow-orange-500/20"
                >
                  Start Renting Now
                  <ArrowRight className="w-4 h-4" />
                </button>

                <p className="text-[10px] text-slate-500 mt-4">Version 1.0 (MVP) • Built for web & smartphones</p>
              </div>
            )}

            {/* SCREEN RENDER A2: DISCOVER / FIND CARS */}
            {customerTab === 'discover' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Search Form & Interactive Filters (Left sidebar or Top depending on size) */}
                <div className="lg:col-span-4 bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-6">
                  
                  <div>
                    <h3 className="text-sm uppercase tracking-wider font-bold text-orange-500 mb-3 flex items-center justify-between">
                      <span>Trip Schedule</span>
                      <Calendar className="w-4 h-4" />
                    </h3>

                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="block text-slate-400 mb-1 font-semibold">City / Location</label>
                        <select
                          value={searchCity}
                          onChange={(e) => setSearchCity(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-medium focus:ring-2 focus:ring-orange-500"
                        >
                          {CITIES.map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-slate-400 mb-1 font-semibold">Pickup Date</label>
                          <input 
                            type="date" 
                            value={pickupDate}
                            onChange={(e) => setPickupDate(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-[11px]" 
                          />
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1 font-semibold">Drop-off Date</label>
                          <input 
                            type="date" 
                            value={dropDate}
                            onChange={(e) => setDropDate(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-[11px]" 
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-slate-400 mb-1 font-semibold">Pickup Time</label>
                          <select 
                            value={pickupTime}
                            onChange={(e) => setPickupTime(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-[11px]"
                          >
                            <option>09:00 AM</option>
                            <option>10:00 AM</option>
                            <option>02:00 PM</option>
                            <option>06:00 PM</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-slate-400 mb-1 font-semibold">Drop Time</label>
                          <select 
                            value={dropTime}
                            onChange={(e) => setDropTime(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white text-[11px]"
                          >
                            <option>09:00 AM</option>
                            <option>10:00 AM</option>
                            <option>02:00 PM</option>
                            <option>06:00 PM</option>
                            <option>09:00 PM</option>
                          </select>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-center">
                        <span className="text-slate-400">Total Duration:</span> <strong className="text-orange-400 text-sm">{totalDays} Days</strong>
                      </div>
                    </div>
                  </div>

                  <hr className="border-slate-800" />

                  {/* ADVANCED FILTERING SECTION */}
                  <div>
                    <h3 className="text-sm uppercase tracking-wider font-bold text-orange-500 mb-4 flex items-center justify-between">
                      <span>Filter Vehicles</span>
                      <Sliders className="w-4 h-4 text-slate-400" />
                    </h3>

                    <div className="space-y-4 text-xs">
                      
                      {/* Car Type Category Badge Row */}
                      <div>
                        <label className="block text-slate-400 mb-2 font-semibold">Vehicle Type</label>
                        <div className="flex flex-wrap gap-1.5">
                          {['All', ...VEHICLE_TYPES].map((t) => (
                            <button
                              key={t}
                              onClick={() => setFilterType(t)}
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all ${
                                filterType === t 
                                  ? 'bg-orange-500/20 text-orange-400 border-orange-500' 
                                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                              }`}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Transmission Choice */}
                      <div>
                        <label className="block text-slate-400 mb-2 font-semibold">Transmission</label>
                        <div className="grid grid-cols-3 gap-1">
                          {['All', 'Manual', 'Automatic'].map((trans) => (
                            <button
                              key={trans}
                              onClick={() => setFilterTransmission(trans)}
                              className={`py-1 rounded font-medium border text-[10px] ${
                                filterTransmission === trans 
                                  ? 'bg-slate-800 text-white border-orange-500' 
                                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-900'
                              }`}
                            >
                              {trans}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Fuel Type Choice */}
                      <div>
                        <label className="block text-slate-400 mb-2 font-semibold">Fuel Type</label>
                        <div className="grid grid-cols-4 gap-1">
                          {['All', 'Petrol', 'Diesel', 'EV', 'CNG'].map((fuel) => (
                            <button
                              key={fuel}
                              onClick={() => setFilterFuel(fuel)}
                              className={`py-1 rounded font-medium border text-[9px] ${
                                filterFuel === fuel 
                                  ? 'bg-slate-800 text-white border-orange-500' 
                                  : 'bg-slate-950 text-slate-400 border-slate-800'
                              }`}
                            >
                              {fuel}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Search brand input */}
                      <div>
                        <label className="block text-slate-400 mb-1 font-semibold">Search Brand/Model</label>
                        <div className="relative">
                          <input 
                            type="text" 
                            placeholder="e.g. Thar, Tata, BMW" 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-2.5 py-2 text-white placeholder-slate-500"
                          />
                          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-3" />
                        </div>
                      </div>

                      {/* Maximum Daily Price Slider */}
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-slate-400 font-semibold">Max Daily Budget</label>
                          <span className="text-orange-400 font-bold">₹{priceRange}</span>
                        </div>
                        <input
                          type="range"
                          min="1000"
                          max="12000"
                          step="500"
                          value={priceRange}
                          onChange={(e) => setPriceRange(Number(e.target.value))}
                          className="w-full accent-orange-500 bg-slate-950 h-1 rounded"
                        />
                      </div>

                      {/* Sort selection */}
                      <div>
                        <label className="block text-slate-400 mb-1 font-semibold">Sort By</label>
                        <select
                          value={sortBy}
                          onChange={(e) => setSortBy(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                        >
                          <option value="rating">Rating (Highest first)</option>
                          <option value="price-low">Price (Low to High)</option>
                          <option value="price-high">Price (High to Low)</option>
                        </select>
                      </div>

                    </div>
                  </div>

                  <div className="p-3 bg-gradient-to-r from-orange-500/10 to-amber-500/10 rounded-xl border border-orange-500/20 text-center text-[11px]">
                    <span className="font-bold text-orange-400 block mb-0.5">💡 DID YOU KNOW?</span>
                    <span className="text-slate-400">All prices shown include standard insurance coverage. Zero surprise toll fees!</span>
                  </div>

                  {/* Customer Review Wall using MOCK_REVIEWS */}
                  <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
                    <span className="text-[11px] uppercase tracking-wider font-extrabold text-slate-300 block border-b border-slate-800 pb-1.5">
                      ⭐ Guest Verified Testimonials
                    </span>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {MOCK_REVIEWS.map((rev) => (
                        <div key={rev.id} className="p-2.5 rounded bg-slate-900 border border-slate-800/80 space-y-1">
                          <div className="flex justify-between items-center text-[10px]">
                            <strong className="text-orange-400">{rev.user}</strong>
                            <span className="text-slate-500">{rev.date}</span>
                          </div>
                          <p className="text-[10px] text-slate-300 font-medium italic">"{rev.text}"</p>
                          <span className="text-[9px] text-slate-500 block">Rented: {rev.car}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Car Search Results & Interactive Card Grid (Right side) */}
                <div className="lg:col-span-8 space-y-6">

                  {justCompletedBooking && (
                    <div className="bg-gradient-to-r from-emerald-950 to-teal-950 p-4 rounded-xl border border-emerald-500/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 animate-fadeIn">
                      <div className="space-y-1">
                        <span className="bg-emerald-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider">
                          SUCCESSFULLY BOOKED
                        </span>
                        <h4 className="text-sm font-bold text-white">Your ride {justCompletedBooking.vehicleName} is secured!</h4>
                        <p className="text-xs text-slate-300">
                          Booking ID <span className="font-mono text-emerald-400 font-bold">{justCompletedBooking.id}</span> • Pick-up is scheduled for {justCompletedBooking.pickupDate} in {justCompletedBooking.city}.
                        </p>
                      </div>
                      <div className="flex gap-2 w-full sm:w-auto">
                        <button
                          onClick={() => {
                            setCustomerTab('my-trips');
                          }}
                          className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs px-3.5 py-2 rounded-lg whitespace-nowrap transition-all"
                        >
                          Track on Live GPS Map ➔
                        </button>
                        <button
                          onClick={() => setJustCompletedBooking(null)}
                          className="text-slate-400 hover:text-white px-2 py-1 text-xs"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 bg-slate-900 p-4 rounded-xl border border-slate-800">
                    <div>
                      <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <span>Available Cars in {searchCity}</span>
                        <span className="bg-orange-500/20 text-orange-400 text-xs px-2 py-0.5 rounded-full font-bold">
                          {filteredVehicles.length} Found
                        </span>
                      </h2>
                      <p className="text-xs text-slate-400">Showing vehicles optimized for {pickupDate} to {dropDate}</p>
                    </div>

                    {/* Reset Button if Filters are active */}
                    {(filterType !== 'All' || filterTransmission !== 'All' || filterFuel !== 'All' || searchQuery !== '') && (
                      <button
                        onClick={() => {
                          setFilterType('All');
                          setFilterTransmission('All');
                          setFilterFuel('All');
                          setSearchQuery('');
                          setPriceRange(10000);
                        }}
                        className="text-xs text-orange-400 font-bold hover:underline flex items-center gap-1"
                      >
                        <X className="w-3 h-3" /> Clear All Filters
                      </button>
                    )}
                  </div>

                  {filteredVehicles.length === 0 ? (
                    <div className="bg-slate-900 rounded-2xl p-12 text-center border border-slate-800 space-y-4">
                      <div className="w-16 h-16 bg-slate-950 text-slate-600 rounded-full flex items-center justify-center mx-auto">
                        <Car className="w-8 h-8" />
                      </div>
                      <h3 className="text-lg font-bold text-white">No Vehicles Match Your Filters</h3>
                      <p className="text-sm text-slate-400 max-w-md mx-auto">
                        We couldn't find any results matching your precise filter combo in <strong>{searchCity}</strong>. Try lowering your price slider or choosing 'All' fuel types.
                      </p>
                      <button
                        onClick={() => {
                          setFilterType('All');
                          setFilterTransmission('All');
                          setFilterFuel('All');
                          setSearchQuery('');
                          setPriceRange(10000);
                        }}
                        className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-5 py-2 rounded-lg text-xs"
                      >
                        Reset Search Filters
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredVehicles.map((car) => {
                        const isCarSelectedForBooking = selectedVehicle?.id === car.id;
                        return (
                          <div 
                            key={car.id} 
                            className={`bg-slate-900 rounded-xl overflow-hidden border transition-all flex flex-col justify-between ${
                              isCarSelectedForBooking 
                                ? 'border-orange-500 ring-2 ring-orange-500/20 shadow-lg' 
                                : 'border-slate-800/80 hover:border-slate-700 hover:shadow-md'
                            }`}
                          >
                            
                            {/* Car Image Header with badge */}
                            <div className="relative h-44 bg-slate-950 overflow-hidden group">
                              <img 
                                src={car.images[0]} 
                                alt={car.name} 
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                              />
                              <div className="absolute top-2 left-2 bg-slate-900/90 backdrop-blur-md px-2.5 py-1 rounded text-[10px] font-extrabold tracking-wider text-orange-400 uppercase border border-slate-800">
                                {car.brand}
                              </div>

                              <div className="absolute bottom-2 right-2 bg-black/75 px-2 py-0.5 rounded text-[10px] font-bold text-amber-400">
                                ⭐ {car.rating} ({car.reviewsCount} reviews)
                              </div>

                              {!car.available && (
                                <div className="absolute inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center">
                                  <span className="bg-red-500/90 text-white font-extrabold text-xs px-3 py-1.5 rounded uppercase tracking-wider">
                                    Booked Out Today
                                  </span>
                                </div>
                              )}
                            </div>

                            {/* Specifications Row */}
                            <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                              <div>
                                <div className="flex justify-between items-start">
                                  <h3 className="font-extrabold text-base text-white">{car.name}</h3>
                                  <div className="text-right">
                                    <span className="block text-xs text-slate-400">Per Day Rate</span>
                                    <span className="text-lg font-black text-orange-400">₹{car.pricePerDay}</span>
                                  </div>
                                </div>

                                {/* Tech spec tags */}
                                <div className="grid grid-cols-2 gap-1.5 mt-2.5 text-[11px] text-slate-400">
                                  <span className="bg-slate-950 px-2 py-1 rounded flex items-center gap-1 border border-slate-800">
                                    ⚙️ {car.transmission}
                                  </span>
                                  <span className="bg-slate-950 px-2 py-1 rounded flex items-center gap-1 border border-slate-800">
                                    ⛽ {car.fuelType}
                                  </span>
                                  <span className="bg-slate-950 px-2 py-1 rounded flex items-center gap-1 border border-slate-800">
                                    👥 {car.seatingCapacity} Seater
                                  </span>
                                  <span className="bg-slate-950 px-2 py-1 rounded flex items-center gap-1 border border-slate-800 text-amber-400">
                                    🛡️ Security DP: ₹{car.securityDeposit}
                                  </span>
                                </div>

                                <div className="mt-2.5 bg-slate-950/80 p-2 rounded text-[10px] text-slate-400 border border-slate-800">
                                  <span className="text-slate-500 block font-bold uppercase tracking-wider">FUEL POLICY</span>
                                  {car.fuelPolicy}
                                </div>
                              </div>

                              <div className="pt-3 border-t border-slate-800/80 space-y-2">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="text-slate-400 font-semibold">Total for {totalDays} days:</span>
                                  <span className="font-extrabold text-white text-sm">₹{car.pricePerDay * totalDays}</span>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                  <button
                                    onClick={() => {
                                      // Toggle specs
                                      setSelectedVehicle(selectedVehicle?.id === car.id ? null : car);
                                    }}
                                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-2 rounded-lg text-xs transition-all flex items-center justify-center gap-1"
                                  >
                                    <Info className="w-3.5 h-3.5 text-blue-400" />
                                    <span>Specs & Terms</span>
                                  </button>

                                  <button
                                    disabled={!car.available}
                                    onClick={() => {
                                      setSelectedVehicle(car);
                                      // Instant jump to booking screen
                                      setCustomerTab('discover'); // stays on discovery
                                    }}
                                    className="bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 disabled:opacity-50 text-slate-950 font-black py-2 rounded-lg text-xs transition-all flex items-center justify-center gap-1 shadow-sm"
                                  >
                                    <span>Instant Book</span>
                                    <ArrowRight className="w-3.5 h-3.5 text-slate-950" />
                                  </button>
                                </div>
                              </div>

                            </div>

                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* CAR DETAILS SPECIFICATIONS TERMINAL - Renders dynamically below if selected */}
                  {selectedVehicle && (
                    <div className="bg-slate-900 border-2 border-orange-500 rounded-2xl p-6 relative animate-fadeIn space-y-4">
                      
                      <button 
                        onClick={() => setSelectedVehicle(null)} 
                        className="absolute top-4 right-4 text-slate-400 hover:text-white bg-slate-950 p-1.5 rounded-full"
                      >
                        <X className="w-4 h-4" />
                      </button>

                      <div className="flex items-center gap-2">
                        <span className="bg-orange-500 text-slate-950 text-xs px-2.5 py-0.5 rounded font-extrabold uppercase">Vehicle Profile & RTO Compliance</span>
                        <span className="text-xs text-slate-400">Provided by: <strong className="text-slate-300">{selectedVehicle.ownerName}</strong></span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                        
                        <div className="md:col-span-5 space-y-3">
                          <img 
                            src={selectedVehicle.images[0]} 
                            alt={selectedVehicle.name} 
                            className="w-full h-40 object-cover rounded-xl border border-slate-800" 
                          />
                          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1.5 text-xs">
                            <span className="text-orange-400 font-bold block">Engine & Mechanicals</span>
                            <div className="flex justify-between text-[11px]"><span className="text-slate-500">Engine Displacement</span> <span className="font-semibold">{selectedVehicle.specs.engine}</span></div>
                            <div className="flex justify-between text-[11px]"><span className="text-slate-500">RTO Certified Mileage</span> <span className="font-semibold text-emerald-400">{selectedVehicle.specs.mileage}</span></div>
                            <div className="flex justify-between text-[11px]"><span className="text-slate-500">Boot Space Volume</span> <span className="font-semibold">{selectedVehicle.specs.bootSpace}</span></div>
                            <div className="flex justify-between text-[11px]"><span className="text-slate-500">Safety Airbags</span> <span className="font-semibold">{selectedVehicle.specs.airbags} Airbags</span></div>
                          </div>
                        </div>

                        <div className="md:col-span-7 space-y-4">
                          <div>
                            <h2 className="text-2xl font-black text-white">{selectedVehicle.brand} {selectedVehicle.name}</h2>
                            <p className="text-xs text-slate-400 mt-1">
                              Rent certified, heavily-insured self-drive or chauffeur driven car package. Comes loaded with premium features like modern touchscreen, climate control, Bluetooth & pre-paid GPS trackers.
                            </p>
                          </div>

                          <div>
                            <span className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">Host Rental Terms & Conditions:</span>
                            <ul className="space-y-1 text-xs text-slate-400">
                              {selectedVehicle.terms.map((term, idx) => (
                                <li key={idx} className="flex items-start gap-1.5">
                                  <span className="text-orange-500 mt-0.5">✔</span>
                                  <span>{term}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                            <span className="text-xs font-bold block text-slate-300">Reviews & Social Feedback ({selectedVehicle.reviews.length})</span>
                            {selectedVehicle.reviews.length === 0 ? (
                              <p className="text-xs text-slate-500 italic">No direct customer complaints or issues reported yet for this car. Superb rating.</p>
                            ) : (
                              <div className="space-y-2 max-h-24 overflow-y-auto">
                                {selectedVehicle.reviews.map((r) => (
                                  <div key={r.id} className="text-[11px] bg-slate-900 p-2 rounded border border-slate-800">
                                    <div className="flex justify-between text-[10px] text-orange-400">
                                      <span><strong>{r.userName}</strong> • ⭐ {r.rating}/5</span>
                                      <span className="text-slate-500">{r.date}</span>
                                    </div>
                                    <p className="text-slate-300 mt-0.5">{r.comment}</p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                        </div>

                      </div>

                      {/* PROGRESSION FORM TO INTEGRATE DOCUMENT VERIFICATION */}
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-4">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                          <div>
                            <span className="text-xs text-slate-400 block font-semibold">Ready to lock-in this price?</span>
                            <strong className="text-slate-200 text-sm">Step 3 of 5: Document Upload & Promo Code Selection</strong>
                          </div>
                          
                          <div className="text-right">
                            <span className="text-xs text-slate-400 block">Total Est. Refundable Deposit Included</span>
                            <span className="text-base font-black text-amber-400">₹{finalTotal}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                          
                          {/* Document Upload Simulation block */}
                          <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-2.5">
                            <span className="text-xs font-bold text-slate-300 block flex items-center gap-1">
                              <FileText className="w-3.5 h-3.5 text-orange-500" />
                              <span>Required KYC Verification documents</span>
                            </span>

                            <div className="space-y-2">
                              {/* DL Upload Simulator */}
                              <div className="flex items-center justify-between bg-slate-950 p-2 rounded text-xs border border-slate-800">
                                <div>
                                  <span className="block font-medium">1. Driver License (DL)</span>
                                  <span className="text-[10px] text-slate-500">
                                    {uploadedDLName ? `Uploaded: ${uploadedDLName}` : 'No DL document selected'}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleDocumentUpload('DL')}
                                  className="bg-slate-800 hover:bg-slate-700 text-[10px] font-bold py-1 px-2.5 rounded text-white flex items-center gap-1 transition-all"
                                >
                                  {isUploadingDL ? (
                                    <span className="animate-spin text-orange-500">⌛</span>
                                  ) : uploadedDLName ? (
                                    <span className="text-emerald-400">Change ✔</span>
                                  ) : (
                                    <>
                                      <Upload className="w-3 h-3 text-orange-500" />
                                      <span>Upload DL</span>
                                    </>
                                  )}
                                </button>
                              </div>

                              {/* Aadhaar Upload Simulator */}
                              <div className="flex items-center justify-between bg-slate-950 p-2 rounded text-xs border border-slate-800">
                                <div>
                                  <span className="block font-medium">2. ID Proof (Aadhaar/Passport)</span>
                                  <span className="text-[10px] text-slate-500">
                                    {uploadedIDName ? `Uploaded: ${uploadedIDName}` : 'No ID document selected'}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleDocumentUpload('ID')}
                                  className="bg-slate-800 hover:bg-slate-700 text-[10px] font-bold py-1 px-2.5 rounded text-white flex items-center gap-1 transition-all"
                                >
                                  {isUploadingID ? (
                                    <span className="animate-spin text-orange-500">⌛</span>
                                  ) : uploadedIDName ? (
                                    <span className="text-emerald-400">Change ✔</span>
                                  ) : (
                                    <>
                                      <Upload className="w-3 h-3 text-orange-500" />
                                      <span>Upload ID</span>
                                    </>
                                  )}
                                </button>
                              </div>

                              {/* Auto fill docs button */}
                              <button
                                type="button"
                                onClick={() => {
                                  setUploadedDLName('DL_AMANDEEP_IN_8820.jpg');
                                  setUploadedIDName('AADHAAR_CARD_8812.png');
                                  addNotification('Demo KYC pre-filled', 'Mock documents attached instantly for swift testing!', 'success');
                                }}
                                className="w-full text-center text-[10px] text-orange-400 hover:underline font-semibold"
                              >
                                ⚡ Instant Pre-fill Mock Documents for Fast Booking
                              </button>

                            </div>
                          </div>

                          {/* Promo Coupon Application Card */}
                          <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-2">
                            <span className="text-xs font-bold text-slate-300 block flex items-center gap-1">
                              <Tag className="w-3.5 h-3.5 text-amber-500" />
                              <span>Apply Active Coupon / Offers</span>
                            </span>

                            <div className="flex gap-2">
                              <input
                                type="text"
                                placeholder="ENTER COUPON CODE"
                                value={typedCoupon}
                                onChange={(e) => setTypedCoupon(e.target.value)}
                                className="bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white uppercase placeholder-slate-500 w-full font-bold focus:border-orange-500 outline-none"
                              />
                              <button
                                type="button"
                                onClick={handleApplyCoupon}
                                className="bg-orange-500 hover:bg-orange-600 text-slate-950 font-black px-4 py-1.5 rounded text-xs"
                              >
                                Apply
                              </button>
                            </div>

                            {couponError && <p className="text-[10px] text-red-400 font-bold">{couponError}</p>}
                            {appliedCoupon && (
                              <div className="bg-emerald-950/40 border border-emerald-800/80 p-2 rounded text-[11px] text-emerald-400 flex justify-between items-center">
                                <div>
                                  <span className="font-extrabold">{appliedCoupon.code} Applied!</span>
                                  <span className="block text-[10px] text-slate-400">{appliedCoupon.description}</span>
                                </div>
                                <button 
                                  onClick={() => setAppliedCoupon(null)}
                                  className="text-[10px] font-bold underline text-slate-300"
                                >
                                  Remove
                                </button>
                              </div>
                            )}

                            {/* Driver addon toggle */}
                            <div className="bg-slate-950 p-2 rounded border border-slate-800 mt-2">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={driverChauffeurSelected}
                                  onChange={(e) => setDriverChauffeurSelected(e.target.checked)}
                                  className="rounded text-orange-500 focus:ring-orange-500 bg-slate-900 border-slate-800 h-4 w-4"
                                />
                                <span className="text-[11px] text-slate-300 font-bold">
                                  👨‍✈️ Add Chauffeur-Driven Option (₹1,000 / day extra)
                                </span>
                              </label>
                              <span className="text-[9px] text-slate-500 block ml-6">
                                Recommended for outstation trips or heavy intra-city driving traffic.
                              </span>
                            </div>

                            {/* List of default coupons for convenience */}
                            <div className="pt-2">
                              <span className="text-[10px] text-slate-400 font-bold block mb-1">Available active coupons click-to-apply:</span>
                              <div className="flex flex-wrap gap-1">
                                {coupons.map((c) => (
                                  <button
                                    key={c.code}
                                    type="button"
                                    onClick={() => {
                                      setTypedCoupon(c.code);
                                      // Auto apply
                                      setTimeout(() => {
                                        const found = coupons.find(coupon => coupon.code === c.code);
                                        if (found) {
                                          setAppliedCoupon(found);
                                          addNotification('Coupon Applied!', `Applied promo: ${found.code}`, 'success');
                                        }
                                      }, 50);
                                    }}
                                    className="bg-slate-950 hover:bg-slate-800 text-[10px] border border-slate-800 text-slate-300 font-bold px-1.5 py-0.5 rounded"
                                  >
                                    {c.code}
                                  </button>
                                ))}
                              </div>
                            </div>

                          </div>

                        </div>

                        {/* STEP 4: SIMULATE THE SECURE CHECKOUT & PAYMENT INTERFACE */}
                        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 mt-4 space-y-4">
                          <h3 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                            <CreditCard className="w-4 h-4 text-emerald-400" />
                            <span>Step 4: Secure Sandbox Payment Gateway Integration</span>
                          </h3>

                          <form onSubmit={handleSimulatePayment} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              
                              <button
                                type="button"
                                onClick={() => setPaymentMethod('upi')}
                                className={`p-3 rounded-lg border text-left transition-all flex items-center justify-between ${
                                  paymentMethod === 'upi' 
                                    ? 'bg-orange-500/10 border-orange-500 text-white' 
                                    : 'bg-slate-950 border-slate-800 text-slate-400'
                                }`}
                              >
                                <div>
                                  <strong className="block text-xs">UPI / GPay / Paytm</strong>
                                  <span className="text-[10px] text-slate-500">Instant UPI Direct Debit</span>
                                </div>
                                <span className="font-bold text-lg">₹</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setPaymentMethod('card')}
                                className={`p-3 rounded-lg border text-left transition-all flex items-center justify-between ${
                                  paymentMethod === 'card' 
                                    ? 'bg-orange-500/10 border-orange-500 text-white' 
                                    : 'bg-slate-950 border-slate-800 text-slate-400'
                                }`}
                              >
                                <div>
                                  <strong className="block text-xs">Credit & Debit Cards</strong>
                                  <span className="text-[10px] text-slate-500">Visa, Mastercard, RuPay</span>
                                </div>
                                <span className="font-bold text-lg">💳</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setPaymentMethod('netbanking')}
                                className={`p-3 rounded-lg border text-left transition-all flex items-center justify-between ${
                                  paymentMethod === 'netbanking' 
                                    ? 'bg-orange-500/10 border-orange-500 text-white' 
                                    : 'bg-slate-950 border-slate-800 text-slate-400'
                                }`}
                              >
                                <div>
                                  <strong className="block text-xs">Net Banking</strong>
                                  <span className="text-[10px] text-slate-500">SBI, HDFC, ICICI, Axis</span>
                                </div>
                                <span className="font-bold text-lg">🏦</span>
                              </button>

                            </div>

                            {/* Subfields based on payment choice */}
                            {paymentMethod === 'upi' && (
                              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2">
                                <label className="block text-xs text-slate-400">Enter UPI ID</label>
                                <div className="flex gap-2">
                                  <input
                                    type="text"
                                    value={upiId}
                                    onChange={(e) => setUpiId(e.target.value)}
                                    placeholder="yourname@okaxis"
                                    className="bg-slate-900 border border-slate-800 rounded p-2 text-xs text-white focus:ring-1 focus:ring-orange-500 w-full font-mono"
                                  />
                                </div>
                                <span className="text-[9px] text-slate-500 block">We will send a payment request notification link directly to your mobile app.</span>
                              </div>
                            )}

                            {paymentMethod === 'card' && (
                              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-3">
                                <div>
                                  <label className="block text-xs text-slate-400 mb-1">Card Number</label>
                                  <input
                                    type="text"
                                    value={cardNumber}
                                    onChange={(e) => setCardNumber(e.target.value)}
                                    className="bg-slate-900 border border-slate-800 rounded p-2 text-xs text-white w-full font-mono text-center tracking-widest"
                                  />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <label className="block text-xs text-slate-400 mb-1">Expiry Date</label>
                                    <input
                                      type="text"
                                      value={cardExpiry}
                                      onChange={(e) => setCardExpiry(e.target.value)}
                                      placeholder="MM/YY"
                                      className="bg-slate-900 border border-slate-800 rounded p-2 text-xs text-white w-full font-mono text-center"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-xs text-slate-400 mb-1">CVV / CVN</label>
                                    <input
                                      type="password"
                                      value={cardCvv}
                                      onChange={(e) => setCardCvv(e.target.value)}
                                      maxLength={3}
                                      placeholder="***"
                                      className="bg-slate-900 border border-slate-800 rounded p-2 text-xs text-white w-full font-mono text-center"
                                    />
                                  </div>
                                </div>
                              </div>
                            )}

                            {paymentMethod === 'netbanking' && (
                              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                                <label className="block text-xs text-slate-400 mb-1">Choose Bank Provider</label>
                                <select className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-xs text-white">
                                  <option>State Bank of India (SBI)</option>
                                  <option>HDFC Bank Premium</option>
                                  <option>ICICI Bank Limited</option>
                                  <option>Axis Bank Enterprise</option>
                                  <option>Kotak Mahindra Bank</option>
                                </select>
                              </div>
                            )}

                            {/* COST SUMMARY PANEL */}
                            <div className="p-4 bg-slate-950 rounded-lg border border-slate-800 space-y-2">
                              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block border-b border-slate-800 pb-1.5">Trip Price Summary Breakdown</span>
                              
                              <div className="flex justify-between text-xs text-slate-300">
                                <span>Base Rental: ₹{selectedVehicle.pricePerDay} × {totalDays} days</span>
                                <span className="font-medium text-white">₹{baseRentalCost}</span>
                              </div>

                              {driverChauffeurSelected && (
                                <div className="flex justify-between text-xs text-slate-300">
                                  <span>Chauffeur Service Add-on (₹1,000/day)</span>
                                  <span className="font-medium text-emerald-400">₹{driverCost}</span>
                                </div>
                              )}

                              <div className="flex justify-between text-xs text-slate-300">
                                <span>Refundable Security Deposit (Mandatory)</span>
                                <span className="font-medium text-white">₹{selectedVehicle.securityDeposit}</span>
                              </div>

                              {appliedCoupon && (
                                <div className="flex justify-between text-xs text-emerald-400 font-medium">
                                  <span>Coupon Code Discount ({appliedCoupon.code})</span>
                                  <span>- ₹{discountAmount}</span>
                                </div>
                              )}

                              <div className="pt-2 border-t border-slate-800 flex justify-between items-center">
                                <span className="text-sm font-extrabold text-white">Total Amount Payable:</span>
                                <span className="text-xl font-black text-orange-400">₹{finalTotal}</span>
                              </div>
                            </div>

                            <button
                              type="submit"
                              disabled={isPaying}
                              className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 disabled:opacity-50 text-slate-950 font-extrabold py-3 rounded-lg text-sm transition-all flex items-center justify-center gap-2 shadow-lg"
                            >
                              {isPaying ? (
                                <>
                                  <span className="animate-spin inline-block w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full" />
                                  <span>Contacting Razorpay Secure Sandbox...</span>
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 className="w-5 h-5 text-slate-950" />
                                  <span>Confirm Rental Booking (Pay ₹{finalTotal})</span>
                                </>
                              )}
                            </button>

                            <p className="text-[10px] text-slate-500 text-center">
                              🔒 PCI-DSS Compliant Secure Payment Simulator. Refundable security deposit returned back within 24 RTO car check-in hours.
                            </p>

                          </form>
                        </div>

                      </div>

                    </div>
                  )}

                </div>

              </div>
            )}

            {/* SCREEN RENDER A3: MY TRIPS & GPS TRACKING */}
            {customerTab === 'my-trips' && (
              <div className="space-y-6">
                
                <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800">
                  <h2 className="text-xl font-black text-white mb-2 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-emerald-400" />
                    <span>Active Bookings & Live RTO GPS Tracking Terminal</span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Monitor live telemetry of your self-drive/chauffeur-driven vehicle. See current driver details, location, and speed metrics below.
                  </p>
                </div>

                {bookings.length === 0 ? (
                  <div className="bg-slate-900 rounded-2xl p-12 text-center border border-slate-800">
                    <Car className="w-12 h-12 text-slate-700 mx-auto mb-3" />
                    <h3 className="text-base font-bold text-white">No Trips Booked Yet</h3>
                    <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                      Explore the best vehicle fleet, apply coupon codes, and see your booking track live here once booked.
                    </p>
                    <button 
                      onClick={() => setCustomerTab('discover')}
                      className="bg-orange-500 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs mt-4"
                    >
                      Find a Car
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    
                    {/* Active bookings list (Left column) */}
                    <div className="lg:col-span-4 space-y-4">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Bookings Archive ({bookings.length})</span>
                      
                      {bookings.map((b) => (
                        <div 
                          key={b.id} 
                          className="bg-slate-900 rounded-xl p-4 border border-slate-800 hover:border-slate-700 transition-all space-y-3 text-xs"
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="bg-slate-950 text-orange-400 text-[10px] font-bold px-2 py-0.5 rounded border border-slate-800">
                                {b.id}
                              </span>
                              <h3 className="font-extrabold text-sm text-white mt-1.5">{b.vehicleName}</h3>
                              <span className="text-[10px] text-slate-400 block mt-0.5">📅 {b.pickupDate} to {b.dropDate}</span>
                            </div>

                            <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase ${
                              b.status === 'Active' 
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 animate-pulse' 
                                : b.status === 'Pending Verification' 
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' 
                                : 'bg-slate-950 text-slate-400'
                            }`}>
                              {b.status}
                            </span>
                          </div>

                          <div className="bg-slate-950 p-2 rounded border border-slate-800 space-y-1 text-[11px] text-slate-400">
                            <div className="flex justify-between"><span className="text-slate-500">Pick Point</span> <span className="font-medium text-white">{b.city}</span></div>
                            <div className="flex justify-between"><span className="text-slate-500">Amount Paid</span> <span className="font-medium text-orange-400">₹{b.amountPaid}</span></div>
                            <div className="flex justify-between"><span className="text-slate-500">Security Deposit</span> <span className="font-medium text-slate-300">₹{b.securityDeposit} (Refundable)</span></div>
                          </div>

                          {/* Quick manual simulation action buttons */}
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => {
                                // Simulate trip cancellation
                                setBookings(prev => prev.map(item => item.id === b.id ? { ...item, status: 'Cancelled', paymentStatus: 'Refunded' } : item));
                                addNotification('Rental Cancelled', `Booking ${b.id} has been cancelled. Deposit & rent refund initiated.`, 'warn');
                              }}
                              className="w-1/2 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 font-bold py-1.5 rounded text-[10px] text-center"
                            >
                              Request Cancel
                            </button>

                            <button
                              onClick={() => {
                                // Simulate completed trip to test Review System
                                setBookings(prev => prev.map(item => item.id === b.id ? { ...item, status: 'Completed' } : item));
                                addNotification('Trip Completed Simulator', `Booking ${b.id} has been marked Completed. Please leave a review!`, 'success');
                                // Setup review modal target
                                setNewReviewCarId(b.vehicleId);
                              }}
                              className="w-1/2 bg-slate-800 hover:bg-slate-700 text-white font-bold py-1.5 rounded text-[10px] text-center"
                            >
                              Simulate Return ✔
                            </button>
                          </div>

                          {/* Review Prompt if marked completed and match review state */}
                          {b.status === 'Completed' && (
                            <div className="bg-orange-500/10 border border-orange-500/30 p-2.5 rounded-lg space-y-2">
                              <span className="text-[11px] font-bold text-orange-400 block">⭐ Leave a Customer Review & Rating!</span>
                              <form onSubmit={handleSubmitReview} className="space-y-1.5">
                                <input type="hidden" value={b.vehicleId} />
                                <div className="flex items-center gap-2">
                                  <label className="text-[10px] text-slate-400">Rating:</label>
                                  <select 
                                    value={newReviewRating}
                                    onChange={(e) => setNewReviewRating(Number(e.target.value))}
                                    className="bg-slate-950 text-white text-[10px] p-0.5 rounded border border-slate-800"
                                  >
                                    <option value={5}>5 ★ - Excellent</option>
                                    <option value={4}>4 ★ - Good</option>
                                    <option value={3}>3 ★ - Average</option>
                                    <option value={2}>2 ★ - Bad</option>
                                  </select>
                                </div>
                                <input 
                                  type="text" 
                                  placeholder="Awesome car comfort..." 
                                  value={newReviewCarId === b.vehicleId ? newReviewText : ''}
                                  onChange={(e) => {
                                    setNewReviewCarId(b.vehicleId);
                                    setNewReviewText(e.target.value);
                                  }}
                                  className="w-full bg-slate-950 text-white text-[11px] p-1.5 rounded border border-slate-800 outline-none placeholder-slate-600"
                                />
                                <button type="submit" className="w-full bg-orange-500 text-slate-950 font-bold py-1 rounded text-[9px] hover:brightness-110">
                                  Submit Verified Review
                                </button>
                              </form>
                            </div>
                          )}

                        </div>
                      ))}
                    </div>

                    {/* Interactive Realtime GPS Map Telemetry Simulator (Right column) */}
                    <div className="lg:col-span-8 space-y-6">
                      
                      {/* Live GPS Telemetry values dashboard */}
                      <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 space-y-4">
                        
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex h-3 w-3 rounded-full bg-emerald-500 animate-ping"></span>
                            <h3 className="font-bold text-sm text-white">Live RTO Telemetry Satellite Link</h3>
                          </div>
                          
                          <div className="flex gap-3 text-xs">
                            <div><span className="text-slate-500">Speed:</span> <strong className="text-orange-400 font-mono text-sm">{simulatedSpeed} km/h</strong></div>
                            <div><span className="text-slate-500">Fuel Level:</span> <strong className="text-emerald-400 font-mono text-sm">{simulatedFuel}%</strong></div>
                            <div><span className="text-slate-500">Milestone Progress:</span> <strong className="text-indigo-400 font-mono text-sm">{markerProgress}%</strong></div>
                          </div>
                        </div>

                        {/* VISUAL SVG MAP SIMULATOR */}
                        <div className="bg-slate-950 rounded-xl p-4 border border-slate-800/80 relative overflow-hidden">
                          <span className="absolute top-2 right-2 bg-slate-900/90 text-[10px] text-slate-400 px-2 py-0.5 rounded border border-slate-800 uppercase tracking-widest font-mono">
                            MAP CONTROLLER
                          </span>

                          {/* MAP CANVAS representation of common Indian National Highway */}
                          <div className="h-64 relative flex items-center justify-center">
                            
                            {/* Graphic background representing terrains */}
                            <svg className="w-full h-full" viewBox="0 0 600 240">
                              {/* Background color */}
                              <rect width="600" height="240" rx="10" fill="#0c1322" />
                              
                              {/* Grid lines */}
                              <g stroke="#1e293b" strokeWidth="0.5">
                                <line x1="100" y1="0" x2="100" y2="240" />
                                <line x1="200" y1="0" x2="200" y2="240" />
                                <line x1="300" y1="0" x2="300" y2="240" />
                                <line x1="400" y1="0" x2="400" y2="240" />
                                <line x1="500" y1="0" x2="500" y2="240" />
                                <line x1="0" y1="80" x2="600" y2="80" />
                                <line x1="0" y1="160" x2="600" y2="160" />
                              </g>

                              {/* Hills / Landmark representations */}
                              <path d="M 50 140 Q 120 40 190 140 Z" fill="#1e293b" opacity="0.3" />
                              <path d="M 380 160 Q 450 60 520 160 Z" fill="#1e293b" opacity="0.4" />

                              {/* Highway Road (Drawn as a wavy curve path) */}
                              <path 
                                d="M 40 120 C 180 30, 320 210, 560 120" 
                                fill="none" 
                                stroke="#475569" 
                                strokeWidth="32" 
                                strokeLinecap="round" 
                              />
                              <path 
                                d="M 40 120 C 180 30, 320 210, 560 120" 
                                fill="none" 
                                stroke="#1e293b" 
                                strokeWidth="26" 
                                strokeLinecap="round" 
                              />
                              
                              {/* Highway Center Dashed Yellow Line */}
                              <path 
                                d="M 40 120 C 180 30, 320 210, 560 120" 
                                fill="none" 
                                stroke="#fbbf24" 
                                strokeWidth="2" 
                                strokeDasharray="10, 15" 
                                strokeLinecap="round" 
                              />

                              {/* Location Pins / Cities landmarks on the map */}
                              <g transform="translate(60, 100)">
                                <circle cx="0" cy="0" r="14" fill="#1e293b" stroke="#3b82f6" strokeWidth="2" />
                                <text x="0" y="4" fontSize="9" fill="#94a3b8" textAnchor="middle" fontWeight="bold">Start</text>
                                <text x="0" y="-18" fontSize="10" fill="#fff" textAnchor="middle" fontWeight="bold">Pickup Hub</text>
                              </g>

                              <g transform="translate(540, 100)">
                                <circle cx="0" cy="0" r="14" fill="#1e293b" stroke="#ef4444" strokeWidth="2" />
                                <text x="0" y="4" fontSize="9" fill="#94a3b8" textAnchor="middle" fontWeight="bold">End</text>
                                <text x="0" y="-18" fontSize="10" fill="#fff" textAnchor="middle" fontWeight="bold">Hotel Drop point</text>
                              </g>

                              <g transform="translate(300, 160)">
                                <circle cx="0" cy="0" r="5" fill="#f59e0b" />
                                <text x="0" y="16" fontSize="8" fill="#e2e8f0" textAnchor="middle">Toll Gate 3A</text>
                              </g>

                              {/* Animated Car Marker along the path. 
                                  We estimate position along the wavy curve based on markerProgress state */}
                              {(() => {
                                // Simple Bezier calculation for visual marker position estimation
                                const t = markerProgress / 100;
                                // Cubic Bezier points matching the path: P0(40,120), P1(180,30), P2(320,210), P3(560,120)
                                const x = Math.pow(1 - t, 3) * 40 + 3 * Math.pow(1 - t, 2) * t * 180 + 3 * (1 - t) * Math.pow(t, 2) * 320 + Math.pow(t, 3) * 560;
                                const y = Math.pow(1 - t, 3) * 120 + 3 * Math.pow(1 - t, 2) * t * 30 + 3 * (1 - t) * Math.pow(t, 2) * 210 + Math.pow(t, 3) * 120;
                                
                                return (
                                  <g transform={`translate(${x}, ${y - 12})`}>
                                    {/* Car marker icon background */}
                                    <rect x="-16" y="-10" width="32" height="20" rx="4" fill="#f97316" stroke="#fff" strokeWidth="1.5" className="shadow-lg" />
                                    <polygon points="-8,-6 -2,-10 2,-10 8,-6" fill="#1e293b" />
                                    {/* Wheels */}
                                    <circle cx="-10" cy="11" r="3.5" fill="#000" />
                                    <circle cx="10" cy="11" r="3.5" fill="#000" />
                                    <text x="0" y="4" fontSize="8" fill="#000" textAnchor="middle" fontWeight="black">BND</text>
                                    {/* Pulse effect */}
                                    <circle cx="0" cy="0" r="16" fill="none" stroke="#f97316" strokeWidth="1" className="animate-ping" opacity="0.4" />
                                  </g>
                                );
                              })()}

                            </svg>

                            <div className="absolute bottom-3 left-3 bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 text-[11px] text-slate-300">
                              <span className="block font-bold text-orange-400">🚨 GPS Tracking Status: Live</span>
                              <span>Passing NH-48 Express highway stretch. Speed normal.</span>
                            </div>

                            <button
                              onClick={() => {
                                setMarkerProgress(3);
                                setSimulatedSpeed(45);
                                addNotification('GPS Rebooted', 'Recalibrating satellite feedback with vehicle black-box OBD tracker.', 'info');
                              }}
                              className="absolute bottom-3 right-3 bg-slate-800 hover:bg-slate-700 text-[10px] text-white py-1 px-2.5 rounded border border-slate-700 font-bold"
                            >
                              Restart GPS Route Simulation
                            </button>

                          </div>

                        </div>

                        {/* Assigned Driver Details Panel */}
                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-4">
                          
                          <div className="flex items-center gap-3">
                            <img 
                              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150" 
                              alt="Driver Avatar" 
                              className="w-14 h-14 object-cover rounded-full border border-orange-500/50" 
                            />
                            <div>
                              <span className="text-[10px] uppercase tracking-wider font-bold text-orange-500">ASSIGNED TRIP DRIVER</span>
                              <h4 className="font-bold text-sm text-white">Ramesh Sawant (Verified Chauffeur)</h4>
                              <p className="text-xs text-slate-400">⭐ 4.8 Rating • Speaking Hindi, English & Konkani</p>
                              <a href="tel:+919876543210" className="inline-flex items-center gap-1 text-[11px] text-emerald-400 mt-1 hover:underline">
                                <Phone className="w-3 h-3" /> Call Driver +91 98765 43210
                              </a>
                            </div>
                          </div>

                          <div className="bg-slate-900/60 p-3 rounded-lg space-y-1 text-xs">
                            <span className="text-slate-400 font-bold">RTO Compliance Checklist & Insurance policy</span>
                            <div className="text-[11px] text-slate-300 space-y-1">
                              <p>✔ Comprehensive Car Insurance valid till Dec 2026</p>
                              <p>✔ FastTag Active (Low Balance Auto-Reload enabled)</p>
                              <p>✔ RTO permit and Pollution certificate checked</p>
                            </div>
                          </div>

                        </div>

                      </div>

                    </div>

                  </div>
                )}

              </div>
            )}

            {/* SCREEN RENDER A4: SUPPORT SCREEN */}
            {customerTab === 'support' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                <div className="lg:col-span-2 space-y-6">
                  
                  <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-3">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                      <HelpCircle className="w-5 h-5 text-orange-500" />
                      <span>Create Support Ticket / File Dispute Claim</span>
                    </h2>
                    <p className="text-xs text-slate-400">
                      We take customer safety and honest pricing seriously. If you have been charged incorrectly for tolls, experienced a breakdown, or have a dispute regarding security deposit, submit it here.
                    </p>

                    <form onSubmit={handleSupportSubmit} className="space-y-3 pt-2">
                      <div>
                        <label className="block text-xs text-slate-300 mb-1">Explain your issue or question in detail</label>
                        <textarea
                          rows={4}
                          value={supportMessage}
                          onChange={(e) => setSupportMessage(e.target.value)}
                          placeholder="e.g. Returned the Thar at 10 AM, but the host is claiming a delay charge of ₹500. Please check RTO GPS logs..."
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:ring-1 focus:ring-orange-500 outline-none"
                        ></textarea>
                      </div>

                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-slate-500">Your registered mobile number will be automatically attached.</span>
                        <button
                          type="submit"
                          className="bg-orange-500 hover:bg-orange-600 text-slate-950 font-extrabold px-5 py-2 rounded-lg text-xs"
                        >
                          Submit Support Ticket
                        </button>
                      </div>
                    </form>
                  </div>

                  <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-3">
                    <h3 className="font-bold text-sm text-white border-b border-slate-800 pb-2">Your Open Tickets</h3>
                    {supportTickets.length === 0 ? (
                      <p className="text-xs text-slate-500 italic">No tickets raised. All systems running smooth.</p>
                    ) : (
                      <div className="space-y-2">
                        {supportTickets.map((t) => (
                          <div key={t.id} className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex justify-between items-center">
                            <div>
                              <span className="text-[10px] bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-orange-400 font-bold">{t.id}</span>
                              <p className="text-xs text-slate-300 mt-1">{t.issue}</p>
                              <span className="text-[9px] text-slate-500">Filed on: {t.date}</span>
                            </div>

                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              t.status === 'Open' ? 'bg-orange-500/20 text-orange-400' : 'bg-slate-800 text-slate-400'
                            }`}>
                              {t.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>

                {/* FAQ list */}
                <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
                  <h3 className="font-bold text-sm text-white uppercase tracking-wider text-orange-500 border-b border-slate-800 pb-2">
                    India Travel FAQs
                  </h3>

                  <div className="space-y-3 text-xs">
                    <div>
                      <strong className="text-slate-200 block mb-1">Q: How does FASTag billing work?</strong>
                      <p className="text-slate-400">A: All BHARATDRIVE cars come pre-fitted with FASTag. The actual toll charges are automatically deducted from your security deposit, with no additional service fee.</p>
                    </div>

                    <div>
                      <strong className="text-slate-200 block mb-1">Q: Can I drive across state borders?</strong>
                      <p className="text-slate-400">A: Yes! You can take our self-drive cars across borders, but you will need to pay the state tax entry permit at the RTO checkpost directly.</p>
                    </div>

                    <div>
                      <strong className="text-slate-200 block mb-1">Q: What is the speed limit policy?</strong>
                      <p className="text-slate-400">A: RTO regulations mandate a maximum speed of 110 km/h. Exceeding this limit three times triggers automatic safe driving warnings and may incur a safety fee.</p>
                    </div>

                    <div>
                      <strong className="text-slate-200 block mb-1">Q: What documents are required for non-Indians?</strong>
                      <p className="text-slate-400">A: Foreign tourists require an International Driving Permit (IDP) along with passport copy and domestic license.</p>
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* SCREEN RENDER A5: PROFILE & DOCUMENTS */}
            {customerTab === 'profile' && (
              <div className="max-w-2xl mx-auto bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-6">
                
                <div className="flex items-center gap-4 border-b border-slate-800 pb-6">
                  <div className="w-16 h-16 bg-gradient-to-tr from-orange-500 to-amber-500 rounded-full flex items-center justify-center text-slate-950 font-black text-2xl">
                    AD
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-white">Aman Deep Singh</h2>
                    <p className="text-xs text-slate-400">Premium Self-Drive Member since 2025</p>
                    <span className="inline-block bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5 rounded mt-1.5">
                      ✓ Profile Verified (KYC Clear)
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-500 block">Registered Email ID</span>
                    <strong className="text-white text-sm">amandeep.singh@gmail.com</strong>
                  </div>

                  <div>
                    <span className="text-slate-500 block">Mobile Link (OTP Verified)</span>
                    <strong className="text-white text-sm">+91 91102-88231</strong>
                  </div>

                  <div>
                    <span className="text-slate-500 block">Active Driving License</span>
                    <strong className="text-white text-sm font-mono">DL-1420210087452</strong>
                  </div>

                  <div>
                    <span className="text-slate-500 block">Preferred City Hub</span>
                    <strong className="text-white text-sm">Delhi NCR</strong>
                  </div>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                  <h3 className="text-xs uppercase font-extrabold text-orange-500 tracking-wider">Your Stored Legal KYC Documents</h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                    <div className="bg-slate-900 p-3 rounded border border-slate-800 flex items-center justify-between">
                      <div>
                        <span className="block text-slate-400">Driver License Photo</span>
                        <strong className="text-slate-200">DL_AMANDEEP_IN.jpg</strong>
                      </div>
                      <span className="text-emerald-400">Verified ✔</span>
                    </div>

                    <div className="bg-slate-900 p-3 rounded border border-slate-800 flex items-center justify-between">
                      <div>
                        <span className="block text-slate-400">Government ID Proof</span>
                        <strong className="text-slate-200">AADHAAR_CARD.png</strong>
                      </div>
                      <span className="text-emerald-400">Verified ✔</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 text-xs">
                  <span className="text-slate-300 font-bold block">🛡️ Privacy & Security compliance policy</span>
                  <p className="text-slate-500 text-[11px]">
                    BharatDrive is PCI-DSS secure and GDPR compliant. Stored document scans are heavily encrypted and used strictly for mandatory RTO registration and police authorization logs. We do not sell or lease your identity documents.
                  </p>
                </div>

              </div>
            )}

          </div>
        )}


        {/* ----------------- RENDER MODE B: DRIVER APP PERSPECTIVE ----------------- */}
        {activeMode === 'driver' && (
          <div className="space-y-6">
              
              <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-black text-white flex items-center gap-2">
                    <Navigation className="w-5 h-5 text-emerald-400" />
                    <span>Driver Dashboard</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Manage assigned trips, navigation status, customer calls, and daily chauffeur earnings from a normal dashboard layout.
                  </p>
                </div>
                
                <span className="text-xs bg-emerald-950 text-emerald-400 px-3 py-1.5 rounded-full font-bold border border-emerald-800 w-fit">
                  Online and accepting trips
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-5 text-white space-y-1 border border-emerald-400/30">
                <span className="text-[10px] uppercase tracking-wider text-slate-200 block font-bold">TODAY'S CHAUFFEUR EARNINGS</span>
                <div className="flex justify-between items-end">
                  <span className="text-3xl font-black">₹2,050</span>
                  <span className="text-xs bg-black/30 px-2 py-1 rounded">2 Trips Completed</span>
                </div>
                <div className="text-[9px] text-emerald-100 flex justify-between pt-1">
                  <span>Base Trip Fare: ₹1,500</span>
                  <span>Chauffeur Allowance: ₹550</span>
                </div>
              </div>

              <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800">
                <span className="text-[10px] uppercase tracking-wider text-slate-500 block font-bold">Route Status</span>
                <p className="text-sm font-bold text-white mt-2">{driverStateMsg}</p>
                <p className="text-[11px] text-slate-500 mt-2">Live GPS pinging every 4.2 seconds. RTO over-speed alert active above 100 km/h.</p>
              </div>

              <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800">
                <span className="text-[10px] uppercase tracking-wider text-slate-500 block font-bold">Driver Compliance</span>
                <div className="space-y-1 text-xs text-slate-300 mt-2">
                  <p>Verified commercial profile</p>
                  <p>Police verification complete</p>
                  <p>App navigation and customer calls enabled</p>
                </div>
              </div>
              </div>

              {/* Trip assignments simulator */}
              <div className="space-y-3">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">ASSIGNED JOBS TODAY</span>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {driverTrips.map((t) => (
                  <div 
                    key={t.id} 
                    className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-3 text-xs"
                  >
                    <div className="flex justify-between items-center">
                      <span className="bg-orange-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded">
                        {t.status}
                      </span>
                      <span className="text-emerald-400 font-bold">Est: ₹{t.earning}</span>
                    </div>

                    <div className="space-y-1.5">
                      <h4 className="font-bold text-white text-sm">{t.carName}</h4>
                      <p className="text-[11px]"><strong className="text-slate-400">Customer:</strong> {t.customerName} ({t.customerPhone})</p>
                      <p className="text-[11px]"><strong className="text-slate-400">Pick Address:</strong> {t.pickupAddress}</p>
                      <p className="text-[11px]"><strong className="text-slate-400">Drop Address:</strong> {t.dropAddress}</p>
                    </div>

                    {t.notes && (
                      <div className="p-2 bg-slate-900 rounded border border-slate-800/80 text-[10px] text-slate-400">
                        <strong>Customer Note:</strong> {t.notes}
                      </div>
                    )}

                    {t.status === 'Assigned' && (
                      <div className="pt-2 flex gap-2">
                        <button
                          onClick={() => {
                            setDriverTrips(prev => prev.map(item => item.id === t.id ? { ...item, status: 'In Transit' } : item));
                            setDriverStateMsg('Passenger picked up successfully! Navigating to JW Marriott Juhu via Worli Sea Link.');
                            addNotification('Trip Started by Driver', 'Chauffeur marked trip as In Transit.', 'info');
                          }}
                          className="w-1/2 bg-orange-500 text-slate-950 font-bold py-2 rounded text-[11px] text-center"
                        >
                          Mark Picked Up
                        </button>
                        <button
                          onClick={() => {
                            setDriverTrips(prev => prev.map(item => item.id === t.id ? { ...item, status: 'Completed' } : item));
                            setDriverStateMsg('Chauffeur trip finished. Auto-invoice sent to passenger.');
                            addNotification('Trip Finished by Driver', 'Chauffeur marked trip completed successfully.', 'success');
                          }}
                          className="w-1/2 bg-slate-800 text-white font-bold py-2 rounded text-[11px] text-center"
                        >
                          Mark Completed
                        </button>
                      </div>
                    )}

                  </div>
                ))}
                </div>
              </div>

              <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 space-y-3">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">CHAUFFEUR MAP CONTROL PANEL</span>
                <div className="bg-slate-950 p-3 rounded text-xs space-y-1 border border-slate-800">
                  <p className="text-slate-300 font-bold">ℹ️ Status: <span className="text-orange-400">{driverStateMsg}</span></p>
                  <p className="text-[11px] text-slate-500">Live GPS pinging at 4.2 seconds interval. RTO over-speeding alert active above 100km/h.</p>
                </div>

                <button
                  onClick={() => {
                    setDriverTrips(prev => prev.map(t => ({ ...t, status: 'Assigned' })));
                    setDriverStateMsg('Reset state to initial Assigned trips.');
                    addNotification('Driver Reset Done', 'Restored assigned jobs.');
                  }}
                  className="bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs font-bold py-2 px-4 rounded border border-slate-800"
                >
                  Reset Driver Simulator State
                </button>
              </div>

          </div>
        )}


        {/* ----------------- RENDER MODE C: FLEET OWNER SYSTEM ----------------- */}
        {activeMode === 'fleet' && (
          <div className="space-y-6">
            
            <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800">
              <h2 className="text-xl font-black text-white mb-1 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-blue-400" />
                <span>Fleet Owner Dashboard Terminal</span>
              </h2>
              <p className="text-xs text-slate-400">
                Register new vehicles, manage availability status, configure pricing packages, and track earnings per vehicle model.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Add Vehicle Form Panel (Left) */}
              <div className="lg:col-span-5 bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
                  <Plus className="w-4 h-4 text-orange-500" />
                  <span>Register New Vehicle to Fleet</span>
                </h3>

                {newCarSuccessMsg && (
                  <div className="p-3 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded-lg text-xs font-bold">
                    {newCarSuccessMsg}
                  </div>
                )}

                <form onSubmit={handleAddVehicle} className="space-y-3 text-xs">
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Car Model Name</label>
                      <input 
                        type="text" 
                        required 
                        placeholder="e.g. Thar 4x4, Harrier" 
                        value={newCarName}
                        onChange={(e) => setNewCarName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white" 
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Brand / Manufacturer</label>
                      <select 
                        value={newCarBrand}
                        onChange={(e) => setNewCarBrand(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white"
                      >
                        <option value="Mahindra">Mahindra</option>
                        <option value="Tata">Tata</option>
                        <option value="Toyota">Toyota</option>
                        <option value="Hyundai">Hyundai</option>
                        <option value="Honda">Honda</option>
                        <option value="Maruti Suzuki">Maruti Suzuki</option>
                        <option value="BMW">BMW Luxury</option>
                        <option value="Royal Enfield">Royal Enfield</option>
                        <option value="Ola Electric">Ola Electric</option>
                        <option value="Bajaj">Bajaj</option>
                        <option value="Ashok Leyland">Ashok Leyland</option>
                        <option value="Force">Force</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Car Type Category</label>
                      <select 
                        value={newCarType}
                        onChange={(e) => setNewCarType(e.target.value as any)}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white"
                      >
                        {VEHICLE_TYPES.map((type) => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Transmission</label>
                      <select 
                        value={newCarTransmission}
                        onChange={(e) => setNewCarTransmission(e.target.value as any)}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white"
                      >
                        <option value="Automatic">Automatic</option>
                        <option value="Manual">Manual</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Fuel Type</label>
                      <select 
                        value={newCarFuel}
                        onChange={(e) => setNewCarFuel(e.target.value as any)}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white"
                      >
                        <option value="Petrol">Petrol</option>
                        <option value="Diesel">Diesel</option>
                        <option value="EV">Electric (EV)</option>
                        <option value="CNG">CNG</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Seating Cap</label>
                      <input 
                        type="number" 
                        min={1} 
                        max={40} 
                        value={newCarSeats}
                        onChange={(e) => setNewCarSeats(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white" 
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Price/Day (₹)</label>
                      <input 
                        type="number" 
                        step={100} 
                        min={1000} 
                        value={newCarPrice}
                        onChange={(e) => setNewCarPrice(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white" 
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Security Deposit (₹)</label>
                      <input 
                        type="number" 
                        step={100} 
                        min={1000} 
                        value={newCarDeposit}
                        onChange={(e) => setNewCarDeposit(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white" 
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">City Hub Location</label>
                      <select 
                        value={newCarCity}
                        onChange={(e) => setNewCarCity(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white"
                      >
                        {CITIES.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Mileage Specs</label>
                      <input 
                        type="text" 
                        placeholder="e.g. 15 kmpl or 400km range" 
                        value={newCarMileage}
                        onChange={(e) => setNewCarMileage(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white" 
                      />
                    </div>
                  </div>

                  <div className="p-3 bg-slate-950 rounded border border-slate-800/80">
                    <span className="block text-[10px] text-slate-500 font-bold mb-1 uppercase">IMAGE INTEGRATION</span>
                    <p className="text-[10px] text-slate-400">
                      We will automatically assign a premium certified stock image of high resolution based on your selected type ({newCarType}) for demo purposes.
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-blue-500 hover:bg-blue-600 text-slate-950 font-black py-2.5 rounded text-xs transition-all"
                  >
                    🚀 Push Vehicle Live to Customer Search Catalog
                  </button>

                </form>
              </div>

              {/* Fleet List & Maintenance Status Tracker (Right) */}
              <div className="lg:col-span-7 space-y-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
                  Your Active Registered Cars ({vehicles.length})
                </span>

                <div className="space-y-3">
                  {vehicles.map((car) => (
                    <div 
                      key={car.id} 
                      className="bg-slate-900 rounded-xl p-4 border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <img 
                          src={car.images[0]} 
                          alt={car.name} 
                          className="w-16 h-12 object-cover rounded border border-slate-800" 
                        />
                        <div>
                          <h4 className="font-bold text-white text-sm">{car.brand} {car.name}</h4>
                          <div className="flex flex-wrap gap-1.5 mt-1 text-[10px] text-slate-400">
                            <span className="bg-slate-950 px-1.5 py-0.5 rounded">📍 {car.location}</span>
                            <span className="bg-slate-950 px-1.5 py-0.5 rounded">💰 ₹{car.pricePerDay}/day</span>
                            <span className="bg-slate-950 px-1.5 py-0.5 rounded">⭐ {car.rating} Rating</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-end gap-2 text-right w-full sm:w-auto">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          car.available 
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' 
                            : 'bg-red-500/20 text-red-400 border border-red-500/30'
                        }`}>
                          {car.available ? 'Available' : 'Booked / Maintenance'}
                        </span>

                        <div className="flex gap-1.5 mt-1">
                          <button
                            onClick={() => toggleVehicleAvailability(car.id)}
                            className="bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 px-2 py-1 rounded text-[10px] font-semibold"
                          >
                            Toggle Status
                          </button>
                          
                          <button
                            onClick={() => {
                              // Simulate maintenance checklist trigger
                              addNotification(
                                'Scheduled Maintenance', 
                                `Car ${car.brand} ${car.name} is now booked for standard brake fluid checkup.`, 
                                'info'
                              );
                            }}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded text-[10px]"
                          >
                            🔧 Service Logs
                          </button>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>

              </div>

            </div>

          </div>
        )}


        {/* ----------------- RENDER MODE D: ADMIN PANEL ----------------- */}
        {activeMode === 'admin' && (
          <div className="space-y-6">
            
            {/* Quick Metrics Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              
              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                  <span>Total Gross Bookings</span>
                  <Coins className="w-4 h-4 text-orange-500" />
                </div>
                <strong className="text-2xl font-black text-white">₹38,500</strong>
                <span className="text-[10px] text-emerald-400 block mt-1">📈 +18.2% since yesterday</span>
              </div>

              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                  <span>Active Live Rentals</span>
                  <Car className="w-4 h-4 text-blue-400" />
                </div>
                <strong className="text-2xl font-black text-white">
                  {bookings.filter(b => b.status === 'Active').length} Rides
                </strong>
                <span className="text-[10px] text-slate-400 block mt-1">On GPS tracking maps</span>
              </div>

              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                  <span>Pending KYC Checks</span>
                  <UserCheck className="w-4 h-4 text-amber-500" />
                </div>
                <strong className="text-2xl font-black text-white">
                  {bookings.filter(b => b.status === 'Pending Verification').length} Files
                </strong>
                <span className="text-[10px] text-amber-400 block mt-1">Requires manual verification</span>
              </div>

              <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                  <span>Open Disputes/Claims</span>
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                </div>
                <strong className="text-2xl font-black text-white">
                  {disputes.filter(d => d.status !== 'Resolved').length} Disputes
                </strong>
                <span className="text-[10px] text-red-400 block mt-1">Damage debates & deposit hold</span>
              </div>

            </div>

            {/* Admin actions block */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* KYC Document Verification System (Left side) */}
              <div className="lg:col-span-6 space-y-4">
                <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-3">
                  <h3 className="font-extrabold text-sm text-white uppercase tracking-wider text-orange-500 flex items-center justify-between">
                    <span>KYC Document Verification Queues</span>
                    <span className="bg-orange-500/20 text-orange-400 text-xs px-2 py-0.5 rounded-full font-bold">Action Needed</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Review and verify driving licenses uploaded by passengers. Accepting will instantly validate their booking and dispatch RTO trip parameters.
                  </p>

                  <div className="space-y-3 pt-2">
                    {bookings.length === 0 ? (
                      <p className="text-xs text-slate-500 italic">No bookings registered yet in prototype.</p>
                    ) : (
                      bookings.map((b) => (
                        <div key={b.id} className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-3 text-xs">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-xs font-bold text-white block">{b.customerName}</span>
                              <span className="text-[10px] text-slate-500">Booking Reference: {b.id}</span>
                            </div>

                            <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                              b.status === 'Active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                            }`}>
                              {b.status}
                            </span>
                          </div>

                          <div className="bg-slate-900 p-2 rounded border border-slate-800 text-[11px] text-slate-300">
                            <p>🎫 <strong>Driver License ID:</strong> <span className="font-mono text-orange-400">{b.customerDL}</span></p>
                            <p className="mt-1">📄 <strong>Uploaded Scan:</strong> <span className="text-blue-400 underline">DL_VERIFIED_PHOTO_DEEP.jpg</span></p>
                          </div>

                          {b.status === 'Pending Verification' && (
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleKycStatus(b.id, true)}
                                className="w-1/2 bg-emerald-500 text-slate-950 font-black py-1.5 rounded text-[10px]"
                              >
                                Accept & Approve KYC ✔
                              </button>
                              <button
                                onClick={() => handleKycStatus(b.id, false)}
                                className="w-1/2 bg-red-500 text-white font-bold py-1.5 rounded text-[10px]"
                              >
                                Reject DL Proof
                              </button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Disputes Resolution Board */}
                <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-4">
                  <h3 className="font-bold text-sm text-white uppercase tracking-wider text-red-500 flex items-center justify-between">
                    <span>Dispute & Claim Resolutions</span>
                    <AlertTriangle className="w-4 h-4" />
                  </h3>

                  <div className="space-y-3">
                    {disputes.map((d) => (
                      <div key={d.id} className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-300">{d.customerName}</span>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                            d.status === 'Resolved' ? 'bg-slate-800 text-slate-400' : 'bg-red-500/20 text-red-400'
                          }`}>
                            {d.status}
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-400">
                          <strong>Issue ({d.issueType}):</strong> {d.description}
                        </p>

                        <div className="flex justify-between items-center pt-1 border-t border-slate-900">
                          <span className="text-[10px] text-slate-500">Filed on {d.date}</span>
                          
                          {d.status !== 'Resolved' && (
                            <div className="flex gap-1">
                              <button
                                onClick={() => handleResolveDispute(d.id, 'Refunded')}
                                className="bg-emerald-500 text-slate-950 text-[10px] font-bold px-2 py-1 rounded"
                              >
                                Release Refund Deposit
                              </button>
                              <button
                                onClick={() => handleResolveDispute(d.id, 'Closed')}
                                className="bg-slate-800 text-white text-[10px] px-2 py-1 rounded"
                              >
                                Dismiss Debate
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Coupon Management & Booking Catalog Control (Right side) */}
              <div className="lg:col-span-6 space-y-6">
                
                {/* Coupon Generator Card */}
                <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
                  <h3 className="font-bold text-sm text-white uppercase tracking-wider text-orange-500 flex items-center gap-2 border-b border-slate-800 pb-2">
                    <Tag className="w-4 h-4 text-amber-500" />
                    <span>Coupon & Promotion Management</span>
                  </h3>

                  {adminMsg && (
                    <div className="p-3 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded-lg text-xs font-bold">
                      {adminMsg}
                    </div>
                  )}

                  <form onSubmit={handleCreateCoupon} className="space-y-3 text-xs">
                    
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-400 mb-1">Coupon Code</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. MONSOON30"
                          value={newCouponCode}
                          onChange={(e) => setNewCouponCode(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-bold uppercase"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 mb-1">Discount Type</label>
                        <select
                          value={newCouponType}
                          onChange={(e) => setNewCouponType(e.target.value as any)}
                          className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white"
                        >
                          <option value="Fixed">Fixed Amount (₹)</option>
                          <option value="Percentage">Percentage (%)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-400 mb-1">Discount Value</label>
                        <input
                          type="number"
                          required
                          min={1}
                          value={newCouponValue}
                          onChange={(e) => setNewCouponValue(Number(e.target.value))}
                          className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 mb-1">Min Booking Amount Required</label>
                        <input
                          type="number"
                          required
                          min={1}
                          value={newCouponMin}
                          onChange={(e) => setNewCouponMin(Number(e.target.value))}
                          className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1">Promo Description</label>
                      <input
                        type="text"
                        required
                        value={newCouponDesc}
                        onChange={(e) => setNewCouponDesc(e.target.value)}
                        placeholder="e.g. Save flat 15% on family Toyota Innova roadtrips"
                        className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-orange-500 hover:bg-orange-600 text-slate-950 font-black py-2 rounded text-xs transition-all"
                    >
                      ✔ Activate Coupon Code Instantly
                    </button>

                  </form>

                  {/* List of active coupons */}
                  <div className="pt-2">
                    <span className="text-xs font-bold text-slate-300 block mb-2">Live Promotion Codes Database</span>
                    <div className="space-y-1.5 text-xs max-h-48 overflow-y-auto">
                      {coupons.map((c) => (
                        <div key={c.code} className="bg-slate-950 p-2 rounded border border-slate-800 flex justify-between items-center">
                          <div>
                            <strong className="text-orange-400 text-xs font-mono">{c.code}</strong>
                            <p className="text-[10px] text-slate-400 mt-0.5">{c.description}</p>
                          </div>
                          <div className="text-right text-[10px]">
                            <span className="block font-bold text-white">
                              {c.discountType === 'Fixed' ? `₹${c.value} Off` : `${c.value}% Off`}
                            </span>
                            <span className="text-slate-500">Min: ₹{c.minBookingValue}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Simulated Audit Logs */}
                <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
                  <h3 className="font-bold text-sm text-white uppercase tracking-wider text-orange-500">
                    System Audit Trail (Compliance Logs)
                  </h3>

                  <div className="space-y-2 text-[11px] font-mono text-slate-400">
                    <p className="flex justify-between"><span className="text-slate-500">[12:44:02]</span> <span>GPS Tracker connected to car-1 Thar 4x4 (Goa hub)</span></p>
                    <p className="flex justify-between"><span className="text-slate-500">[12:40:55]</span> <span>FASTag balance auto-swept through SBI bank portal</span></p>
                    <p className="flex justify-between"><span className="text-slate-500">[12:35:10]</span> <span>AWS instance server CPU utilization normal (3.4%)</span></p>
                    <p className="flex justify-between"><span className="text-slate-500">[12:12:00]</span> <span>Driver Ramesh Sawant checked out successfully</span></p>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="bg-slate-950 border-t border-slate-900 py-8 mt-12 text-slate-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-6">
          
          <div className="space-y-3">
            <span className="text-lg font-black text-white tracking-widest bg-gradient-to-r from-orange-500 to-amber-400 bg-clip-text text-transparent">
              BHARATDRIVE
            </span>
            <p className="text-slate-500">
              India's premium self-drive ecosystem with integrated chauffeur capabilities. Verified fleet, automated RTO audits, with zero safety compromises.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-slate-200 uppercase tracking-widest mb-3 text-[11px]">MVP Tested Cities</h4>
            <ul className="space-y-1 text-slate-500">
              <li>Delhi NCR (Noida/Gurugram)</li>
              <li>Mumbai (Juhu/Bandra)</li>
              <li>Bengaluru (Indiranagar)</li>
              <li>Pune (Koregaon Park)</li>
              <li>Goa (Panaji/Candolim)</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-200 uppercase tracking-widest mb-3 text-[11px]">PRD Target Modules</h4>
            <div className="flex flex-wrap gap-1">
              <span className="bg-slate-900 border border-slate-800 text-[10px] px-2 py-0.5 rounded text-slate-400">Instant Car Discovery</span>
              <span className="bg-slate-900 border border-slate-800 text-[10px] px-2 py-0.5 rounded text-slate-400">Sandbox Payments</span>
              <span className="bg-slate-900 border border-slate-800 text-[10px] px-2 py-0.5 rounded text-slate-400">OCR Document Upload</span>
              <span className="bg-slate-900 border border-slate-800 text-[10px] px-2 py-0.5 rounded text-slate-400">RTO GPS Tracker Map</span>
              <span className="bg-slate-900 border border-slate-800 text-[10px] px-2 py-0.5 rounded text-slate-400">Disputes Resolved Panel</span>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-slate-200 uppercase tracking-widest mb-3 text-[11px]">Corporate Offices</h4>
            <p className="text-slate-500">
              BharatDrive Headquarters Complex<br />
              Level 4, Cyber City Phase II,<br />
              Gurugram, Haryana - 122002<br />
              🇮🇳 Made in India for the Indian Roads.
            </p>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-4 mt-8 pt-4 border-t border-slate-900/60 text-center text-[10px] text-slate-600 flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>© 2026 BHARATDRIVE Technologies Pvt Ltd. All rights reserved. Self-drive and Chauffeur registration complies with Motor Vehicles Act 1988.</span>
          <div className="flex gap-4">
            <a href="#privacy" className="hover:underline">Privacy Policy</a>
            <a href="#terms" className="hover:underline">Rental Terms</a>
            <a href="#rto" className="hover:underline">RTO Permits</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
