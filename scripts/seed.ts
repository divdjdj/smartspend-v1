import * as path from 'path';
import * as dotenv from 'dotenv';
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
import { seedProductsIfEmpty } from '../src/lib/homepage-data';

seedProductsIfEmpty().then(() => {
  console.log('Successfully seeded database!');
  process.exit(0);
}).catch(console.error);
