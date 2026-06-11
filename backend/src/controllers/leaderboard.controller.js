const prisma = require('../lib/prisma');

exports.getLeaderboard = async (req, res) => {
  try {
    const top = await prisma.user.findMany({
      where: { isBanned: false },
      orderBy: { points: 'desc' },
      take: 20,
      select: {
        id: true,
        username: true,
        points: true,
        ratingTotal: true,
        ratingCount: true,
        avatar: true,
      }
    });
    res.json(top);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
};
