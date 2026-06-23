import Redis from 'ioredis';

let redis = null;

export const connectRedis = () => {
  if (redis) return redis;

  redis = new Redis(process.env.REDIS_URL, {
    maxRetriesPerRequest: 3,
    retryDelayOnFailover: 100,
    lazyConnect: true,
  });

  redis.on('connect', () => {
    console.log('🔴 Redis connected');
  });

  redis.on('error', (err) => {
    console.error('❌ Redis error:', err.message);
  });

  return redis;
};

export const getRedis = () => {
  if (!redis) {
    return connectRedis();
  }
  return redis;
};

export default redis;
