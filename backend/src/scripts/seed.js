'use strict';

/**
 * Seed script: `npm run seed`
 * WARNING: clears all users, listings, conversations and messages, then
 * creates demo accounts + sample listings. Demo passwords are for local
 * development only — never seed a production database with them.
 */

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Listing = require('../models/Listing');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`;

const DEMO_PASSWORD = 'demo1234';

async function seed() {
  await connectDB();

  await Promise.all([
    Message.deleteMany({}),
    Conversation.deleteMany({}),
    Listing.deleteMany({}),
    User.deleteMany({}),
  ]);

  const [arul, priya, meera, karthik] = await User.create([
    { name: 'Arul Babu', email: 'arul@campus.edu', password: DEMO_PASSWORD, college: 'Sri Krishna College' },
    { name: 'Priya Sharma', email: 'priya@campus.edu', password: DEMO_PASSWORD, college: 'Sri Krishna College' },
    { name: 'Meera Nair', email: 'meera@campus.edu', password: DEMO_PASSWORD, college: 'Coimbatore College of Engineering' },
    { name: 'Karthik Raja', email: 'karthik@campus.edu', password: DEMO_PASSWORD, college: 'Karpagam College' },
  ]);

  const listings = await Listing.create([
    {
      title: 'Engineering Mathematics Textbook (Sem 3)',
      description:
        'BS Grewal Engineering Mathematics, 44th edition. Highlighted a few chapters, otherwise clean. Perfect for Anna University syllabus.',
      price: 350,
      category: 'books',
      condition: 'good',
      images: [img('photo-1544716278-ca5e3f4abd8c')],
      college: 'Sri Krishna College',
      location: 'Kuniyamuthur, Coimbatore',
      seller: arul._id,
    },
    {
      title: 'Data Structures Using C — Reema Thareja',
      description:
        'Almost new copy, bought last semester and barely used after placements prep shifted to LeetCode. No markings inside.',
      price: 280,
      category: 'books',
      condition: 'like-new',
      images: [img('photo-1512820790803-83ca734da794')],
      college: 'Sri Krishna College',
      location: 'Kuniyamuthur, Coimbatore',
      seller: priya._id,
    },
    {
      title: 'Casio fx-991ES Plus Scientific Calculator',
      description:
        'Works perfectly, allowed in semester exams. Selling because I upgraded to the fx-991CW. Battery replaced last month.',
      price: 650,
      category: 'electronics',
      condition: 'good',
      images: [img('photo-1554224155-6726b3ff858f')],
      college: 'Coimbatore College of Engineering',
      location: 'Peelamedu, Coimbatore',
      seller: meera._id,
    },
    {
      title: 'boAt Rockerz Wireless Headphones',
      description:
        'Bluetooth headphones with 40-hour battery backup. Used for one semester in the hostel, ear cushions still soft. Comes with charging cable.',
      price: 1499,
      category: 'electronics',
      condition: 'like-new',
      images: [img('photo-1505740420928-5e560c06d30e')],
      college: 'Karpagam College',
      location: 'Eachanari, Coimbatore',
      seller: karthik._id,
    },
    {
      title: 'Mechanical Keyboard (RGB, Blue Switches)',
      description:
        'Full-size mechanical keyboard, great for coding and gaming. All keys working, keycaps cleaned. Reason for selling: shifting to a 75% keyboard.',
      price: 1800,
      category: 'electronics',
      condition: 'good',
      images: [img('photo-1587829741301-dc798b83add3')],
      college: 'Sri Krishna College',
      location: 'RS Puram, Coimbatore',
      seller: arul._id,
    },
    {
      title: 'Hero Sprint Single-Speed Cycle',
      description:
        'Sturdy cycle for hostel-to-college rides. New brake pads and chain oiled recently. Includes lock and bell.',
      price: 4500,
      category: 'cycles',
      condition: 'good',
      images: [img('photo-1485965120184-e220f721d03e')],
      college: 'Sri Krishna College',
      location: 'Kuniyamuthur, Coimbatore',
      seller: priya._id,
    },
    {
      title: 'Firefox Geared Cycle (21 Speed)',
      description:
        '21-speed geared cycle, ridden mostly on weekends around Coimbatore. Tyres have plenty of life left. Selling as I am moving out of the hostel.',
      price: 7200,
      category: 'cycles',
      condition: 'like-new',
      images: [img('photo-1507035895480-2b3156c31fc8')],
      college: 'Coimbatore College of Engineering',
      location: 'Saravanampatti, Coimbatore',
      seller: meera._id,
    },
    {
      title: 'Wooden Study Table with Drawer',
      description:
        'Compact study table that fits hostel rooms well. One drawer, sturdy legs, minor scratches on the top. Pickup only from near college gate.',
      price: 2200,
      category: 'furniture',
      condition: 'good',
      images: [img('photo-1524758631624-e2822e304c36')],
      college: 'Karpagam College',
      location: 'Eachanari, Coimbatore',
      seller: karthik._id,
    },
    {
      title: 'Ergonomic Study Chair',
      description:
        'Comfortable chair for long study and coding sessions. Height adjustable, wheels roll smoothly. Used for one year.',
      price: 2800,
      category: 'furniture',
      condition: 'good',
      images: [img('photo-1592078615290-033ee584e267')],
      college: 'Sri Krishna College',
      location: 'Gandhipuram, Coimbatore',
      seller: arul._id,
    },
    {
      title: 'DBMS Handwritten Notes (Complete Unit 1–5)',
      description:
        'Neat handwritten DBMS notes covering all five units with diagrams and previous-year questions marked. Helped me score an A last sem.',
      price: 199,
      category: 'notes',
      condition: 'good',
      images: [img('photo-1456513080510-7bf3a84b82f8')],
      college: 'Sri Krishna College',
      location: 'Kuniyamuthur, Coimbatore',
      seller: priya._id,
    },
    {
      title: 'College Fest Hoodie (Size M)',
      description:
        'Official fest hoodie from last year, worn twice. Size M, navy blue. Washed and ready to go.',
      price: 499,
      category: 'clothing',
      condition: 'like-new',
      images: [img('photo-1551028719-00167b16eac5')],
      college: 'Coimbatore College of Engineering',
      location: 'Peelamedu, Coimbatore',
      seller: meera._id,
      status: 'sold',
    },
    {
      title: 'Laptop Backpack (15.6 inch, Water Resistant)',
      description:
        'Padded laptop compartment, three zips, rain cover included. Fits charger, books and a water bottle easily.',
      price: 799,
      category: 'other',
      condition: 'good',
      images: [img('photo-1553062407-98eeb64c6a62')],
      college: 'Karpagam College',
      location: 'Singanallur, Coimbatore',
      seller: karthik._id,
    },
  ]);

  // A couple of favorites + one sample conversation so the UI is not empty on first login.
  const cycle = listings.find((l) => l.category === 'cycles');
  const headphones = listings.find((l) => l.title.includes('Headphones'));
  await User.updateOne({ _id: arul._id }, { $addToSet: { favorites: { $each: [cycle._id, headphones._id] } } });

  const conversation = await Conversation.create({
    listing: cycle._id,
    buyer: arul._id,
    seller: priya._id,
    lastMessage: 'Sure, I will be near the main gate after 4 PM.',
  });
  await Message.create([
    {
      conversation: conversation._id,
      sender: arul._id,
      text: 'Hi Priya, is the cycle still available? Can I see it today evening?',
    },
    {
      conversation: conversation._id,
      sender: priya._id,
      text: 'Sure, I will be near the main gate after 4 PM.',
    },
  ]);

  console.log(`Seeded ${await User.countDocuments()} users and ${listings.length} listings.`);
  console.log('Demo accounts (password for all: demo1234):');
  for (const user of [arul, priya, meera, karthik]) {
    console.log(`  ${user.email}  (${user.name}, ${user.college})`);
  }
}

seed()
  .then(async () => {
    await mongoose.connection.close();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error(`Seed failed: ${err.message}`);
    await mongoose.connection.close().catch(() => {});
    process.exit(1);
  });
