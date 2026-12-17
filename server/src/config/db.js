import mongoose from 'mongoose';
import dns from 'node:dns';

export async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is missing. Add it to server/.env');
  }
  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(uri);
  } catch (err) {
    // Some home/ISP routers can't answer the DNS "SRV" lookup that
    // mongodb+srv:// addresses need (querySrv EBADRESP / ECONNREFUSED).
    // Retry once using public DNS servers (Google + Cloudflare).
    if (!String(err.message).includes('querySrv')) throw err;
    console.log('DNS lookup failed, retrying with public DNS servers...');
    dns.setServers(['8.8.8.8', '1.1.1.1']);
    await mongoose.connect(uri);
  }
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
}
