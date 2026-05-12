const { DataSource } = require('typeorm');
const { User } = require('../entities/User');

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'assignment3_db',
  synchronize: true, // Auto-creates tables in dev — disable in production
  logging: false,
  entities: [User],
});

const initializeDatabase = async () => {
  try {
    await AppDataSource.initialize();
    console.log('Database connection established successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

module.exports = { AppDataSource, initializeDatabase };
