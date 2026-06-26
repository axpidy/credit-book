import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

export const config = {
  // Protect all routes inside these paths
  matcher: [
    "/dashboard/:path*",
    "/borrowers/:path*",
    "/loans/:path*",
    "/reports/:path*",
    "/activities/:path*",
  ],
};
