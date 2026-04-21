// This script runs automatically when MongoDB container
// starts for the first time

db = db.getSiblingDB("studynotion");

// Create collections
db.createCollection("users");
db.createCollection("courses");
db.createCollection("categories");

print("StudyNotion database initialized successfully!");
