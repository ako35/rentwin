// The other published posts, newest first: the "Diğer yazılar" list under a
// post, for the public API and the bot prerender alike.
const loadOtherPosts = (prisma, postId) =>
  prisma.blogPost.findMany({
    where: { published: true, id: { not: postId } },
    select: { slug: true, title: true },
    orderBy: { publishedAt: "desc" },
    take: 5,
  });

module.exports = { loadOtherPosts };
