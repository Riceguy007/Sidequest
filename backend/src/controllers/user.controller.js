const prisma = require('../lib/prisma');

// GET /api/users/:username - Public profile (no PII)
exports.getProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { username: req.params.username },
      select: {
        id: true,
        username: true,
        avatar: true,
        points: true,
        ratingTotal: true,
        ratingCount: true,
        violationsCount: true,
        isBanned: true,
        createdAt: true,
      },
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// PATCH /api/users/me - Update UPI ID, avatar
exports.updateMe = async (req, res) => {
  try {
    const { upiId, avatar } = req.body;
    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: { upiId, avatar },
      select: { id: true, username: true, upiId: true, avatar: true, points: true },
    });

    // Sync updated user back to frontend local storage via response
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Update failed' });
  }
};

// POST /api/users/:id/rate - Rate a deliverer (1-5 stars)
exports.rateUser = async (req, res) => {
  try {
    const { rating } = req.body;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target) return res.status(404).json({ error: 'User not found' });
    if (target.id === req.user.id) return res.status(400).json({ error: 'Cannot rate yourself' });

    await prisma.user.update({
      where: { id: req.params.id },
      data: {
        ratingTotal: { increment: rating },
        ratingCount: { increment: 1 },
      },
    });
    res.json({ message: 'Rating submitted' });
  } catch (err) {
    res.status(500).json({ error: 'Rating failed' });
  }
};
