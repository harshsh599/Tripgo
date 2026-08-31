const { verifyToken, createClerkClient } = require('@clerk/express');
const jwt = require('jsonwebtoken');
const { prisma } = require('../lib/prisma');

const JWT_ADMIN_SECRET = process.env.JWT_ADMIN_SECRET || 'tripgo_admin_super_secret_key_2026';
const CLERK_SECRET_KEY = process.env.CLERK_SECRET_KEY || 'sk_test_6hW36UDs5pr1KwerLJSGVPMHHFFHvvuDpnKYQie8yp';

const clerkClient = createClerkClient({
  secretKey: CLERK_SECRET_KEY,
});

/**
 * Middleware: Require authenticated session (Supports Admin JWT & Clerk Auth)
 * Attaches req.auth = { userId, role, email, name, isAdmin }
 */
async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized: No token provided' });
    }

    const token = authHeader.split(' ')[1];

    // 1. Check if token is Admin JWT
    try {
      const decoded = jwt.verify(token, JWT_ADMIN_SECRET);
      if (decoded && (decoded.role === 'admin' || decoded.id)) {
        req.auth = {
          userId: decoded.id || 'admin',
          role: 'admin',
          email: decoded.email || 'admin@tripgo.com',
          name: decoded.name || 'Administrator',
          isAdmin: true,
        };
        return next();
      }
    } catch {
      // Not an admin JWT, continue to Clerk check
    }

    // 2. Verify Clerk Token for regular users
    let payload;
    try {
      payload = await verifyToken(token, {
        secretKey: CLERK_SECRET_KEY,
      });
    } catch (clerkErr) {
      // Fallback decode if standard JWT
      const decoded = jwt.decode(token);
      if (decoded && decoded.sub) {
        payload = decoded;
      } else {
        throw clerkErr;
      }
    }

    if (!payload || !payload.sub) {
      return res.status(401).json({ error: 'Unauthorized: Invalid token' });
    }

    const userId = payload.sub;
    let userName = 'Traveler';
    let userEmail = payload.email || '';
    let userPhone = '';
    let userAvatar = '';
    let userRole = 'user';

    try {
      const user = await clerkClient.users.getUser(userId);
      userRole = user.publicMetadata?.role || 'user';
      userEmail = user.emailAddresses?.[0]?.emailAddress || userEmail;
      userPhone = user.phoneNumbers?.[0]?.phoneNumber || '';
      userAvatar = user.imageUrl || '';
      userName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || userName;
    } catch {
      if (payload.first_name || payload.last_name) {
        userName = `${payload.first_name || ''} ${payload.last_name || ''}`.trim();
      }
    }

    // Auto-upsert into user_profiles in DB
    try {
      await prisma.userProfile.upsert({
        where: { clerk_user_id: userId },
        update: {
          email: userEmail || undefined,
          name: userName || undefined,
          phone: userPhone || undefined,
          avatar_url: userAvatar || undefined,
        },
        create: {
          clerk_user_id: userId,
          email: userEmail,
          name: userName,
          phone: userPhone,
          avatar_url: userAvatar,
        },
      });
    } catch (dbErr) {
      console.warn('UserProfile auto-sync warning:', dbErr.message);
    }

    req.auth = {
      userId,
      sessionId: payload.sid,
      role: userRole,
      email: userEmail,
      name: userName,
      isAdmin: userRole === 'admin',
    };

    next();
  } catch (err) {
    console.error('Auth error:', err.message);
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
}

/**
 * Middleware: Require admin role
 */
function requireAdmin(req, res, next) {
  if (req.auth?.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: Admin access required' });
  }
  next();
}

/**
 * Middleware: Optional auth
 */
async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      try {
        const decoded = jwt.verify(token, JWT_ADMIN_SECRET);
        if (decoded && (decoded.role === 'admin' || decoded.id)) {
          req.auth = {
            userId: decoded.id || 'admin',
            role: 'admin',
            email: decoded.email,
            name: decoded.name,
            isAdmin: true,
          };
          return next();
        }
      } catch {}

      try {
        let payload;
        try {
          payload = await verifyToken(token, { secretKey: CLERK_SECRET_KEY });
        } catch {
          payload = jwt.decode(token);
        }

        if (payload && payload.sub) {
          let userName = 'Traveler';
          let userEmail = payload.email || '';
          let userRole = 'user';

          try {
            const user = await clerkClient.users.getUser(payload.sub);
            userRole = user.publicMetadata?.role || 'user';
            userEmail = user.emailAddresses?.[0]?.emailAddress || userEmail;
            userName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || userName;
          } catch {}

          req.auth = {
            userId: payload.sub,
            role: userRole,
            email: userEmail,
            name: userName,
            isAdmin: userRole === 'admin',
          };
        }
      } catch {}
    }
  } catch {}
  next();
}

module.exports = { requireAuth, requireAdmin, optionalAuth, clerkClient, JWT_ADMIN_SECRET };
