// MongoDB initialization script
// Creates databases and users for development

db = db.getSiblingDB('village_market');

// Create application user
db.createUser({
  user: 'app_user',
  pwd: 'app_password',
  roles: [
    {
      role: 'readWrite',
      db: 'village_market'
    }
  ]
});

// Create collections with indexes
db.createCollection('products');
db.createCollection('users');
db.createCollection('artisans');
db.createCollection('orders');
db.createCollection('reviews');

// Create indexes for better performance
db.products.createIndex({ "name": "text", "description": "text" });
db.products.createIndex({ "category": 1 });
db.products.createIndex({ "artisan_id": 1 });
db.products.createIndex({ "created_at": -1 });
db.products.createIndex({ "price": 1 });
db.products.createIndex({ "location": "2dsphere" });

db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "created_at": -1 });

db.artisans.createIndex({ "email": 1 }, { unique: true });
db.artisans.createIndex({ "location": "2dsphere" });
db.artisans.createIndex({ "created_at": -1 });

db.orders.createIndex({ "user_id": 1 });
db.orders.createIndex({ "artisan_id": 1 });
db.orders.createIndex({ "created_at": -1 });
db.orders.createIndex({ "status": 1 });

db.reviews.createIndex({ "product_id": 1 });
db.reviews.createIndex({ "user_id": 1 });
db.reviews.createIndex({ "created_at": -1 });

print('MongoDB initialization completed successfully!');