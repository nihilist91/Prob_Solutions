# Seed Scripts for Problem Solutions Platform

This directory contains scripts to initialize the database with sample data for development and testing purposes.

## Available Scripts

### Create Admin User

Creates an admin user with admin privileges:

```bash
node scripts/createAdmin.js
```

### Seed Problems

Adds sample problems to the database:

```bash
node scripts/seedProblems.js
```

### Seed Resources

Adds sample resources to the database:

```bash
node scripts/seedResources.js
```

### Seed Knowledge Articles and Email Templates

Adds sample knowledge base articles and email templates to the database:

```bash
node scripts/seedKnowledgeAndTemplates.js
```
Or using npm script:
```bash
npm run seed:knowledge
```

### Migrate Categories

Migrates existing problem categories to the new Category model:

```bash
node scripts/migrateCategoriesData.js
```
Or using npm script:
```bash
npm run migrate:categories
```

## Important Notes

1. The admin creation script should be run first, as other scripts may depend on an admin user existing.
2. These scripts will clear any existing data in the respective collections before adding new data.
3. Make sure your MongoDB connection is properly configured in the `.env` file.
4. These scripts are intended for development and testing environments only, not for production use.
5. The category migration script should be run after implementing the new Category model.

## Environment Variables

Make sure your `.env` file contains:

```
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
``` 