import DOMPurify from "dompurify";
import { useNavigate } from "react-router-dom";
import { useCallback } from "react";
import { jwtEncode } from "./index";

export const useNavigation = () => {
  const navigate = useNavigate();

  const navigateTo = useCallback(
    (pageName, options = {}) => {
      if (!navigate) {
        /* console.warn: "Navigation not available - Router context missing" */
        return;
      }
      try {
        navigate(`/${jwtEncode({ page: pageName })}`, options);
      } catch {
        /* console.error: "Navigation error:", err */
        navigate(`/${pageName}`, options);
      }
    },
    [navigate]
  );

  return { navigateTo };
};

/**
 * Sanitize string input to prevent XSS attacks
 * Uses DOMPurify for robust sanitization
 * @param {string} str - Input string to sanitize
 * @returns {string} Sanitized string
 */
export const sanitizeString = (str) => {
  if (!str || typeof str !== "string") return "";

  // Use DOMPurify for comprehensive sanitization
  const sanitized = DOMPurify.sanitize(str, {
    ALLOWED_TAGS: [], // Strip all HTML tags
    ALLOWED_ATTR: [], // Strip all attributes
  });

  // Additional cleanup for common XSS vectors
  return sanitized
    .replace(/javascript:/gi, "")
    .replace(/on\w+=/gi, "")
    .replace(/data:text\/html/gi, "")
    .trim();
};

/**
 * Sanitize HTML content for safe rendering
 * @param {string} html - HTML string to sanitize
 * @returns {string} Sanitized HTML
 */
export const sanitizeHtml = (html) => {
  if (!html || typeof html !== "string") return "";
  return DOMPurify.sanitize(html);
};

/**
 * Format date/time string
 * @param {string} dateStr - Date string
 * @param {string} locale - Locale for formatting
 * @returns {string} Formatted date/time
 */
export const formatDateTime = (dateStr, locale = "id-ID") => {
  try {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? "-" : d.toLocaleString(locale);
  } catch {
    return "-";
  }
};

/**
 * Format date string
 * @param {string} dateStr - Date string
 * @param {string} locale - Locale for formatting
 * @returns {string} Formatted date
 */
export const formatDate = (dateStr, locale = "id-ID") => {
  try {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? "-" : d.toLocaleDateString(locale);
  } catch {
    return "-";
  }
};

export default {
  useNavigation,
  sanitizeString,
  sanitizeHtml,
  formatDateTime,
  formatDate,
};