const router = require('express').Router();
const jwt = require('jsonwebtoken');
const { prisma } = require('../lib/prisma');
const { requireAuth, requireAdmin, clerkClient, JWT_ADMIN_SECRET } = require('../middleware/auth');

async function syncClerkUsersWithDatabase() {
  try {
    if (clerkClient && clerkClient.users) {
      const clerkUsers = await clerkClient.users.getUserList({ limit: 100 });
      const users = Array.isArray(clerkUsers.data) ? clerkUsers.data : [];
      for (const u of users) {
        const email = u.emailAddresses?.[0]?.emailAddress || '';
        const name = `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.username || 'Traveler';
        const phone = u.phoneNumbers?.[0]?.phoneNumber || '';
        const avatar_url = u.imageUrl || '';

        await prisma.userProfile.upsert({
          where: { clerk_user_id: u.id },
          update: {
            email: email || undefined,
            name: name || undefined,
            phone: phone || undefined,
            avatar_url: avatar_url || undefined,
          },
          create: {
            clerk_user_id: u.id,
            email,
            name,
            phone,
            avatar_url,
          },
        });
      }
    }
  } catch (err) {
    console.warn('Clerk user sync notice:', err.message);
  }
}

// Public Admin Login: ID / Username & Password (DB + Env fallback)
router.post('/login', async (req, res, next) => {
  try {
    const { username, id, email, password } = req.body;
    const loginId = (username || id || email || '').trim();
    const loginPass = (password || '').trim();

    const expectedId = (process.env.ADMIN_ID || process.env.ADMIN_USERNAME || 'admin').trim();
    const expectedPass = (process.env.ADMIN_PASSWORD || 'admin123').trim();

    if (!loginId || !loginPass) {
      return res.status(400).json({ error: 'Admin ID / Username and Password are required' });
    }

    let adminRecord = null;

    // 1. Check DB admin_users table
    try {
      adminRecord = await prisma.adminUser.findFirst({
        where: {
          OR: [
            { username: loginId },
            { email: loginId },
          ],
        },
      });
    } catch {
      // If table query fails, continue to fallback
    }

    if (adminRecord) {
      if (adminRecord.password !== loginPass) {
        return res.status(401).json({ error: 'Invalid Admin ID or Password' });
      }
    } else {
      // 2. Fallback check against env credentials
      if (loginId !== expectedId || loginPass !== expectedPass) {
        return res.status(401).json({ error: 'Invalid Admin ID or Password' });
      }

      // Upsert root admin into DB
      try {
        adminRecord = await prisma.adminUser.upsert({
          where: { username: expectedId },
          update: { password: expectedPass },
          create: {
            username: expectedId,
            password: expectedPass,
            name: 'Super Administrator',
            email: process.env.ADMIN_EMAIL || 'admin@tripgo.com',
            role: 'Super Admin',
            is_root: true,
          },
        });
      } catch {
        adminRecord = {
          id: expectedId,
          username: expectedId,
          name: 'Super Administrator',
          role: 'Super Admin',
          email: process.env.ADMIN_EMAIL || 'admin@tripgo.com',
          is_root: true,
        };
      }
    }

    // Generate JWT token for Admin
    const token = jwt.sign(
      {
        id: adminRecord.id || expectedId,
        username: adminRecord.username || expectedId,
        email: adminRecord.email || 'admin@tripgo.com',
        name: adminRecord.name || 'Administrator',
        role: 'admin',
        admin_role: adminRecord.role || 'Super Admin',
      },
      JWT_ADMIN_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Admin login successful',
      token,
      admin: {
        id: adminRecord.id,
        username: adminRecord.username,
        name: adminRecord.name,
        role: adminRecord.role,
        email: adminRecord.email,
        is_root: adminRecord.is_root,
      },
    });
  } catch (err) {
    next(err);
  }
});

// All routes below this point require authenticated admin
router.use(requireAuth, requireAdmin);

// GET /api/admin/me — verify admin token and return session
router.get('/me', async (req, res) => {
  res.json({
    admin: {
      id: req.auth.userId,
      email: req.auth.email,
      name: req.auth.name,
      role: req.auth.role,
    },
  });
});

// GET /api/admin/dashboard — summary metrics
router.get('/dashboard', async (req, res, next) => {
  try {
    await syncClerkUsersWithDatabase();

    const [
      totalUsers,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      revenueAggregate,
      totalDestinations,
      totalHotels,
      totalPackages,
      recentBookings,
      monthlyPayments,
    ] = await Promise.all([
      prisma.userProfile.count(),
      prisma.booking.count(),
      prisma.booking.count({ where: { status: 'Pending' } }),
      prisma.booking.count({ where: { status: 'Confirmed' } }),
      prisma.payment.aggregate({
        where: { status: 'Paid' },
        _sum: { amount: true },
      }),
      prisma.destination.count(),
      prisma.hotel.count(),
      prisma.package.count(),
      prisma.booking.findMany({
        take: 10,
        orderBy: { created_at: 'desc' },
      }),
      prisma.payment.findMany({
        where: {
          status: 'Paid',
          paid_at: {
            gte: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000),
          },
        },
        select: {
          amount: true,
          paid_at: true,
        },
      }),
    ]);

    const totalRevenue = Number(revenueAggregate._sum.amount || 0);

    const monthlyRevenue = {};
    monthlyPayments.forEach(p => {
      if (p.paid_at) {
        const month = new Date(p.paid_at).toLocaleString('default', { month: 'short', year: '2-digit' });
        monthlyRevenue[month] = (monthlyRevenue[month] || 0) + Number(p.amount);
      }
    });

    res.json({
      metrics: {
        totalUsers,
        totalBookings,
        pendingBookings,
        confirmedBookings,
        totalRevenue,
        totalDestinations,
        totalHotels,
        totalPackages,
      },
      recentBookings,
      monthlyRevenue,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/users — list all users (paginated)
router.get('/users', async (req, res, next) => {
  try {
    await syncClerkUsersWithDatabase();

    const { limit = 50, offset = 0, search } = req.query;

    const where = {};
    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [rawUsers, total] = await Promise.all([
      prisma.userProfile.findMany({
        where,
        skip: Number(offset),
        take: Number(limit),
        orderBy: { created_at: 'desc' },
      }),
      prisma.userProfile.count({ where }),
    ]);

    const users = await Promise.all(
      rawUsers.map(async u => {
        const [bookingsCount, spentAgg] = await Promise.all([
          prisma.booking.count({
            where: {
              OR: [{ user_id: u.clerk_user_id }, { user_id: u.id }, { user_email: u.email }],
            },
          }),
          prisma.payment.aggregate({
            where: {
              status: 'Paid',
              booking: {
                OR: [{ user_id: u.clerk_user_id }, { user_id: u.id }, { user_email: u.email }],
              },
            },
            _sum: { amount: true },
          }),
        ]);

        return {
          ...u,
          role: 'user',
          bookings_count: bookingsCount,
          total_spent: Number(spentAgg._sum.amount || 0),
        };
      })
    );

    res.json({ users, total });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/bookings — all bookings
router.get('/bookings', async (req, res, next) => {
  try {
    const { status, limit = 50, offset = 0 } = req.query;

    const where = {};
    if (status && status !== 'All') where.status = status;

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        payments: {
          select: { status: true, amount: true },
        },
      },
      skip: Number(offset),
      take: Number(limit),
      orderBy: { created_at: 'desc' },
    });

    res.json({ bookings });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/payments — all payments
router.get('/payments', async (req, res, next) => {
  try {
    const { status, limit = 50, offset = 0 } = req.query;

    const where = {};
    if (status && status !== 'All') where.status = status;

    const payments = await prisma.payment.findMany({
      where,
      include: {
        booking: {
          select: {
            booking_type: true,
            user_id: true,
            user_email: true,
          },
        },
      },
      skip: Number(offset),
      take: Number(limit),
      orderBy: { created_at: 'desc' },
    });

    res.json({ payments });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/reports — exportable reports with live breakdown stats
router.get('/reports', async (req, res, next) => {
  try {
    const { type = 'bookings', from, to } = req.query;
    const fromDate = from ? new Date(`${from}T00:00:00.000Z`) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const toDate = to ? new Date(`${to}T23:59:59.999Z`) : new Date();

    if (type === 'bookings') {
      const items = await prisma.booking.findMany({
        where: {
          created_at: {
            gte: fromDate,
            lte: toDate,
          },
        },
        orderBy: { created_at: 'desc' },
      });

      const total = items.length;
      const confirmed = items.filter(b => b.status === 'Confirmed').length;
      const pending = items.filter(b => b.status === 'Pending').length;
      const cancelled = items.filter(b => b.status === 'Cancelled').length;
      const completed = items.filter(b => b.status === 'Completed').length;
      const revenue = items
        .filter(b => b.status === 'Confirmed' || b.status === 'Completed')
        .reduce((sum, b) => sum + Number(b.total_amount || 0), 0);

      return res.json({
        type: 'bookings',
        summary: { total, confirmed, pending, cancelled, completed, revenue },
        items,
        total,
        from: fromDate,
        to: toDate,
      });
    } else if (type === 'revenue') {
      const items = await prisma.payment.findMany({
        where: {
          status: 'Paid',
          paid_at: {
            gte: fromDate,
            lte: toDate,
          },
        },
        include: {
          booking: {
            select: {
              booking_type: true,
              user_email: true,
              travel_date: true,
            },
          },
        },
        orderBy: { paid_at: 'desc' },
      });

      const total = items.reduce((sum, p) => sum + Number(p.amount || 0), 0);
      const hotel = items
        .filter(p => p.booking?.booking_type?.toLowerCase() === 'hotel')
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);
      const pkg = items
        .filter(p => p.booking?.booking_type?.toLowerCase() === 'package')
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);
      const transport = items
        .filter(p => p.booking?.booking_type?.toLowerCase() === 'transport')
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);

      return res.json({
        type: 'revenue',
        summary: { total, hotel, package: pkg, transport },
        items: items.map(p => ({
          id: p.id,
          booking_id: p.booking_id,
          booking_type: p.booking?.booking_type || 'General',
          user_email: p.booking?.user_email || '—',
          amount: Number(p.amount),
          payment_method: p.payment_method || 'Online Payment',
          transaction_id: p.transaction_id || '—',
          paid_at: p.paid_at,
        })),
        total: items.length,
        totalRevenue: total,
        from: fromDate,
        to: toDate,
      });
    } else if (type === 'users') {
      const [items, totalUsersAllTime, activeBookings] = await Promise.all([
        prisma.userProfile.findMany({
          where: {
            created_at: {
              gte: fromDate,
              lte: toDate,
            },
          },
          orderBy: { created_at: 'desc' },
        }),
        prisma.userProfile.count(),
        prisma.booking.findMany({
          where: { status: { in: ['Confirmed', 'Pending'] } },
          select: { user_id: true, user_email: true },
        }),
      ]);

      const activeEmailSet = new Set(activeBookings.map(b => b.user_email).filter(Boolean));
      const activeIdSet = new Set(activeBookings.map(b => b.user_id).filter(Boolean));

      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const newThisMonth = items.filter(u => new Date(u.created_at) >= thirtyDaysAgo).length;
      const activeCount = items.filter(u => activeEmailSet.has(u.email) || activeIdSet.has(u.clerk_user_id) || activeIdSet.has(u.id)).length;

      return res.json({
        type: 'users',
        summary: {
          total: totalUsersAllTime,
          new_in_range: items.length,
          new_this_month: newThisMonth,
          active: activeCount,
        },
        items,
        total: items.length,
        from: fromDate,
        to: toDate,
      });
    }

    res.status(400).json({ error: 'Invalid report type' });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/users — create user
router.post('/users', async (req, res, next) => {
  try {
    const { name, email, phone, role } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const clerkUserId = `user_local_${Date.now()}`;
    const user = await prisma.userProfile.create({
      data: {
        clerk_user_id: clerkUserId,
        name: name || '',
        email,
        phone: phone || '',
      },
    });

    res.status(201).json({ user, message: 'User created successfully' });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/users/:id — update user profile (name, email, phone)
router.put('/users/:id', async (req, res, next) => {
  try {
    const { name, email, phone } = req.body;
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(req.params.id);

    if (isUUID) {
      const user = await prisma.userProfile.update({
        where: { id: req.params.id },
        data: {
          ...(name !== undefined && { name }),
          ...(email !== undefined && { email }),
          ...(phone !== undefined && { phone }),
        },
      });
      return res.json({ user, message: 'User updated successfully' });
    }

    const user = await prisma.userProfile.update({
      where: { clerk_user_id: req.params.id },
      data: {
        ...(name !== undefined && { name }),
        ...(email !== undefined && { email }),
        ...(phone !== undefined && { phone }),
      },
    });
    res.json({ user, message: 'User updated successfully' });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/users/:id — cascade delete customer/user profile, their bookings, payments, and reviews
router.delete('/users/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

    // 1. Identify all identifiers (id, clerk_user_id, email)
    const users = await prisma.userProfile.findMany({
      where: {
        OR: [
          ...(isUUID ? [{ id }] : []),
          { clerk_user_id: id },
          { email: id },
        ],
      },
    });

    const userIds = new Set([id]);
    const userEmails = new Set();

    users.forEach(u => {
      if (u.id) userIds.add(u.id);
      if (u.clerk_user_id) userIds.add(u.clerk_user_id);
      if (u.email) userEmails.add(u.email);
    });

    const idList = Array.from(userIds);
    const emailList = Array.from(userEmails);

    // 2. Find all customer bookings
    const bookings = await prisma.booking.findMany({
      where: {
        OR: [
          { user_id: { in: idList } },
          ...(emailList.length > 0 ? [{ user_email: { in: emailList } }] : []),
        ],
      },
      select: { id: true },
    });

    const bookingIds = bookings.map(b => b.id);

    // 3. Delete payments linked to these bookings
    if (bookingIds.length > 0) {
      await prisma.payment.deleteMany({
        where: { booking_id: { in: bookingIds } },
      });
    }

    // 4. Delete bookings
    if (bookingIds.length > 0) {
      await prisma.booking.deleteMany({
        where: { id: { in: bookingIds } },
      });
    }

    // 5. Delete reviews created by this user
    await prisma.hotelReview.deleteMany({
      where: { user_id: { in: idList } },
    });

    // 6. Delete user profile
    const deleted = await prisma.userProfile.deleteMany({
      where: {
        OR: [
          ...(isUUID ? [{ id }] : []),
          { clerk_user_id: { in: idList } },
          ...(emailList.length > 0 ? [{ email: { in: emailList } }] : []),
        ],
      },
    });

    res.json({
      message: 'Customer and all associated bookings, payments, and reviews deleted successfully from database',
      deletedUsersCount: deleted.count,
      deletedBookingsCount: bookingIds.length,
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/bookings/:id — delete booking and its payments
router.delete('/bookings/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

    if (isUUID) {
      await prisma.payment.deleteMany({ where: { booking_id: id } });
      await prisma.booking.deleteMany({ where: { id } });
    }

    res.json({ message: 'Booking and associated payments deleted successfully' });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/payments/:id — delete payment record
router.delete('/payments/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

    if (isUUID) {
      await prisma.payment.deleteMany({ where: { id } });
    }

    res.json({ message: 'Payment record deleted successfully' });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/users/:userId/role — set user role
router.put('/users/:userId/role', async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) return res.status(400).json({ error: 'Invalid role' });

    try {
      const { clerkClient } = require('../middleware/auth');
      await clerkClient.users.updateUser(req.params.userId, {
        publicMetadata: { role },
      });
    } catch {
      // Clerk user may not exist if created locally
    }

    res.json({ message: `User role updated to ${role}` });
  } catch (err) {
    next(err);
  }
});

// ============================================================
// ADMIN USERS / TEAM MANAGEMENT (Database-Backed)
// ============================================================

// GET /api/admin/admins — list all admin users from DB
router.get('/admins', async (req, res, next) => {
  try {
    let adminsList = [];
    try {
      adminsList = await prisma.adminUser.findMany({
        orderBy: [{ is_root: 'desc' }, { created_at: 'asc' }],
      });
    } catch {}

    // If no admin users exist in DB, create initial root superadmin
    if (!adminsList.length) {
      try {
        const root = await prisma.adminUser.create({
          data: {
            username: process.env.ADMIN_ID || 'admin',
            password: process.env.ADMIN_PASSWORD || 'admin123',
            name: 'Super Administrator',
            email: process.env.ADMIN_EMAIL || 'admin@tripgo.com',
            phone: '+91 98000 00000',
            role: 'Super Admin',
            is_root: true,
          },
        });
        adminsList = [root];
      } catch {}
    }

    res.json({ admins: adminsList });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/admins — add new admin in DB
router.post('/admins', async (req, res, next) => {
  try {
    const { name, email, phone, role, password, username } = req.body;
    if (!email || !name) return res.status(400).json({ error: 'Name and email are required' });

    const adminUsername = username || email.split('@')[0] || `admin_${Date.now()}`;
    const adminPassword = password || 'admin123';

    const newAdmin = await prisma.adminUser.create({
      data: {
        username: adminUsername,
        password: adminPassword,
        name,
        email,
        phone: phone || '',
        role: role || 'Operations Admin',
        is_root: false,
      },
    });

    res.status(201).json({
      admin: newAdmin,
      message: 'Admin account created successfully in database',
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/admins/:id — update admin info (including Super Admin) in DB
router.put('/admins/:id', async (req, res, next) => {
  try {
    const { name, email, phone, role, password } = req.body;
    const isRootId = req.params.id === (process.env.ADMIN_ID || 'admin') || req.params.id === 'admin';

    // Find admin by UUID or by username
    const existing = await prisma.adminUser.findFirst({
      where: {
        OR: [
          { id: req.params.id.length === 36 ? req.params.id : undefined },
          { username: req.params.id },
          { is_root: isRootId ? true : undefined },
        ].filter(Boolean),
      },
    });

    if (existing) {
      const updated = await prisma.adminUser.update({
        where: { id: existing.id },
        data: {
          ...(name !== undefined && { name }),
          ...(email !== undefined && { email }),
          ...(phone !== undefined && { phone }),
          ...(role !== undefined && !existing.is_root && { role }),
          ...(password && { password }),
        },
      });

      if (existing.is_root && password) {
        process.env.ADMIN_PASSWORD = password;
      }

      return res.json({ admin: updated, message: 'Admin updated successfully in database' });
    }

    res.status(404).json({ error: 'Admin user not found' });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/admins/:id — delete admin from DB
router.delete('/admins/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    if (id === (process.env.ADMIN_ID || 'admin') || id === 'admin') {
      return res.status(400).json({ error: 'Cannot delete the primary Super Admin account' });
    }

    const existing = await prisma.adminUser.findFirst({
      where: {
        OR: [
          { id: id.length === 36 ? id : undefined },
          { username: id },
        ].filter(Boolean),
      },
    });

    if (existing?.is_root) {
      return res.status(400).json({ error: 'Cannot delete the primary Super Admin account' });
    }

    if (existing) {
      await prisma.adminUser.delete({
        where: { id: existing.id },
      });
      return res.json({ message: 'Admin account removed successfully from database' });
    }

    res.json({ message: 'Admin removed' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
