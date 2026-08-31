const router = require('express').Router();
const { prisma } = require('../lib/prisma');

// POST /api/webhooks/clerk — sync Clerk user events to Supabase PostgreSQL via Prisma
router.post('/clerk', async (req, res) => {
  try {
    const { type, data } = req.body;

    if (type === 'user.created') {
      const { id, email_addresses, first_name, last_name, created_at } = data;
      await prisma.userProfile.upsert({
        where: { clerk_user_id: id },
        create: {
          clerk_user_id: id,
          email: email_addresses?.[0]?.email_address,
          name: `${first_name || ''} ${last_name || ''}`.trim(),
          created_at: new Date(created_at),
        },
        update: {
          email: email_addresses?.[0]?.email_address,
          name: `${first_name || ''} ${last_name || ''}`.trim(),
        },
      });
    }

    if (type === 'user.updated') {
      const { id, email_addresses, first_name, last_name } = data;
      await prisma.userProfile.updateMany({
        where: { clerk_user_id: id },
        data: {
          email: email_addresses?.[0]?.email_address,
          name: `${first_name || ''} ${last_name || ''}`.trim(),
        },
      });
    }

    if (type === 'user.deleted') {
      await prisma.userProfile.deleteMany({
        where: { clerk_user_id: data.id },
      });
    }

    res.json({ received: true });
  } catch (err) {
    console.error('Webhook error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
