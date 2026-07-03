
import { db } from './src/db/index';
import { appCollections } from './src/db/schema';
import { eq } from 'drizzle-orm';

async function testDb() {
  try {
    console.log('Testing DB connection...');
    const result = await db.select().from(appCollections).limit(1);
    console.log('Connection successful. Found rows:', result.length);
    
    const testCollection = 'test-connection';
    const testData = { message: 'Hello from test script', timestamp: Date.now() };
    
    console.log('Testing insert/upsert...');
    await db.insert(appCollections)
      .values({
        collectionName: testCollection,
        data: testData,
      })
      .onConflictDoUpdate({
        target: appCollections.collectionName,
        set: { 
          data: testData,
          updatedAt: new Date()
        }
      });
    console.log('Insert/upsert successful.');
    
    const verify = await db.select()
      .from(appCollections)
      .where(eq(appCollections.collectionName, testCollection));
    
    if (verify.length > 0 && (verify[0].data as any).message === testData.message) {
      console.log('✅ Verification successful.');
    } else {
      console.log('❌ Verification failed.');
    }
  } catch (err) {
    console.error('❌ DB Test Error:', err);
  } finally {
    process.exit(0);
  }
}

testDb();
