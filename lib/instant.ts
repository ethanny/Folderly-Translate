import { init, id } from '@instantdb/react';
import schema from '../instant.schema';

// Replace this with your actual app ID from the InstantDB dashboard
const APP_ID = '807cba0c-2eb3-4e2c-b209-c8280b57a9d6';

// DEV
// const APP_ID = '807cba0c-2eb3-4e2c-b209-c8280b57a9d6';

const db = init({ appId: APP_ID, schema });

export { db, id };
