const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;

// ==========================================
// 1. GLOBAL MIDDLEWARE SETUP
// ==========================================
// Middleware to parse JSON bodies on each request
app.use(express.json());

// ==========================================
// 2. MAIN ROUTE DEFINITIONS
// ==========================================

// "/success" Route: Returns 200 status and success message
app.get("/success", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Success! Your request was processed successfully.",
  });
});

// "/error" Route: Intentionally throw an error to test error handling
app.get("/error", (req, res) => {
  // In synchronous routes (like this one), throw will automatically be passed
  // down to Express error handling middleware
  throw new Error("This is an artificial error to simulate a server crash!");
});

// "/validation-error" Route: Simulates input error (bad request)
app.get("/validation-error", (req, res, next) => {
  // For more specific errors, we can pass an Error object to next()
  const validationError = new Error(
    "Invalid input data. Please ensure all fields are filled.",
  );
  validationError.statusCode = 400; // Sets status 400 (Bad Request)

  next(validationError); // Passes error to the custom error middleware
});

// ==========================================
// 3. FALLBACK ROUTE (404 Not Found)
// ==========================================
// This middleware runs if the requested URL does not match any route above.
// It must always be placed AFTER all normal routes,
// but BEFORE the Error Handling Middleware.
app.use((req, res, next) => {
  const notFoundError = new Error(
    `The requested route (${req.originalUrl}) was not found.`,
  );
  notFoundError.statusCode = 404;
  next(notFoundError);
});

// ==========================================
// 4. GLOBAL ERROR HANDLING MIDDLEWARE
// ==========================================
// This is the Global Error Handler. Express recognizes it as error middleware
// ONLY IF it has a function with exactly 4 parameters (err, req, res, next).
// It MUST be placed at the very bottom, after all app.use() and route declarations.
app.use((err, req, res, next) => {
  // Determine status code: Use err.statusCode if set previously (e.g. 400 or 404),
  // if it is empty, default to 500 (Internal Server Error).
  const statusCode = err.statusCode || 500;

  // Check if the server is running in production environment
  const isProduction = process.env.NODE_ENV === "production";

  // JSON response with uniform format
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",

    // PROD EVALUATION CRITERIA:
    // Only show stack trace during development mode.
    // If in production, change to undefined (no public leak)
    stack: isProduction ? undefined : err.stack,
  });
});

// ==========================================
// 5. START SERVER
// ==========================================
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
  console.log(`Current environment: ${process.env.NODE_ENV || "development"}`);
});
