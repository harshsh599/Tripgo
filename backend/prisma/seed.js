const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Trip-Go Database Seeding into Supabase PostgreSQL...\n');

  // 1. Clean existing records (optional, in order of dependencies)
  await prisma.auditLog.deleteMany({});
  await prisma.invoice.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.booking.deleteMany({});
  await prisma.hotelReview.deleteMany({});
  await prisma.hotel.deleteMany({});
  await prisma.package.deleteMany({});
  await prisma.transport.deleteMany({});
  await prisma.destination.deleteMany({});
  await prisma.userProfile.deleteMany({});
  try {
    await prisma.adminUser.deleteMany({});
  } catch {}

  console.log('🧹 Cleaned previous records.');

  // Seed Super Administrator Account in DB
  try {
    await prisma.adminUser.create({
      data: {
        username: 'admin',
        password: 'admin123',
        name: 'Super Administrator',
        email: 'admin@tripgo.com',
        phone: '+91 98000 00000',
        role: 'Super Admin',
        is_root: true,
      },
    });
    await prisma.adminUser.create({
      data: {
        username: 'operations',
        password: 'admin123',
        name: 'Operations Manager',
        email: 'ops@tripgo.com',
        phone: '+91 98000 00001',
        role: 'Operations Admin',
        is_root: false,
      },
    });
    console.log('✅ Seeded 2 Admin Accounts in Supabase DB (Super Admin & Operations Manager)');
  } catch (e) {
    console.log('Admin user seed notice:', e.message);
  }

  // 2. Seed Destinations
  const goa = await prisma.destination.create({
    data: {
      name: 'Goa',
      category: 'Beach',
      description: 'Sun-drenched beaches, vibrant nightlife, Portuguese heritage architecture, and world-class water sports along the Arabian Sea.',
      location: 'Goa, West Coast India',
      best_time: 'October to March',
      images: [
        'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      ],
      attractions: ['Calangute Beach', 'Baga Nightlife', 'Dudhsagar Falls', 'Basilica of Bom Jesus', 'Anjuna Flea Market'],
    },
  });

  const manali = await prisma.destination.create({
    data: {
      name: 'Manali',
      category: 'Hill Station',
      description: 'High-altitude Himalayan paradise surrounded by pine forests, snow-capped peaks, apple orchards, and thrilling adventure hubs.',
      location: 'Himachal Pradesh, India',
      best_time: 'March to June & Dec to Feb (Snow)',
      images: [
        'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
      ],
      attractions: ['Solang Valley', 'Rohtang Pass', 'Hadimba Temple', 'Old Manali Cafes', 'Jogini Waterfall'],
    },
  });

  const jaipur = await prisma.destination.create({
    data: {
      name: 'Jaipur',
      category: 'Heritage',
      description: 'The Pink City: majestic hilltop fortresses, opulent royal palaces, bustling bazaars, and vibrant Rajasthani cultural traditions.',
      location: 'Rajasthan, India',
      best_time: 'October to March',
      images: [
        'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80',
      ],
      attractions: ['Amber Fort', 'Hawa Mahal', 'City Palace', 'Nahargarh Sunset Point', 'Jantar Mantar'],
    },
  });

  const kerala = await prisma.destination.create({
    data: {
      name: 'Kerala',
      category: 'Cultural',
      description: "God's Own Country: tranquil emerald backwaters, lush Munnar tea gardens, Ayurvedic healing retreats, and Arabian coastlines.",
      location: 'South India',
      best_time: 'September to March',
      images: [
        'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1200&q=80',
      ],
      attractions: ['Alleppey Houseboats', 'Munnar Tea Hills', 'Athirappilly Falls', 'Periyar Wildlife Sanctuary', 'Kovalam Beach'],
    },
  });

  const ladakh = await prisma.destination.create({
    data: {
      name: 'Ladakh',
      category: 'Adventure',
      description: 'Rugged moonscapes, high-altitude passes, crystal azure lakes, and ancient Buddhist monasteries in the heart of the Himalayas.',
      location: 'Jammu & Kashmir / Ladakh, India',
      best_time: 'May to September',
      images: [
        'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80',
      ],
      attractions: ['Pangong Tso', 'Nubra Valley', 'Khardung La Pass', 'Thiksey Monastery', 'Magnetic Hill'],
    },
  });

  const varanasi = await prisma.destination.create({
    data: {
      name: 'Varanasi',
      category: 'Religious',
      description: 'The spiritual capital of India along the sacred Ganges river, famed for timeless Ganga Aarti ceremonies, ghats, and silk weaving.',
      location: 'Uttar Pradesh, India',
      best_time: 'November to February',
      images: [
        'https://images.unsplash.com/photo-1561361066-5b43cf54668b?auto=format&fit=crop&w=1200&q=80',
      ],
      attractions: ['Dashashwamedh Ghat', 'Kashi Vishwanath', 'Assi Ghat Aarti', 'Sarnath', 'Manikarnika Ghat'],
    },
  });

  console.log(`✅ Seeded 6 Destinations: Goa, Manali, Jaipur, Kerala, Ladakh, Varanasi`);

  // 3. Seed Hotels
  await prisma.hotel.createMany({
    data: [
      {
        name: 'Taj Exotica Resort & Spa',
        destination_id: goa.id,
        address: 'Calwaddo, Benaulim, Goa 403716',
        price_per_night: 18500,
        star_rating: 5,
        rating: 4.9,
        amenities: ['Private Beach', 'Swimming Pool', 'Jiva Spa', 'Free High-Speed WiFi', 'Multi-Cuisine Dining', 'Tennis Court'],
        images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80'],
      },
      {
        name: 'W Goa Luxury Beach Resort',
        destination_id: goa.id,
        address: 'Vagator Beach, Bardez, Goa 403509',
        price_per_night: 22000,
        star_rating: 5,
        rating: 4.8,
        amenities: ['Rock Pool', 'Spa by Clarins', 'Beachfront Bar', 'Fitness Center', 'Valet Parking'],
        images: ['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80'],
      },
      {
        name: 'The Himalayan Resort & Spa',
        destination_id: manali.id,
        address: 'Hadimba Road, Manali, Himachal Pradesh 175131',
        price_per_night: 8500,
        star_rating: 4,
        rating: 4.7,
        amenities: ['Mountain View Cottages', 'Central Heating', 'Heated Outdoor Pool', 'Multi-Cuisine Restaurant', 'Fireplace Lounge'],
        images: ['https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80'],
      },
      {
        name: 'Span Resort & Spa',
        destination_id: manali.id,
        address: 'Baragran, Manali-Kullu Highway 175129',
        price_per_night: 11000,
        star_rating: 5,
        rating: 4.8,
        amenities: ['Beas Riverfront', 'Luxury Spa', 'Helipad', 'Private Lawn', 'Fishing'],
        images: ['https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80'],
      },
      {
        name: 'Rambagh Palace (Grand Luxury)',
        destination_id: jaipur.id,
        address: 'Bhawani Singh Rd, Jaipur, Rajasthan 302005',
        price_per_night: 32000,
        star_rating: 5,
        rating: 5.0,
        amenities: ['Royal Heritage Palace', 'Peacock Gardens', 'Indoor & Outdoor Pool', 'Suvarna Mahal Dining', 'Butler Service'],
        images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80'],
      },
      {
        name: 'Kumarakom Lake Resort',
        destination_id: kerala.id,
        address: 'Vembanad Lake, Kumarakom, Kerala 686563',
        price_per_night: 16500,
        star_rating: 5,
        rating: 4.9,
        amenities: ['Meandering Pool', 'Ayurmana Heritage Spa', 'Backwater Cruises', 'Traditional Seafood Restaurant'],
        images: ['https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80'],
      },
    ],
  });

  console.log(`✅ Seeded 6 Premium Hotels`);

  // 4. Seed Packages
  await prisma.package.createMany({
    data: [
      {
        name: 'Magical Goa 4D/3N Beach & Cruise Escape',
        type: 'Holiday',
        destination_id: goa.id,
        price: 14999,
        duration_days: 4,
        max_persons: 6,
        is_featured: true,
        images: ['https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80'],
        includes: ['4-Star Beachfront Resort', 'Daily Buffet Breakfast', 'Mandovi Sunset River Cruise', 'Airport Transfers', 'North & South Goa Sightseeing'],
        excludes: ['Airfare', 'Personal Watersports', 'Alcoholic Beverages'],
      },
      {
        name: 'Romantic Manali Snow Valley Honeymoon',
        type: 'Honeymoon',
        destination_id: manali.id,
        price: 24999,
        duration_days: 5,
        max_persons: 2,
        is_featured: true,
        images: ['https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80'],
        includes: ['Luxury Valley-View Cottage', 'Candlelight Dinner & Cake', 'All Meals Included', 'Solang Pass Private Tour', 'Private AC Cab for Transfers'],
        excludes: ['Ski Gear Rental', 'Personal Expenses'],
      },
      {
        name: 'Royal Rajasthan Heritage Explorer',
        type: 'Family',
        destination_id: jaipur.id,
        price: 32500,
        duration_days: 6,
        max_persons: 8,
        is_featured: true,
        images: ['https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80'],
        includes: ['Heritage Haveli Stays', 'Chokhi Dhani Cultural Night', 'Private Certified Guide', 'All Palace Entry Tickets', 'Deluxe Innova Vehicle'],
        excludes: ['Camera Fees', 'Tips & Gratuities'],
      },
      {
        name: 'Kerala Backwaters & Houseboat Sanctuary',
        type: 'Holiday',
        destination_id: kerala.id,
        price: 19999,
        duration_days: 4,
        max_persons: 4,
        is_featured: true,
        images: ['https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80'],
        includes: ['Overnight AC Luxury Houseboat', 'Authentic Kerala Cuisine', 'Munnar Tea Estate Tour', 'Kathakali Dance Show', 'All Ground Transfers'],
        excludes: ['Ayurvedic Therapies (optional add-on)'],
      },
      {
        name: 'Ultimate Ladakh High Altitude Bike Adventure',
        type: 'Adventure',
        destination_id: ladakh.id,
        price: 38999,
        duration_days: 7,
        max_persons: 12,
        is_featured: false,
        images: ['https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80'],
        includes: ['Royal Enfield Himalayan Bike + Fuel', 'Camp Stays at Pangong Lake', 'Mechanic & Support Vehicle', 'Inner Line Permits', 'Oxygen Cylinders & First Aid'],
        excludes: ['Riding Gear', 'Security Deposit'],
      },
    ],
  });

  console.log(`✅ Seeded 5 Featured Holiday & Tour Packages`);

  // 5. Seed Transport
  const tomorrow = new Date(Date.now() + 86400000);
  const nextDay = new Date(Date.now() + 2 * 86400000);

  await prisma.transport.createMany({
    data: [
      {
        type: 'Flight',
        source: 'Mumbai (BOM)',
        destination: 'Goa (GOI)',
        departure_time: new Date(new Date(tomorrow).setHours(6, 30, 0, 0)),
        arrival_time: new Date(new Date(tomorrow).setHours(7, 45, 0, 0)),
        price: 3499,
        seats_available: 48,
        operator: 'IndiGo 6E-241',
        class_options: ['Economy', 'FastForward'],
      },
      {
        type: 'Flight',
        source: 'Delhi (DEL)',
        destination: 'Goa (GOX)',
        departure_time: new Date(new Date(tomorrow).setHours(10, 15, 0, 0)),
        arrival_time: new Date(new Date(tomorrow).setHours(13, 0, 0, 0)),
        price: 4999,
        seats_available: 32,
        operator: 'Air India AI-883',
        class_options: ['Economy', 'Premium Economy'],
      },
      {
        type: 'Bus',
        source: 'Delhi (ISBT Kashmere Gate)',
        destination: 'Manali (Mall Road)',
        departure_time: new Date(new Date(tomorrow).setHours(18, 0, 0, 0)),
        arrival_time: new Date(new Date(nextDay).setHours(8, 30, 0, 0)),
        price: 1399,
        seats_available: 22,
        operator: 'HPTDC Volvo Multi-Axle AC Sleeper',
        class_options: ['AC Sleeper', 'Semi-Sleeper'],
      },
      {
        type: 'Train',
        source: 'Delhi (NDLS)',
        destination: 'Jaipur (JP)',
        departure_time: new Date(new Date(tomorrow).setHours(6, 10, 0, 0)),
        arrival_time: new Date(new Date(tomorrow).setHours(10, 25, 0, 0)),
        price: 950,
        seats_available: 78,
        operator: 'Vande Bharat Express (20978)',
        class_options: ['Chair Car (CC)', 'Executive Class (EC)'],
      },
      {
        type: 'Taxi',
        source: 'Cochin International Airport (COK)',
        destination: 'Munnar / Alleppey',
        departure_time: new Date(new Date(tomorrow).setHours(9, 0, 0, 0)),
        arrival_time: new Date(new Date(tomorrow).setHours(13, 0, 0, 0)),
        price: 2800,
        seats_available: 6,
        operator: 'Trip-Go Verified Private AC SUV (Innova)',
        class_options: ['Standard AC', 'Prime SUV'],
      },
    ],
  });

  console.log(`✅ Seeded 5 Multi-Modal Transport Schedules (Flight, Bus, Train, Taxi)`);

  // 6. Seed Sample Customers & Admin Profiles
  const user1 = await prisma.userProfile.create({
    data: {
      clerk_user_id: 'user_priya_sharma_01',
      name: 'Priya Sharma',
      email: 'priya.sharma@example.com',
      phone: '+91 98765 43210',
    },
  });

  const user2 = await prisma.userProfile.create({
    data: {
      clerk_user_id: 'user_rahul_gupta_02',
      name: 'Rahul Gupta',
      email: 'rahul.gupta@example.com',
      phone: '+91 98765 43211',
    },
  });

  console.log(`✅ Seeded 2 Active Customer Profiles`);

  // 7. Seed Sample Bookings
  const hotelGoa = await prisma.hotel.findFirst({ where: { destination_id: goa.id } });
  const pkgManali = await prisma.package.findFirst({ where: { destination_id: manali.id } });

  if (hotelGoa) {
    const booking1 = await prisma.booking.create({
      data: {
        user_id: user1.clerk_user_id,
        user_email: user1.email,
        booking_type: 'Hotel',
        reference_id: hotelGoa.id,
        status: 'Confirmed',
        travel_date: new Date(tomorrow),
        guests: 2,
        total_amount: 18500,
      },
    });

    await prisma.payment.create({
      data: {
        booking_id: booking1.id,
        amount: 18500,
        status: 'Paid',
        payment_method: 'Razorpay',
        transaction_id: `pay_${Date.now()}_001`,
        paid_at: new Date(),
      },
    });
  }

  if (pkgManali) {
    const booking2 = await prisma.booking.create({
      data: {
        user_id: user2.clerk_user_id,
        user_email: user2.email,
        booking_type: 'Package',
        reference_id: pkgManali.id,
        status: 'Pending',
        travel_date: new Date(nextDay),
        guests: 2,
        total_amount: 24999,
      },
    });

    await prisma.payment.create({
      data: {
        booking_id: booking2.id,
        amount: 24999,
        status: 'Pending',
        payment_method: 'Razorpay',
      },
    });
  }

  console.log(`✅ Seeded 2 Live Bookings with Payments`);
  console.log('\n🎉 Supabase Database successfully seeded with 100% live data!\n');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
