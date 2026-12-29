import { Link } from "react-router-dom";

/**
 * Drop-in replacement for react-router's <Link>.
 * Addresses that start with http(s):// open in a new tab as normal links
 * (the Store, Courses, Library and Tirth sites live on their own domains);
 * everything else is a normal in-app route.
 */
export const isExternalUrl = (to) => typeof to === "string" && /^https?:\/\//i.test(to);

const AppLink = ({ to, children, ...props }) =>
  isExternalUrl(to) ? (
    <a href={to} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  ) : (
    <Link to={to} {...props}>
      {children}
    </Link>
  );

export default AppLink;