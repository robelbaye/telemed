// Test to verify routes are working
const express = require('express');
const routes = require('./src/routes');

// Create a test app
const app = express();

// Use the routes
app.use('/api', routes);

// Log the routes
console.log('Routes stack:', routes.stack);

// Test if a specific route exists
const authRoute = routes.stack.find(route => route.name === 'router');
console.log('Auth route found:', !!authRoute);

if (authRoute && authRoute.handle && authRoute.handle.stack) {
  console.log('Auth routes:', authRoute.handle.stack.map(r => r.route ? r.route.path : r.name));
}